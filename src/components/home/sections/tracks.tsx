"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit,
  ChevronDown,
  Globe,
  HeartPulse,
  Landmark,
  Leaf,
  Lightbulb,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import { tracks } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { EASE, Reveal, Section, SectionContainer, SectionHeader } from "../shared";

const TRACK_ICONS: Record<string, LucideIcon> = {
  "brain-circuit": BrainCircuit,
  globe: Globe,
  "heart-pulse": HeartPulse,
  leaf: Leaf,
  landmark: Landmark,
  rocket: Rocket,
};

function TrackCard({
  id,
  title,
  description,
  icon,
  accent,
  problemStatements,
  eligibility,
}: (typeof tracks)[number]) {
  const [open, setOpen] = useState(false);
  const Icon = TRACK_ICONS[icon] ?? Lightbulb;

  return (
    <article className="glass flex h-full flex-col rounded-3xl p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span
            className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ color: accent }}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-ivory">
            {title}
          </h3>
        </div>
        <span
          aria-hidden
          className="mt-1.5 size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: accent }}
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ivory/65">{description}</p>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`${id}-problems`}
          className="flex w-full items-center justify-between rounded-xl px-1 py-2 font-hud text-xs font-semibold uppercase tracking-[0.2em] text-ivory/60 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
        >
          Problem statements ({problemStatements.length})
          <ChevronDown
            className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={`${id}-problems`}
              key="problems"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="overflow-hidden"
            >
              <ul className="space-y-3 border-t border-ivory/10 pt-4">
                {problemStatements.map((ps) => (
                  <li key={ps} className="flex gap-3 text-sm leading-relaxed text-ivory/70">
                    <span
                      aria-hidden
                      className="mt-[7px] size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    {ps}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="mt-4 font-hud text-[10px] font-semibold uppercase tracking-[0.28em] text-ivory/40">
          {eligibility}
        </p>
      </div>
    </article>
  );
}

/**
 * PROBLEM STATEMENTS / TRACKS — six data-driven track cards with
 * expandable problem statements and a registration CTA.
 */
export function Tracks() {
  return (
    <Section id="tracks" labelledBy="tracks-title" className="bg-navy/30">
      <div
        aria-hidden
        className="ambient-orb right-[-10%] top-[16%] h-[400px] w-[400px] bg-electric-blue/25"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(242,240,234,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(242,240,234,0.035) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(70% 60% at 50% 40%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(70% 60% at 50% 40%, black 30%, transparent 100%)",
        }}
      />

      <SectionContainer>
        <SectionHeader
          id="tracks-title"
          pill="Problem Statements"
          title={
            <>
              Pick your <span className="text-gradient-brand">battlefield</span>
            </>
          }
          description="Six tracks, one event window. Choose where your team does its best work — every track is open to all participants."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track, i) => (
            <Reveal key={track.id} delay={i * 0.06} className="h-full">
              <TrackCard {...track} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12 text-center">
          <button
            type="button"
            onClick={() => navigate("register")}
            className="rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
          >
            Register your team
          </button>
        </Reveal>
      </SectionContainer>
    </Section>
  );
}
