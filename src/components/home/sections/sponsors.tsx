"use client";

import { sponsors } from "@/lib/content/event-data";
import { Eyebrow, Section, SectionContainer, SlideIn } from "../shared";

/**
 * PARTNERS — "Backed by the institute."
 * Two counter-scrolling rows of liquid-glass accreditation badges —
 * pure CSS motion, duplicated halves for seamless loops.
 */
export function Sponsors() {
  const mid = Math.ceil(sponsors.length / 2);
  const rows = [sponsors.slice(0, mid), sponsors.slice(mid)];

  return (
    <Section id="sponsors" labelledBy="sponsors-title" className="overflow-hidden">
      <SectionContainer>
        <SlideIn direction="up">
          <Eyebrow index="06" label="Partners" />
          <h2
            id="sponsors-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl"
          >
            BACKED BY THE
            <br />
            <span className="text-gradient-brand">INSTITUTE.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/60">
            Institutions, councils and communities that make InnovateX 6.0 possible.
          </p>
        </SlideIn>
      </SectionContainer>

      <div className="mt-12 space-y-4" aria-label="Partners and accreditations">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="edge-fade-x overflow-hidden">
            <div
              className={rowIdx === 0 ? "marquee-track" : "marquee-track-reverse"}
              style={{ animationDuration: rowIdx === 0 ? "36s" : "42s" }}
            >
              {[0, 1].map((half) => (
                <div key={half} className="flex shrink-0 items-stretch gap-4 pe-4" aria-hidden={half === 1}>
                  {row.map((sponsor) => (
                    <div
                      key={`${half}-${sponsor.id}`}
                      className="glass-lg group w-64 shrink-0 rounded-3xl p-5 text-center transition duration-300 hover:-translate-y-1"
                    >
                      <p className="text-gradient-brand font-display text-2xl font-black">
                        {sponsor.name}
                      </p>
                      <p className="mt-2 font-hud text-[9px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-ivory/50">
                        {sponsor.category}
                      </p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
