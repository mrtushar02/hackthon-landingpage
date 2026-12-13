import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { avatarId, teamBadge } from "@/lib/crew-identity";
import type { CreateRegistrationPayload } from "@/lib/contracts";
import { tracks } from "@/lib/content/event-data";
import { getConfigRow, toLiveConfig } from "@/lib/live/site-state";
import { markSiteChanged } from "@/lib/live/events";
import { requireAdmin, verifyAdminSession } from "@/lib/admin-auth";
import { hashTeamPassword } from "@/lib/password";
import {
  getParticipantSession,
  setParticipantSessionCookie,
  toRegistrationRecord,
} from "@/lib/participant-auth";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s-]{8,16}$/;

function generateReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "IX6-";
  for (let i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
  return ref;
}

/** GET /api/registrations — admin list or authenticated participant lookup (?email=) */
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (email) {
    const normalized = email.trim().toLowerCase();
    const participantSession = getParticipantSession(req);
    const adminSession = participantSession?.email === normalized ? null : await verifyAdminSession(req);
    if (participantSession?.email !== normalized && !adminSession) {
      return NextResponse.json(
        { ok: false, error: "Participant authentication required" },
        { status: 401 }
      );
    }
    const registration = await db.registration.findUnique({
      where: { email: normalized },
      include: { members: true },
    });
    return NextResponse.json({
      ok: true,
      registration: registration ? toRegistrationRecord(registration) : null,
    });
  }

  // Full list is strictly admin-only.
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const search = req.nextUrl.searchParams.get("search")?.toLowerCase() ?? "";
  const status = req.nextUrl.searchParams.get("status") ?? undefined;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { teamName: { contains: search } },
      { college: { contains: search } },
      { reference: { contains: search } },
    ];
  }
  const registrations = await db.registration.findMany({
    where,
    include: { members: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    ok: true,
    registrations: registrations.map(toRegistrationRecord),
  });
}

/** POST /api/registrations — create a registration */
export async function POST(req: NextRequest) {
  try {
    // The server is the source of truth: a stale tab cannot submit after the
    // admin closes the window or deactivates a track.
    const config = toLiveConfig(await getConfigRow());
    if (!config.registrationOpen) {
      return NextResponse.json(
        { ok: false, error: "Registrations are currently closed." },
        { status: 409 }
      );
    }
    const body = (await req.json()) as CreateRegistrationPayload;

    // Validation
    const errors: string[] = [];
    if (!body.name?.trim()) errors.push("Name is required");
    if (!body.email?.trim() || !EMAIL_RE.test(body.email))
      errors.push("Valid email is required");
    if (!body.phone?.trim() || !PHONE_RE.test(body.phone))
      errors.push("Valid phone is required");
    if (!body.college?.trim()) errors.push("College is required");
    if (!body.department?.trim()) errors.push("Department is required");
    if (!body.course?.trim()) errors.push("Course is required");
    if (!body.year?.trim()) errors.push("Year is required");
    if (!body.teamName?.trim()) errors.push("Team name is required");
    if (!teamBadge.optional().safeParse(body.teamBadge).success) errors.push("Choose a valid team badge");
    if (!tracks.some((t) => t.id === body.trackId && config.trackAvailability[t.id] !== false))
      errors.push("A valid active track is required");
    if (!Array.isArray(body.members) || body.members.length === 0)
      errors.push("At least one team member is required");
    for (const m of body.members ?? []) {
      if (!avatarId.optional().safeParse(m.avatarId).success) errors.push("Choose a valid character");
      if (!m.name?.trim()) errors.push("Member name is required");
      if (!m.email?.trim() || !EMAIL_RE.test(m.email))
        errors.push("Member email is invalid");
    }
    const rawPassword = typeof body.password === "string" ? body.password.trim() : "";
    if (!rawPassword || rawPassword.length < 6) {
      errors.push("Team portal password must be at least 6 characters");
    }
    if (errors.length > 0) {
      return NextResponse.json(
        { ok: false, error: errors.join("; ") },
        { status: 400 }
      );
    }

    const normalizedEmail = body.email.trim().toLowerCase();
    // Duplicate prevention
    const existing = await db.registration.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "duplicate-email" },
        { status: 409 }
      );
    }

    const registration = await db.registration.create({
      data: {
        reference: generateReference(),
        name: body.name.trim(),
        email: normalizedEmail,
        phone: body.phone.trim(),
        college: body.college.trim(),
        department: body.department.trim(),
        course: body.course.trim(),
        year: body.year.trim(),
        teamName: body.teamName.trim(),
        teamBadge: body.teamBadge,
        trackId: body.trackId,
        problemStatement: body.problemStatement?.trim() || null,
        passwordHash: rawPassword ? hashTeamPassword(rawPassword) : null,
        status: "SUBMITTED",
        members: {
          create: body.members.map((m) => ({
            avatarId: m.avatarId,
            name: m.name.trim(),
            email: m.email.trim().toLowerCase(),
            phone: m.phone?.trim() ?? "",
            isLeader: !!m.isLeader,
          })),
        },
      },
      include: { members: true },
    });

    await markSiteChanged();
    const res = NextResponse.json({
      ok: true,
      registration: toRegistrationRecord(registration),
    });
    setParticipantSessionCookie(res, registration.id, registration.email);
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}

/** PATCH /api/registrations?id= — update status (admin) */
export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  const body = await req.json();
  const validStatuses = [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "REJECTED",
  ];
  if (!validStatuses.includes(body.status)) {
    return NextResponse.json({ ok: false, error: "invalid status" }, { status: 400 });
  }
  const registration = await db.registration.update({
    where: { id },
    data: { status: body.status },
    include: { members: true },
  });
  await markSiteChanged();
  return NextResponse.json({
    ok: true,
    registration: toRegistrationRecord(registration),
  });
}

/** DELETE /api/registrations?id= — admin demo cleanup */
export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json({ ok: false, error: "id required" }, { status: 400 });
  await db.registration.delete({ where: { id } });
  await markSiteChanged();
  return NextResponse.json({ ok: true });
}
