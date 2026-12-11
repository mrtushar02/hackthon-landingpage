"use client";

import {
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Download,
  Globe,
  Leaf,
  Lock,
  Rocket,
  Unlock,
  type LucideIcon,
} from "lucide-react";
import { navigate } from "@/lib/router";
import { tracks, type EventTrack } from "@/lib/content/event-data";
import type { ProblemStatementItem } from "@/lib/live/site-state";
import { useSiteState } from "@/lib/live/site-state-context";
import { cn } from "@/lib/utils";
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

function formatTrackStatements(
  track: EventTrack,
  statements: ProblemStatementItem[],
  trackNumber: number
): string {
  const header = [
    `TRACK ${String(trackNumber).padStart(2, "0")}: ${track.title.toUpperCase()}`,
    `Description: ${track.description}`,
    `Eligibility: ${track.eligibility}`,
    "-".repeat(56),
  ];

  const body = statements.flatMap((stmt, idx) => [
    `PS-${String(idx + 1).padStart(2, "0")} — ${stmt.title}`,
    ...(stmt.description ? [stmt.description] : []),
    "",
  ]);

  return [...header, ...body].join("\n");
}

function downloadTextDocument(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * 03 / PROBLEM STATEMENT — "Statements drop at the ceremony."
 * Uses the same frosted Uiverse container card styling as 02 / The Run of Show,
 * reflects live track availability and uploaded problem statements, and allows
 * downloading problem statements either separately per track or all together.
 */
export function Tracks() {
  const { state } = useSiteState();
  const unlocked = state?.config.problemStatementsUnlocked ?? false;
  const availability = state?.config.trackAvailability ?? {};
  const statementsMap = state?.config.problemStatements ?? {};
  const datesLabel =
    state?.config.datesRevealed === false
      ? "Opening ceremony"
      : "13 March 2027 · Opening ceremony";

  const activeTracksWithStatements = tracks
    .map((track, idx) => ({
      track,
      index: idx + 1,
      active: availability[track.id] ?? track.active,
      statements: statementsMap[track.id] ?? [],
    }))
    .filter((entry) => entry.active && entry.statements.length > 0);

  const canDownloadAll = unlocked && activeTracksWithStatements.length > 0;

  const handleDownloadAll = () => {
    if (!canDownloadAll) return;
    const banner = [
      "INNOVATEX 6.0 — OFFICIAL PROBLEM STATEMENTS",
      "GIET Baniatangi · 30-Hour Hackathon",
      "=".repeat(56),
      "",
    ].join("\n");
    const sections = activeTracksWithStatements
      .map((entry) => formatTrackStatements(entry.track, entry.statements, entry.index))
      .join("\n");
    downloadTextDocument("innovatex-6-all-problem-statements.txt", `${banner}${sections}`);
  };

  const handleDownloadTrack = (
    track: EventTrack,
    statements: ProblemStatementItem[],
    trackNumber: number
  ) => {
    if (!unlocked || statements.length === 0) return;
    const banner = [
      "INNOVATEX 6.0 — OFFICIAL PROBLEM STATEMENT",
      "=".repeat(56),
      "",
    ].join("\n");
    const body = formatTrackStatements(track, statements, trackNumber);
    downloadTextDocument(`innovatex-6-${track.id}-statements.txt`, `${banner}${body}`);
  };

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

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <PillPrimary onClick={() => navigate("register")}>Register your crew</PillPrimary>
              <button
                type="button"
                onClick={handleDownloadAll}
                disabled={!canDownloadAll}
                title={
                  canDownloadAll
                    ? "Download all unlocked problem statements"
                    : "Available once statements are uploaded and unlocked"
                }
                aria-label="Download all problem statements"
                className="glass-chip inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-ivory transition hover:border-ivory/30 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
              >
                <Download className="size-4" aria-hidden />
                Download all
              </button>
            </div>
          </SlideIn>

          {/* Right — Uiverse container cards matching 02 / The Run of Show */}
          <div className="lg:col-span-7">
            <ul className="space-y-5">
              {tracks.map((track, i) => {
                const Icon = TRACK_ICONS[track.id] ?? Rocket;
                const fromLeft = i % 2 === 0;
                const trackActive = availability[track.id] ?? track.active;
                const uploaded = statementsMap[track.id] ?? [];
                const canDownloadTrack = unlocked && trackActive && uploaded.length > 0;

                return (
                  <li key={track.id}>
                    <SlideIn
                      direction={fromLeft ? "left" : "right"}
                      delay={0.05 * i}
                      distance={64}
                    >
                      <article
                        className={cn(
                          "glass uiverse-mole-card group relative overflow-hidden rounded-3xl p-5 sm:p-6",
                          unlocked && trackActive && "glass-lg glass-sheen"
                        )}
                      >
                        <div className="uiverse-mole-bg" aria-hidden="true" />
                        <div
                          className="uiverse-mole-blob"
                          style={{ backgroundColor: track.accent }}
                          aria-hidden="true"
                        />

                        {/* Ghost track index matching Run of Show */}
                        <span
                          aria-hidden
                          className="num-outline pointer-events-none absolute -top-2 right-4 font-display text-6xl font-black opacity-45"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
                          <span
                            className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105"
                            style={{ color: track.accent }}
                          >
                            <Icon className="size-5" aria-hidden />
                          </span>

                          <div className="min-w-0 flex-1 pr-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/75">
                                TRACK {String(i + 1).padStart(2, "0")}
                              </span>
                              {!trackActive ? (
                                <span className="glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.22em] text-slate-300">
                                  Paused
                                </span>
                              ) : unlocked ? (
                                <span className="glass-chip inline-flex items-center gap-1 rounded-full border-emerald-400/35 px-2.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                                  <CheckCircle2 className="size-3" aria-hidden />
                                  Unlocked
                                </span>
                              ) : (
                                <span className="glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.22em] text-ivory/80">
                                  <Lock className="size-3" aria-hidden />
                                  Locked
                                </span>
                              )}
                            </div>

                            <h3 className="mt-1 font-display text-xl font-black uppercase tracking-tight text-ivory sm:text-2xl">
                              {track.title}
                            </h3>

                            {!unlocked ? (
                              <p className="mt-1 flex items-center gap-2 text-sm text-ivory/80">
                                <span
                                  aria-hidden
                                  className="inline-block h-3.5 w-24 rounded-sm bg-ivory/10"
                                />
                                statement sealed
                              </p>
                            ) : (
                              <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                                {track.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {unlocked && trackActive ? (
                          <div className="mt-4 space-y-2.5">
                            {uploaded.length === 0 ? (
                              <p className="glass-chip rounded-2xl px-4 py-3 text-xs text-ivory/70">
                                Official problem statements for this track will be uploaded shortly
                                — check back soon.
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

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                          <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/65">
                            {track.eligibility}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownloadTrack(track, uploaded, i + 1)}
                            disabled={!canDownloadTrack}
                            title={
                              canDownloadTrack
                                ? `Download ${track.title} problem statements`
                                : "Available when track statements are uploaded and unlocked"
                            }
                            aria-label={`Download ${track.title} problem statements`}
                            className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory transition hover:border-ivory/35 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
                          >
                            <Download className="size-3.5" aria-hidden />
                            Download
                          </button>
                        </div>
                      </article>
                    </SlideIn>
                  </li>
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
