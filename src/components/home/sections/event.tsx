"use client";

import { CalendarDays, MapPin, Ticket, Timer, Trophy, Users, type LucideIcon } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { useSiteState } from "@/lib/live/site-state-context";
import { FlipCountdown } from "@/components/ui/flip-countdown";
import {
  Eyebrow,
  Reveal3D,
  Section,
  SectionContainer,
  SlideIn,
} from "../shared";

/** Hackathon fact sheet — the hard numbers of InnovateX 6.0. */
const FACTS: { icon: LucideIcon; label: string; value: string }[] = [
  { icon: Timer, label: "Format", value: eventConfig.mode },
  { icon: CalendarDays, label: "Dates", value: "13 – 14 March 2027" },
  { icon: MapPin, label: "Venue", value: "GIET Baniatangi, Odisha" },
  { icon: Users, label: "Team", value: eventConfig.teamSize },
  { icon: Ticket, label: "Entry", value: eventConfig.fee },
  { icon: Trophy, label: "Prize pool", value: eventConfig.prizePool },
];

function factsFor(dates: string, revealed: boolean) {
  return FACTS.map((fact) =>
    fact.label === "Dates" ? { ...fact, value: revealed ? dates : "To be announced" } : fact
  );
}

/**
 * 01 / THE EXPERIENCE — "More than a hackathon."
 * Four compact product-style cards in a single horizontal row (image on
 * top, details beneath), closed by a six-tile hackathon fact sheet.
 */
export function EventWhy() {
  const { state } = useSiteState();
  const config = state?.config;
  const facts = factsFor(config?.dates ?? FACTS[1].value, config?.datesRevealed ?? true);
  return (
    <Section id="event" labelledBy="event-title" className="overflow-hidden">

      <SectionContainer className="relative z-10">
        {/* Statement row */}
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <SlideIn direction="left" className="lg:col-span-7">
            <Eyebrow index="01" label="The Experience" />
            <h2
              id="event-title"
              className="mt-5 font-display text-[2.6rem] font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              MORE THAN A
              <br />
              <span className="text-gradient-brand">HACKATHON.</span>
            </h2>
          </SlideIn>

          <SlideIn direction="right" delay={0.12} className="lg:col-span-5">
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                {eventConfig.venue}
              </span>
            </div>
          </SlideIn>
        </div>

        {/* Fact sheet — the hackathon details */}
        {/* From Uiverse.io by solid-metal - https://uiverse.io/solid-metal/modern-lizard-75
            MIT License, Copyright (c) solid-metal (Anurag Vaibhav) */}
        <Reveal3D delay={0.1} className="uiverse-fact-container mt-12">
          <div className="solid-card uiverse-fact-card rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="uiverse-fact-inner-text font-hud text-[10px] font-semibold uppercase tracking-[0.3em]">
              THE FACT SHEET
            </span>
            <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-sunset-orange">
              {config?.registrationOpen ?? eventConfig.registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}
            </span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {facts.map((fact, i) => {
              const Icon = fact.icon;
              return (
                <SlideIn
                  key={fact.label}
                  direction={i % 2 === 0 ? "left" : "right"}
                  delay={0.05 * i}
                  distance={48}
                >
                  <div className="solid-card group h-full rounded-2xl p-4 transition duration-300 hover:-translate-y-1">
                    <span className="glass-chip flex size-9 items-center justify-center rounded-xl text-sunset-orange">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <p className="mt-3 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
                      {fact.label}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold leading-snug tracking-tight text-ivory">
                      {fact.value}
                    </p>
                  </div>
                </SlideIn>
              );
            })}
          </div>

          {/* Countdown to the opening */}
          <div className="mt-8 border-t border-ivory/10 pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
                THE COUNTDOWN BEGINS
              </span>
              <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
                13 MARCH 2027 · OPENING CEREMONY
              </span>
            </div>
            {config?.datesRevealed ?? true ? <FlipCountdown className="mt-6" /> : (
              <p className="mt-6 font-hud text-sm tracking-[0.2em] text-ivory/60 uppercase">
                Countdown revealed with the official dates
              </p>
            )}
          </div>
          </div>
        </Reveal3D>
      </SectionContainer>
    </Section>
  );
}
