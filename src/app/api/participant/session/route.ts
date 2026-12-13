import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { markSiteChanged } from "@/lib/live/events";
import {
  clearParticipantSessionCookie,
  getParticipantSession,
  toRegistrationRecord,
} from "@/lib/participant-auth";

export const runtime = "nodejs";

/** GET /api/participant/session — returns authenticated team record or 401 */
export async function GET(req: NextRequest) {
  const session = getParticipantSession(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Participant authentication required" },
      { status: 401 }
    );
  }

  const registration = await db.registration.findUnique({
    where: { id: session.registrationId },
    include: { members: true },
  });

  if (
    !registration ||
    registration.email.trim().toLowerCase() !== session.email
  ) {
    const res = NextResponse.json(
      { ok: false, error: "Participant session expired" },
      { status: 401 }
    );
    clearParticipantSessionCookie(res);
    return res;
  }

  return NextResponse.json({
    ok: true,
    registration: toRegistrationRecord(registration),
  });
}

/** PATCH /api/participant/session — update authenticated team's badge and member avatars */
export async function PATCH(req: NextRequest) {
  const session = getParticipantSession(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Participant authentication required" },
      { status: 401 }
    );
  }

  let body: {
    teamBadge?: unknown;
    members?: Array<{ id?: unknown; avatarId?: unknown }>;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const existing = await db.registration.findUnique({
    where: { id: session.registrationId },
    include: { members: true },
  });

  if (!existing || existing.email.trim().toLowerCase() !== session.email) {
    return NextResponse.json(
      { ok: false, error: "Participant session expired" },
      { status: 401 }
    );
  }

  const nextBadge =
    typeof body.teamBadge === "string" && body.teamBadge.trim().length > 0
      ? body.teamBadge.trim().slice(0, 380_000)
      : existing.teamBadge;

  const allowedIds = new Set(existing.members.map((m) => m.id));
  const memberUpdates = Array.isArray(body.members)
    ? body.members.filter(
        (m): m is { id: string; avatarId: number } =>
          typeof m?.id === "string" &&
          allowedIds.has(m.id) &&
          typeof m.avatarId === "number" &&
          Number.isInteger(m.avatarId) &&
          m.avatarId >= 0 &&
          m.avatarId < 50
      )
    : [];

  await db.$transaction([
    db.registration.update({
      where: { id: existing.id },
      data: { teamBadge: nextBadge },
    }),
    ...memberUpdates.map((m) =>
      db.teamMember.update({
        where: { id: m.id },
        data: { avatarId: m.avatarId },
      })
    ),
  ]);

  const updated = await db.registration.findUnique({
    where: { id: existing.id },
    include: { members: true },
  });

  await markSiteChanged();

  return NextResponse.json({
    ok: true,
    registration: updated ? toRegistrationRecord(updated) : null,
  });
}

/** DELETE /api/participant/session — log out participant portal */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearParticipantSessionCookie(res);
  return res;
}
