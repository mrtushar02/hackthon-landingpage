"use client";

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

/**
 * THE CHALLENGE — sticky editorial column on the left; track rows on the
 * right glide in alternately from each side over a dim build-room
 * backdrop. Rows, not cards — reference-site style index list.
 */
export function Tracks() {
  return (
    <Section id="tracks" labelledBy="tracks-title" className="overflow-hidden bg-dusk/40">
      <SectionBackdrop src="/images/card-technology.webp" opacity={0.16} />

      <SectionContainer className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left — sticky intro column */}
          <SlideIn direction="left" className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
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
              {tracks.map((track, i) => (
                <SlideIn
                  key={track.id}
                  direction={i % 2 === 0 ? "left" : "right"}
                  delay={0.05 * i}
                  distance={64}
                >
                  <li className="group relative flex items-center gap-5 border-b border-ivory/10 py-6 first:border-t">
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-gradient-to-b from-gta-orange to-neon-pink transition-transform duration-500 group-hover:scale-y-100"
                    />
                    <span
                      className="font-hud text-sm font-semibold"
                      style={{ color: track.accent }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-black uppercase tracking-tight text-ivory/85 transition group-hover:text-ivory sm:text-2xl">
                        {track.title}
                      </h3>
                      <p className="mt-1 truncate text-sm text-ivory/50 transition group-hover:text-ivory/70">
                        {track.description}
                      </p>
                    </div>
                    <span
                      className="ml-auto hidden h-2 w-2 shrink-0 rounded-full sm:block"
                      style={{ backgroundColor: track.accent }}
                      aria-hidden
                    />
                  </li>
                </SlideIn>
              ))}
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
