import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  clearAdminSessionCookie,
  extractAdminToken,
  generateAdminSessionToken,
  setAdminSessionCookie,
  verifyAdminAccessCode,
  verifyAdminSession,
} from "@/lib/admin-auth";

export const runtime = "nodejs";

/** GET /api/admin/login — verify an active admin session against DB + cookie/token */
export async function GET(req: NextRequest) {
  const session = await verifyAdminSession(req);
  if (!session) {
    const res = NextResponse.json(
      { ok: false, error: "Not authenticated" },
      { status: 401 }
    );
    clearAdminSessionCookie(res);
    return res;
  }
  return NextResponse.json({ ok: true });
}

/** POST /api/admin/login — exchange valid organizer access code for server session */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code : "";
    if (!verifyAdminAccessCode(code)) {
      return NextResponse.json(
        { ok: false, error: "Invalid access code" },
        { status: 401 }
      );
    }
    const token = generateAdminSessionToken();
    await db.adminSession.create({ data: { token } });
    const res = NextResponse.json({ ok: true, token });
    setAdminSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

/** DELETE /api/admin/login — revoke DB session and clear HttpOnly cookie */
export async function DELETE(req: NextRequest) {
  const token = extractAdminToken(req);
  if (token) {
    await db.adminSession.deleteMany({ where: { token } }).catch(() => {});
  }
  const res = NextResponse.json({ ok: true });
  clearAdminSessionCookie(res);
  return res;
}
