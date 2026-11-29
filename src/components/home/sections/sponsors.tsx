"use client";

import { sponsors } from "@/lib/content/event-data";
import { Eyebrow, Reveal, Section, SectionContainer } from "../shared";

/**
 * PARTNERS — a single row of glass badges lifting on hover;
 * institute names set in display gradient, categories in HUD caps.
 */
export function Sponsors() {
  return (
    <Section id="sponsors" labelledBy="sponsors-title">
      <SectionContainer>
        <Reveal>
          <Eyebrow index="08" label="Partners" />
          <h2
            id="sponsors-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl"
          >
            BACKED BY THE
            <br />
            <span className="text-gradient-brand">INSTITUTE.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/65">
            Accreditations, communities and partners standing behind InnovateX 6.0.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {sponsors.map((sponsor, i) => (
            <Reveal key={sponsor.id} delay={i * 0.06} className="h-full">
              <div className="glass-lg group h-full rounded-3xl p-5 text-center transition duration-300 hover:-translate-y-1">
                <p className="text-gradient-brand font-display text-2xl font-black">
                  {sponsor.name}
                </p>
                <p className="mt-2 font-hud text-[9px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-ivory/50">
                  {sponsor.category}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
