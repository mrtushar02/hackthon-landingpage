"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Globe2,
  Inbox,
  Lock,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import type { RegistrationStatus } from "@/lib/contracts";
import { PageHeader } from "../page-header";
import { RegistrationDetailDialog } from "../registration-detail-dialog";
import { useAdminStats, useAnnouncementsData, useRegistrationsData } from "../hooks";
import {
  GdCounter,
  GdMetric,
  GdPanel,
  GdStackChart,
  GdStatusBadge,
} from "../glass-primitives";
import {
  apiFetch,
  errorMessage,
  formatDate,
  STATUS_META,
  STATUS_ORDER,
  trackShortLabel,
  trackTitle,
} from "../utils";

function statusTone(status: RegistrationStatus): "teal" | "coral" | "ochre" | "ink" {
  if (status === "APPROVED") return "teal";
  if (status === "REJECTED" || status === "SUBMITTED") return "coral";
  if (status === "UNDER_REVIEW") return "ochre";
  return "ink";
}

function ShortcutRow({
  icon: Icon,
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  icon: typeof Globe2;
  label: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="glass-chip flex size-8 shrink-0 items-center justify-center rounded-lg text-cyan-brand">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-ivory">{label}</p>
          <p className="truncate text-[11px] text-ivory/60">{hint}</p>
        </div>
      </div>
      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-label={label}
      />
    </div>
  );
}

export function OverviewTab() {
  const { state, refresh: refreshSite } = useSiteState();
  const {
    stats,
    loading: statsLoading,
    error: statsError,
    reload: reloadStats,
  } = useAdminStats();
  const {
    registrations,
    loading: regsLoading,
    error: regsError,
    reload: reloadRegs,
    setStatus,
    remove,
  } = useRegistrationsData();
  const { announcements, error: annError, reload: reloadAnns } = useAnnouncementsData();

  const [activitySearch, setActivitySearch] = useState("");
  const [activityStatus, setActivityStatus] = useState<"ALL" | RegistrationStatus>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);

  const loading = statsLoading || regsLoading;
  const error = statsError ?? regsError ?? annError;
  const regList = registrations ?? [];

  const totalRegs = stats?.totalRegistrations ?? regList.length;
  const totalParticipants = regList.reduce(
    (sum, r) => sum + Math.max(1, r.members.length),
    0
  );
  const pendingRegs =
    stats?.pendingRegistrations ??
    regList.filter((r) => r.status === "SUBMITTED" || r.status === "UNDER_REVIEW").length;
  const approvedTeams =
    stats?.approvedTeams ?? regList.filter((r) => r.status === "APPROVED").length;
  const activeAnnouncements =
    stats?.activeAnnouncements ?? (announcements ?? []).filter((a) => a.published).length;
  const upcomingActivities =
    stats?.upcomingActivities ?? (state?.config.schedule.length ?? 6);
  const approvalPct = totalRegs > 0 ? Math.round((approvedTeams / totalRegs) * 100) : 0;

  const registrationOpen = state?.config.registrationOpen ?? true;
  const bannerActive = state?.config.bannerActive ?? false;
  const unlockedPs = state?.config.problemStatementsUnlocked ?? false;
  const datesRevealed = state?.config.datesRevealed ?? true;
  const winnersPublished = state?.config.resultsStatus === "published";

  const activeTracksCount = tracks.filter(
    (t) => state?.config.trackAvailability[t.id] !== false
  ).length;
  const uploadedStatementsCount = tracks.reduce(
    (sum, t) => sum + (state?.config.problemStatements[t.id]?.length ?? 0),
    0
  );

  async function toggleShortcut(
    key: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    setTogglingKey(key);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      broadcastSiteChange();
      await refreshSite();
      toast.success(successMsg);
    } catch (err) {
      toast.error(errorMessage(err, "Could not apply live toggle."));
    } finally {
      setTogglingKey(null);
    }
  }

  const stackItems = tracks.map((track) => {
    const trackRegs = regList.filter((r) => r.trackId === track.id);
    const approved = trackRegs.filter((r) => r.status === "APPROVED").length;
    const other = trackRegs.length - approved;
    return {
      label: trackShortLabel(track.id),
      lower: approved,
      upper: other,
    };
  });

  const filteredActivity = regList
    .filter((r) => {
      if (activityStatus !== "ALL" && r.status !== activityStatus) return false;
      if (!activitySearch.trim()) return true;
      const q = activitySearch.toLowerCase();
      return [r.teamName, r.name, r.reference, trackTitle(r.trackId)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    })
    .slice(0, 6);

  const selected = regList.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Control panel"
        title="Command Center"
        description="Live operational snapshot of INNOVATEX 6.0 with instant public stage shortcuts."
        actions={
          <button
            type="button"
            className="gd-secondary"
            onClick={() => void Promise.all([reloadStats(), reloadRegs(), reloadAnns(), refreshSite()])}
          >
            <RefreshCw aria-hidden="true" />
            Refresh
          </button>
        }
      />

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-400/35 bg-red-400/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      ) : null}

      <div className="gd-command-grid">
        {/* Hero summary panel — distinct metrics with zero repetition */}
        <GdPanel
          title="Total registrations"
          className="gd-balance"
          action={
            <span className="gd-unit">
              {registrationOpen ? "WINDOW OPEN" : "WINDOW CLOSED"}
            </span>
          }
        >
          <div className="gd-balance-number">
            {loading ? "—" : <GdCounter value={totalRegs} />}
          </div>
          <div className="gd-balance-change">
            <span className="gd-delta" data-attention={!registrationOpen}>
              <ArrowUpRight aria-hidden="true" />
              {approvalPct}% approved
            </span>
            <span>· {totalParticipants} participants</span>
          </div>

          <div className="gd-balance-actions">
            <button
              type="button"
              className="gd-primary"
              onClick={() => navigate("admin", "registrations")}
            >
              Registrations <ArrowUpRight aria-hidden="true" />
            </button>
            <button
              type="button"
              className="gd-secondary"
              onClick={() => navigate("admin", "live")}
            >
              Live controls <ArrowRight aria-hidden="true" />
            </button>
          </div>

          <div className="gd-streams" aria-label="Event capacity breakdown">
            <div>
              <span>Total members</span>
              <strong>{totalParticipants}</strong>
            </div>
            <div>
              <span>Active tracks</span>
              <strong>
                {activeTracksCount}/{tracks.length}
              </strong>
            </div>
            <div>
              <span>Live notices</span>
              <strong>{activeAnnouncements}</strong>
            </div>
          </div>
        </GdPanel>

        {/* 2x2 Bento KPI grid — each tile represents a distinct domain */}
        <div className="gd-summary">
          <GdMetric
            title="Approved teams"
            icon={<CheckCircle2 />}
            value={approvedTeams}
            change={`${approvalPct}%`}
            detail="ready for check-in"
            tone="teal"
          />
          <GdMetric
            title="Pending review"
            icon={<Clock />}
            value={pendingRegs}
            change={pendingRegs > 0 ? `${pendingRegs} waiting` : undefined}
            detail="awaiting verification"
            tone={pendingRegs > 0 ? "coral" : undefined}
          />
          <GdMetric
            title="Schedule phases"
            icon={<CalendarDays />}
            value={upcomingActivities}
            detail="run-of-show items"
          />
          <GdMetric
            title="Statements"
            icon={<FileText />}
            value={uploadedStatementsCount}
            detail={unlockedPs ? "vault unlocked live" : "vault currently locked"}
          />
        </div>

        {/* Stacked track chart */}
        <GdPanel
          title="Registrations per track"
          subtitle="Approved vs pending across active tracks"
          className="gd-command-chart"
        >
          <GdStackChart
            items={stackItems}
            labels={["Approved", "Pending"]}
            tones={["ink", "teal"]}
            title="Registrations by track"
          />
        </GdPanel>

        {/* Left lower — Instant Shortcut Toggles */}
        <div className="gd-command-side">
          <GdPanel
            title="Quick site shortcuts"
            subtitle="One-click live controls synced across all visitors"
          >
            <div className="space-y-2.5">
              <ShortcutRow
                icon={Globe2}
                label="Registration window"
                hint={registrationOpen ? "Open — accepting teams" : "Closed — paused signups"}
                checked={registrationOpen}
                disabled={togglingKey === "reg"}
                onChange={(value) =>
                  void toggleShortcut(
                    "reg",
                    { registrationOpen: value },
                    value ? "Registrations opened live." : "Registrations closed live."
                  )
                }
              />
              <ShortcutRow
                icon={Sparkles}
                label="Coming soon banner"
                hint={bannerActive ? "Visible at top of hero" : "Hidden from public hero"}
                checked={bannerActive}
                disabled={togglingKey === "banner"}
                onChange={(value) =>
                  void toggleShortcut(
                    "banner",
                    { bannerActive: value },
                    value ? "Coming soon banner enabled." : "Coming soon banner hidden."
                  )
                }
              />
              <ShortcutRow
                icon={Lock}
                label="Problem statement release"
                hint={unlockedPs ? "Unlocked — visible publicly" : "Locked — sealed vault"}
                checked={unlockedPs}
                disabled={togglingKey === "ps"}
                onChange={(value) =>
                  void toggleShortcut(
                    "ps",
                    { problemStatementsUnlocked: value },
                    value ? "Problem statements unlocked live!" : "Problem statements locked."
                  )
                }
              />
              <ShortcutRow
                icon={CalendarDays}
                label="Date reveal"
                hint={datesRevealed ? `Showing ${state?.config.dates ?? "dates"}` : "Showing To be announced"}
                checked={datesRevealed}
                disabled={togglingKey === "dates"}
                onChange={(value) =>
                  void toggleShortcut(
                    "dates",
                    { datesRevealed: value },
                    value ? "Event dates revealed live." : "Event dates hidden."
                  )
                }
              />
              <ShortcutRow
                icon={Trophy}
                label="Winners reveal"
                hint={winnersPublished ? "Podium live & published" : `Status: ${state?.config.resultsStatus ?? "pre-event"}`}
                checked={winnersPublished}
                disabled={togglingKey === "winners"}
                onChange={(value) =>
                  void toggleShortcut(
                    "winners",
                    { resultsStatus: value ? "published" : "pre-event" },
                    value ? "Winners declared live on stage!" : "Winners stage locked."
                  )
                }
              />
            </div>
          </GdPanel>
        </div>

        {/* Recent registrations interactive activity table */}
        <GdPanel
          title="Recent registrations"
          className="gd-activity"
          action={
            <div className="gd-table-tools">
              <label className="gd-search">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search team or ref"
                  aria-label="Search recent registrations"
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                />
              </label>
              <Select
                value={activityStatus}
                onValueChange={(value) =>
                  setActivityStatus(value as "ALL" | RegistrationStatus)
                }
              >
                <SelectTrigger
                  aria-label="Filter recent registrations"
                  className="h-[34px] min-w-[140px] rounded-xl text-xs"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  {STATUS_ORDER.map((st) => (
                    <SelectItem key={st} value={st}>
                      {STATUS_META[st].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          }
        >
          {filteredActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
              <Inbox className="size-7 opacity-40" aria-hidden="true" />
              <p className="gd-empty">
                {regList.length === 0
                  ? "No registrations yet — share the register link."
                  : "No matching registrations."}
              </p>
            </div>
          ) : (
            <div className="gd-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Team</th>
                    <th scope="col">Leader</th>
                    <th scope="col">Track</th>
                    <th scope="col">Status</th>
                    <th scope="col">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredActivity.map((r) => (
                    <tr
                      key={r.id}
                      className="gd-table-row-btn"
                      onClick={() => setSelectedId(r.id)}
                    >
                      <td>
                        {r.teamName}{" "}
                        <span className="ml-1 font-mono text-[10px] opacity-60">
                          {r.reference}
                        </span>
                      </td>
                      <td>{r.name}</td>
                      <td>{trackShortLabel(r.trackId)}</td>
                      <td>
                        <GdStatusBadge
                          status={statusTone(r.status)}
                          label={STATUS_META[r.status].label}
                        />
                      </td>
                      <td>{formatDate(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GdPanel>
      </div>

      <RegistrationDetailDialog
        registration={selected}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        onStatusChange={setStatus}
        onDelete={remove}
      />
    </div>
  );
}
