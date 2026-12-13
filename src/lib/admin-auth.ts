import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";

export const ADMIN_SESSION_COOKIE = "ix6_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 12 * 60 * 60; // 12 hours

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminAccessCode(candidate: string): boolean {
  const expected = (process.env.ADMIN_ACCESS_CODE ?? "INNOVATEX6").trim().toUpperCase();
  const normalized = candidate.trim().toUpperCase();
  if (!normalized || !expected) return false;
  return timingSafeEqual(sha256(normalized), sha256(expected));
}

export function generateAdminSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function extractAdminToken(req: NextRequest): string {
  const header = req.headers.get("authorization") ?? "";
  if (header.toLowerCase().startsWith("bearer ")) {
    const bearer = header.slice(7).trim();
    if (bearer) return bearer;
  }
  const alt = req.headers.get("x-admin-token")?.trim();
  if (alt) return alt;
  return req.cookies.get(ADMIN_SESSION_COOKIE)?.value?.trim() ?? "";
}

export async function verifyAdminSession(req: NextRequest): Promise<{ token: string } | null> {
  const token = extractAdminToken(req);
  if (!token || token.length < 16) return null;

  const session = await db.adminSession.findUnique({ where: { token } });
  if (!session) return null;

  const ageMs = Date.now() - session.createdAt.getTime();
  if (ageMs > ADMIN_SESSION_MAX_AGE_SECONDS * 1000) {
    await db.adminSession.deleteMany({ where: { token } }).catch(() => {});
    return null;
  }

  return { token };
}

export function setAdminSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
}

export function clearAdminSessionCookie(res: NextResponse): void {
  res.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Enforce server-backed admin authorization via HttpOnly cookie or Bearer token.
 * Rejects anonymous or stale/forged sessions with HTTP 401.
 */
export async function requireAdmin(req: NextRequest): Promise<NextResponse | null> {
  const verified = await verifyAdminSession(req);
  if (!verified) {
    return NextResponse.json(
      { ok: false, error: "Admin authentication required" },
      { status: 401 }
    );
  }
  return null;
}
