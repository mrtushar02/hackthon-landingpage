"use client";

import { useState } from "react";
import { tracks } from "@/lib/content/event-data";
import { Crown, Inbox, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "../page-header";
import { RegistrationDetailDialog } from "../registration-detail-dialog";
import { useRegistrationsData } from "../hooks";
import { STATUS_META, trackAccent, trackTitle } from "../utils";

/**
 * Read-only teams view — derived from registrations, grouped by track.
 * Clicking a team opens the shared registration detail dialog.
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
          className="flex flex-col gap-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          {error}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void reload()}
            className="w-fit border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200"
          >
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-xl bg-navy-light" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <Card className="border-white/10 bg-navy">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-navy-light">
              <Inbox className="size-6 text-muted-foreground" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ivory">No teams yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                No registrations yet — share the register link and teams will appear here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {groups.map(({ track, teams }) => (
            <section key={track.id} aria-label={`${track.title} teams`}>
              <div className="mb-3 flex items-center gap-3">
                <span
                  className="inline-block size-2.5 rounded-full"
                  style={{ backgroundColor: track.accent }}
                  aria-hidden
                />
                <h2 className="font-display text-lg font-semibold text-ivory">
                  {track.title}
                </h2>
                <Badge
                  variant="outline"
                  className="border-white/15 bg-white/5 font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase"
                >
                  {teams.length} {teams.length === 1 ? "team" : "teams"}
                </Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {teams.map((team) => {
                  const leader = team.members.find((m) => m.isLeader);
                  const others = team.members.filter((m) => !m.isLeader);
                  return (
                    <Card
                      key={team.id}
                      className="group cursor-pointer border-white/10 bg-navy p-4 transition-colors hover:border-white/25 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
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
                          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                            {team.reference}
                          </p>
                        </div>
                        <Badge variant="outline" className={STATUS_META[team.status].badgeClass}>
                          {STATUS_META[team.status].label}
                        </Badge>
                      </div>

                      <div className="mt-4 space-y-2">
                        {leader ? (
                          <p className="flex items-center gap-2 text-sm text-ivory">
                            <Crown className="size-3.5 shrink-0 text-sunset-orange" aria-hidden />
                            {leader.name}
                            <span className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                              Leader
                            </span>
                          </p>
                        ) : null}
                        {others.length > 0 ? (
                          <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="size-3.5 shrink-0" aria-hidden />
                            <span className="truncate">
                              {others.map((m) => m.name).join(", ")}
                            </span>
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="flex items-center gap-2 text-xs text-muted-foreground">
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
                          className="text-cyan-brand hover:bg-cyan-400/10 hover:text-cyan-300"
                        >
                          View team
                        </Button>
                      </div>
                    </Card>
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
