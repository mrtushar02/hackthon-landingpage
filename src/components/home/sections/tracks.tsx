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
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import type { ProblemStatementItem } from "@/lib/live/site-state";
import { useSiteState } from "@/lib/live/site-state-context";
import { cn } from "@/lib/utils";
import {
  Eyebrow,
  PillPrimary,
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
  const scTracks = state?.config.siteContent?.tracksSection ?? DEFAULT_SITE_CONTENT.tracksSection;
  const unlocked = state?.config.problemStatementsUnlocked ?? false;
  const availability = state?.config.trackAvailability ?? {};
  const statementsMap = state?.config.problemStatements ?? {};
  const datesLabel =
    state?.config.datesRevealed === false
      ? "Opening ceremony"
      : `${state?.config.dates ?? "13 March 2027"} · Opening ceremony`;

  const displayTracks: EventTrack[] = tracks.map((base) => {
    const custom = scTracks.tracks.find((item) => item.id === base.id);
    return custom
      ? {
          ...base,
          title: custom.title,
          description: custom.description,
          eligibility: custom.eligibility,
          accent: custom.accent,
        }
      : base;
  });

  const activeTracksWithStatements = displayTracks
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
        {/* Top header — Title & intro on the left, Vault status & actions on the right */}
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <SlideIn direction="left" className="lg:col-span-7">
            <Eyebrow index="03" label={scTracks.eyebrow} />
            <h2
              id="tracks-title"
              className="mt-4 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl lg:text-[3.4rem]"
            >
              {unlocked ? scTracks.headingUnlocked1 : scTracks.headingLocked1}{" "}
              <br className="hidden sm:inline" />
              <span className="text-gradient-brand">
                {unlocked ? scTracks.headingUnlocked2 : scTracks.headingLocked2}
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
              {unlocked ? scTracks.subtitleUnlocked : scTracks.subtitleLocked}
            </p>
          </SlideIn>

          <SlideIn direction="right" delay={0.08} className="lg:col-span-5">
            {/* Vault status seal */}
            <div className="glass-lg glass-sheen rounded-3xl p-5">
                <div className="flex items-center gap-4">
                  <span className="relative flex size-11 shrink-0 items-center justify-center">
                    <span
                      aria-hidden
                      className={`absolute inset-0 rounded-full motion-safe:animate-ping ${
                        unlocked ? "bg-emerald-400/25" : "bg-gta-pink/25"
                      }`}
                    />
                    <span
                      className={`glass-chip relative flex size-11 items-center justify-center rounded-full ${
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
                  <div className="min-w-0">
                    <p
                      className={`font-hud text-xs font-black uppercase tracking-[0.26em] sm:text-sm ${
                        unlocked ? "text-emerald-300" : "text-gta-pink"
                      }`}
                    >
                      {unlocked ? "Unlocked & Live" : "Coming soon"}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-ivory/80 sm:text-sm">
                      <CalendarClock className="size-4 shrink-0 text-sunset-orange" aria-hidden />
                      <span className="truncate">
                        {unlocked ? "Official statements released" : `Unlocks ${datesLabel}`}
                      </span>
                    </p>
                  </div>
                </div>
                <div
                  aria-hidden
                  className={`mt-3.5 h-px w-full bg-gradient-to-r to-transparent ${
                    unlocked
                      ? "from-emerald-400/60 via-cyan-brand/40"
                      : "from-gta-pink/60 via-sunset-orange/40"
                  }`}
                />
                <p className="mt-3 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/75">
                  {unlocked
                    ? "Statements live on stage & participant portal"
                    : "Statements for all four tracks · Released live on stage"}
                </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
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
                className="glass-chip inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-ivory transition hover:border-ivory/30 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
              >
                <Download className="size-4" aria-hidden />
                Download all
              </button>
            </div>
          </SlideIn>
        </div>

        {/* 2×2 Track cards grid matching 02 / The Run of Show card surface */}
        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {displayTracks.map((track, i) => {
            const Icon = TRACK_ICONS[track.id] ?? Rocket;
            const direction = i === 0 ? "left" : i === 1 ? "right" : "back";
            const trackActive = availability[track.id] ?? track.active;
            const uploaded = statementsMap[track.id] ?? [];
            const canDownloadTrack = unlocked && trackActive && uploaded.length > 0;

            return (
              <li key={track.id} className="h-full">
                <SlideIn
                  direction={direction}
                  delay={i < 2 ? 0.05 * i : 0.06 + 0.08 * (i - 2)}
                  distance={72}
                  tilt={direction === "left" ? -1.4 : direction === "right" ? 1.4 : 0}
                  className="h-full"
                >
                  <article
                    className={cn(
                      "glass uiverse-mole-card group relative flex h-full flex-col overflow-hidden rounded-3xl p-5 sm:p-6",
                      unlocked && trackActive && "glass-lg glass-sheen"
                    )}
                  >
                    <div className="uiverse-mole-bg" aria-hidden="true" />
                    <div
                      className="uiverse-mole-blob"
                      style={{ backgroundColor: track.accent }}
                      aria-hidden="true"
                    />

                    {/* Card content wrapped inside single direct child so absolute ghost index isn't overridden by .uiverse-mole-card > * */}
                    <div className="relative flex flex-1 flex-col">
                      <span
                        aria-hidden
                        className="num-outline pointer-events-none absolute -top-2 right-0 font-display text-5xl font-black opacity-40 sm:text-6xl"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="flex items-start gap-3.5 pr-14">
                        <span
                          className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105"
                          style={{ color: track.accent }}
                        >
                          <Icon className="size-5" aria-hidden />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/75">
                              TRACK {String(i + 1).padStart(2, "0")}
                            </span>
                            {!trackActive ? (
                              <span className="glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-slate-300">
                                Paused
                              </span>
                            ) : unlocked ? (
                              <span className="glass-chip inline-flex items-center gap-1 rounded-full border-emerald-400/35 px-2.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                                <CheckCircle2 className="size-3" aria-hidden />
                                Unlocked
                              </span>
                            ) : (
                              <span className="glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory/80">
                                <Lock className="size-3" aria-hidden />
                                Locked
                              </span>
                            )}
                          </div>

                          <h3 className="mt-1.5 font-display text-lg font-black uppercase leading-snug tracking-tight text-ivory sm:text-xl">
                            {track.title}
                          </h3>

                          {!unlocked ? (
                            <p className="mt-1.5 flex items-center gap-2 text-xs text-ivory/75">
                              <span
                                aria-hidden
                                className="inline-block h-3 w-20 rounded-sm bg-ivory/10"
                              />
                              statement sealed
                            </p>
                          ) : (
                            <p className="mt-1.5 text-sm leading-relaxed text-ivory/75">
                              {track.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {unlocked && trackActive ? (
                        <div className="mt-4 flex flex-1 flex-col justify-center space-y-2.5">
                          {uploaded.length === 0 ? (
                            <p className="glass-chip flex h-full min-h-[76px] items-center rounded-2xl px-4 py-3 text-sm leading-relaxed text-ivory/70">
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
                                <p className="mt-0.5 font-display text-base font-bold leading-snug text-ivory">
                                  {stmt.title}
                                </p>
                                {stmt.description ? (
                                  <p className="mt-1 text-xs leading-relaxed text-ivory/75 sm:text-sm">
                                    {stmt.description}
                                  </p>
                                ) : null}
                              </div>
                            ))
                          )}
                        </div>
                      ) : (
                        <div className="flex-1" />
                      )}

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3.5">
                        <span className="font-hud text-[10px] uppercase tracking-[0.18em] text-ivory/65">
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
                          className="glass-chip inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory transition hover:border-ivory/35 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
                        >
                          <Download className="size-3.5" aria-hidden />
                          Download
                        </button>
                      </div>
                    </div>
                  </article>
                </SlideIn>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-center font-hud text-[10px] uppercase tracking-[0.26em] text-ivory/75 sm:text-left">
          Teams of 2–5 · Open to all departments · ₹500 per team
        </p>
      </SectionContainer>
    </Section>
  );
}
