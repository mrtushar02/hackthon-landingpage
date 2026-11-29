"use client";

import { welcomeCards } from "@/lib/content/event-data";
import { Reveal, Section, SectionContainer, SectionHeader } from "../shared";

/**
 * EVENT / WHY — "Beyond a hackathon". A restrained bento grid of the four
 * welcome cards: cinematic image top, muted overlay, title, one sentence.
 */
export function EventWhy() {
  return (
    <Section id="event" labelledBy="event-title" className="overflow-hidden bg-gradient-to-b from-midnight via-navy/40 to-midnight">
      <div
        aria-hidden
        className="ambient-orb left-[-12%] top-[8%] h-[420px] w-[420px] bg-electric-purple/35"
      />
      <div
        aria-hidden
        className="ambient-orb bottom-[4%] right-[-10%] h-[380px] w-[380px] bg-neon-pink/25"
      />

      <SectionContainer>
        <SectionHeader
          id="event-title"
          pill="The Event"
          title={
            <>
              Beyond a <span className="text-gradient-brand">hackathon</span>
            </>
          }
          description="Four reasons builders keep coming back to INNOVATEX — each one a chapter of the weekend."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {welcomeCards.map((card, i) => (
            <Reveal
              key={card.id}
              delay={i * 0.08}
              className={
                i % 2 === 0
                  ? "sm:col-span-1 lg:col-span-4"
                  : "sm:col-span-1 lg:col-span-2"
              }
            >
              <article className="glass glass-sheen group h-full overflow-hidden rounded-3xl">
                <div className="relative h-44 overflow-hidden sm:h-52">
                  <img
                    src={card.image}
                    alt={`${card.title} — INNOVATEX 6.0 illustration`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    draggable={false}
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/25 to-transparent"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: card.accent }}
                    />
                    <h3 className="font-display text-lg font-bold tracking-wide text-ivory">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ivory/65">
                    {card.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
