"use client";

import { useState } from "react";
import { tracks } from "@/lib/content/event-data";
import { Crown, Inbox, KeyRound, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "../page-header";
import { RegistrationDetailDialog } from "../registration-detail-dialog";
import { useRegistrationsData } from "../hooks";
import { STATUS_META, trackAccent, trackTitle } from "../utils";

/**
 * Teams view — derived from registrations, grouped by track.
 * Displays each team's leader and members in an explicit hierarchy tree,
 * plus quick access to team inspection and password recovery.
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
        description="Every registered team in roster hierarchy, grouped by competition track. Open a team to review details or reset credentials."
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
            className="w-fit rounded-full border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10"
          >
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-2xl bg-white/[0.06]" />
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
                  const leader = team.members.find((m) => m.isLeader) ?? team.members[0];
                  const others = team.members.filter((m) => m.id !== leader?.id);
                  return (
                    <article
                      key={team.id}
                      className="glass flex flex-col justify-between rounded-2xl p-4"
                    >
                      <div>
                        {/* Root team node */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-semibold text-ivory">
                              {team.teamName}
                            </p>
                            <p className="mt-0.5 font-mono text-xs text-ivory/60">
                              {team.reference} · {team.members.length}{" "}
                              {team.members.length === 1 ? "member" : "members"}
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

                        {/* Roster Hierarchy Tree */}
                        <div
                          className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                          aria-label={`${team.teamName} member hierarchy`}
                        >
                          {leader ? (
                            <div className="flex items-start gap-2.5">
                              <span className="glass-chip mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg text-sunset-orange">
                                <Crown className="size-3.5" aria-hidden />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-ivory">
                                  <span className="truncate">{leader.name}</span>
                                  <span className="glass-chip rounded px-1.5 py-0.5 font-hud text-[9px] font-bold tracking-[0.16em] text-sunset-orange uppercase">
                                    Leader
                                  </span>
                                </p>
                                <p className="truncate text-[11px] text-ivory/60">
                                  {leader.email}
                                </p>
                              </div>
                            </div>
                          ) : null}

                          {others.length > 0 ? (
                            <ul className="ml-3 space-y-2 border-l-2 border-white/15 pl-3 pt-1">
                              {others.map((member, idx) => (
                                <li key={member.id} className="relative flex items-start gap-2">
                                  <span className="glass-chip mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md text-ivory/65">
                                    <User className="size-3" aria-hidden />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="flex items-center gap-1.5 text-xs font-medium text-ivory">
                                      <span className="truncate">{member.name}</span>
                                      <span className="font-hud text-[9px] uppercase tracking-[0.14em] text-ivory/50">
                                        #{idx + 2}
                                      </span>
                                    </p>
                                    <p className="truncate text-[11px] text-ivory/55">
                                      {member.email}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="pl-8 text-[11px] text-ivory/50">Solo / single-leader entry</p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <span className="flex items-center gap-1.5 text-xs text-ivory/60">
                          <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: trackAccent(team.trackId) }}
                            aria-hidden
                          />
                          {trackTitle(team.trackId)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedId(team.id)}
                            className="h-7 rounded-full border-white/12 px-2.5 text-[11px] text-ivory/80"
                          >
                            <KeyRound className="size-3" aria-hidden />
                            Recover
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedId(team.id)}
                            className="h-7 rounded-full px-2.5 text-xs text-cyan-brand hover:bg-cyan-400/10"
                          >
                            View team
                          </Button>
                        </div>
                      </div>
                    </article>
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
