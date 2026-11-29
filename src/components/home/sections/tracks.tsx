"use client";

import { useState } from "react";
import {
  ArrowRight,
  BrainCircuit,
  ChevronDown,
  Globe,
  HeartPulse,
  Landmark,
  Leaf,
  Rocket,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { tracks, type EventTrack } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader, accentVar, withAlpha } from "../shared";

const TRACK_ICONS: Record<string, LucideIcon> = {
  "brain-circuit": BrainCircuit,
  globe: Globe,
  "heart-pulse": HeartPulse,
  leaf: Leaf,
  landmark: Landmark,
  rocket: Rocket,
};

export function Tracks() {
  return (
    <section
      id="tracks"
      aria-labelledby="tracks-title"
      className="relative scroll-mt-24 border-y border-ivory/5 bg-navy/25 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-15%] top-[15%] h-[50vh] w-[45vw] rounded-full bg-electric-purple/12 blur-[160px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[45vh] w-[40vw] rounded-full bg-neon-pink/10 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            align="left"
            id="tracks-title"
            pill="TRACKS"
            title={
              <>
                Pick Your <span className="text-gradient-brand">Battleground</span>
              </>
            }
            description="Six tracks, one mission — ship something that matters. Every track is open to all participants."
          />
          <Reveal className="shrink-0">
            <Button
              onClick={() => navigate("register")}
              className="h-11 rounded-xl bg-gradient-to-r from-neon-pink to-electric-purple px-6 font-hud text-sm font-bold uppercase tracking-[0.2em] text-white glow-pink transition hover:scale-[1.02] hover:from-neon-pink hover:to-electric-purple"
            >
              Register for a track
              <ArrowRight className="size-4" />
            </Button>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tracks.map((track, i) => (
            <Reveal key={track.id} delay={(i % 3) * 0.07}>
              <TrackCard track={track} />
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/45">
          Problem statements may be refined by organizers before the event
        </p>
      </div>
    </section>
  );
}

function TrackCard({ track }: { track: EventTrack }) {
  const Icon = TRACK_ICONS[track.icon] ?? Rocket;
  const [open, setOpen] = useState(false);

  return (
    <article
      className="group flex h-full flex-col rounded-2xl border border-ivory/10 bg-navy/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[0_20px_60px_-20px_var(--accent)]"
      style={accentVar(track.accent)}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className="flex size-12 items-center justify-center rounded-xl border bg-ivory/5 transition group-hover:scale-105"
          style={{
            borderColor: withAlpha(track.accent, "55"),
            color: track.accent,
            boxShadow: `inset 0 0 20px ${withAlpha(track.accent, "22")}`,
          }}
        >
          <Icon className="size-6" aria-hidden />
        </span>
        {track.active ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7ef29d]/40 bg-[#7ef29d]/10 px-2.5 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7ef29d]">
            <span className="size-1.5 animate-pulse rounded-full bg-[#7ef29d]" aria-hidden />
            Active
          </span>
        ) : (
          <span className="rounded-full border border-ivory/20 px-2.5 py-1 font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            Closed
          </span>
        )}
      </div>

      <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-ivory">
        {track.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ivory/70">{track.description}</p>

      <Collapsible open={open} onOpenChange={setOpen} className="mt-4">
        <CollapsibleTrigger
          className="flex w-full items-center justify-between rounded-lg border border-ivory/10 bg-ivory/5 px-3 py-2 font-hud text-[11px] uppercase tracking-[0.25em] text-ivory/80 transition hover:bg-ivory/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
          aria-label={`${open ? "Hide" : "Show"} problem statements for ${track.title}`}
        >
          Problem statements
          <ChevronDown
            className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="scrollbar-cinematic mt-3 max-h-40 space-y-2 overflow-y-auto pr-1">
            {track.problemStatements.map((statement, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ivory/75">
                <span
                  className="mt-[7px] size-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: track.accent }}
                  aria-hidden
                />
                {statement}
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>

      <div className="mt-auto pt-5">
        <Separator className="bg-ivory/10" />
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-xs text-ivory/55">
            <Users className="size-3.5 text-cyan-brand" aria-hidden />
            {track.eligibility}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("register", undefined, { track: track.id })}
            aria-label={`Choose the ${track.title} track`}
            className="font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/80 hover:bg-ivory/5 hover:text-ivory"
          >
            Choose
            <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </div>
    </article>
  );
}
