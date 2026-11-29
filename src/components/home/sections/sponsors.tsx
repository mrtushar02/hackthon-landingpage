"use client";

import { sponsors } from "@/lib/content/event-data";
import { Reveal, Section, SectionContainer, SectionHeader } from "../shared";

/**
 * SPONSORS — "Backed by believers". Placeholder partner slots until
 * the sponsorship lineup is announced.
 */
export function Sponsors() {
  return (
    <Section id="sponsors" labelledBy="sponsors-title" className="bg-navy/30">
      <SectionContainer>
        <SectionHeader
          id="sponsors-title"
          pill="Partners"
          title={
            <>
              Backed by <span className="text-gradient-brand">believers</span>
            </>
          }
          description="The organizations putting INNOVATEX 6.0 on the map. The lineup is announced soon."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((sponsor, i) => (
            <Reveal key={sponsor.id} delay={i * 0.06} className="h-full">
              <article className="glass flex h-full flex-col rounded-2xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold tracking-tight text-ivory">
                    {sponsor.name}
                  </h3>
                  <span className="glass-chip shrink-0 rounded-full px-3 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory/60">
                    {sponsor.category}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ivory/60">
                  {sponsor.description}
                </p>
                <p className="mt-auto pt-5 font-hud text-[10px] font-semibold uppercase tracking-[0.28em] text-ivory/40">
                  Announcement soon
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
