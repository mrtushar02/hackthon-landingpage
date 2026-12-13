import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { markSiteChanged } from "@/lib/live/events";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getConfigRow,
  getLiveSiteState,
  normalizeEventSettings,
  normalizeProblemStatements,
  normalizeScheduleItems,
  normalizeSponsors,
} from "@/lib/live/site-state";
import { normalizeSiteContent } from "@/lib/live/site-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public live state consumed by every user-facing surface. */
export async function GET() {
  return NextResponse.json(
    { ok: true, ...(await getLiveSiteState()) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

const TEXT_KEYS = ["dates", "deadline", "resultsDate", "resultsDateLabel", "bannerText"] as const;
const BOOL_KEYS = [
  "registrationOpen",
  "datesRevealed",
  "bannerActive",
  "problemStatementsUnlocked",
] as const;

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
    if (key in body) {
      const value = String(body[key] ?? "").trim();
      if (!value && key !== "bannerText") {
        return NextResponse.json(
          { ok: false, error: `${key} cannot be empty.` },
          { status: 400 }
        );
      }
      data[key] = value.slice(0, key === "bannerText" ? 240 : 120);
    }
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
    for (const item of body.schedule) {
      if (!item || typeof item !== "object") {
        return NextResponse.json({ ok: false, error: "Invalid schedule entry" }, { status: 400 });
      }
      const entry = item as Record<string, unknown>;
      if (!String(entry.activity ?? "").trim() || !String(entry.day ?? "").trim() || !String(entry.startTime ?? "").trim()) {
        return NextResponse.json(
          { ok: false, error: "Every schedule phase requires an activity, day, and start time." },
          { status: 400 }
        );
      }
    }
    data.scheduleItems = JSON.stringify(normalizeScheduleItems(body.schedule));
  }
  if ("sponsors" in body) {
    if (!Array.isArray(body.sponsors)) {
      return NextResponse.json({ ok: false, error: "Invalid sponsors list" }, { status: 400 });
    }
    for (const item of body.sponsors) {
      if (!item || typeof item !== "object" || !String((item as Record<string, unknown>).name ?? "").trim()) {
        return NextResponse.json(
          { ok: false, error: "Every sponsor requires a name." },
          { status: 400 }
        );
      }
      const rawLogoUrl = (item as Record<string, unknown>).logoUrl;
      if (typeof rawLogoUrl === "string" && rawLogoUrl.trim().length > 0) {
        const cleanUrl = rawLogoUrl.trim();
        const valid =
          cleanUrl.length <= 380_000 &&
          (/^https?:\/\//i.test(cleanUrl) ||
            /^\/[a-zA-Z0-9/_\-.%]+$/.test(cleanUrl) ||
            /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=]+$/i.test(cleanUrl));
        if (!valid) {
          return NextResponse.json(
            { ok: false, error: "Partner logo must be a valid image upload (under 350 KB) or http(s) URL." },
            { status: 400 }
          );
        }
      }
    }
    data.sponsorsJson = JSON.stringify({
      configured: true,
      items: normalizeSponsors({ configured: true, items: body.sponsors }),
    });
  }
  if ("eventSettings" in body) {
    if (!body.eventSettings || typeof body.eventSettings !== "object" || Array.isArray(body.eventSettings)) {
      return NextResponse.json({ ok: false, error: "Invalid event settings" }, { status: 400 });
    }
    const settings = body.eventSettings as Record<string, unknown>;
    const email = String(settings.contactEmail ?? "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Contact email is invalid." }, { status: 400 });
    }
    data.eventSettingsJson = JSON.stringify(normalizeEventSettings(body.eventSettings));
  }
  if ("siteContent" in body) {
    if (!body.siteContent || typeof body.siteContent !== "object" || Array.isArray(body.siteContent)) {
      return NextResponse.json({ ok: false, error: "Invalid site content payload." }, { status: 400 });
    }
    data.siteContentJson = JSON.stringify(normalizeSiteContent(body.siteContent));
  }
  await getConfigRow();
  await db.siteConfig.update({ where: { id: "singleton" }, data });
  await markSiteChanged();
  return NextResponse.json({ ok: true, state: await getLiveSiteState() });
}
