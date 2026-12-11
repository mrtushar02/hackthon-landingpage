"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Inbox,
  Megaphone,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import { useSiteState } from "@/lib/live/site-state-context";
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

export function OverviewTab() {
  const { state } = useSiteState();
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

  const loading = statsLoading || regsLoading;
  const error = statsError ?? regsError ?? annError;
  const regList = registrations ?? [];

  const totalRegs = stats?.totalRegistrations ?? regList.length;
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
  const unlockedPs = state?.config.problemStatementsUnlocked ?? false;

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
        description="Live operational snapshot of INNOVATEX 6.0 — registrations, track breakdown, and instant controls."
        actions={
          <button
            type="button"
            className="gd-secondary"
            onClick={() => void Promise.all([reloadStats(), reloadRegs(), reloadAnns()])}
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
        {/* Hero summary panel (matches GlassyDashboard gd-balance) */}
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
            <span>
              · Vault {unlockedPs ? "unlocked" : "locked"}
            </span>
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

          <div className="gd-streams" aria-label="Registration breakdown">
            <div>
              <span>Pending</span>
              <strong>{pendingRegs}</strong>
            </div>
            <div>
              <span>Approved</span>
              <strong>{approvedTeams}</strong>
            </div>
            <div>
              <span>Notices</span>
              <strong>{activeAnnouncements}</strong>
            </div>
          </div>
        </GdPanel>

        {/* 2x2 Bento KPI grid */}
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
            detail="needs organizer action"
            tone={pendingRegs > 0 ? "coral" : undefined}
          />
          <GdMetric
            title="Active notices"
            icon={<Megaphone />}
            value={activeAnnouncements}
            detail="published live"
          />
          <GdMetric
            title="Schedule phases"
            icon={<CalendarDays />}
            value={upcomingActivities}
            detail="upcoming milestones"
          />
        </div>

        {/* Stacked track chart */}
        <GdPanel
          title="Registrations per track"
          subtitle="Approved vs pending & other across tracks"
          className="gd-command-chart"
        >
          <GdStackChart
            items={stackItems}
            labels={["Approved", "Pending"]}
            tones={["ink", "teal"]}
            title="Registrations by track"
          />
        </GdPanel>

        {/* Left column capacity & quick approvals */}
        <div className="gd-command-side">
          <GdPanel title="Review progress" className="gd-capacity">
            <div
              className="gd-capacity-track"
              role="meter"
              aria-label="Approved registrations ratio"
              aria-valuenow={approvedTeams}
              aria-valuemin={0}
              aria-valuemax={Math.max(totalRegs, 1)}
            >
              <span
                className="gd-fill"
                style={{ width: `${totalRegs > 0 ? (approvedTeams / totalRegs) * 100 : 0}%` }}
              />
            </div>
            <div className="gd-capacity-label">
              <span>
                <strong>{approvedTeams}</strong> approved
              </span>
              <span>{totalRegs} total teams</span>
            </div>
          </GdPanel>

          <GdPanel
            title="Approvals & Results"
            subtitle="Jump to team review or declare winners"
            className="gd-approvals"
          >
            <div className="gd-approval-content">
              <span className="gd-list-icon">
                <ShieldCheck aria-hidden="true" />
              </span>
              <div>
                <strong>{pendingRegs > 0 ? `${pendingRegs} teams awaiting review` : "Queue is clear"}</strong>
                <small>
                  Results status: {state?.config.resultsStatus ?? "pre-event"}
                </small>
              </div>
              <button
                type="button"
                className="gd-icon-button"
                aria-label="Open Results & Winners"
                onClick={() => navigate("admin", "results")}
              >
                <ArrowUpRight aria-hidden="true" />
              </button>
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
