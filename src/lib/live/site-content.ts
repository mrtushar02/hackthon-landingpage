import {
  aboutStats,
  aboutStory,
  coreTeam as defaultCoreTeam,
  eventConfig,
  guidelines as defaultGuidelines,
  helpfulResources as defaultHelpfulResources,
  patrons as defaultPatrons,
  submissionProcess as defaultSubmissionProcess,
  tracks as defaultTracks,
} from "@/lib/content/event-data";
import { isSafeMediaUrl } from "@/lib/image-upload";

export interface SiteFactItem {
  id: string;
  label: string;
  value: string;
  icon: string;
}

export interface SiteStatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

export interface SitePillarItem {
  id: string;
  title: string;
  line: string;
  accent: string;
  icon: string;
}

export interface SiteGuidelineCard {
  id: string;
  title: string;
  icon: string;
  accent: string;
  items: string[];
}

export interface SiteChannelItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: string;
  accent: string;
}

export interface SiteGalleryImage {
  id: string;
  url: string;
  label: string;
}

export interface SiteLeadershipPerson {
  id: string;
  name: string;
  role: string;
  organization: string;
  image: string;
  group: "visionary" | "core";
  linkedinUrl?: string;
  contact?: string;
  websiteUrl?: string;
}

export interface SiteCrewMember {
  id: string;
  name: string;
  role: string;
  departmentId: string;
  image: string;
  biography?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  githubUrl?: string;
}

export interface SiteSupportContact {
  id: string;
  name: string;
  department: string;
  phone: string;
  accent: string;
}

export interface SiteSocialItem {
  id: string;
  icon: "instagram" | "linkedin" | "globe" | "x" | "facebook" | "youtube" | "github";
  href: string;
  label: string;
}

export interface SiteTrackCopyItem {
  id: string;
  title: string;
  description: string;
  eligibility: string;
  accent: string;
}

export interface LiveSiteContent {
  hero: {
    locationBadge: string;
    titlePrefix: string;
    titleAccent: string;
    version: string;
    description: string;
    primaryCta: string;
    secondaryCtaOpen: string;
    secondaryCtaClosed: string;
  };
  marqueeItems: string[];
  experience: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    venueBadge: string;
    countdownLabel: string;
    openingLine: string;
    facts: SiteFactItem[];
  };
  about: {
    chip: string;
    headingLine1: string;
    headingLine2: string;
    body: string;
    stats: SiteStatItem[];
    pillars: SitePillarItem[];
  };
  tracksSection: {
    eyebrow: string;
    headingLocked1: string;
    headingLocked2: string;
    headingUnlocked1: string;
    headingUnlocked2: string;
    subtitleLocked: string;
    subtitleUnlocked: string;
    tracks: SiteTrackCopyItem[];
  };
  guidelinesSection: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    badgeLeft: string;
    badgeRight: string;
    cards: SiteGuidelineCard[];
    submissionTitle: string;
    submissionProcess: string[];
    resourcesTitle: string;
    helpfulResources: string[];
    footerNote: string;
  };
  prizesSection: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    scratchLabel: string;
    dateLabel: string;
  };
  partnersSection: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    ctaBadge: string;
    ctaHeading: string;
    ctaDescription: string;
    ctaButtonLabel: string;
    ctaHref: string;
  };
  channelsSection: {
    badge: string;
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    qrImage: string;
    qrHref: string;
    qrCaption: string;
    channels: SiteChannelItem[];
  };
  gallerySection: {
    eyebrow: string;
    heading: string;
    caption: string;
    images: SiteGalleryImage[];
  };
  leadershipSection: {
    eyebrow: string;
    visionariesHeading1: string;
    visionariesHeading2: string;
    visionariesSubtitle: string;
    coreEyebrow: string;
    coreHeading1: string;
    coreHeading2: string;
    coreSubtitle: string;
    visionaries: SiteLeadershipPerson[];
    coreTeam: SiteLeadershipPerson[];
  };
  crewsSection: {
    eyebrow: string;
    headingLine1: string;
    headingEm: string;
    subtitle: string;
    collectiveLabel: string;
    releaseLine: string;
    members: SiteCrewMember[];
  };
  gietSection: {
    eyebrow: string;
    headline: string;
    placeName: string;
    description: string;
    locationPill: string;
    mapsLabel: string;
    mapsUrl: string;
    campusImage: string;
  };
  finalCta: {
    headingLine1: string;
    headingLine2: string;
    locationSuffix: string;
  };
  footer: {
    brandName: string;
    backdropImage: string;
    copyright: string;
    honkText: string;
    supportTitle: string;
    supportSubtitle: string;
    supportContacts: SiteSupportContact[];
    socials: SiteSocialItem[];
  };
}

const DEFAULT_VISIONARY_IMAGES: Record<string, string> = {
  p1: "/images/leadership/chairman.jpg",
  p2: "/images/leadership/secretary.jpg",
  p3: "/images/leadership/vice-chairman.jpg",
  p4: "/images/leadership/principal.jpg",
  p5: "/images/leadership/bikash.jpg",
  p6: "/images/leadership/animesh.jpg",
};

const CREW_LINKEDIN_DEFAULTS: Record<string, string> = {
  "Subhankar Gaen": "https://www.linkedin.com/in/subhankar-gaen-067829326",
  "Chandan Dash": "https://www.linkedin.com/in/chandan-dash-966207362",
  "Subham Pradhan": "https://www.linkedin.com/in/subham2006",
  "Dibya Prasad Mohanty": "https://www.linkedin.com/in/dibyaprasad-mohanty-9aa82b326",
  "Durga Prasad Behera": "https://www.linkedin.com/in/durgaprasad-behera-244669326",
  "Smruti Ranjan Behera": "https://www.linkedin.com/in/smrutiranjan-behera",
  "Amit Kumar Sahoo": "https://www.linkedin.com/in/amit-kumar-sahu-aa68a5378",
  "Asmit Kumar Pattnayak": "https://www.linkedin.com/in/asmit-kumar-pattanayak-3b4829326",
  "Lipika Jena": "https://www.linkedin.com/in/lipika-jena-128511320",
  "Bibhu Prasad Panda": "https://www.linkedin.com/in/bibhu-prasad-panda-b33313378",
};

let crewSeedSeq = 0;
const DEFAULT_CREW_MEMBERS: SiteCrewMember[] = defaultCoreTeam.flatMap((group) =>
  group.members.map((name): SiteCrewMember => {
    const filename = name === "Tushar Ranjan Biswal" ? "Tushar Ranjan biswal" : name;
    return {
      id: `IX-${String(++crewSeedSeq).padStart(3, "0")}`,
      name,
      role: group.role,
      departmentId: group.id,
      image: `/assets/crew/characters/${filename}.webp`,
      biography: "Part of the organizing crew behind InnovateX 6.0 at GIET, Baniatangi.",
      linkedinUrl: CREW_LINKEDIN_DEFAULTS[name],
    };
  })
);

const DEFAULT_PARTNER_MESSAGE = encodeURIComponent(
  "Hi Chandan, I'd like to become a partner / sponsor for InnovateX 6.0. Could you share the partnership details?"
);

export const DEFAULT_SITE_CONTENT: LiveSiteContent = {
  hero: {
    locationBadge: "GIET · Baniatangi · Odisha",
    titlePrefix: "INNOVATE",
    titleAccent: "X",
    version: "6.0",
    description: eventConfig.description,
    primaryCta: "Enter the innovate world",
    secondaryCtaOpen: "Register now",
    secondaryCtaClosed: "Registration closed",
  },
  marqueeItems: [
    "IDEAS IN MOTION",
    "ODISHA IN OUR DNA",
    "BUILD WITHOUT LIMITS",
    "INNOVATEX 6.0",
  ],
  experience: {
    eyebrow: "The Experience",
    headingLine1: "MORE THAN A",
    headingLine2: "HACKATHON.",
    venueBadge: eventConfig.venue,
    countdownLabel: "THE COUNTDOWN BEGINS",
    openingLine: "13 MARCH 2027 · OPENING CEREMONY",
    facts: [
      { id: "fact-mode", label: "Format", value: eventConfig.mode, icon: "timer" },
      { id: "fact-dates", label: "Dates", value: "13 – 14 March 2027", icon: "calendar" },
      { id: "fact-venue", label: "Venue", value: "GIET Baniatangi, Odisha", icon: "map-pin" },
      { id: "fact-team", label: "Team", value: eventConfig.teamSize, icon: "users" },
      { id: "fact-fee", label: "Entry", value: eventConfig.fee, icon: "ticket" },
      { id: "fact-prize", label: "Prize pool", value: eventConfig.prizePool, icon: "trophy" },
    ],
  },
  about: {
    chip: aboutStory.chip,
    headingLine1: "BUILT BY THE",
    headingLine2: "COMMUNITY.",
    body: aboutStory.body,
    stats: aboutStats.map((s) => ({ ...s })),
    pillars: [
      {
        id: "build",
        title: "Build",
        line: "Ship a working prototype in one 30-hour push.",
        accent: "#ff9b58",
        icon: "wrench",
      },
      {
        id: "mentor",
        title: "Mentor",
        line: "Industry mentors at every table, all weekend.",
        accent: "#7fd4e0",
        icon: "users",
      },
      {
        id: "launch",
        title: "Launch",
        line: "Demo live before judges and the campus crowd.",
        accent: "#e15aa8",
        icon: "rocket",
      },
    ],
  },
  tracksSection: {
    eyebrow: "Problem Statement",
    headingLocked1: "STATEMENTS DROP",
    headingLocked2: "AT CEREMONY.",
    headingUnlocked1: "PROBLEM STATEMENTS",
    headingUnlocked2: "UNLOCKED.",
    subtitleLocked:
      "Problem statements stay under lock until the opening ceremony. Pick your track now and lock in your crew.",
    subtitleUnlocked:
      "The official challenge statements are live across every active track. Pick your statement and start building.",
    tracks: defaultTracks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      eligibility: t.eligibility,
      accent: t.accent,
    })),
  },
  guidelinesSection: {
    eyebrow: "Guidelines",
    headingLine1: "THE OFFICIAL",
    headingLine2: "PLAYBOOK.",
    subtitle: "Everything you need to know to make the most of InnovateX 6.0.",
    badgeLeft: "Official ruleset",
    badgeRight: "Judging 40 / 30 / 20 / 10",
    cards: defaultGuidelines.map((g) => ({
      id: g.id,
      title: g.title,
      icon: g.icon,
      accent: g.accent,
      items: [...g.items],
    })),
    submissionTitle: "Submission Process",
    submissionProcess: [...defaultSubmissionProcess],
    resourcesTitle: "Helpful Resources",
    helpfulResources: [...defaultHelpfulResources],
    footerNote: "Final submission details are announced at the opening ceremony.",
  },
  prizesSection: {
    eyebrow: "Awards",
    headingLine1: "WINNERS STAGE",
    headingLine2: "SHOWCASE",
    subtitle: "Celebrating the brightest minds, boldest ideas and breakthrough innovations.",
    scratchLabel: "SCRATCH TO REVEAL",
    dateLabel: "13 – 14 Mar 2027",
  },
  partnersSection: {
    eyebrow: "Partners",
    headingLine1: "BACKED BY THE",
    headingLine2: "INSTITUTE.",
    subtitle: "Institutions, councils and communities that make InnovateX 6.0 possible.",
    ctaBadge: "Partnership desk · open",
    ctaHeading: "Want to become a partner or sponsor?",
    ctaDescription:
      "Put your brand in front of 400+ builders at GIET. Talk to the event desk about partnership tiers, visibility and on-ground activations.",
    ctaButtonLabel: "Become a partner",
    ctaHref: `https://wa.me/917735289562?text=${DEFAULT_PARTNER_MESSAGE}`,
  },
  channelsSection: {
    badge: "Official Channels",
    headingLine1: "STAY",
    headingLine2: "CONNECTED.",
    subtitle: "Scan the QR code or tap the direct button to join our official communication corridors.",
    qrImage: "/images/whatsapp-qr.jpg",
    qrHref: eventConfig.socials.whatsapp,
    qrCaption: "Scan to join",
    channels: [
      {
        id: "whatsapp",
        label: "WhatsApp",
        handle: "Official WhatsApp group",
        href: eventConfig.socials.whatsapp,
        icon: "whatsapp",
        accent: "#7ef29d",
      },
      {
        id: "instagram",
        label: "Instagram",
        handle: "@innovatex_6.0_giet",
        href: eventConfig.socials.instagram,
        icon: "instagram",
        accent: "#e15aa8",
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        handle: "GIET Hackathon Club",
        href: eventConfig.socials.linkedin,
        icon: "linkedin",
        accent: "#7fd4e0",
      },
    ],
  },
  gallerySection: {
    eyebrow: "The Gallery",
    heading: "Endless",
    caption: "Ideas that move the world forward",
    images: [
      { id: "gal-1", url: "/images/odisha-coast.webp", label: "Odisha Coast" },
      { id: "gal-2", url: "/images/region-coast.webp", label: "Coastal Highway" },
      { id: "gal-3", url: "/images/odisha-chilika.webp", label: "Chilika Lagoon" },
      { id: "gal-4", url: "/images/region-puri.webp", label: "Puri Shore" },
      { id: "gal-5", url: "/images/odisha-jagannath.webp", label: "Puri Heritage" },
      { id: "gal-6", url: "/images/odisha-konark.webp", label: "Konark Sun Temple" },
      { id: "gal-7", url: "/images/odisha-lingaraj.webp", label: "Lingaraj Temple" },
      { id: "gal-8", url: "/images/region-bhubaneswar.webp", label: "Bhubaneswar Skyline" },
      { id: "gal-9", url: "/images/odisha-textile.webp", label: "Odisha Handloom" },
      { id: "gal-10", url: "/images/card-innovation.webp", label: "Innovation Lab" },
      { id: "gal-11", url: "/images/region-campus.webp", label: "GIET Approach" },
      { id: "gal-12", url: "/images/giet-campus.webp", label: "GIET Campus" },
    ],
  },
  leadershipSection: {
    eyebrow: "Leadership",
    visionariesHeading1: "THE",
    visionariesHeading2: "VISIONARIES",
    visionariesSubtitle:
      "Our visionary leadership and senior academic authorities steering the institution towards excellence and innovation.",
    coreEyebrow: "Core Conveners",
    coreHeading1: "MEET OUR",
    coreHeading2: "CORE TEAM",
    coreSubtitle: "Faculty conveners mentoring and guiding every team across InnovateX 6.0.",
    visionaries: defaultPatrons.map((p) => ({
      id: p.id,
      name: p.name,
      role: p.title,
      organization: "GIET Baniatangi",
      image: DEFAULT_VISIONARY_IMAGES[p.id] ?? "/images/leadership/chairman.jpg",
      group: "visionary",
      websiteUrl: "https://giet.edu.in/",
    })),
    coreTeam: [
      {
        id: "amita-das",
        name: "Prof. (Dr.) Amita Rani Das",
        role: "Convener",
        organization: "GIET Baniatangi",
        contact: "+91 7978243636",
        linkedinUrl: "https://www.linkedin.com/in/dr-amita-rani-das-602182386",
        image: "/images/leadership/amita.jpg",
        group: "core",
      },
      {
        id: "pramit-rout",
        name: "Prof. Pramit Chandra Rout",
        role: "Co-Convener",
        organization: "GIET Baniatangi",
        image: "/images/leadership/pramit.jpg",
        linkedinUrl: "https://www.linkedin.com/in/pramit-chandra-rout-073797145",
        group: "core",
      },
    ],
  },
  crewsSection: {
    eyebrow: "10 / THE CREWS",
    headingLine1: "One city.",
    headingEm: "Our crew.",
    subtitle: "Different talents. One shared vision.\nMeet the people making InnovateX happen.",
    collectiveLabel: "INNOVATEX / THE COLLECTIVE",
    releaseLine: "13 PEOPLE · 10 DEPARTMENTS · ONE VISION",
    members: DEFAULT_CREW_MEMBERS,
  },
  gietSection: {
    eyebrow: "The Home Base",
    headline: "MEET US AT",
    placeName: "GIET.",
    description:
      "Gandhi Institute for Education and Technology, Baniatangi — the real-world home of InnovateX 6.0.",
    locationPill: "BHUBANESWAR · ODISHA · INDIA",
    mapsLabel: "Find the campus",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=GIET+Baniatangi",
    campusImage: "/images/giet-campus-home.webp",
  },
  finalCta: {
    headingLine1: "READY TO",
    headingLine2: "MAKE HISTORY?",
    locationSuffix: "GIET BANIATANGI",
  },
  footer: {
    brandName: "INNOVATEX 6.0",
    backdropImage: "/images/footer-sunset.jpg",
    copyright: "© 2027 INNOVATEX 6.0 · GIET_ODISHA",
    honkText: "VROOM!",
    supportTitle: "Contact Support",
    supportSubtitle: "Direct helpline desk · InnovateX 6.0",
    supportContacts: [
      {
        id: "subhankar",
        name: "Subhankar Gaen",
        department: "Chief Organizer",
        accent: "#ff9b58",
        phone: "+91 76059 18102",
      },
      {
        id: "chandan",
        name: "Chandan Dash",
        department: "Chief Organizer",
        accent: "#ff9b58",
        phone: "+91 77352 89562",
      },
      {
        id: "bibhudatta",
        name: "Bibhudutta Mohanty",
        department: "Operations Lead",
        accent: "#7fd4e0",
        phone: "+91 78944 01737",
      },
    ],
    socials: [
      { id: "soc-ig", icon: "instagram", href: eventConfig.socials.instagram, label: "Instagram" },
      { id: "soc-li", icon: "linkedin", href: eventConfig.socials.linkedin, label: "LinkedIn" },
      { id: "soc-web", icon: "globe", href: eventConfig.socials.website, label: "GIET website" },
    ],
  },
};

function str(val: unknown, fallback: string, maxLen = 400): string {
  if (typeof val !== "string") return fallback;
  const clean = val.trim();
  return clean ? clean.slice(0, maxLen) : fallback;
}

function optionalStr(val: unknown, maxLen = 300): string | undefined {
  if (typeof val !== "string") return undefined;
  const clean = val.trim();
  return clean ? clean.slice(0, maxLen) : undefined;
}

function mediaStr(val: unknown, fallback: string): string {
  if (isSafeMediaUrl(val)) return String(val).trim();
  return fallback;
}

function hrefStr(val: unknown, fallback: string): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) return trimmed.slice(0, 500);
  return fallback;
}

const VALID_SOCIAL_ICONS = new Set<SiteSocialItem["icon"]>([
  "instagram",
  "linkedin",
  "globe",
  "x",
  "facebook",
  "youtube",
  "github",
]);

export function normalizeSiteContent(raw: unknown): LiveSiteContent {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_SITE_CONTENT;
  }
  const obj = raw as Record<string, Record<string, unknown> | unknown>;
  const sec = (k: keyof LiveSiteContent): Record<string, unknown> => {
    const v = obj[k];
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  };

  const heroRaw = sec("hero");
  const expRaw = sec("experience");
  const aboutRaw = sec("about");
  const tracksRaw = sec("tracksSection");
  const guidesRaw = sec("guidelinesSection");
  const prizesRaw = sec("prizesSection");
  const partnersRaw = sec("partnersSection");
  const channelsRaw = sec("channelsSection");
  const galleryRaw = sec("gallerySection");
  const leadRaw = sec("leadershipSection");
  const crewRaw = sec("crewsSection");
  const gietRaw = sec("gietSection");
  const ctaRaw = sec("finalCta");
  const footerRaw = sec("footer");

  const d = DEFAULT_SITE_CONTENT;

  return {
    hero: {
      locationBadge: str(heroRaw.locationBadge, d.hero.locationBadge, 120),
      titlePrefix: str(heroRaw.titlePrefix, d.hero.titlePrefix, 40),
      titleAccent: str(heroRaw.titleAccent, d.hero.titleAccent, 12),
      version: str(heroRaw.version, d.hero.version, 16),
      description: str(heroRaw.description, d.hero.description, 500),
      primaryCta: str(heroRaw.primaryCta, d.hero.primaryCta, 80),
      secondaryCtaOpen: str(heroRaw.secondaryCtaOpen, d.hero.secondaryCtaOpen, 60),
      secondaryCtaClosed: str(heroRaw.secondaryCtaClosed, d.hero.secondaryCtaClosed, 60),
    },
    marqueeItems: Array.isArray(obj.marqueeItems)
      ? obj.marqueeItems
          .map((item) => (typeof item === "string" ? item.trim().slice(0, 80) : ""))
          .filter(Boolean)
      : d.marqueeItems,
    experience: {
      eyebrow: str(expRaw.eyebrow, d.experience.eyebrow, 80),
      headingLine1: str(expRaw.headingLine1, d.experience.headingLine1, 80),
      headingLine2: str(expRaw.headingLine2, d.experience.headingLine2, 80),
      venueBadge: str(expRaw.venueBadge, d.experience.venueBadge, 140),
      countdownLabel: str(expRaw.countdownLabel, d.experience.countdownLabel, 100),
      openingLine: str(expRaw.openingLine, d.experience.openingLine, 120),
      facts: Array.isArray(expRaw.facts)
        ? expRaw.facts
            .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === "object"))
            .map((f, idx) => ({
              id: str(f.id, `fact-${idx + 1}`, 60),
              label: str(f.label, "Detail", 40),
              value: str(f.value, "TBA", 100),
              icon: str(f.icon, "sparkles", 40),
            }))
        : d.experience.facts,
    },
    about: {
      chip: str(aboutRaw.chip, d.about.chip, 80),
      headingLine1: str(aboutRaw.headingLine1, d.about.headingLine1, 80),
      headingLine2: str(aboutRaw.headingLine2, d.about.headingLine2, 80),
      body: str(aboutRaw.body, d.about.body, 800),
      stats: Array.isArray(aboutRaw.stats)
        ? aboutRaw.stats
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
            .map((s, idx) => ({
              id: str(s.id, `stat-${idx + 1}`, 50),
              value: Number.isFinite(Number(s.value)) ? Math.max(0, Number(s.value)) : 0,
              suffix: typeof s.suffix === "string" ? s.suffix.slice(0, 12) : "",
              label: str(s.label, "Metric", 60),
            }))
        : d.about.stats,
      pillars: Array.isArray(aboutRaw.pillars)
        ? aboutRaw.pillars
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
            .map((p, idx) => ({
              id: str(p.id, `pillar-${idx + 1}`, 50),
              title: str(p.title, "Pillar", 40),
              line: str(p.line, "", 200),
              accent: /^#[0-9a-fA-F]{3,8}$/.test(String(p.accent ?? ""))
                ? String(p.accent)
                : "#ff9b58",
              icon: str(p.icon, "wrench", 40),
            }))
        : d.about.pillars,
    },
    tracksSection: {
      eyebrow: str(tracksRaw.eyebrow, d.tracksSection.eyebrow, 80),
      headingLocked1: str(tracksRaw.headingLocked1, d.tracksSection.headingLocked1, 80),
      headingLocked2: str(tracksRaw.headingLocked2, d.tracksSection.headingLocked2, 80),
      headingUnlocked1: str(tracksRaw.headingUnlocked1, d.tracksSection.headingUnlocked1, 80),
      headingUnlocked2: str(tracksRaw.headingUnlocked2, d.tracksSection.headingUnlocked2, 80),
      subtitleLocked: str(tracksRaw.subtitleLocked, d.tracksSection.subtitleLocked, 400),
      subtitleUnlocked: str(tracksRaw.subtitleUnlocked, d.tracksSection.subtitleUnlocked, 400),
      tracks: Array.isArray(tracksRaw.tracks) && tracksRaw.tracks.length > 0
        ? tracksRaw.tracks
            .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
            .map((t, idx) => ({
              id: str(t.id, d.tracksSection.tracks[idx]?.id ?? `track-${idx + 1}`, 60),
              title: str(t.title, "Track", 100),
              description: str(t.description, "", 320),
              eligibility: str(t.eligibility, "Teams of 2–5 · Open to all departments", 140),
              accent: /^#[0-9a-fA-F]{3,8}$/.test(String(t.accent ?? ""))
                ? String(t.accent)
                : "#ff9b58",
            }))
        : d.tracksSection.tracks,
    },
    guidelinesSection: {
      eyebrow: str(guidesRaw.eyebrow, d.guidelinesSection.eyebrow, 80),
      headingLine1: str(guidesRaw.headingLine1, d.guidelinesSection.headingLine1, 80),
      headingLine2: str(guidesRaw.headingLine2, d.guidelinesSection.headingLine2, 80),
      subtitle: str(guidesRaw.subtitle, d.guidelinesSection.subtitle, 300),
      badgeLeft: str(guidesRaw.badgeLeft, d.guidelinesSection.badgeLeft, 80),
      badgeRight: str(guidesRaw.badgeRight, d.guidelinesSection.badgeRight, 80),
      cards: Array.isArray(guidesRaw.cards)
        ? guidesRaw.cards
            .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
            .map((c, idx) => ({
              id: str(c.id, `guide-${idx + 1}`, 50),
              title: str(c.title, "Guideline", 80),
              icon: str(c.icon, "shield", 40),
              accent: /^#[0-9a-fA-F]{3,8}$/.test(String(c.accent ?? ""))
                ? String(c.accent)
                : "#ff9b58",
              items: Array.isArray(c.items)
                ? c.items.map((x) => (typeof x === "string" ? x.trim().slice(0, 200) : "")).filter(Boolean)
                : [],
            }))
        : d.guidelinesSection.cards,
      submissionTitle: str(guidesRaw.submissionTitle, d.guidelinesSection.submissionTitle, 80),
      submissionProcess: Array.isArray(guidesRaw.submissionProcess)
        ? guidesRaw.submissionProcess
            .map((x) => (typeof x === "string" ? x.trim().slice(0, 200) : ""))
            .filter(Boolean)
        : d.guidelinesSection.submissionProcess,
      resourcesTitle: str(guidesRaw.resourcesTitle, d.guidelinesSection.resourcesTitle, 80),
      helpfulResources: Array.isArray(guidesRaw.helpfulResources)
        ? guidesRaw.helpfulResources
            .map((x) => (typeof x === "string" ? x.trim().slice(0, 200) : ""))
            .filter(Boolean)
        : d.guidelinesSection.helpfulResources,
      footerNote: str(guidesRaw.footerNote, d.guidelinesSection.footerNote, 240),
    },
    prizesSection: {
      eyebrow: str(prizesRaw.eyebrow, d.prizesSection.eyebrow, 80),
      headingLine1: str(prizesRaw.headingLine1, d.prizesSection.headingLine1, 80),
      headingLine2: str(prizesRaw.headingLine2, d.prizesSection.headingLine2, 80),
      subtitle: str(prizesRaw.subtitle, d.prizesSection.subtitle, 300),
      scratchLabel: str(prizesRaw.scratchLabel, d.prizesSection.scratchLabel, 60),
      dateLabel: str(prizesRaw.dateLabel, d.prizesSection.dateLabel, 60),
    },
    partnersSection: {
      eyebrow: str(partnersRaw.eyebrow, d.partnersSection.eyebrow, 80),
      headingLine1: str(partnersRaw.headingLine1, d.partnersSection.headingLine1, 80),
      headingLine2: str(partnersRaw.headingLine2, d.partnersSection.headingLine2, 80),
      subtitle: str(partnersRaw.subtitle, d.partnersSection.subtitle, 300),
      ctaBadge: str(partnersRaw.ctaBadge, d.partnersSection.ctaBadge, 80),
      ctaHeading: str(partnersRaw.ctaHeading, d.partnersSection.ctaHeading, 140),
      ctaDescription: str(partnersRaw.ctaDescription, d.partnersSection.ctaDescription, 340),
      ctaButtonLabel: str(partnersRaw.ctaButtonLabel, d.partnersSection.ctaButtonLabel, 60),
      ctaHref: hrefStr(partnersRaw.ctaHref, d.partnersSection.ctaHref),
    },
    channelsSection: {
      badge: str(channelsRaw.badge, d.channelsSection.badge, 80),
      headingLine1: str(channelsRaw.headingLine1, d.channelsSection.headingLine1, 80),
      headingLine2: str(channelsRaw.headingLine2, d.channelsSection.headingLine2, 80),
      subtitle: str(channelsRaw.subtitle, d.channelsSection.subtitle, 300),
      qrImage: mediaStr(channelsRaw.qrImage, d.channelsSection.qrImage),
      qrHref: hrefStr(channelsRaw.qrHref, d.channelsSection.qrHref),
      qrCaption: str(channelsRaw.qrCaption, d.channelsSection.qrCaption, 60),
      channels: Array.isArray(channelsRaw.channels)
        ? channelsRaw.channels
            .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
            .map((c, idx) => ({
              id: str(c.id, `ch-${idx + 1}`, 50),
              label: str(c.label, "Channel", 50),
              handle: str(c.handle, "", 120),
              href: hrefStr(c.href, "#"),
              icon: str(c.icon, "globe", 40),
              accent: /^#[0-9a-fA-F]{3,8}$/.test(String(c.accent ?? ""))
                ? String(c.accent)
                : "#7fd4e0",
            }))
        : d.channelsSection.channels,
    },
    gallerySection: {
      eyebrow: str(galleryRaw.eyebrow, d.gallerySection.eyebrow, 80),
      heading: str(galleryRaw.heading, d.gallerySection.heading, 80),
      caption: str(galleryRaw.caption, d.gallerySection.caption, 180),
      images: Array.isArray(galleryRaw.images)
        ? galleryRaw.images
            .filter((img): img is Record<string, unknown> => Boolean(img && typeof img === "object"))
            .map((img, idx) => {
              const url = mediaStr(img.url, "");
              if (!url) return null;
              return {
                id: str(img.id, `gal-${idx + 1}`, 50),
                url,
                label: str(img.label, `Gallery Photo ${idx + 1}`, 100),
              };
            })
            .filter((img): img is SiteGalleryImage => img !== null)
        : d.gallerySection.images,
    },
    leadershipSection: {
      eyebrow: str(leadRaw.eyebrow, d.leadershipSection.eyebrow, 80),
      visionariesHeading1: str(leadRaw.visionariesHeading1, d.leadershipSection.visionariesHeading1, 60),
      visionariesHeading2: str(leadRaw.visionariesHeading2, d.leadershipSection.visionariesHeading2, 60),
      visionariesSubtitle: str(leadRaw.visionariesSubtitle, d.leadershipSection.visionariesSubtitle, 300),
      coreEyebrow: str(leadRaw.coreEyebrow, d.leadershipSection.coreEyebrow, 60),
      coreHeading1: str(leadRaw.coreHeading1, d.leadershipSection.coreHeading1, 60),
      coreHeading2: str(leadRaw.coreHeading2, d.leadershipSection.coreHeading2, 60),
      coreSubtitle: str(leadRaw.coreSubtitle, d.leadershipSection.coreSubtitle, 300),
      visionaries: Array.isArray(leadRaw.visionaries)
        ? leadRaw.visionaries
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
            .map((p, idx) => ({
              id: str(p.id, `vis-${idx + 1}`, 60),
              name: str(p.name, "Leader", 100),
              role: str(p.role, "Patron", 80),
              organization: str(p.organization, "GIET Baniatangi", 100),
              image: isSafeMediaUrl(p.image) ? String(p.image).trim() : "",
              group: "visionary",
              linkedinUrl: optionalStr(p.linkedinUrl, 300),
              contact: optionalStr(p.contact, 60),
              websiteUrl: optionalStr(p.websiteUrl, 300) ?? "https://giet.edu.in/",
            }))
        : d.leadershipSection.visionaries,
      coreTeam: Array.isArray(leadRaw.coreTeam)
        ? leadRaw.coreTeam
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
            .map((p, idx) => ({
              id: str(p.id, `core-${idx + 1}`, 60),
              name: str(p.name, "Convener", 100),
              role: str(p.role, "Convener", 80),
              organization: str(p.organization, "GIET Baniatangi", 100),
              image: isSafeMediaUrl(p.image) ? String(p.image).trim() : "",
              group: "core",
              linkedinUrl: optionalStr(p.linkedinUrl, 300),
              contact: optionalStr(p.contact, 60),
              websiteUrl: optionalStr(p.websiteUrl, 300),
            }))
        : d.leadershipSection.coreTeam,
    },
    crewsSection: {
      eyebrow: str(crewRaw.eyebrow, d.crewsSection.eyebrow, 80),
      headingLine1: str(crewRaw.headingLine1, d.crewsSection.headingLine1, 80),
      headingEm: str(crewRaw.headingEm, d.crewsSection.headingEm, 80),
      subtitle: str(crewRaw.subtitle, d.crewsSection.subtitle, 240),
      collectiveLabel: str(crewRaw.collectiveLabel, d.crewsSection.collectiveLabel, 100),
      releaseLine: str(crewRaw.releaseLine, d.crewsSection.releaseLine, 120),
      members: Array.isArray(crewRaw.members)
        ? crewRaw.members
            .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
            .map((m, idx) => ({
              id: str(m.id, `IX-${String(idx + 1).padStart(3, "0")}`, 40),
              name: str(m.name, "Crew Member", 100),
              role: str(m.role, "Organizer", 80),
              departmentId: str(m.departmentId, "chief", 60),
              image: mediaStr(m.image, "/assets/crew/characters/Subhankar Gaen.webp"),
              biography: optionalStr(m.biography, 400),
              linkedinUrl: optionalStr(m.linkedinUrl, 300),
              instagramUrl: optionalStr(m.instagramUrl, 300),
              githubUrl: optionalStr(m.githubUrl, 300),
            }))
        : d.crewsSection.members,
    },
    gietSection: {
      eyebrow: str(gietRaw.eyebrow, d.gietSection.eyebrow, 80),
      headline: str(gietRaw.headline, d.gietSection.headline, 80),
      placeName: str(gietRaw.placeName, d.gietSection.placeName, 80),
      description: str(gietRaw.description, d.gietSection.description, 400),
      locationPill: str(gietRaw.locationPill, d.gietSection.locationPill, 100),
      mapsLabel: str(gietRaw.mapsLabel, d.gietSection.mapsLabel, 80),
      mapsUrl: hrefStr(gietRaw.mapsUrl, d.gietSection.mapsUrl),
      campusImage: mediaStr(gietRaw.campusImage, d.gietSection.campusImage),
    },
    finalCta: {
      headingLine1: str(ctaRaw.headingLine1, d.finalCta.headingLine1, 80),
      headingLine2: str(ctaRaw.headingLine2, d.finalCta.headingLine2, 80),
      locationSuffix: str(ctaRaw.locationSuffix, d.finalCta.locationSuffix, 100),
    },
    footer: {
      brandName: str(footerRaw.brandName, d.footer.brandName, 80),
      backdropImage: mediaStr(footerRaw.backdropImage, d.footer.backdropImage),
      copyright: str(footerRaw.copyright, d.footer.copyright, 160),
      honkText: str(footerRaw.honkText, d.footer.honkText, 30),
      supportTitle: str(footerRaw.supportTitle, d.footer.supportTitle, 80),
      supportSubtitle: str(footerRaw.supportSubtitle, d.footer.supportSubtitle, 140),
      supportContacts: Array.isArray(footerRaw.supportContacts)
        ? footerRaw.supportContacts
            .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
            .map((c, idx) => ({
              id: str(c.id, `sup-${idx + 1}`, 50),
              name: str(c.name, "Organizer", 80),
              department: str(c.department, "Support Desk", 80),
              phone: str(c.phone, "", 40),
              accent: /^#[0-9a-fA-F]{3,8}$/.test(String(c.accent ?? ""))
                ? String(c.accent)
                : "#ff9b58",
            }))
        : d.footer.supportContacts,
      socials: Array.isArray(footerRaw.socials)
        ? footerRaw.socials
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
            .map((s, idx) => {
              const rawIcon = String(s.icon ?? "globe") as SiteSocialItem["icon"];
              return {
                id: str(s.id, `soc-${idx + 1}`, 40),
                icon: VALID_SOCIAL_ICONS.has(rawIcon) ? rawIcon : "globe",
                href: hrefStr(s.href, "#"),
                label: str(s.label, "Social", 60),
              };
            })
        : d.footer.socials,
    },
  };
}
