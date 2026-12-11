/**
 * INNOVATEX 6.0 — Winners Stage Showcase types.
 *
 * Every value rendered by the showcase is derived from these shapes. The UI
 * never hard-codes a team name, a score or a cash amount: it reads them from
 * the centralized awards configuration in `@/lib/content/awards-data`.
 */

/** Placement on the podium. 1 = champion, 2 = first runners-up, 3 = second runners-up. */
export type AwardRank = 1 | 2 | 3;

/**
 * How an award is decided.
 * - `theme`   — one recipient per active theme
 * - `overall` — a single recipient across the whole event
 */
export type AwardScope = "theme" | "overall";

/**
 * Publication lifecycle of the results.
 * - `pre-event`  — the hackathon has not started yet; nothing is decided
 * - `pending`    — judging is underway; results exist but are not public
 * - `published`  — final standings are live
 */
export type ResultsStatus = "pre-event" | "pending" | "published";

/** A challenge theme a team can compete in. Mirrors `tracks` in event-data. */
export interface AwardTheme {
  id: string;
  title: string;
  shortLabel: string;
  accent: string;
}

/** One member of a competing team. */
export interface TeamMember {
  id: string;
  name: string;
  role: string;
}

/** A photo inside a team's gallery folder. */
export interface TeamPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
}

/** A competing team. Populated only once results are published. */
export interface Team {
  id: string;
  name: string;
  project: string;
  /** Optional repository / demo link. */
  projectUrl?: string;
  themeId: string;
  members: TeamMember[];
  photos: TeamPhoto[];
  /** Optional short line shown inside the folder dialog. */
  blurb?: string;
}

/** A podium award. `amount` stays null until the organizers confirm the cash prize. */
export interface Award {
  id: string;
  rank: AwardRank;
  /** "1ST PRIZE" — the small caps line on the cash card. */
  title: string;
  /** "CHAMPION TEAM" — the pill at the bottom of the cash card. */
  badge: string;
  /** "Winner" — the human-readable award name used in the leaderboard. */
  label: string;
  scope: AwardScope;
  /** Cash prize in INR. `null` renders the "TO BE ANNOUNCED" placeholder. */
  amount: number | null;
  /** How the award is earned — preserved from the official prize rules. */
  eligibility: string;
  benefits: string[];
  accent: string;
  /** Secondary accent used for the card rim / glow. */
  accentSoft: string;
}

/** One row of the Teams Ranking Leaderboard. */
export interface Ranking {
  id: string;
  teamId: string;
  /** Final jury score out of 100. */
  score: number;
  /** `null` when the team finished outside the podium. */
  awardId: string | null;
}

/** Root configuration consumed by every showcase component. */
export interface AwardsData {
  eventName: string;
  edition: string;
  status: ResultsStatus;
  /** ISO date string of the awards ceremony, used for the pre-event copy. */
  resultsDate: string;
  /** Human-readable results date, e.g. "14 March 2027". */
  resultsDateLabel: string;
  /** Total prize pool in INR, or null when unconfirmed. */
  prizePool: number | null;
  themes: AwardTheme[];
  awards: Award[];
  teams: Team[];
  rankings: Ranking[];
}

/** A single leaderboard row after joining `rankings` with `teams` and `awards`. */
export interface LeaderboardEntry {
  rank: number;
  ranking: Ranking;
  team: Team;
  theme: AwardTheme | undefined;
  award: Award | null;
}

/** Resolved state of one podium slot, used by the cash card + folder. */
export interface PodiumSlot {
  award: Award;
  /** Team currently holding the award, or null while results are unpublished. */
  team: Team | null;
  theme: AwardTheme | undefined;
}
