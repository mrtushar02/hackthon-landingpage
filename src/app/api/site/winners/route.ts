import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { markSiteChanged } from "@/lib/live/events";
import { getLiveSiteState, normalizeWinnerInput } from "@/lib/live/site-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Admin list of saved podium winners including unpublished scores. */
export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const winners = await db.winner.findMany({
    orderBy: { rank: "asc" },
    include: { photos: { orderBy: { createdAt: "asc" } } },
  });
  return NextResponse.json({
    ok: true,
    winners: winners.map((w) => ({
      ...w,
      members: (() => {
        try {
          return JSON.parse(w.members);
        } catch {
          return [];
        }
      })(),
      photos: w.photos.map((p) => ({
        id: p.id,
        src: `/api/site/photos/${p.id}`,
        alt: p.alt || p.name,
        caption: p.caption || undefined,
      })),
    })),
  });
}

/** Create or replace the winner for a podium rank. */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    const input = normalizeWinnerInput(await req.json());
    const data = {
      rank: input.rank,
      teamName: input.teamName,
      project: input.project,
      themeId: input.themeId,
      score: input.score,
      prizeAmount: input.prizeAmount,
      members: JSON.stringify(input.members),
      blurb: input.blurb ?? "",
      projectUrl: input.projectUrl ?? "",
    };
    const winner = await db.winner.upsert({
      where: { rank: input.rank },
      create: data,
      update: data,
    });
    await markSiteChanged();
    return NextResponse.json({
      ok: true,
      winner: { ...winner, members: input.members },
      state: await getLiveSiteState(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid winner" },
      { status: 400 }
    );
  }
}

/** Remove a winner (and its photos via cascade). */
export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const rank = Number(req.nextUrl.searchParams.get("rank"));
  if (!Number.isInteger(rank) || (rank !== 1 && rank !== 2)) {
    return NextResponse.json({ ok: false, error: "Invalid rank" }, { status: 400 });
  }
  await db.winner.deleteMany({ where: { rank } });
  await markSiteChanged();
  return NextResponse.json({ ok: true, state: await getLiveSiteState() });
}
