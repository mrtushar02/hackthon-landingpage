import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { markSiteChanged } from "@/lib/live/events";
import { requireAdmin } from "@/lib/admin-auth";
import { sortAnnouncementsByPriority } from "@/lib/live/site-state";
import type { AnnouncementRecord } from "@/lib/contracts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toRecord(a: {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  priority: string;
  published: boolean;
  createdAt: Date;
}): AnnouncementRecord {
  return {
    id: a.id,
    category: a.category as AnnouncementRecord["category"],
    title: a.title,
    description: a.description,
    date: a.date,
    priority: a.priority as AnnouncementRecord["priority"],
    published: a.published,
    createdAt: a.createdAt.toISOString(),
  };
}

/** GET /api/announcements */
export async function GET(req: NextRequest) {
  const publishedOnly = req.nextUrl.searchParams.get("published") === "true";
  const announcements = await db.announcement.findMany({
    where: publishedOnly ? { published: true } : undefined,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(
    { ok: true, announcements: sortAnnouncementsByPriority(announcements).map(toRecord) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

/** POST /api/announcements */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    if (!body.title?.trim() || !body.description?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Title and description are required" },
        { status: 400 }
      );
    }
    const announcement = await db.announcement.create({
      data: {
        category: body.category ?? "GENERAL",
        title: body.title.trim(),
        description: body.description.trim(),
        date: body.date?.trim() || new Date().toISOString().slice(0, 10),
        priority: body.priority ?? "NORMAL",
        published: body.published ?? true,
      },
    });
    await markSiteChanged();
    return NextResponse.json({ ok: true, announcement: toRecord(announcement) });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

/** PATCH /api/announcements?id= */
export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  const body = await req.json();
  const data: Record<string, unknown> = {};
  const allowed = ["category", "title", "description", "date", "priority", "published"];
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }
  const announcement = await db.announcement.update({ where: { id }, data });
  await markSiteChanged();
  return NextResponse.json({ ok: true, announcement: toRecord(announcement) });
}

/** DELETE /api/announcements?id= */
export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  await db.announcement.delete({ where: { id } });
  await markSiteChanged();
  return NextResponse.json({ ok: true });
}
