"use client";

import { ArrowUpRight } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { Eyebrow, Parallax, Reveal, Section, SectionContainer } from "../shared";

/**
 * THE HOME BASE — campus photo panel with parallax and event fact chips
 * on the left, venue intro and map link on the right.
 * Fact chips pull from eventConfig where possible; the build-window chip
 * uses the fixed "30-HOUR BUILD" label.
 */
const FACT_CHIPS: string[] = [
  eventConfig.dates.toUpperCase().replace("MARCH", "MAR"),
  eventConfig.capacity.toUpperCase(),
  "30-HOUR BUILD",
  eventConfig.fee.toUpperCase(),
];

export function Giet() {
  return (
    <Section id="giet" labelledBy="giet-title" className="overflow-hidden">
      <SectionContainer>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left — parallax campus panel */}
          <Reveal className="lg:col-span-6">
            <Parallax amp={28}>
              <div className="glass-lg relative overflow-hidden rounded-[2rem] p-2">
                <div className="relative overflow-hidden rounded-[1.7rem]">
                  <img
                    src="/images/giet-campus.png"
                    alt="GIET campus at dusk"
                    className="h-[320px] w-full object-cover sm:h-[420px]"
                    loading="lazy"
                    draggable={false}
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-midnight/20"
                  />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                    {FACT_CHIPS.map((chip) => (
                      <span
                        key={chip}
                        className="glass-chip rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/85"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Parallax>
          </Reveal>

          {/* Right — venue intro */}
          <Reveal className="lg:col-span-6" delay={0.12}>
            <Eyebrow index="10" label="The Home Base" />
            <h2
              id="giet-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              MEET US AT
              <br />
              <span className="text-gradient-brand">GIET.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ivory/65">
              Gandhi Institute for Education and Technology, Baniatangi, Odisha — the real-world
              home of InnovateX 6.0.
            </p>
            <span className="glass-chip mt-6 inline-flex rounded-full px-4 py-2 font-hud text-[10px] font-semibold tracking-[0.26em] text-cyan-brand">
              BHUBANESWAR · ODISHA · INDIA
            </span>
            <div className="mt-8">
              <a
                href="https://www.google.com/maps/search/?api=1&query=GIET+Baniatangi"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 py-2 font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/70 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
              >
                <span className="border-b border-ivory/30 pb-1 transition group-hover:border-ivory/70">
                  Find the campus
                </span>
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </a>
            </div>
          </Reveal>
        </div>
      </SectionContainer>
    </Section>
  );
}
