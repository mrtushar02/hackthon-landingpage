"use client";

import { welcomeCards, eventConfig } from "@/lib/content/event-data";
import {
  Eyebrow,
  Section,
  SectionBackdrop,
  SectionContainer,
  SlideIn,
  TiltCard,
} from "../shared";

/**
 * 01 / THE EXPERIENCE — "More than a hackathon."
 * Tech-collage parallax backdrop; four liquid-glass tiles fly in
 * alternating from the left and right with a cinematic tilt-settle.
 */
export function EventWhy() {
  const facts = [eventConfig.mode.toUpperCase(), eventConfig.teamSize.toUpperCase(), eventConfig.fee.toUpperCase()];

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
            <div className="flex flex-col items-start gap-4 lg:items-end">
              {facts.map((fact) => (
                <span
                  key={fact}
                  className="glass-chip rounded-full px-4 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/80"
                >
                  {fact}
                </span>
              ))}
            </div>
          </SlideIn>
        </div>

        {/* Liquid glass tiles — alternating directional entrances */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {welcomeCards.map((card, i) => (
            <SlideIn
              key={card.id}
              direction={i % 2 === 0 ? "left" : "right"}
              delay={0.06 * i}
              tilt={i % 2 === 0 ? -1.4 : 1.4}
              className="h-full"
            >
              <TiltCard className="h-full">
                <article className="glass-lg glass-sheen group flex h-full flex-col overflow-hidden rounded-3xl">
                  <div className="relative h-36 overflow-hidden sm:h-40">
                    { }
                    <img
                      src={card.image}
                      alt={`${card.title} — InnovateX 6.0`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/20 to-transparent"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: card.accent }}
                      />
                      <h3 className="font-hud text-sm font-bold uppercase tracking-[0.22em] text-ivory">
                        {card.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ivory/60">
                      {card.description}
                    </p>
                  </div>
                </article>
              </TiltCard>
            </SlideIn>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
