"use client";

import {
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Globe,
  Leaf,
  Lock,
  Rocket,
  Unlock,
  type LucideIcon,
} from "lucide-react";
import { navigate } from "@/lib/router";
import { tracks } from "@/lib/content/event-data";
import { useSiteState } from "@/lib/live/site-state-context";
import {
  Eyebrow,
  PillPrimary,
  Reveal3D,
  Section,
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
 * Reflects live track availability, uploaded problem statements, and the
 * admin unlock switch instantaneously.
 */
export function Tracks() {
  const { state } = useSiteState();
  const unlocked = state?.config.problemStatementsUnlocked ?? false;
  const availability = state?.config.trackAvailability ?? {};
  const statementsMap = state?.config.problemStatements ?? {};
  const datesLabel = state?.config.datesRevealed === false ? "Opening ceremony" : "13 March 2027 · Opening ceremony";

  return (
    <Section id="tracks" labelledBy="tracks-title" className="overflow-hidden bg-dusk/40">
      <SectionContainer className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left — sticky intro column */}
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
              <span className="text-gradient-brand">
                {unlocked ? "UNLOCKED." : "INCOMING."}
              </span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ivory/80">
              {unlocked
                ? "The official challenge statements are live across every active track. Pick your statement and start building."
                : "Every track gets its official challenge statement at the opening ceremony. Until then — pick your crew, scope your stack and sharpen your pitch."}
            </p>

            {/* Vault status seal */}
            <Reveal3D delay={0.18} className="mt-8 max-w-md">
              <div className="glass-lg glass-sheen rounded-3xl p-5">
                <div className="flex items-center gap-4">
                  <span className="relative flex size-12 shrink-0 items-center justify-center">
                    <span
                      aria-hidden
                      className={`absolute inset-0 rounded-full motion-safe:animate-ping ${
                        unlocked ? "bg-emerald-400/25" : "bg-gta-pink/25"
                      }`}
                    />
                    <span
                      className={`glass-chip relative flex size-12 items-center justify-center rounded-full ${
                        unlocked ? "text-emerald-300" : "text-gta-pink"
                      }`}
                    >
                      {unlocked ? (
                        <Unlock className="size-5" aria-hidden />
                      ) : (
                        <Lock className="size-5" aria-hidden />
                      )}
                    </span>
                  </span>
                  <div>
                    <p
                      className={`font-hud text-sm font-black uppercase tracking-[0.3em] ${
                        unlocked ? "text-emerald-300" : "text-gta-pink"
                      }`}
                    >
                      {unlocked ? "Unlocked & Live" : "Coming soon"}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-ivory/80">
                      <CalendarClock className="size-4 shrink-0 text-sunset-orange" aria-hidden />
                      {unlocked ? "Official statements released" : `Unlocks ${datesLabel}`}
                    </p>
                  </div>
                </div>
                <div
                  aria-hidden
                  className={`mt-4 h-px w-full bg-gradient-to-r to-transparent ${
                    unlocked
                      ? "from-emerald-400/60 via-cyan-brand/40"
                      : "from-gta-pink/60 via-sunset-orange/40"
                  }`}
                />
                <p className="mt-3 font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/80">
                  {unlocked
                    ? "Statements live on stage & participant portal"
                    : "Statements for all four tracks · Released live on stage"}
                </p>
              </div>
            </Reveal3D>

            <div className="mt-8">
              <PillPrimary onClick={() => navigate("register")}>Register your crew</PillPrimary>
            </div>
          </SlideIn>

          {/* Right — track bays */}
          <div className="lg:col-span-7">
            <ul>
              {tracks.map((track, i) => {
                const Icon = TRACK_ICONS[track.id] ?? Rocket;
                const fromLeft = i % 2 === 0;
                const trackActive = availability[track.id] ?? track.active;
                const uploaded = statementsMap[track.id] ?? [];

                return (
                  <SlideIn
                    key={track.id}
                    direction={fromLeft ? "left" : "right"}
                    delay={0.05 * i}
                    distance={64}
                  >
                    <li className="group relative border-b border-ivory/10 py-6 first:border-t">
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-gradient-to-b from-gta-orange to-neon-pink transition-transform duration-500 group-hover:scale-y-100"
                      />
                      <div className="flex items-center gap-4 sm:gap-5">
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
                          {!unlocked ? (
                            <p className="mt-1 flex items-center gap-2 text-sm text-ivory/80 transition group-hover:text-ivory/85">
                              <span
                                aria-hidden
                                className="inline-block h-3.5 w-24 rounded-sm bg-ivory/10 group-hover:bg-ivory/15"
                              />
                              statement sealed
                            </p>
                          ) : (
                            <p className="mt-1 text-xs text-ivory/65">{track.description}</p>
                          )}
                        </div>
                        {!trackActive ? (
                          <span className="glass-chip ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-hud text-[9px] font-bold uppercase tracking-[0.24em] text-slate-300">
                            Paused
                          </span>
                        ) : unlocked ? (
                          <span className="glass-chip ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border-emerald-400/35 px-3 py-1.5 font-hud text-[9px] font-bold uppercase tracking-[0.24em] text-emerald-300">
                            <CheckCircle2 className="size-3" aria-hidden />
                            Unlocked
                          </span>
                        ) : (
                          <span className="glass-chip ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-hud text-[9px] font-bold uppercase tracking-[0.24em] text-ivory/80 transition duration-300 group-hover:border-gta-pink/40 group-hover:text-gta-pink">
                            <Lock className="size-3" aria-hidden />
                            Locked
                          </span>
                        )}
                      </div>

                      {unlocked && trackActive ? (
                        <div className="mt-4 space-y-2.5 pl-0 sm:pl-16">
                          {uploaded.length === 0 ? (
                            <p className="glass-chip rounded-xl px-4 py-3 text-xs text-ivory/65">
                              Track challenge details are being finalized by the jury — check back
                              shortly.
                            </p>
                          ) : (
                            uploaded.map((stmt, idx) => (
                              <div
                                key={stmt.id}
                                className="glass-chip rounded-2xl border-white/12 px-4 py-3"
                              >
                                <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-brand">
                                  PS-{String(idx + 1).padStart(2, "0")}
                                </p>
                                <p className="mt-0.5 font-display text-sm font-bold text-ivory">
                                  {stmt.title}
                                </p>
                                {stmt.description ? (
                                  <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                                    {stmt.description}
                                  </p>
                                ) : null}
                              </div>
                            ))
                          )}
                        </div>
                      ) : null}
                    </li>
                  </SlideIn>
                );
              })}
            </ul>

            <p className="mt-6 font-hud text-[10px] uppercase tracking-[0.28em] text-ivory/75">
              Teams of 2–5 · Open to all departments · ₹500 per team
            </p>
          </div>
        </div>
      </SectionContainer>
    </Section>
  );
}
