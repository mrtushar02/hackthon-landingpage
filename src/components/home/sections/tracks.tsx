"use client";

import { ArrowUpRight, BrainCircuit, Globe, Leaf, Rocket, type LucideIcon } from "lucide-react";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import {
  Eyebrow,
  PillPrimary,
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
 * 03 / THE CHALLENGE — sticky editorial column on the left; track rows on
 * the right glide in alternately from each side over a dim build-room
 * backdrop. Each row carries an accent icon tile and a hover slide cue.
 */
export function Tracks() {
  return (
    <Section id="tracks" labelledBy="tracks-title" className="overflow-hidden bg-dusk/40">
      <SectionBackdrop src="/images/card-technology.webp" opacity={0.16} />

      <SectionContainer className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left — sticky intro column */}
          <SlideIn direction="left" className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <Eyebrow index="03" label="The Challenge" />
            <h2
              id="tracks-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              THINK BIG.
              <br />
              <span className="text-gradient-brand">BUILD REAL.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ivory/65">
              Pick a lane with your crew. Official challenge statements drop at the opening
              ceremony.
            </p>
            <div className="mt-8">
              <PillPrimary onClick={() => navigate("register")}>Register your crew</PillPrimary>
            </div>
          </SlideIn>

          {/* Right — track index */}
          <div className="lg:col-span-7">
            <ul>
              {tracks.map((track, i) => {
                const Icon = TRACK_ICONS[track.id] ?? Rocket;
                return (
                  <SlideIn
                    key={track.id}
                    direction={i % 2 === 0 ? "left" : "right"}
                    delay={0.05 * i}
                    distance={64}
                  >
                    <li className="group relative flex items-center gap-4 border-b border-ivory/10 py-6 first:border-t sm:gap-5">
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-gradient-to-b from-gta-orange to-neon-pink transition-transform duration-500 group-hover:scale-y-100"
                      />
                      <span
                        className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105"
                        style={{ color: track.accent }}
                      >
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span
                        className="hidden font-hud text-sm font-semibold sm:block"
                        style={{ color: track.accent }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-black uppercase tracking-tight text-ivory/85 transition group-hover:text-ivory sm:text-2xl">
                          {track.title}
                        </h3>
                        <p className="mt-1 text-sm text-ivory/50 transition group-hover:text-ivory/70">
                          {track.description}
                        </p>
                      </div>
                      <ArrowUpRight
                        aria-hidden
                        className="ml-auto size-5 shrink-0 -translate-x-1 translate-y-1 text-ivory/30 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-ivory/80 group-hover:opacity-100"
                      />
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
