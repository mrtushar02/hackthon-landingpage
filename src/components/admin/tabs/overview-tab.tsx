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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
        <Badge
          variant="outline"
          className="gap-1.5 border-emerald-400/40 bg-emerald-400/10 font-hud text-[10px] font-semibold tracking-[0.2em] text-emerald-300 uppercase"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden />
          {label}
        </Badge>
      </UTooltipTrigger>
      <UTooltipContent className="border border-white/10 bg-navy-light text-ivory">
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
    <Card className="gap-0 border-white/10 bg-navy p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-9 items-center justify-center rounded-md border border-white/10 bg-white/5">
          <Icon className={`size-4 ${iconClass}`} aria-hidden />
        </span>
        <LiveBadge />
      </div>
      <p className="mt-4 font-hud text-[11px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
        {label}
      </p>
      {loading ? (
        <Skeleton className="mt-1.5 h-9 w-20 bg-navy-light" />
      ) : (
        <p className="mt-1 font-display text-3xl font-bold text-ivory tabular-nums">
          {value ?? "—"}
        </p>
      )}
    </Card>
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
    <div className="rounded-md border border-white/10 bg-navy-light px-3 py-2 text-xs shadow-xl">
      <p className="font-medium text-ivory">{datum.full}</p>
      <p className="mt-0.5 text-muted-foreground">
        <span className="font-semibold text-ivory">{datum.count}</span>{" "}
        {datum.count === 1 ? "registration" : "registrations"}
      </p>
    </div>
  );
}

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
  } = useRegistrationsData();
  const { announcements, error: annError } = useAnnouncementsData();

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
        eyebrow="Control panel"
        title="Overview"
        description="Live operational snapshot of INNOVATEX 6.0 — registrations, teams and communications, straight from the database."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void reloadStats()}
            className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory"
          >
            <RefreshCw aria-hidden />
            Refresh
          </Button>
        }
      />

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300"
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
        <Card className="border-white/10 bg-navy lg:col-span-3">
          <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
            <CardTitle className="font-display text-base text-ivory">
              Registrations per track
            </CardTitle>
            <CardDescription>Distribution across the six competition tracks</CardDescription>
            <CardAction>
              <LiveBadge />
            </CardAction>
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? (
              <Skeleton className="h-64 w-full bg-navy-light" />
            ) : regList.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
                <Inbox className="size-8 text-muted-foreground/60" aria-hidden />
                <p className="text-sm text-muted-foreground">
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
                      stroke="rgba(244,239,228,0.08)"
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
                      cursor={{ fill: "rgba(244,239,228,0.05)" }}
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
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-navy lg:col-span-2">
          <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
            <CardTitle className="font-display text-base text-ivory">
              Active announcements
            </CardTitle>
            <CardDescription>Currently published to participants</CardDescription>
            <CardAction>
              <LiveBadge />
            </CardAction>
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full bg-navy-light" />
                <Skeleton className="h-14 w-full bg-navy-light" />
                <Skeleton className="h-14 w-full bg-navy-light" />
              </div>
            ) : published.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
                <Megaphone className="size-8 text-muted-foreground/60" aria-hidden />
                <p className="text-sm text-muted-foreground">No published announcements.</p>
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
                      className="group flex w-full items-start gap-3 rounded-lg border border-white/10 bg-navy-light/40 p-3 text-left transition-colors hover:border-white/25 hover:bg-navy-light/70 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <span className="mt-0.5 shrink-0">
                        <Badge
                          variant="outline"
                          className={`font-hud text-[10px] tracking-[0.15em] uppercase ${CATEGORY_META[a.category].badgeClass}`}
                        >
                          {CATEGORY_META[a.category].label}
                        </Badge>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ivory">
                          {a.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-hud text-[10px] tracking-wider uppercase ${PRIORITY_META[a.priority].badgeClass}`}
                          >
                            {PRIORITY_META[a.priority].label}
                          </span>
                          {formatDate(a.createdAt)}
                        </span>
                      </span>
                      <ArrowRight
                        className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent registrations */}
      <Card className="border-white/10 bg-navy">
        <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
          <CardTitle className="font-display text-base text-ivory">
            Recent registrations
          </CardTitle>
          <CardDescription>Latest five sign-ups across all tracks</CardDescription>
          <CardAction>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("admin", "registrations")}
              className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory"
            >
              View all
              <ArrowRight aria-hidden />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full bg-navy-light" />
              ))}
            </div>
          ) : regList.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <Inbox className="size-10 text-muted-foreground/60" aria-hidden />
              <p className="text-sm text-muted-foreground">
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
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Reference
                  </TableHead>
                  <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Name
                  </TableHead>
                  <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase sm:table-cell">
                    Team
                  </TableHead>
                  <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase md:table-cell">
                    Track
                  </TableHead>
                  <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.map((r) => (
                  <TableRow
                    key={r.id}
                    onClick={() => navigate("admin", "registrations")}
                    className="cursor-pointer border-white/10 hover:bg-navy-light/50"
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {r.reference}
                    </TableCell>
                    <TableCell className="font-medium text-ivory">{r.name}</TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {r.teamName}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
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
                      <Badge variant="outline" className={STATUS_META[r.status].badgeClass}>
                        {STATUS_META[r.status].label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
