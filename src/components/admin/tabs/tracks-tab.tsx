"use client";

import { useState } from "react";
import type { EventTrack } from "@/lib/content/event-data";
import { tracks } from "@/lib/content/event-data";
import { Info } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "../page-header";
import { trackShortLabel } from "../utils";

function TrackRow({
  track,
  active,
  onToggle,
}: {
  track: EventTrack;
  active: boolean;
  onToggle: (value: boolean) => void;
}) {
  return (
    <TableRow className="border-white/5 transition-colors hover:bg-white/[0.03]">
      <TableCell className="pl-4">
        <div className="flex items-center gap-3">
          <span
            className="glass-chip flex size-8 shrink-0 items-center justify-center rounded-lg font-hud text-[10px] font-semibold tracking-wider uppercase"
            style={{ color: track.accent }}
            aria-hidden
          >
            {trackShortLabel(track.id).slice(0, 2)}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-ivory">{track.title}</p>
            <p className="max-w-md truncate text-xs text-ivory/60">
              {track.description}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden text-ivory/60 sm:table-cell">
        {track.problemStatements.length} problem
        {track.problemStatements.length === 1 ? "" : "s"}
      </TableCell>
      <TableCell className="hidden text-ivory/60 lg:table-cell">
        {track.eligibility}
      </TableCell>
      <TableCell>
        {active ? (
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-emerald-300 uppercase">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
            Active
          </span>
        ) : (
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-slate-300 uppercase">
            <span className="size-1.5 rounded-full bg-slate-400" aria-hidden />
            Inactive
          </span>
        )}
      </TableCell>
      <TableCell className="pr-4 text-right">
        <Switch
          checked={active}
          onCheckedChange={onToggle}
          aria-label={`${active ? "Deactivate" : "Activate"} track ${track.title}`}
        />
      </TableCell>
    </TableRow>
  );
}

export function TracksTab() {
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(tracks.map((t) => [t.id, t.active]))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Tracks"
        description="The six competition tracks of INNOVATEX 6.0. Toggle availability below — changes are local to this session."
      />

      <div className="glass overflow-hidden rounded-2xl">
        <Table>
          <TableHeader className="bg-white/[0.03]">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="pl-4 font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                Track
              </TableHead>
              <TableHead className="hidden font-hud text-[11px] tracking-wider text-ivory/60 uppercase sm:table-cell">
                Problem statements
              </TableHead>
              <TableHead className="hidden font-hud text-[11px] tracking-wider text-ivory/60 uppercase lg:table-cell">
                Eligibility
              </TableHead>
              <TableHead className="font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                Status
              </TableHead>
              <TableHead className="pr-4 text-right font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                Active
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                active={activeMap[track.id] ?? track.active}
                onToggle={(value) =>
                  setActiveMap((prev) => ({ ...prev, [track.id]: value }))
                }
              />
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="glass-chip flex items-start gap-2 rounded-xl px-4 py-3 text-sm text-ivory/60">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Track availability toggles are stored in local UI state for this preview. Full track
          editing arrives with backend integration.
        </p>
      </div>
    </div>
  );
}
