"use client";

import { useState } from "react";
import { tracks } from "@/lib/content/event-data";
import { Crown, Inbox, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "../page-header";
import { RegistrationDetailDialog } from "../registration-detail-dialog";
import { useRegistrationsData } from "../hooks";
import { STATUS_META, trackAccent, trackTitle } from "../utils";

/**
 * Read-only teams view — derived from registrations, grouped by track.
 * Clicking a team opens the shared registration detail dialog.
 * PURE LIQUID GLASS surfaces.
 */
export function TeamsTab() {
  const { registrations, loading, error, reload, setStatus, remove } =
    useRegistrationsData();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = registrations ?? [];
  const selected = list.find((r) => r.id === selectedId) ?? null;

  const groups = tracks
    .map((track) => ({
      track,
      teams: list.filter((r) => r.trackId === track.id),
    }))
    .filter((g) => g.teams.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Participant management"
        title="Teams"
        description="Every registered team, grouped by competition track. Open a team to review members and status."
      />

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          {error}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void reload()}
            className="w-fit rounded-full border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200 dark:border-red-400/40 dark:bg-transparent dark:hover:bg-red-400/10"
          >
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-2xl bg-white/[0.06]" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="glass rounded-2xl">
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <span className="glass-chip flex size-12 items-center justify-center rounded-full">
              <Inbox className="size-6 text-ivory/50" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ivory">No teams yet</p>
              <p className="mt-1 text-sm text-ivory/60">
                No registrations yet — share the register link and teams will appear here.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map(({ track, teams }) => (
            <section
              key={track.id}
              aria-label={`${track.title} teams`}
              className="gd-panel"
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <span
                    className="inline-block size-2.5 rounded-full"
                    style={{ backgroundColor: track.accent }}
                    aria-hidden
                  />
                  <h2 className="font-display text-lg font-semibold text-ivory">
                    {track.title}
                  </h2>
                </div>
                <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/65 uppercase">
                  {teams.length} {teams.length === 1 ? "team" : "teams"}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {teams.map((team) => {
                  const leader = team.members.find((m) => m.isLeader);
                  const others = team.members.filter((m) => !m.isLeader);
                  return (
                    <div
                      key={team.id}
                      className="glass group cursor-pointer rounded-2xl p-4 transition-colors hover:bg-white/[0.09] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                      onClick={() => setSelectedId(team.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(team.id);
                        }
                      }}
                      aria-label={`Open team ${team.teamName}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-semibold text-ivory">
                            {team.teamName}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-ivory/60">
                            {team.reference}
                          </p>
                        </div>
                        <span className={STATUS_META[team.status].badgeClass}>
                          <span
                            className={`size-1.5 rounded-full ${STATUS_META[team.status].dotClass}`}
                            aria-hidden
                          />
                          {STATUS_META[team.status].label}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2">
                        {leader ? (
                          <p className="flex items-center gap-2 text-sm text-ivory">
                            <Crown className="size-3.5 shrink-0 text-sunset-orange" aria-hidden />
                            {leader.name}
                            <span className="font-hud text-[10px] tracking-[0.2em] text-ivory/55 uppercase">
                              Leader
                            </span>
                          </p>
                        ) : null}
                        {others.length > 0 ? (
                          <p className="flex items-center gap-2 text-sm text-ivory/60">
                            <Users className="size-3.5 shrink-0" aria-hidden />
                            <span className="truncate">
                              {others.map((m) => m.name).join(", ")}
                            </span>
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
                        <span className="flex items-center gap-2 text-xs text-ivory/60">
                          <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: trackAccent(team.trackId) }}
                            aria-hidden
                          />
                          {trackTitle(team.trackId)}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          tabIndex={-1}
                          className="text-cyan-brand hover:bg-cyan-400/10 hover:text-cyan-200 dark:hover:bg-cyan-400/10"
                        >
                          View team
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <RegistrationDetailDialog
        registration={selected}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        onStatusChange={setStatus}
        onDelete={async (id) => {
          const ok = await remove(id);
          if (ok) setSelectedId(null);
          return ok;
        }}
      />
    </div>
  );
}
