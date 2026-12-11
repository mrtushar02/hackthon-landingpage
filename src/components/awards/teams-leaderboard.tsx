"use client";

import { Fragment } from "react";
import {
  Award as AwardIcon,
  ExternalLink,
  Lock,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { formatAwardAmount, formatScore } from "@/lib/content/awards-data";
import type { AwardTheme, LeaderboardEntry, ResultsStatus } from "@/types/awards";

/* ------------------------------------------------------------------ */
/* Theme selector                                                      */
/* ------------------------------------------------------------------ */

export interface AwardThemeSelectorProps {
  themes: AwardTheme[];
  /** `null` = every theme. */
  value: string | null;
  onChange: (themeId: string | null) => void;
  disabled?: boolean;
}

/**
 * Filter chips for the leaderboard. Rendered as a radio group so keyboard and
 * screen-reader users get the same single-select semantics as a mouse user.
 */
export function AwardThemeSelector({
  themes,
  value,
  onChange,
  disabled,
}: AwardThemeSelectorProps) {
  const options = [{ id: null, label: "All themes", accent: "#f2f0ea" }, ...themes.map((t) => ({
    id: t.id,
    label: t.shortLabel,
    accent: t.accent,
  }))];

  return (
    <div
      role="radiogroup"
      aria-label="Filter the leaderboard by theme"
      className="flex flex-wrap items-center gap-2"
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id ?? "all"}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            style={{ "--chip-accent": option.accent } as React.CSSProperties}
            className={`awards-chip inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-hud text-[11px] font-semibold uppercase tracking-[0.2em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70 disabled:cursor-not-allowed disabled:opacity-45 ${
              active ? "awards-chip--active" : "border-ivory/15 text-ivory/70 hover:border-ivory/35 hover:text-ivory"
            }`}
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: option.accent }}
            />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Award pill                                                          */
/* ------------------------------------------------------------------ */

function AwardPill({ entry }: { entry: LeaderboardEntry }) {
  const award = entry.award;
  if (!award) {
    return <span className="font-hud text-xs uppercase tracking-[0.2em] text-ivory/35">—</span>;
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.16em]"
      style={{
        borderColor: `${award.accent}66`,
        backgroundColor: `${award.accent}1f`,
        color: award.accent,
      }}
    >
      <Trophy className="size-3" aria-hidden="true" />
      {award.label}
    </span>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const medal = rank <= 3;
  const colors = ["#ffc857", "#b9c7e8", "#ff7aa8"];
  return (
    <span
      className="flex size-7 items-center justify-center rounded-full font-display text-xs font-black"
      style={
        medal
          ? {
              backgroundColor: `${colors[rank - 1]}26`,
              color: colors[rank - 1],
              boxShadow: `inset 0 0 0 1px ${colors[rank - 1]}66`,
            }
          : { backgroundColor: "rgba(242,240,234,0.06)", color: "rgba(242,240,234,0.6)" }
      }
    >
      {rank}
    </span>
  );
}

function ThemeCell({ theme }: { theme: AwardTheme | undefined }) {
  if (!theme) return <span className="text-ivory/40">—</span>;
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: theme.accent }}
      />
      {theme.shortLabel}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Pending / empty state                                               */
/* ------------------------------------------------------------------ */

export interface ResultsPendingStateProps {
  status: ResultsStatus;
  resultsDateLabel: string;
  /** True when a theme filter is active but the event is already published. */
  filteredEmpty?: boolean;
}

export function ResultsPendingState({
  status,
  resultsDateLabel,
  filteredEmpty,
}: ResultsPendingStateProps) {
  const headline = filteredEmpty
    ? "No teams in this theme"
    : status === "pre-event"
      ? "Final standings publish after judging"
      : status === "pending"
        ? "Jury deliberation in progress"
        : "No standings yet";

  const body = filteredEmpty
    ? "Switch back to All themes to see the full ranking."
    : status === "pre-event"
      ? `The Teams Ranking Leaderboard goes live with the final standings on ${resultsDateLabel}.`
      : status === "pending"
        ? "Scores are locked while the jury finalizes the podium. Check back shortly."
        : "Standings will appear here as soon as they are released.";

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-ivory/15 bg-ivory/[0.04] text-ivory/70">
        {filteredEmpty ? (
          <Users className="size-6" aria-hidden="true" />
        ) : (
          <Lock className="size-6" aria-hidden="true" />
        )}
      </span>
      <p className="font-display text-lg font-bold text-ivory">{headline}</p>
      <p className="max-w-md text-sm leading-relaxed text-ivory/70">{body}</p>
      <p className="mt-1 flex items-center gap-2 font-hud text-[11px] uppercase tracking-[0.22em] text-ivory/50">
        <Sparkles className="size-3.5" aria-hidden="true" />
        {status === "pre-event" ? "Awards ceremony · 14 March 2027" : "Live standings"}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Leaderboard                                                         */
/* ------------------------------------------------------------------ */

export interface TeamsLeaderboardProps {
  entries: LeaderboardEntry[];
  status: ResultsStatus;
  resultsDateLabel: string;
  filteredEmpty: boolean;
}

export function TeamsLeaderboard({
  entries,
  status,
  resultsDateLabel,
  filteredEmpty,
}: TeamsLeaderboardProps) {
  if (entries.length === 0) {
    return (
      <ResultsPendingState
        status={status}
        resultsDateLabel={resultsDateLabel}
        filteredEmpty={filteredEmpty}
      />
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Teams Ranking Leaderboard — final standings of INNOVATEX 6.0
          </caption>
          <thead>
            <tr className="border-b border-ivory/10">
              {["#", "Team", "Project", "Theme", "Score", "Award"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className={`px-3 py-3 font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/50 ${
                    heading === "Score" ? "text-right" : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.ranking.id}
                className={`awards-row border-b border-ivory/[0.06] last:border-b-0 ${
                  entry.rank <= 3 ? "awards-row--podium" : ""
                }`}
              >
                <td className="px-3 py-3.5">
                  <RankBadge rank={entry.rank} />
                </td>
                <td className="px-3 py-3.5">
                  <span className="flex items-center gap-2 font-display text-sm font-bold text-ivory">
                    <Users className="size-3.5 shrink-0 text-ivory/45" aria-hidden="true" />
                    {entry.team.name}
                  </span>
                </td>
                <td className="px-3 py-3.5 font-hud text-sm text-ivory/80">
                  {entry.team.projectUrl ? (
                    <a
                      href={entry.team.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-ivory hover:underline"
                    >
                      {entry.team.project}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  ) : (
                    entry.team.project
                  )}
                </td>
                <td className="px-3 py-3.5 font-hud text-sm text-ivory/80">
                  <ThemeCell theme={entry.theme} />
                </td>
                <td className="px-3 py-3.5 text-right font-display text-sm font-black text-sunset-orange">
                  {formatScore(entry.ranking.score)}
                </td>
                <td className="px-3 py-3.5">
                  <AwardPill entry={entry} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-2.5 md:hidden">
        {entries.map((entry) => (
          <li
            key={entry.ranking.id}
            className={`awards-row rounded-2xl border border-ivory/10 p-3.5 ${
              entry.rank <= 3 ? "awards-row--podium" : "bg-ivory/[0.02]"
            }`}
          >
            <div className="flex items-start gap-3">
              <RankBadge rank={entry.rank} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold text-ivory">
                  {entry.team.name}
                </p>
                <p className="truncate font-hud text-xs text-ivory/75">{entry.team.project}</p>
              </div>
              <span className="font-display text-sm font-black text-sunset-orange">
                {formatScore(entry.ranking.score)}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-hud text-xs text-ivory/75">
                <ThemeCell theme={entry.theme} />
              </span>
              <AwardPill entry={entry} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Leaderboard shell                                                   */
/* ------------------------------------------------------------------ */

export interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  status: ResultsStatus;
  resultsDateLabel: string;
  filteredEmpty: boolean;
  eventLabel: string;
  children?: React.ReactNode;
}

/**
 * Trophy side panel + table, matching the reference artwork. The panel
 * collapses above the table on narrow viewports.
 */
export function LeaderboardPanel({
  entries,
  status,
  resultsDateLabel,
  filteredEmpty,
  eventLabel,
  children,
}: LeaderboardPanelProps) {
  return (
    <div className="awards-leaderboard relative overflow-hidden rounded-3xl">
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr]">
        {/* side panel */}
        <div className="awards-leaderboard__aside relative flex flex-col justify-center gap-4 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="awards-trophy flex size-16 shrink-0 items-center justify-center rounded-2xl">
              <Trophy className="size-8 text-sunset-orange" aria-hidden="true" />
            </span>
            <div>
              <p className="flex items-center gap-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-sunset-orange">
                <AwardIcon className="size-3" aria-hidden="true" />
                Teams Ranking
              </p>
              <h3 className="font-display text-xl font-black tracking-tight text-ivory sm:text-2xl">
                LEADERBOARD
              </h3>
            </div>
          </div>
          <p className="max-w-[26ch] font-hud text-sm leading-relaxed text-ivory/70">
            Final standings of {eventLabel}
          </p>
          {children}
        </div>

        {/* table */}
        <div className="min-w-0 border-t border-ivory/10 p-4 sm:p-6 lg:border-t-0 lg:border-l">
          <TeamsLeaderboard
            entries={entries}
            status={status}
            resultsDateLabel={resultsDateLabel}
            filteredEmpty={filteredEmpty}
          />
        </div>
      </div>
    </div>
  );
}

/** Re-exported for the section so it can compose the two pieces. */
export { Fragment };
