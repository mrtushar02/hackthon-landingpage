import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { markSiteChanged } from "@/lib/live/events";
import { getLiveSiteState } from "@/lib/live/site-state";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024;

/** Store an uploaded team photo in the database so deployments cannot drop it. */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const rank = Number(body.rank);
    const name = String(body.name ?? "photo").slice(0, 160);
    const mimeType = String(body.mimeType ?? "image/jpeg");
    const data = String(body.data ?? "").replace(/^data:[^;]+;base64,/, "");
    if (!Number.isInteger(rank) || rank < 1 || rank > 3) {
      return NextResponse.json({ ok: false, error: "Invalid rank" }, { status: 400 });
    }
    if (!/^image\/(jpeg|png|webp|gif)$/.test(mimeType)) {
      return NextResponse.json({ ok: false, error: "Use a JPG, PNG, WebP or GIF image" }, { status: 400 });
    }
    if (!data || data.length > MAX_BYTES * 1.4) {
      return NextResponse.json({ ok: false, error: "Image must be under 8 MB" }, { status: 400 });
    }
    const winner = await db.winner.findUnique({ where: { rank } });
    if (!winner) {
      return NextResponse.json(
        { ok: false, error: "Save the winner for this placement before uploading photos." },
        { status: 400 }
      );
    }
    const photo = await db.winnerPhoto.create({
      data: {
        winnerId: winner.id,
        name,
        mimeType,
        data,
        alt: String(body.alt ?? name).slice(0, 200),
        caption: String(body.caption ?? "").slice(0, 200),
      },
    });
    await markSiteChanged();
    return NextResponse.json({
      ok: true,
      photo: { id: photo.id, src: `/api/site/photos/${photo.id}` },
      state: await getLiveSiteState(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  await db.winnerPhoto.deleteMany({ where: { id } });
  await markSiteChanged();
  return NextResponse.json({ ok: true, state: await getLiveSiteState() });
}
