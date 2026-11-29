"use client";

import { ArrowUpRight } from "lucide-react";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import { Eyebrow, PillPrimary, Reveal, Section, SectionContainer } from "../shared";

/**
 * TRACKS — the challenge. Sticky editorial column on the left, an
 * index-style list of track rows on the right (rows, not cards).
 */
export function Tracks() {
  return (
    <Section id="tracks" labelledBy="tracks-title" className="overflow-hidden bg-dusk/40">
      {/* Ambient sunset light */}
      <div aria-hidden className="ambient-orb right-[-12%] top-[-14%] size-[420px] bg-gta-pink/20" />
      <div
        aria-hidden
        className="ambient-orb bottom-[-18%] left-[-10%] size-[380px] bg-electric-purple/25"
      />

      <SectionContainer>
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left — sticky intro column */}
          <Reveal className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <Eyebrow index="04" label="The Challenge" />
            <h2
              id="tracks-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              THINK BIG.
              <br />
              <span className="text-gradient-brand">BUILD REAL.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ivory/65">
              Bring your curiosity, your crew and your most ambitious idea. Official tracks and
              challenge statements will be announced here.
            </p>
            <div className="mt-8">
              <PillPrimary onClick={() => navigate("register")}>Get ready to register</PillPrimary>
            </div>
          </Reveal>

          {/* Right — track index */}
          <Reveal className="lg:col-span-7" delay={0.12}>
            <div className="flex items-center justify-between gap-4">
              <span className="font-hud text-[10px] uppercase tracking-[0.3em] text-ivory/45">
                INNOVATEX 6.0 / TRACKS
              </span>
              <span className="rounded-full border border-sunset-orange/40 bg-sunset-orange/10 px-3 py-1 font-hud text-[10px] font-semibold tracking-[0.24em] text-sunset-orange">
                ANNOUNCING SOON
              </span>
            </div>

            <ul className="mt-4">
              {tracks.map((track, i) => (
                <li
                  key={track.id}
                  className="group flex items-center gap-5 border-b border-ivory/10 py-5 first:border-t"
                >
                  <span
                    className="font-hud text-sm font-semibold"
                    style={{ color: track.accent }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-xl font-black uppercase tracking-tight text-ivory/85 transition group-hover:text-ivory sm:text-2xl">
                    {track.title}
                  </h3>
                  <ArrowUpRight
                    className="ml-auto size-5 shrink-0 text-ivory/35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sunset-orange"
                    aria-hidden
                  />
                </li>
              ))}
            </ul>

            <p className="mt-6 font-hud text-[10px] uppercase tracking-[0.28em] text-ivory/40">
              Teams of 2–5 · Open to all departments · ₹500 per team
            </p>
          </Reveal>
        </div>
      </SectionContainer>
    </Section>
  );
}
