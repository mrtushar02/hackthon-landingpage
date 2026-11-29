import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { AnnouncementRecord } from "@/lib/contracts";

export const runtime = "nodejs";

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
export async function GET() {
  const announcements = await db.announcement.findMany({
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, announcements: announcements.map(toRecord) });
}

/** POST /api/announcements */
export async function POST(req: NextRequest) {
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
    return NextResponse.json({ ok: true, announcement: toRecord(announcement) });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

/** PATCH /api/announcements?id= */
export async function PATCH(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  const body = await req.json();
  const data: Record<string, unknown> = {};
  const allowed = ["category", "title", "description", "date", "priority", "published"];
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }
  const announcement = await db.announcement.update({ where: { id }, data });
  return NextResponse.json({ ok: true, announcement: toRecord(announcement) });
}

/** DELETE /api/announcements?id= */
export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  await db.announcement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
