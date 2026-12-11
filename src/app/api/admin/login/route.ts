import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

/**
 * Mock admin authentication — DEMO ONLY.
 * Access code: INNOVATEX6
 * This is a frontend-scope placeholder; real authorization must be
 * enforced by a future backend (e.g. Supabase Auth + RLS).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = (body.code ?? "").toString().trim().toUpperCase();
    if (code !== "INNOVATEX6") {
      return NextResponse.json({ ok: false, error: "Invalid access code" }, { status: 401 });
    }
    const token = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, "");
    await db.adminSession.create({ data: { token } });
    return NextResponse.json({ ok: true, token, demo: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  if (token) {
    await db.adminSession.deleteMany({ where: { token } });
  }
  return NextResponse.json({ ok: true });
}

