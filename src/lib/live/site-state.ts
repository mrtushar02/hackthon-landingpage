import { db } from "@/lib/db";
import { awardsData as staticAwards } from "@/lib/content/awards-data";
import { eventConfig, schedule as defaultSchedule, tracks, type ScheduleItem } from "@/lib/content/event-data";
import type { AnnouncementCategory, AnnouncementPriority, AnnouncementRecord } from "@/lib/contracts";
import type {
  AwardsData,
  ResultsStatus,
  Ranking,
  Team,
  TeamMember,
  TeamPhoto,
} from "@/types/awards";

export interface ProblemStatementItem {
  id: string;
  title: string;
  description: string;
}

export interface LiveEventConfig {
  registrationOpen: boolean;
  dates: string;
  deadline: string;
  datesRevealed: boolean;
  resultsStatus: ResultsStatus;
  resultsDate: string;
  resultsDateLabel: string;
  trackAvailability: Record<string, boolean>;
  problemStatementsUnlocked: boolean;
  problemStatements: Record<string, ProblemStatementItem[]>;
  schedule: ScheduleItem[];
}

export interface LiveSiteState {
  version: number;
  config: LiveEventConfig;
  announcements: AnnouncementRecord[];
  awards: AwardsData;
}

export interface WinnerInput {
  rank: number;
  teamName: string;
  project: string;
  themeId: string;
  score: number;
  members: TeamMember[];
  blurb?: string;
  projectUrl?: string;
  prizeAmount?: number | null;
}

const DEFAULT_CONFIG: LiveEventConfig = {
  registrationOpen: eventConfig.registrationOpen,
  dates: eventConfig.dates ?? "To be announced",
  deadline: eventConfig.deadline ?? "To be announced",
  datesRevealed: true,
  resultsStatus: staticAwards.status,
  resultsDate: staticAwards.resultsDate,
  resultsDateLabel: staticAwards.resultsDateLabel,
  trackAvailability: Object.fromEntries(tracks.map((t) => [t.id, t.active])),
  problemStatementsUnlocked: false,
  problemStatements: Object.fromEntries(tracks.map((t) => [t.id, [] as ProblemStatementItem[]])),
  schedule: defaultSchedule,
};

const PRIORITY_RANK: Record<string, number> = {
  URGENT: 4,
  HIGH: 3,
  NORMAL: 2,
  LOW: 1,
};

export function sortAnnouncementsByPriority<
  T extends { priority: string; createdAt: Date | string }
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const pDiff = (PRIORITY_RANK[b.priority] ?? 0) - (PRIORITY_RANK[a.priority] ?? 0);
    if (pDiff !== 0) return pDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function normalizeProblemStatements(
  raw: unknown
): Record<string, ProblemStatementItem[]> {
  const base = Object.fromEntries(
    tracks.map((t) => [t.id, [] as ProblemStatementItem[]])
  );
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  for (const [trackId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    base[trackId] = list
      .map((entry, idx): ProblemStatementItem | null => {
        if (typeof entry === "string") {
          const text = entry.trim();
          return text ? { id: `${trackId}-${idx + 1}`, title: text, description: "" } : null;
        }
        if (entry && typeof entry === "object") {
          const obj = entry as Record<string, unknown>;
          const title = String(obj.title ?? "").trim();
          const description = String(obj.description ?? "").trim();
          if (!title && !description) return null;
          return {
            id: String(obj.id ?? `${trackId}-${idx + 1}`).trim() || `${trackId}-${idx + 1}`,
            title: title || description.slice(0, 80),
            description,
          };
        }
        return null;
      })
      .filter((item): item is ProblemStatementItem => item !== null);
  }
  return base;
}

const VALID_SCHEDULE_STATUSES = new Set<ScheduleItem["status"]>([
  "TBA",
  "SCHEDULED",
  "LIVE",
  "DONE",
]);

export function normalizeScheduleItems(raw: unknown): ScheduleItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return defaultSchedule;
  const cleaned = raw
    .map((entry, idx): ScheduleItem | null => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as Record<string, unknown>;
      const activity = String(item.activity ?? "").trim();
      if (!activity) return null;
      const rawStatus = String(item.status ?? "SCHEDULED").toUpperCase() as ScheduleItem["status"];
      return {
        id: String(item.id ?? `s-${idx + 1}`).trim() || `s-${idx + 1}`,
        day: String(item.day ?? "TBA").trim() || "TBA",
        startTime: String(item.startTime ?? "TBA").trim() || "TBA",
        endTime: String(item.endTime ?? "—").trim() || "—",
        activity,
        description: String(item.description ?? "").trim(),
        location: String(item.location ?? "TBA").trim() || "TBA",
        status: VALID_SCHEDULE_STATUSES.has(rawStatus) ? rawStatus : "SCHEDULED",
      };
    })
    .filter((item): item is ScheduleItem => item !== null);
  return cleaned.length > 0 ? cleaned : defaultSchedule;
}

export function toLiveConfig(row: {
  registrationOpen: boolean;
  dates: string;
  deadline: string;
  datesRevealed: boolean;
  resultsStatus: string;
  resultsDate: string;
  resultsDateLabel: string;
  trackAvailability: string;
  problemStatementsUnlocked: boolean;
  problemStatements: string;
  scheduleItems: string;
  updatedAt: Date;
}): LiveEventConfig {
  const saved = parseJson<Record<string, boolean>>(
    row.trackAvailability,
    DEFAULT_CONFIG.trackAvailability
  );
  const rawProblems = parseJson<Record<string, unknown>>(row.problemStatements, {});
  const rawSchedule = parseJson<unknown[]>(row.scheduleItems, []);
  return {
    registrationOpen: row.registrationOpen,
    dates: row.dates,
    deadline: row.deadline,
    datesRevealed: row.datesRevealed,
    resultsStatus: (["pre-event", "pending", "published"].includes(row.resultsStatus)
      ? row.resultsStatus
      : "pre-event") as ResultsStatus,
    resultsDate: row.resultsDate,
    resultsDateLabel: row.resultsDateLabel,
    trackAvailability: { ...DEFAULT_CONFIG.trackAvailability, ...saved },
    problemStatementsUnlocked: Boolean(row.problemStatementsUnlocked),
    problemStatements: normalizeProblemStatements(rawProblems),
    schedule: normalizeScheduleItems(rawSchedule),
  };
}

/** Returns the singleton config row, creating it from the shipped defaults once. */
export async function getConfigRow() {
  // Upsert avoids a find-then-create race on the very first request.
  return db.siteConfig.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      registrationOpen: DEFAULT_CONFIG.registrationOpen,
      dates: DEFAULT_CONFIG.dates,
      deadline: DEFAULT_CONFIG.deadline,
      datesRevealed: DEFAULT_CONFIG.datesRevealed,
      resultsStatus: DEFAULT_CONFIG.resultsStatus,
      resultsDate: DEFAULT_CONFIG.resultsDate,
      resultsDateLabel: DEFAULT_CONFIG.resultsDateLabel,
      trackAvailability: JSON.stringify(DEFAULT_CONFIG.trackAvailability),
      problemStatementsUnlocked: DEFAULT_CONFIG.problemStatementsUnlocked,
      problemStatements: JSON.stringify(DEFAULT_CONFIG.problemStatements),
      scheduleItems: "[]",
    },
  });
}

function buildAwards(
  config: LiveEventConfig,
  winners: {
    id: string;
    rank: number;
    teamName: string;
    project: string;
    themeId: string;
    score: number;
    prizeAmount: number | null;
    members: string;
    blurb: string;
    projectUrl: string;
    photos: {
      id: string;
      name: string;
      mimeType: string;
      alt: string;
      caption: string;
    }[];
  }[]
): AwardsData {
  const published = config.resultsStatus === "published";
  const themes = tracks
    .filter((track) => config.trackAvailability[track.id] !== false)
    .map((track) => ({
      id: track.id,
      title: track.title,
      shortLabel:
        staticAwards.themes.find((theme) => theme.id === track.id)?.shortLabel ??
        track.title,
      accent: track.accent,
    }));

  const teams: Team[] = winners.map((winner) => ({
    id: `winner-${winner.rank}`,
    name: winner.teamName,
    project: winner.project,
    projectUrl: winner.projectUrl || undefined,
    themeId: winner.themeId,
    members: parseJson<TeamMember[]>(winner.members, []),
    blurb: winner.blurb || undefined,
    photos: winner.photos.map(
      (photo): TeamPhoto => ({
        id: photo.id,
        src: `/api/site/photos/${photo.id}`,
        alt: photo.alt || photo.name,
        caption: photo.caption || undefined,
      })
    ),
  }));

  const rankings: Ranking[] = published
    ? winners.map((winner) => ({
        id: `ranking-${winner.rank}`,
        teamId: `winner-${winner.rank}`,
        score: winner.score,
        awardId: `award-${winner.rank}`,
      }))
    : [];

  return {
    ...staticAwards,
    status: config.resultsStatus,
    resultsDate: config.resultsDate,
    resultsDateLabel: config.resultsDateLabel,
    themes,
    awards: staticAwards.awards.map((award) => {
      const winner = winners.find((entry) => entry.rank === award.rank);
      return { ...award, amount: winner?.prizeAmount ?? award.amount };
    }),
    teams,
    rankings,
  };
}

/** Everything the public site needs, assembled from DB + shipped defaults. */
export async function getLiveSiteState(): Promise<LiveSiteState> {
  const [configRow, winners, announcements] = await Promise.all([
    getConfigRow(),
    db.winner.findMany({
      orderBy: { rank: "asc" },
      include: { photos: { orderBy: { createdAt: "asc" } } },
    }),
    db.announcement.findMany({
      where: { published: true },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const config = toLiveConfig(configRow);
  const sortedAnnouncements = sortAnnouncementsByPriority(announcements);
  return {
    version: configRow.revision,
    config,
    announcements: sortedAnnouncements.map((a) => ({
      id: a.id,
      category: a.category as AnnouncementCategory,
      title: a.title,
      description: a.description,
      date: a.date,
      priority: a.priority as AnnouncementPriority,
      published: a.published,
      createdAt: a.createdAt.toISOString(),
    })),
    awards: buildAwards(config, winners),
  };
}

export function normalizeWinnerInput(body: Record<string, unknown>): WinnerInput {
  const rank = Number(body.rank);
  if (!Number.isInteger(rank) || rank < 1 || rank > 3) {
    throw new Error("Rank must be 1, 2 or 3.");
  }
  const teamName = String(body.teamName ?? "").trim();
  const project = String(body.project ?? "").trim();
  if (!teamName || !project) {
    throw new Error("Team name and project are required.");
  }
  const members = Array.isArray(body.members)
    ? body.members
        .map((member): TeamMember => {
          const m = member as Record<string, unknown>;
          return {
            id: String(m.id ?? crypto.randomUUID()),
            name: String(m.name ?? "").trim(),
            role: String(m.role ?? "Member").trim() || "Member",
          };
        })
        .filter((member) => member.name)
    : [];
  const score = Number(body.score);
  const amount = body.prizeAmount === null || body.prizeAmount === undefined
    ? null
    : Number(body.prizeAmount);
  return {
    rank,
    teamName,
    project,
    themeId: String(body.themeId ?? "open-innovation"),
    score: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0,
    members,
    blurb: String(body.blurb ?? ""),
    projectUrl: String(body.projectUrl ?? ""),
    prizeAmount: amount !== null && Number.isFinite(amount) ? amount : null,
  };
}
