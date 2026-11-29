"use client";

import { useState } from "react";
import type { EventTrack } from "@/lib/content/event-data";
import { tracks } from "@/lib/content/event-data";
import { CircleDot, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
    <TableRow className="border-white/10 hover:bg-navy-light/40">
      <TableCell className="pl-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 font-hud text-[10px] font-semibold tracking-wider uppercase"
            style={{ color: track.accent }}
            aria-hidden
          >
            {trackShortLabel(track.id).slice(0, 2)}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-ivory">{track.title}</p>
            <p className="max-w-md truncate text-xs text-muted-foreground">
              {track.description}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden text-muted-foreground sm:table-cell">
        {track.problemStatements.length} problem
        {track.problemStatements.length === 1 ? "" : "s"}
      </TableCell>
      <TableCell className="hidden text-muted-foreground lg:table-cell">
        {track.eligibility}
      </TableCell>
      <TableCell>
        {active ? (
          <Badge
            variant="outline"
            className="border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
          >
            <CircleDot className="size-3" aria-hidden />
            Active
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="border-slate-400/40 bg-slate-400/10 text-slate-300"
          >
            Inactive
          </Badge>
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

      <Card className="border-white/10 bg-navy py-0">
        <CardContent className="px-0 py-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="pl-4 font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                  Track
                </TableHead>
                <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase sm:table-cell">
                  Problem statements
                </TableHead>
                <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase lg:table-cell">
                  Eligibility
                </TableHead>
                <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                  Status
                </TableHead>
                <TableHead className="pr-4 text-right font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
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
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 rounded-lg border border-cyan-400/25 bg-cyan-400/5 px-4 py-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Track availability toggles are stored in local UI state for this preview. Full track
          editing arrives with backend integration.
        </p>
      </div>
    </div>
  );
}
