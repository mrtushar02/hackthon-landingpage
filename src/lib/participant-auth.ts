import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import type { RegistrationRecord } from "@/lib/contracts";

export const PARTICIPANT_SESSION_COOKIE = "ix6_participant_session";
export const PARTICIPANT_SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export type RegistrationWithMembers = {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  course: string;
  year: string;
  teamName: string;
  teamBadge?: string | null;
  trackId: string;
  problemStatement: string | null;
  passwordHash?: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  members: {
    avatarId?: number | null;
    id: string;
    name: string;
    email: string;
    phone: string;
    isLeader: boolean;
  }[];
};

export function toRegistrationRecord(r: RegistrationWithMembers): RegistrationRecord {
  return {
    id: r.id,
    reference: r.reference,
    name: r.name,
    email: r.email,
    phone: r.phone,
    college: r.college,
    department: r.department,
    course: r.course,
    year: r.year,
    teamName: r.teamName,
    teamBadge: r.teamBadge,
    trackId: r.trackId,
    problemStatement: r.problemStatement,
    hasPassword: Boolean(r.passwordHash),
    status: r.status as RegistrationRecord["status"],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    members: r.members,
  };
}

function getSigningSecret(): Buffer {
  const seed =
    process.env.AUTH_SECRET?.trim() ||
    process.env.SESSION_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "innovatex6-participant-signing-key";
  return createHash("sha256").update(`ix6:participant:${seed}`, "utf8").digest();
}

export interface ParticipantSessionPayload {
  registrationId: string;
  email: string;
  exp: number;
}

export function createParticipantSessionToken(registrationId: string, email: string): string {
  const payload: ParticipantSessionPayload = {
    registrationId,
    email: email.trim().toLowerCase(),
    exp: Date.now() + PARTICIPANT_SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSigningSecret())
    .update(encoded, "utf8")
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyParticipantSessionToken(
  token: string | undefined | null
): ParticipantSessionPayload | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;

  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!encoded || !sig) return null;

  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(encoded, "utf8")
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<ParticipantSessionPayload>;
    if (
      typeof parsed.registrationId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp < Date.now()) return null;
    return {
      registrationId: parsed.registrationId,
      email: parsed.email.trim().toLowerCase(),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function getParticipantSession(req: NextRequest): ParticipantSessionPayload | null {
  const cookieVal = req.cookies.get(PARTICIPANT_SESSION_COOKIE)?.value;
  return verifyParticipantSessionToken(cookieVal);
}

export function setParticipantSessionCookie(
  res: NextResponse,
  registrationId: string,
  email: string
): void {
  const token = createParticipantSessionToken(registrationId, email);
  res.cookies.set({
    name: PARTICIPANT_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PARTICIPANT_SESSION_MAX_AGE_SECONDS,
  });
}

export function clearParticipantSessionCookie(res: NextResponse): void {
  res.cookies.set({
    name: PARTICIPANT_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
