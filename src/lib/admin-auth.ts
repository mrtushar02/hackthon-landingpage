import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * Demo admin authorization. The console stores the token issued by
 * /api/admin/login and sends it as `Authorization: Bearer …` on every admin
 * request. This is still a demo gate, but it stops anonymous writes.
 */
export async function requireAdmin(req: NextRequest): Promise<NextResponse | null> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim()
    : req.headers.get("x-admin-token")?.trim() ?? "";
  if (!token) {
    return NextResponse.json({ ok: false, error: "Admin sign-in required" }, { status: 401 });
  }
  const session = await db.adminSession.findUnique({ where: { token } });
  if (!session) {
    return NextResponse.json({ ok: false, error: "Admin session expired" }, { status: 401 });
  }
  return null;
}
