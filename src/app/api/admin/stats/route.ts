import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

/** GET /api/admin/stats — dashboard overview numbers (live from DB) */
export async function GET() {
  const [totalRegistrations, pendingRegistrations, approvedTeams, activeAnnouncements] =
    await Promise.all([
      db.registration.count(),
      db.registration.count({
        where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      }),
      db.registration.count({ where: { status: "APPROVED" } }),
      db.announcement.count({ where: { published: true } }),
    ]);
  return NextResponse.json({
    ok: true,
    stats: {
      totalRegistrations,
      totalTeams: totalRegistrations,
      pendingRegistrations,
      approvedTeams,
      activeAnnouncements,
      upcomingActivities: 5, // schedule phases are config-driven (status TBA)
    },
  });
}
