import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { getConfigRow, toLiveConfig } from "@/lib/live/site-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/stats — dashboard overview numbers (live from DB) */
export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const [totalRegistrations, pendingRegistrations, approvedTeams, activeAnnouncements, configRow] =
    await Promise.all([
      db.registration.count(),
      db.registration.count({
        where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      }),
      db.registration.count({ where: { status: "APPROVED" } }),
      db.announcement.count({ where: { published: true } }),
      getConfigRow(),
    ]);
  const liveConfig = toLiveConfig(configRow);
  const upcomingActivities = liveConfig.schedule.filter((s) => s.status !== "DONE").length;
  return NextResponse.json({
    ok: true,
    stats: {
      totalRegistrations,
      totalTeams: totalRegistrations,
      pendingRegistrations,
      approvedTeams,
      activeAnnouncements,
      upcomingActivities,
    },
  });
}
