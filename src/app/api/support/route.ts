import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function generateSupportRef(type: "feedback" | "complaint"): string {
  const prefix = type === "complaint" ? "CMP" : "FB";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const items = await db.supportSubmission.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawType = typeof body?.type === "string" ? body.type.trim().toLowerCase() : "";
    const type: "feedback" | "complaint" = rawType === "complaint" ? "complaint" : "feedback";
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const contact = typeof body?.contact === "string" ? body.contact.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { ok: false, error: "Please enter your name (2–80 characters)." },
        { status: 400 }
      );
    }
    if (contact.length > 120) {
      return NextResponse.json(
        { ok: false, error: "Contact info must be 120 characters or less." },
        { status: 400 }
      );
    }
    if (message.length < 8 || message.length > 1000) {
      return NextResponse.json(
        { ok: false, error: "Please share at least 8 characters (max 1,000)." },
        { status: 400 }
      );
    }

    let reference = generateSupportRef(type);
    for (let i = 0; i < 4; i++) {
      const existing = await db.supportSubmission.findUnique({ where: { reference } });
      if (!existing) break;
      reference = generateSupportRef(type);
    }

    const saved = await db.supportSubmission.create({
      data: {
        reference,
        type,
        name,
        contact,
        message,
      },
    });

    return NextResponse.json({ ok: true, submission: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save submission." },
      { status: 500 }
    );
  }
}
