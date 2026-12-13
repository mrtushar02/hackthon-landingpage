import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { setParticipantSessionCookie } from "@/lib/participant-auth";
import {
  generateRecoveryPasscode,
  hashTeamPassword,
  verifyTeamPassword,
} from "@/lib/password";

export const runtime = "nodejs";

/**
 * POST /api/registrations/recover
 *
 * Supports three flows cleanly:
 * - `mode: "verify"` — participant login check (returns registration when password matches or when legacy account has no password set yet)
 * - `mode: "recover"` (default) — participant self-service password recovery verifying email + registered team name or phone digits, setting a new password
 * - `mode: "admin-reset"` — admin-authenticated team credential reset returning the recovery password & reference code
 */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const mode = String(body.mode ?? "recover");

  if (mode === "admin-reset") {
    const denied = await requireAdmin(req);
    if (denied) return denied;

    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ ok: false, error: "Registration ID is required." }, { status: 400 });
    }
    const existing = await db.registration.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ ok: false, error: "Team registration not found." }, { status: 404 });
    }

    const customPassword = typeof body.newPassword === "string" ? body.newPassword.trim() : "";
    if (customPassword && customPassword.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Custom password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const temporaryPassword = customPassword || generateRecoveryPasscode();
    await db.registration.update({
      where: { id },
      data: { passwordHash: hashTeamPassword(temporaryPassword) },
    });

    return NextResponse.json({
      ok: true,
      id: existing.id,
      teamName: existing.teamName,
      email: existing.email,
      reference: existing.reference,
      temporaryPassword,
    });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ ok: false, error: "Registered email is required." }, { status: 400 });
  }

  const registration = await db.registration.findUnique({
    where: { email },
    include: { members: true },
  });

  if (!registration) {
    return NextResponse.json(
      { ok: false, error: "No team registration found for that email address." },
      { status: 404 }
    );
  }

  if (mode === "verify") {
    const password = typeof body.password === "string" ? body.password : "";
    if (!registration.passwordHash) {
      return NextResponse.json(
        {
          ok: false,
          needsPassword: false,
          needsRecovery: true,
          error:
            "This team has no portal password set yet. Use Forgot password to verify your team and create a password.",
        },
        { status: 401 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { ok: false, needsPassword: true, error: "Enter your team portal password." },
        { status: 401 }
      );
    }
    if (!verifyTeamPassword(password, registration.passwordHash)) {
      return NextResponse.json(
        {
          ok: false,
          needsPassword: true,
          error: "Incorrect password. Use Forgot password to recover access.",
        },
        { status: 401 }
      );
    }
    const res = NextResponse.json({
      ok: true,
      registration: {
        id: registration.id,
        reference: registration.reference,
        name: registration.name,
        email: registration.email,
        teamName: registration.teamName,
        hasPassword: true,
      },
    });
    setParticipantSessionCookie(res, registration.id, registration.email);
    return res;
  }

  // Self-service password recovery
  const teamVerify = String(body.teamName ?? "").trim().toLowerCase();
  const phoneVerify = String(body.phoneLast4 ?? "").replace(/\D/g, "");
  const newPassword = String(body.newPassword ?? "").trim();

  const teamMatches =
    teamVerify.length > 0 && registration.teamName.trim().toLowerCase() === teamVerify;
  const regDigits = registration.phone.replace(/\D/g, "");
  const phoneMatches = phoneVerify.length >= 4 && regDigits.endsWith(phoneVerify.slice(-4));

  if (!teamMatches && !phoneMatches) {
    return NextResponse.json(
      {
        ok: false,
        error: "Verification failed — enter the exact registered team name or last 4 digits of the leader phone.",
      },
      { status: 403 }
    );
  }

  if (newPassword.length < 6 || newPassword.length > 64) {
    return NextResponse.json(
      { ok: false, error: "New password must be between 6 and 64 characters." },
      { status: 400 }
    );
  }

  await db.registration.update({
    where: { id: registration.id },
    data: { passwordHash: hashTeamPassword(newPassword) },
  });

  const res = NextResponse.json({
    ok: true,
    reference: registration.reference,
    teamName: registration.teamName,
    email: registration.email,
    message: "Password updated! You can now sign in.",
  });
  setParticipantSessionCookie(res, registration.id, registration.email);
  return res;
}
