"use client";

import { sponsors } from "@/lib/content/event-data";
import { Eyebrow, Section, SectionBackdrop, SectionContainer, SlideIn } from "../shared";

/** Rotating accent for the badge top bars. */
const ACCENTS = ["#ff9b58", "#e15aa8", "#7fd4e0", "#8d47e8", "#7ef29d", "#ffc76b"];

/**
 * 06 / PARTNERS — "Backed by the institute."
 * The alliance wall over a faint GTA map canvas: two counter-scrolling
 * rows of liquid-glass accreditation badges with accent top bars —
 * pure CSS motion, duplicated halves for seamless loops.
 */
export function Sponsors() {
  const mid = Math.ceil(sponsors.length / 2);
  const rows = [sponsors.slice(0, mid), sponsors.slice(mid)];

  return (
    <Section id="sponsors" labelledBy="sponsors-title" className="overflow-hidden">
      <SectionBackdrop src="/images/map-bg.webp" opacity={0.14} />

      <SectionContainer className="relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SlideIn direction="left">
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

          <SlideIn direction="right" delay={0.1}>
            <div className="flex flex-wrap gap-2.5">
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                The alliance
              </span>
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-sunset-orange">
                {sponsors.length} partners
              </span>
            </div>
          </SlideIn>
        </div>
      </SectionContainer>

      <div className="relative z-10 mt-12 space-y-4" aria-label="Partners and accreditations">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="edge-fade-x overflow-hidden">
            <div
              className={rowIdx === 0 ? "marquee-track" : "marquee-track-reverse"}
              style={{ animationDuration: rowIdx === 0 ? "36s" : "42s" }}
            >
              {[0, 1].map((half) => (
                <div key={half} className="flex shrink-0 items-stretch gap-4 pe-4" aria-hidden={half === 1}>
                  {row.map((sponsor) => {
                    const accent = ACCENTS[sponsors.indexOf(sponsor) % ACCENTS.length];
                    return (
                      <div
                        key={`${half}-${sponsor.id}`}
                        className="glass-lg group relative w-64 shrink-0 overflow-hidden rounded-3xl p-5 pt-6 text-center transition duration-300 hover:-translate-y-1 hover:border-ivory/20"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-x-0 top-0 h-[3px] opacity-80 transition duration-500 group-hover:opacity-100"
                          style={{
                            background: `linear-gradient(90deg, ${accent}, transparent 85%)`,
                          }}
                        />
                        <p className="text-gradient-brand font-display text-2xl font-black">
                          {sponsor.name}
                        </p>
                        <p className="mt-2 font-hud text-[9px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-ivory/50">
                          {sponsor.category}
                        </p>
                        <span
                          aria-hidden
                          className="mx-auto mt-3 block h-0.5 w-8 rounded-full transition-all duration-500 group-hover:w-14"
                          style={{ backgroundColor: accent }}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
