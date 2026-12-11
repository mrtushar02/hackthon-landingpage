import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { markSiteChanged } from "@/lib/live/events";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getConfigRow,
  getLiveSiteState,
  normalizeProblemStatements,
  normalizeScheduleItems,
} from "@/lib/live/site-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public live state consumed by every user-facing surface. */
export async function GET() {
  return NextResponse.json(
    { ok: true, ...(await getLiveSiteState()) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

const TEXT_KEYS = ["dates", "deadline", "resultsDate", "resultsDateLabel"] as const;
const BOOL_KEYS = ["registrationOpen", "datesRevealed", "problemStatementsUnlocked"] as const;

/** Update the live event configuration from the admin console. */
export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  for (const key of TEXT_KEYS) {
    if (key in body) data[key] = String(body[key] ?? "").trim();
  }
  for (const key of BOOL_KEYS) {
    if (key in body) data[key] = Boolean(body[key]);
  }
  if ("resultsStatus" in body) {
    const status = String(body.resultsStatus);
    if (!["pre-event", "pending", "published"].includes(status)) {
      return NextResponse.json({ ok: false, error: "Invalid results status" }, { status: 400 });
    }
    data.resultsStatus = status;
  }
  if ("trackAvailability" in body) {
    const value = body.trackAvailability as Record<string, unknown>;
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return NextResponse.json({ ok: false, error: "Invalid track availability" }, { status: 400 });
    }
    data.trackAvailability = JSON.stringify(
      Object.fromEntries(Object.entries(value).map(([key, active]) => [key, Boolean(active)]))
    );
  }
  if ("problemStatements" in body) {
    const value = body.problemStatements;
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return NextResponse.json({ ok: false, error: "Invalid problem statements" }, { status: 400 });
    }
    data.problemStatements = JSON.stringify(normalizeProblemStatements(value));
  }
  if ("schedule" in body) {
    if (!Array.isArray(body.schedule)) {
      return NextResponse.json({ ok: false, error: "Invalid schedule" }, { status: 400 });
    }
    data.scheduleItems = JSON.stringify(normalizeScheduleItems(body.schedule));
  }
  await getConfigRow();
  await db.siteConfig.update({ where: { id: "singleton" }, data });
  await markSiteChanged();
  return NextResponse.json({ ok: true, state: await getLiveSiteState() });
}
