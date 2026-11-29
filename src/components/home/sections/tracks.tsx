"use client";

import { BrainCircuit, CalendarClock, Globe, Leaf, Lock, Rocket, type LucideIcon } from "lucide-react";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import {
  Eyebrow,
  PillPrimary,
  Reveal3D,
  Section,
  SectionBackdrop,
  SectionContainer,
  SlideIn,
} from "../shared";

const TRACK_ICONS: Record<string, LucideIcon> = {
  "technology-ai": BrainCircuit,
  "sustainable-futures": Leaf,
  "digital-experiences": Globe,
  "open-innovation": Rocket,
};

/**
 * 03 / PROBLEM STATEMENT — "Statements drop at the ceremony."
 * Coming-soon vault: the left column stamps a pulsing COMING SOON seal
 * with the unlock date, while the four track bays sit locked on the
 * right — accent icon tiles, redacted statement lines and a LOCKED
 * chip that glows on hover. Rows glide in alternately from each side.
 */
export function Tracks() {
  return (
    <Section id="tracks" labelledBy="tracks-title" className="overflow-hidden bg-dusk/40">
      <SectionBackdrop src="/images/card-technology.webp" opacity={0.16} />

      <SectionContainer className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left — sticky intro column with the coming-soon seal */}
          <SlideIn direction="left" className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <Eyebrow index="03" label="Problem Statement" />
            <h2
              id="tracks-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              PROBLEM
              <br />
              STATEMENTS
              <br />
              <span className="text-gradient-brand">INCOMING.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ivory/65">
              Every track gets its official challenge statement at the opening ceremony.
              Until then — pick your crew, scope your stack and sharpen your pitch.
            </p>

            {/* Coming-soon seal */}
            <Reveal3D delay={0.18} className="mt-8 max-w-md">
              <div className="glass-lg glass-sheen rounded-3xl p-5">
              <div className="flex items-center gap-4">
                <span className="relative flex size-12 shrink-0 items-center justify-center">
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-gta-pink/25 motion-safe:animate-ping"
                  />
                  <span className="glass-chip relative flex size-12 items-center justify-center rounded-full text-gta-pink">
                    <Lock className="size-5" aria-hidden />
                  </span>
                </span>
                <div>
                  <p className="font-hud text-sm font-black uppercase tracking-[0.3em] text-gta-pink">
                    Coming soon
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-ivory/70">
                    <CalendarClock className="size-4 shrink-0 text-sunset-orange" aria-hidden />
                    Unlocks 13 March 2027 · Opening ceremony
                  </p>
                </div>
              </div>
              <div
                aria-hidden
                className="mt-4 h-px w-full bg-gradient-to-r from-gta-pink/60 via-sunset-orange/40 to-transparent"
              />
              <p className="mt-3 font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/45">
                Statements for all four tracks · Released live on stage
              </p>
              </div>
            </Reveal3D>

            <div className="mt-8">
              <PillPrimary onClick={() => navigate("register")}>Register your crew</PillPrimary>
            </div>
          </SlideIn>

          {/* Right — locked track bays */}
          <div className="lg:col-span-7">
            <ul>
              {tracks.map((track, i) => {
                const Icon = TRACK_ICONS[track.id] ?? Rocket;
                const fromLeft = i % 2 === 0;
                return (
                  <SlideIn
                    key={track.id}
                    direction={fromLeft ? "left" : "right"}
                    delay={0.05 * i}
                    distance={64}
                  >
                    <li className="group relative flex items-center gap-4 border-b border-ivory/10 py-6 first:border-t sm:gap-5">
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-gradient-to-b from-gta-orange to-neon-pink transition-transform duration-500 group-hover:scale-y-100"
                      />
                      <span
                        className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl opacity-80 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                        style={{ color: track.accent }}
                      >
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span
                        className="num-outline hidden font-display text-sm font-black sm:block"
                        aria-hidden
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-black uppercase tracking-tight text-ivory/85 transition group-hover:text-ivory sm:text-2xl">
                          {track.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-2 text-sm text-ivory/45 transition group-hover:text-ivory/65">
                          <span
                            aria-hidden
                            className="inline-block h-3.5 w-24 rounded-sm bg-ivory/10 group-hover:bg-ivory/15"
                          />
                          statement sealed
                        </p>
                      </div>
                      <span className="glass-chip ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-hud text-[9px] font-bold uppercase tracking-[0.24em] text-ivory/60 transition duration-300 group-hover:border-gta-pink/40 group-hover:text-gta-pink">
                        <Lock className="size-3" aria-hidden />
                        Locked
                      </span>
                    </li>
                  </SlideIn>
                );
              })}
            </ul>

            <p className="mt-6 font-hud text-[10px] uppercase tracking-[0.28em] text-ivory/40">
              Teams of 2–5 · Open to all departments · ₹500 per team
            </p>
          </div>
        </div>
      </SectionContainer>
    </Section>
  );
}
