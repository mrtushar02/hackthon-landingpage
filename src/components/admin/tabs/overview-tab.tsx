"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminStats } from "@/lib/contracts";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  Megaphone,
  RefreshCw,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip as UTooltip,
  TooltipContent as UTooltipContent,
  TooltipTrigger as UTooltipTrigger,
} from "@/components/ui/tooltip";
import { PageHeader } from "../page-header";
import { useAdminStats, useAnnouncementsData, useRegistrationsData } from "../hooks";
import {
  CATEGORY_META,
  formatDate,
  PRIORITY_META,
  STATUS_META,
  trackAccent,
  trackShortLabel,
  trackTitle,
} from "../utils";

/* ------------------------------------------------------------------ */
/* Live badge                                                          */
/* ------------------------------------------------------------------ */

export function LiveBadge({ label = "Live" }: { label?: string }) {
  return (
    <UTooltip>
      <UTooltipTrigger asChild>
        <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[10px] font-semibold tracking-[0.2em] text-emerald-300 uppercase">
          <span
            className="size-1.5 animate-pulse-soft rounded-full bg-emerald-400"
            aria-hidden
          />
          {label}
        </span>
      </UTooltipTrigger>
      <UTooltipContent className="rounded-lg border border-white/12 bg-[#0c1020ee] text-ivory">
        Live data from the database
      </UTooltipContent>
    </UTooltip>
  );
}

/* ------------------------------------------------------------------ */
/* Stat cards                                                          */
/* ------------------------------------------------------------------ */

const STAT_CARDS: {
  key: keyof AdminStats;
  label: string;
  icon: LucideIcon;
  iconClass: string;
}[] = [
  {
    key: "totalRegistrations",
    label: "Total registrations",
    icon: ClipboardList,
    iconClass: "text-electric-purple",
  },
  {
    key: "totalTeams",
    label: "Teams",
    icon: Users,
    iconClass: "text-cyan-brand",
  },
  {
    key: "pendingRegistrations",
    label: "Pending review",
    icon: Clock,
    iconClass: "text-amber-300",
  },
  {
    key: "approvedTeams",
    label: "Approved teams",
    icon: CheckCircle2,
    iconClass: "text-emerald-300",
  },
  {
    key: "activeAnnouncements",
    label: "Active announcements",
    icon: Megaphone,
    iconClass: "text-neon-pink",
  },
  {
    key: "upcomingActivities",
    label: "Upcoming activities",
    icon: CalendarDays,
    iconClass: "text-sunset-orange",
  },
];

function StatCard({
  label,
  value,
  loading,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: number | null;
  loading: boolean;
  icon: LucideIcon;
  iconClass: string;
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="glass-chip flex items-center justify-center rounded-xl p-2.5">
          <Icon className={`size-4 ${iconClass}`} aria-hidden />
        </span>
        <LiveBadge />
      </div>
      <p className="mt-4 font-hud text-[11px] font-semibold tracking-widest uppercase text-ivory/55">
        {label}
      </p>
      {loading ? (
        <Skeleton className="mt-1.5 h-9 w-20 rounded-lg bg-white/[0.06]" />
      ) : (
        <p className="mt-1 font-display text-3xl font-bold text-ivory tabular-nums">
          {value ?? "—"}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */

interface TrackDatum {
  id: string;
  label: string;
  full: string;
  count: number;
  accent: string;
}

function TrackTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: TrackDatum }[];
}) {
  if (!active || !payload?.length) return null;
  const datum = payload[0].payload;
  return (
    <div className="rounded-xl border border-white/12 bg-[#0c1020ee] px-3 py-2 text-xs shadow-xl">
      <p className="font-medium text-ivory">{datum.full}</p>
      <p className="mt-0.5 text-ivory/60">
        <span className="font-semibold text-ivory">{datum.count}</span>{" "}
        {datum.count === 1 ? "registration" : "registrations"}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared secondary button styling (soft glass)                        */
/* ------------------------------------------------------------------ */

const GLASS_GHOST_BUTTON =
  "rounded-full border-white/12 bg-white/[0.04] text-ivory hover:bg-white/[0.08] hover:text-ivory dark:border-white/12 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] dark:hover:text-ivory";

/* ------------------------------------------------------------------ */
/* Overview tab                                                        */
/* ------------------------------------------------------------------ */

export function OverviewTab() {
  const { stats, loading: statsLoading, error: statsError, reload: reloadStats } =
    useAdminStats();
  const {
    registrations,
    loading: regsLoading,
    error: regsError,
    reload: reloadRegs,
  } = useRegistrationsData();
  const { announcements, error: annError, reload: reloadAnns } = useAnnouncementsData();

  const loading = statsLoading || regsLoading;
  const error = statsError ?? regsError ?? annError;

  const regList = registrations ?? [];
  const chartData: TrackDatum[] = tracks.map((track) => ({
    id: track.id,
    label: trackShortLabel(track.id),
    full: track.title,
    count: regList.filter((r) => r.trackId === track.id).length,
    accent: track.accent,
  }));
  const recent = regList.slice(0, 5);
  const published = (announcements ?? []).filter((a) => a.published).slice(0, 3);

  return (
    <div className="space-y-6">
      <PageHeader
        framed
        eyebrow="Control panel"
        title="Overview"
        description="Live operational snapshot of INNOVATEX 6.0 — registrations, teams and communications, straight from the database."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void Promise.all([reloadStats(), reloadRegs(), reloadAnns()])}
            className={GLASS_GHOST_BUTTON}
          >
            <RefreshCw aria-hidden />
            Refresh
          </Button>
        }
      />

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      ) : null}

      {/* Stat cards */}
      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {STAT_CARDS.map((card) => (
          <StatCard
            key={card.key}
            label={card.label}
            value={stats ? stats[card.key] : null}
            loading={loading}
            icon={card.icon}
            iconClass={card.iconClass}
          />
        ))}
      </section>

      {/* Chart + announcements */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="glass rounded-2xl lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 px-5 py-4">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-ivory">
                Registrations per track
              </h2>
              <p className="mt-0.5 text-xs text-ivory/55">
                Distribution across the competition tracks
              </p>
            </div>
            <LiveBadge />
          </div>
          <div className="p-5">
            {loading ? (
              <Skeleton className="h-64 w-full rounded-xl bg-white/[0.06]" />
            ) : regList.length === 0 ? (
              <div className="glass-chip flex h-64 flex-col items-center justify-center gap-2 rounded-xl text-center">
                <Inbox className="size-8 text-ivory/35" aria-hidden />
                <p className="text-sm text-ivory/60">
                  No registrations yet — share the register link.
                </p>
              </div>
            ) : (
              <div
                className="h-64 w-full"
                role="img"
                aria-label="Bar chart of registrations per track"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.08)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#9aa3c0", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#9aa3c0", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<TrackTooltip />}
                      cursor={{ fill: "rgba(255,255,255,0.05)" }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
                      {chartData.map((entry) => (
                        <Cell key={entry.id} fill={entry.accent} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 px-5 py-4">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-ivory">
                Active announcements
              </h2>
              <p className="mt-0.5 text-xs text-ivory/55">
                Currently published to participants
              </p>
            </div>
            <LiveBadge />
          </div>
          <div className="p-5">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full rounded-xl bg-white/[0.06]" />
                <Skeleton className="h-14 w-full rounded-xl bg-white/[0.06]" />
                <Skeleton className="h-14 w-full rounded-xl bg-white/[0.06]" />
              </div>
            ) : published.length === 0 ? (
              <div className="glass-chip flex h-40 flex-col items-center justify-center gap-2 rounded-xl text-center">
                <Megaphone className="size-8 text-ivory/35" aria-hidden />
                <p className="text-sm text-ivory/60">No published announcements.</p>
                <Button
                  variant="link"
                  size="sm"
                  className="text-cyan-brand"
                  onClick={() => navigate("admin", "announcements")}
                >
                  Create one
                </Button>
              </div>
            ) : (
              <ul className="space-y-3">
                {published.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => navigate("admin", "announcements")}
                      className="glass-chip group flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <span className="mt-0.5 shrink-0">
                        <span className={CATEGORY_META[a.category].badgeClass}>
                          {CATEGORY_META[a.category].label}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ivory">
                          {a.title}
                        </span>
                        <span className="mt-1 flex items-center gap-2 text-xs text-ivory/60">
                          <span className={PRIORITY_META[a.priority].badgeClass}>
                            {PRIORITY_META[a.priority].label}
                          </span>
                          {formatDate(a.createdAt)}
                        </span>
                      </span>
                      <ArrowRight
                        className="mt-1 size-4 shrink-0 text-ivory/50 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recent registrations */}
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-ivory">
              Recent registrations
            </h2>
            <p className="mt-0.5 text-xs text-ivory/55">Latest five sign-ups across all tracks</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("admin", "registrations")}
            className={GLASS_GHOST_BUTTON}
          >
            View all
            <ArrowRight aria-hidden />
          </Button>
        </div>
        <div>
          {loading ? (
            <div className="space-y-2 p-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg bg-white/[0.06]" />
              ))}
            </div>
          ) : regList.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <Inbox className="size-10 text-ivory/35" aria-hidden />
              <p className="text-sm text-ivory/60">
                No registrations yet — share the register link.
              </p>
              <Button
                variant="link"
                size="sm"
                className="text-cyan-brand"
                onClick={() => navigate("register")}
              >
                Open registration form
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-white/[0.03]">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="pl-5 font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                    Reference
                  </TableHead>
                  <TableHead className="font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                    Name
                  </TableHead>
                  <TableHead className="hidden font-hud text-[11px] tracking-wider text-ivory/60 uppercase sm:table-cell">
                    Team
                  </TableHead>
                  <TableHead className="hidden font-hud text-[11px] tracking-wider text-ivory/60 uppercase md:table-cell">
                    Track
                  </TableHead>
                  <TableHead className="font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.map((r) => (
                  <TableRow
                    key={r.id}
                    onClick={() => navigate("admin", "registrations")}
                    className="cursor-pointer border-white/5 transition-colors hover:bg-white/[0.03]"
                  >
                    <TableCell className="pl-5 font-mono text-xs text-ivory/60">
                      {r.reference}
                    </TableCell>
                    <TableCell className="font-medium text-ivory">{r.name}</TableCell>
                    <TableCell className="hidden text-ivory/60 sm:table-cell">
                      {r.teamName}
                    </TableCell>
                    <TableCell className="hidden text-ivory/60 md:table-cell">
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: trackAccent(r.trackId) }}
                          aria-hidden
                        />
                        {trackTitle(r.trackId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={STATUS_META[r.status].badgeClass}>
                        <span
                          className={`size-1.5 rounded-full ${STATUS_META[r.status].dotClass}`}
                          aria-hidden
                        />
                        {STATUS_META[r.status].label}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
