import {
  DEFAULT_SITE_CONTENT,
  normalizeSiteContent,
  type LiveSiteContent,
} from "@/lib/live/site-content";
import { db } from "@/lib/db";
import { awardsData as staticAwards } from "@/lib/content/awards-data";
import {
  eventConfig,
  schedule as defaultSchedule,
  sponsors as defaultSponsors,
  tracks,
  type PartnerLogoShape,
  type ScheduleItem,
} from "@/lib/content/event-data";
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

export interface LiveSponsorItem {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  accent: string;
  logoUrl?: string;
  logo: {
    monogram: string;
    shape: PartnerLogoShape;
  };
  confirmed: boolean;
}

export interface LiveEventSettings {
  eventName: string;
  edition: string;
  tagline: string;
  venue: string;
  mode: string;
  fee: string;
  prizePool: string;
  teamSize: string;
  contactEmail: string;
  organizerLine: string;
}

export interface LiveEventConfig {
  registrationOpen: boolean;
  dates: string;
  deadline: string;
  datesRevealed: boolean;
  bannerActive: boolean;
  bannerText: string;
  resultsStatus: ResultsStatus;
  resultsDate: string;
  resultsDateLabel: string;
  trackAvailability: Record<string, boolean>;
  problemStatementsUnlocked: boolean;
  problemStatements: Record<string, ProblemStatementItem[]>;
  schedule: ScheduleItem[];
  sponsors: LiveSponsorItem[];
  eventSettings: LiveEventSettings;
  siteContent: LiveSiteContent;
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

const DEFAULT_SPONSOR_ACCENTS = ["#ff9b58", "#e15aa8", "#7fd4e0", "#8d47e8", "#7ef29d", "#ffc76b"];

const DEFAULT_SPONSORS: LiveSponsorItem[] = defaultSponsors.map((s, idx) => ({
  id: s.id,
  name: s.name,
  category: s.category,
  description: s.description,
  icon: "Brand",
  accent: DEFAULT_SPONSOR_ACCENTS[idx % DEFAULT_SPONSOR_ACCENTS.length],
  logo: s.logo,
  logoUrl: s.logoUrl,
  confirmed: !s.placeholder,
}));

const DEFAULT_EVENT_SETTINGS: LiveEventSettings = {
  eventName: eventConfig.name,
  edition: eventConfig.edition,
  tagline: eventConfig.tagline,
  venue: eventConfig.venue,
  mode: eventConfig.mode,
  fee: eventConfig.fee,
  prizePool: eventConfig.prizePool,
  teamSize: eventConfig.teamSize,
  contactEmail: "innovatex@giet.edu.in",
  organizerLine: eventConfig.organizerLine,
};

const DEFAULT_CONFIG: LiveEventConfig = {
  registrationOpen: eventConfig.registrationOpen,
  dates: eventConfig.dates ?? "To be announced",
  deadline: eventConfig.deadline ?? "To be announced",
  datesRevealed: true,
  bannerActive: false,
  bannerText: "Coming Soon — Official dates & tracks dropping soon!",
  resultsStatus: staticAwards.status,
  resultsDate: staticAwards.resultsDate,
  resultsDateLabel: staticAwards.resultsDateLabel,
  trackAvailability: Object.fromEntries(tracks.map((t) => [t.id, t.active])),
  problemStatementsUnlocked: false,
  problemStatements: Object.fromEntries(tracks.map((t) => [t.id, [] as ProblemStatementItem[]])),
  schedule: defaultSchedule,
  sponsors: DEFAULT_SPONSORS,
  eventSettings: DEFAULT_EVENT_SETTINGS,
  siteContent: DEFAULT_SITE_CONTENT,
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

const VALID_SHAPES = new Set<PartnerLogoShape>([
  "orbit",
  "crest",
  "chevron",
  "hex",
  "rings",
  "grid",
]);

export function normalizeSponsors(raw: unknown): LiveSponsorItem[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items)
      ? (raw as { items: unknown[] }).items
      : null;
  if (!list) return DEFAULT_SPONSORS;
  if (
    raw &&
    typeof raw === "object" &&
    !Array.isArray(raw) &&
    (raw as { configured?: boolean }).configured &&
    list.length === 0
  ) {
    return [];
  }
  if (Array.isArray(raw) && raw.length === 0) return DEFAULT_SPONSORS;

  return list
    .map((entry, idx): LiveSponsorItem | null => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as Record<string, unknown>;
      const name = String(item.name ?? "").trim();
      if (!name) return null;
      const category = String(item.category ?? "Partner").trim() || "Partner";
      const logoObj = (item.logo && typeof item.logo === "object" ? item.logo : {}) as Record<
        string,
        unknown
      >;
      const monogram =
        String(logoObj.monogram ?? name.slice(0, 3))
          .trim()
          .toUpperCase()
          .slice(0, 5) || name.slice(0, 2).toUpperCase();
      const rawShape = String(logoObj.shape ?? "hex") as PartnerLogoShape;
      const accent = /^#[0-9a-fA-F]{3,8}$/.test(String(item.accent ?? ""))
        ? String(item.accent)
        : DEFAULT_SPONSOR_ACCENTS[idx % DEFAULT_SPONSOR_ACCENTS.length];
      const rawLogoUrl = typeof item.logoUrl === "string" ? item.logoUrl.trim() : "";
      const isSafeLogoUrl =
        rawLogoUrl.length > 0 &&
        rawLogoUrl.length <= 380_000 &&
        (/^https?:\/\//i.test(rawLogoUrl) ||
          /^\/[a-zA-Z0-9/_\-.%]+$/.test(rawLogoUrl) ||
          /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=]+$/i.test(
            rawLogoUrl
          ));
      const logoUrl = isSafeLogoUrl ? rawLogoUrl : undefined;
      return {
        id: String(item.id ?? `sp-${idx + 1}`).trim() || `sp-${idx + 1}`,
        name: name.slice(0, 80),
        category: category.slice(0, 80),
        description: String(item.description ?? "").trim().slice(0, 240),
        icon: String(item.icon ?? "Brand").trim() || "Brand",
        accent,
        ...(logoUrl ? { logoUrl } : {}),
        logo: {
          monogram,
          shape: VALID_SHAPES.has(rawShape) ? rawShape : "hex",
        },
        confirmed: item.confirmed !== false,
      };
    })
    .filter((item): item is LiveSponsorItem => item !== null);
}

export function normalizeEventSettings(raw: unknown): LiveEventSettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return DEFAULT_EVENT_SETTINGS;
  const obj = raw as Record<string, unknown>;
  const pick = (key: keyof LiveEventSettings, maxLen = 140): string => {
    const val = typeof obj[key] === "string" ? obj[key].trim() : "";
    return (val || DEFAULT_EVENT_SETTINGS[key]).slice(0, maxLen);
  };
  return {
    eventName: pick("eventName", 60),
    edition: pick("edition", 24),
    tagline: pick("tagline", 160),
    venue: pick("venue", 120),
    mode: pick("mode", 60),
    fee: pick("fee", 40),
    prizePool: pick("prizePool", 40),
    teamSize: pick("teamSize", 60),
    contactEmail: pick("contactEmail", 120),
    organizerLine: pick("organizerLine", 140),
  };
}

export function toLiveConfig(row: {
  registrationOpen: boolean;
  dates: string;
  deadline: string;
  datesRevealed: boolean;
  bannerActive: boolean;
  bannerText: string;
  resultsStatus: string;
  resultsDate: string;
  resultsDateLabel: string;
  trackAvailability: string;
  problemStatementsUnlocked: boolean;
  problemStatements: string;
  scheduleItems: string;
  sponsorsJson: string;
  eventSettingsJson: string;
  siteContentJson?: string;
  updatedAt: Date;
}): LiveEventConfig {
  const saved = parseJson<Record<string, boolean>>(
    row.trackAvailability,
    DEFAULT_CONFIG.trackAvailability
  );
  const rawProblems = parseJson<Record<string, unknown>>(row.problemStatements, {});
  const rawSchedule = parseJson<unknown[]>(row.scheduleItems, []);
  const rawSponsors = parseJson<unknown>(row.sponsorsJson, []);
  const rawEventSettings = parseJson<unknown>(row.eventSettingsJson, {});
  const rawSiteContent = parseJson<unknown>(row.siteContentJson ?? "{}", {});
  return {
    registrationOpen: row.registrationOpen,
    dates: row.dates,
    deadline: row.deadline,
    datesRevealed: row.datesRevealed,
    bannerActive: Boolean(row.bannerActive),
    bannerText: row.bannerText || DEFAULT_CONFIG.bannerText,
    resultsStatus: (["pre-event", "pending", "published"].includes(row.resultsStatus)
      ? row.resultsStatus
      : "pre-event") as ResultsStatus,
    resultsDate: row.resultsDate,
    resultsDateLabel: row.resultsDateLabel,
    trackAvailability: { ...DEFAULT_CONFIG.trackAvailability, ...saved },
    problemStatementsUnlocked: Boolean(row.problemStatementsUnlocked),
    problemStatements: normalizeProblemStatements(rawProblems),
    schedule: normalizeScheduleItems(rawSchedule),
    sponsors: normalizeSponsors(rawSponsors),
    eventSettings: normalizeEventSettings(rawEventSettings),
    siteContent: normalizeSiteContent(rawSiteContent),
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
      bannerActive: DEFAULT_CONFIG.bannerActive,
      bannerText: DEFAULT_CONFIG.bannerText,
      resultsStatus: DEFAULT_CONFIG.resultsStatus,
      resultsDate: DEFAULT_CONFIG.resultsDate,
      resultsDateLabel: DEFAULT_CONFIG.resultsDateLabel,
      trackAvailability: JSON.stringify(DEFAULT_CONFIG.trackAvailability),
      problemStatementsUnlocked: DEFAULT_CONFIG.problemStatementsUnlocked,
      problemStatements: JSON.stringify(DEFAULT_CONFIG.problemStatements),
      scheduleItems: "[]",
      sponsorsJson: "[]",
      eventSettingsJson: "{}",
      siteContentJson: "{}",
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

  const podiumWinners = winners.filter((winner) => winner.rank === 1 || winner.rank === 2);

  const teams: Team[] = podiumWinners.map((winner) => ({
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
    ? podiumWinners.map((winner) => ({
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
      const winner = podiumWinners.find((entry) => entry.rank === award.rank);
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
  if (!Number.isInteger(rank) || (rank !== 1 && rank !== 2)) {
    throw new Error("Rank must be 1 (Champion) or 2 (1st Runners Up).");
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
  const rawUrl = String(body.projectUrl ?? "").trim();
  if (rawUrl && !/^https?:\/\//i.test(rawUrl) && !rawUrl.startsWith("/")) {
    throw new Error("Project URL must start with https://, http://, or /.");
  }
  const score = Number(body.score);
  if (body.score !== undefined && body.score !== "" && (!Number.isFinite(score) || score < 0 || score > 100)) {
    throw new Error("Score must be between 0 and 100.");
  }
  const amount =
    body.prizeAmount === null || body.prizeAmount === undefined || body.prizeAmount === ""
      ? null
      : Number(body.prizeAmount);
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
    throw new Error("Prize amount must be a positive number.");
  }
  return {
    rank,
    teamName,
    project,
    themeId: String(body.themeId ?? "open-innovation"),
    score: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0,
    members,
    blurb: String(body.blurb ?? "").trim().slice(0, 400),
    projectUrl: rawUrl,
    prizeAmount: amount !== null && Number.isFinite(amount) ? amount : null,
  };
}
