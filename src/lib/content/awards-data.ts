/**
 * INNOVATEX 6.0 — centralized awards configuration.
 *
 * This is the single source of truth for the Winners Stage Showcase. To go
 * live, the organizing desk only has to:
 *
 *   1. set `status` to `"pending"` while judging runs, then `"published"`;
 *   2. fill `awards[].amount` with the confirmed cash prizes;
 *   3. push the winning `teams` and their `rankings`.
 *
 * Themes and award eligibility are derived from `event-data.ts` so the two
 * files can never drift apart. No team, score or cash amount is invented
 * here — the arrays stay empty until the jury publishes real results.
 */

import { eventConfig, prizes, tracks } from "@/lib/content/event-data";
import type {
  Award,
  AwardTheme,
  AwardsData,
  LeaderboardEntry,
  PodiumSlot,
  Ranking,
  Team,
} from "@/types/awards";

/** Podium accent ramp — gold / silver / rose, matched to the supplied podium art. */
const RANK_ACCENTS: Record<1 | 2 | 3, { accent: string; accentSoft: string }> = {
  1: { accent: "#ffc857", accentSoft: "#ff9b58" },
  2: { accent: "#b9c7e8", accentSoft: "#7fd4e0" },
  3: { accent: "#ff7aa8", accentSoft: "#e15aa8" },
};

/** Cash-card headline and badge copy per placement. */
const RANK_COPY: Record<1 | 2 | 3, { title: string; badge: string }> = {
  1: { title: "1ST PRIZE", badge: "CHAMPION TEAM" },
  2: { title: "2ND PRIZE", badge: "1ST RUNNERS UP" },
  3: { title: "3RD PRIZE", badge: "2ND RUNNERS UP" },
};

/** Source prize id for each podium placement, in `prizes` order. */
const RANK_SOURCE_ID: Record<1 | 2 | 3, string> = {
  1: "winner",
  2: "first-runners-up",
  3: "second-runners-up",
};

/** Short theme labels used by the leaderboard chips and the theme selector. */
const THEME_SHORT_LABEL: Record<string, string> = {
  "technology-ai": "Tech & AI",
  "sustainable-futures": "Sustainability",
  "digital-experiences": "Digital Exp.",
  "open-innovation": "Open Innovation",
};

export const awardThemes: AwardTheme[] = tracks
  .filter((track) => track.active)
  .map((track) => ({
    id: track.id,
    title: track.title,
    shortLabel: THEME_SHORT_LABEL[track.id] ?? track.title,
    accent: track.accent,
  }));

/**
 * Podium awards, derived from the official `prizes` list so the eligibility
 * rules stay identical to the rest of the site.
 */
export const podiumAwards: Award[] = ([1, 2, 3] as const).map((rank) => {
  const source = prizes.find((prize) => prize.id === RANK_SOURCE_ID[rank]);
  const accents = RANK_ACCENTS[rank];
  return {
    id: `award-${rank}`,
    rank,
    title: RANK_COPY[rank].title,
    badge: RANK_COPY[rank].badge,
    label: source?.title ?? RANK_COPY[rank].badge,
    scope: source?.category === "Overall" ? "overall" : "theme",
    // Cash amounts are confirmed at the event — never invent them.
    amount: null,
    eligibility:
      source?.benefits[0] ??
      "Placement decided by the jury using the official judging criteria.",
    benefits: source?.benefits ?? [],
    accent: accents.accent,
    accentSoft: accents.accentSoft,
  };
});

/**
 * Competing teams. Empty until the jury publishes results — the showcase
 * renders its pre-event / pending state while this array is empty.
 */
export const awardTeams: Team[] = [];

/** Final standings. Empty until results are published. */
export const awardRankings: Ranking[] = [];

export const awardsData: AwardsData = {
  eventName: eventConfig.name,
  edition: eventConfig.edition,
  // INNOVATEX 6.0 runs 13–14 March 2027, so nothing is decided yet.
  status: "pre-event",
  resultsDate: "2027-03-14",
  resultsDateLabel: "14 March 2027",
  prizePool: 200000,
  themes: awardThemes,
  awards: podiumAwards,
  teams: awardTeams,
  rankings: awardRankings,
};

/* ------------------------------------------------------------------ */
/* Derived selectors                                                   */
/* ------------------------------------------------------------------ */

export function isPublished(data: AwardsData = awardsData): boolean {
  return data.status === "published";
}

export function findTheme(themeId: string, data: AwardsData = awardsData) {
  return data.themes.find((theme) => theme.id === themeId);
}

export function findAward(awardId: string | null, data: AwardsData = awardsData) {
  if (!awardId) return null;
  return data.awards.find((award) => award.id === awardId) ?? null;
}

/**
 * Resolve one podium slot: the award plus the team currently holding it.
 * When results are unpublished every slot resolves to `team: null`, which is
 * what drives the locked folder and the "TO BE ANNOUNCED" placeholders.
 */
export function getPodiumSlots(data: AwardsData = awardsData): PodiumSlot[] {
  const published = isPublished(data);
  return data.awards.map((award) => {
    const ranking = published
      ? data.rankings.find((entry) => entry.awardId === award.id)
      : undefined;
    const team = ranking
      ? data.teams.find((candidate) => candidate.id === ranking.teamId) ?? null
      : null;
    return { award, team, theme: team ? findTheme(team.themeId, data) : undefined };
  });
}

/** Join rankings with teams, themes and awards, sorted by score descending. */
export function getLeaderboard(data: AwardsData = awardsData): LeaderboardEntry[] {
  if (!isPublished(data)) return [];
  return [...data.rankings]
    .sort((a, b) => b.score - a.score)
    .map((ranking, index) => {
      const team = data.teams.find((candidate) => candidate.id === ranking.teamId);
      if (!team) return null;
      return {
        rank: index + 1,
        ranking,
        team,
        theme: findTheme(team.themeId, data),
        award: findAward(ranking.awardId, data),
      } satisfies LeaderboardEntry;
    })
    .filter((entry): entry is LeaderboardEntry => entry !== null);
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

/** `200000` → `₹2,00,000` using the Indian numbering system. */
export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

/** Cash amount for a card, or the placeholder when the prize is unconfirmed. */
export function formatAwardAmount(amount: number | null): string {
  return amount === null ? "TO BE ANNOUNCED" : formatINR(amount);
}

/** `98.72` — leaderboard scores keep two decimals. */
export function formatScore(score: number): string {
  return score.toFixed(2);
}
