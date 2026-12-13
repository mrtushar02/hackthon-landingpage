"use client";

import { CalendarDays, MapPin, Sparkles, Ticket, Timer, Trophy, Users, type LucideIcon } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { FlipCountdown } from "@/components/ui/flip-countdown";
import {
  Eyebrow,
  Reveal3D,
  Section,
  SectionContainer,
  SlideIn,
} from "../shared";

const FACT_ICON_MAP: Record<string, LucideIcon> = {
  timer: Timer,
  calendar: CalendarDays,
  "map-pin": MapPin,
  users: Users,
  ticket: Ticket,
  trophy: Trophy,
  sparkles: Sparkles,
};

/**
 * 01 / THE EXPERIENCE — "More than a hackathon."
 */
export function EventWhy() {
  const { state } = useSiteState();
  const config = state?.config;
  const exp = config?.siteContent?.experience ?? DEFAULT_SITE_CONTENT.experience;
  const datesRevealed = config?.datesRevealed ?? true;
  const liveDates = config?.dates ?? "13 – 14 March 2027";
  const venueLabel = config?.eventSettings?.venue || exp.venueBadge;

  const facts = exp.facts.map((fact) => {
    if (fact.id === "fact-dates" && !datesRevealed) {
      return { ...fact, value: "To be announced" };
    }
    if (fact.id === "fact-dates" && fact.value === "13 – 14 March 2027") {
      return { ...fact, value: liveDates };
    }
    return fact;
  });

  return (
    <Section id="event" labelledBy="event-title" className="overflow-hidden">
      <SectionContainer className="relative z-10">
        {/* Statement row */}
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <SlideIn direction="left" className="lg:col-span-7">
            <Eyebrow index="01" label={exp.eyebrow} />
            <h2
              id="event-title"
              className="mt-5 font-display text-[2.6rem] font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              {exp.headingLine1}
              <br />
              <span className="text-gradient-brand">{exp.headingLine2}</span>
            </h2>
          </SlideIn>

          <SlideIn direction="right" delay={0.12} className="lg:col-span-5">
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                {venueLabel}
              </span>
            </div>
          </SlideIn>
        </div>

        <Reveal3D delay={0.1} className="uiverse-fact-container mt-12">
          <div className="solid-card uiverse-fact-card rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="uiverse-fact-inner-text font-hud text-[10px] font-semibold uppercase tracking-[0.3em]">
                THE FACT SHEET
              </span>
              <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-sunset-orange">
                {config?.registrationOpen ?? eventConfig.registrationOpen
                  ? "REGISTRATION OPEN"
                  : "REGISTRATION CLOSED"}
              </span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {facts.map((fact, i) => {
                const Icon = FACT_ICON_MAP[fact.icon] ?? Sparkles;
                return (
                  <SlideIn
                    key={fact.id}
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
                  {exp.countdownLabel}
                </span>
                <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
                  {exp.openingLine}
                </span>
              </div>
              {datesRevealed ? (
                <FlipCountdown className="mt-6" />
              ) : (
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
