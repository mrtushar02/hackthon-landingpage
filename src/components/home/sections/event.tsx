"use client";

import { CalendarDays, MapPin, Ticket, Timer, Trophy, Users, type LucideIcon } from "lucide-react";
import { welcomeCards, eventConfig } from "@/lib/content/event-data";
import {
  Eyebrow,
  Reveal3D,
  Section,
  SectionBackdrop,
  SectionContainer,
  SlideIn,
  TiltCard,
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

/**
 * 01 / THE EXPERIENCE — "More than a hackathon."
 * Asymmetric bento of liquid-glass photo tiles that zig-zag in from the
 * left and right, closed by a six-tile hackathon fact sheet.
 */
export function EventWhy() {
  return (
    <Section id="event" labelledBy="event-title" className="overflow-hidden">
      <SectionBackdrop src="/images/about-tech.webp" opacity={0.22} />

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
                {eventConfig.dates}
              </span>
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                {eventConfig.venue}
              </span>
            </div>
          </SlideIn>
        </div>

        {/* Bento — 7/5 zig-zag, alternating directional entrances */}
        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {welcomeCards.map((card, i) => {
            const wide = i === 0 || i === 3;
            const fromLeft = i === 0 || i === 2;
            return (
              <SlideIn
                key={card.id}
                direction={fromLeft ? "left" : "right"}
                delay={0.06 * i}
                distance={110}
                tilt={fromLeft ? -1.6 : 1.6}
                className={wide ? "lg:col-span-7" : "lg:col-span-5"}
              >
                <TiltCard className="h-full" max={5}>
                  <article className="glass-lg glass-sheen group relative h-full min-h-[300px] overflow-hidden rounded-[1.75rem] sm:min-h-[340px]">
                    <img
                      src={card.image}
                      alt={`${card.title} — InnovateX 6.0`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/25 to-navy/10"
                    />
                    <span
                      aria-hidden
                      className="num-outline absolute left-5 top-4 font-display text-5xl font-black"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                      style={{
                        background: `linear-gradient(90deg, ${card.accent}, transparent)`,
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: card.accent }}
                        />
                        <h3 className="font-hud text-sm font-bold uppercase tracking-[0.24em] text-ivory">
                          {card.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ivory/70">
                        {card.description}
                      </p>
                    </div>
                  </article>
                </TiltCard>
              </SlideIn>
            );
          })}
        </div>

        {/* Fact sheet — the hackathon details */}
        <Reveal3D delay={0.1}>
          <div className="glass-lg mt-12 rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/50">
              THE FACT SHEET
            </span>
            <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-sunset-orange">
              {eventConfig.registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}
            </span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {FACTS.map((fact, i) => {
              const Icon = fact.icon;
              return (
                <SlideIn
                  key={fact.label}
                  direction={i % 2 === 0 ? "left" : "right"}
                  delay={0.05 * i}
                  distance={48}
                >
                  <div className="glass group h-full rounded-2xl p-4 transition duration-300 hover:-translate-y-1">
                    <span className="glass-chip flex size-9 items-center justify-center rounded-xl text-sunset-orange">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <p className="mt-3 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/45">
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
          </div>
        </Reveal3D>
      </SectionContainer>
    </Section>
  );
}
