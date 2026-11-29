/**
 * INNOVATEX 6.0 — configurable event content.
 * All event information is data-driven. Organizers can update these values
 * (or edit them later via the admin panel / future backend) without
 * touching UI components. No dates, fees, prize amounts or official rules
 * are fabricated — unavailable values are explicitly marked as TBA.
 */

export interface EventTrack {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name hint
  accent: string; // css color
  problemStatements: string[];
  eligibility: string;
  active: boolean;
}

export interface ScheduleItem {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  activity: string;
  description: string;
  location: string;
  status: "TBA" | "SCHEDULED" | "LIVE" | "DONE";
}

export interface Prize {
  id: string;
  title: string;
  amount: string | null;
  category: string;
  benefits: string[];
  sponsor: string | null;
  accent: string;
}

export interface Sponsor {
  id: string;
  name: string;
  category: string;
  website?: string;
  description: string;
  placeholder: boolean;
}

export interface Highlight {
  id: string;
  title: string;
  description: string;
  tag: string;
  accent: string;
}

export interface TeamRole {
  id: string;
  role: string;
  department: string;
  description: string;
  filled: boolean;
}

export interface OdishaSpot {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
}

/** One chapter of the cinematic "Odisha journey" scroll story on the homepage. */
export interface JourneyRegion {
  id: string;
  chapter: string; // "01"–"04"
  name: string;
  description: string;
  image: string;
}

/** Spirit-of-the-event guidelines (non-invented, generic code of conduct). */
export interface Guideline {
  id: string;
  icon: string; // lucide icon name hint
  title: string;
  description: string;
}

export const eventConfig = {
  name: "INNOVATEX",
  edition: "6.0",
  tagline: "THE NEXT FRONTIER",
  campaign: "EXPLORE. REGISTER. INNOVATE.",
  description:
    "An immersive celebration of innovation, technology, creativity and collaboration — set inside a playable open-world Odisha.",
  longDescription:
    "INNOVATEX 6.0 is a next-generation hackathon experience hosted at GIET. Built around the world of Odisha — its coastlines, heritage and creative energy — it invites builders, designers and dreamers to explore, collaborate and ship ideas that matter.",
  venue: "GIET Campus, Odisha",
  registrationOpen: true,
  dates: null as string | null, // To be announced by organizers
  deadline: null as string | null,
  mode: "Hackathon + Open-World Experience",
  organizerLine: "Organized by the GIET innovation community",
};

export const welcomeCards = [
  {
    id: "innovation",
    title: "INNOVATION",
    accent: "#ff9b58",
    description:
      "A hackathon built around bold ideas. Solve meaningful challenges, pitch original concepts and push boundaries with like-minded builders.",
    image: "/images/card-innovation.png",
  },
  {
    id: "technology",
    title: "TECHNOLOGY",
    accent: "#42c9de",
    description:
      "From AI to web platforms, work with the tools that shape tomorrow. Creative problem solving meets hands-on engineering.",
    image: "/images/card-technology.png",
  },
  {
    id: "collaboration",
    title: "COLLABORATION",
    accent: "#7ef29d",
    description:
      "Team up, network and grow. Great products are built together — find your crew, share skills and build lasting connections.",
    image: "/images/card-collaboration.png",
  },
  {
    id: "experience",
    title: "EXPERIENCE",
    accent: "#f044a8",
    description:
      "More than a competition — an event week of campus activities, exploration, mentorship and unforgettable moments.",
    image: "/images/card-experience.png",
  },
];

export const highlights: Highlight[] = [
  {
    id: "h1",
    title: "Open-World First",
    tag: "SIGNATURE",
    accent: "#f044a8",
    description:
      "The first hackathon you can walk through. Explore a playable Odisha — from the Coastal Highway to the GIET campus — right in your browser.",
  },
  {
    id: "h2",
    title: "Build Weekend",
    tag: "FORMAT",
    accent: "#2189ff",
    description:
      "A focused hackathon format: team up, pick a track, build over the event window and demo your work to mentors and judges.",
  },
  {
    id: "h3",
    title: "Mentor Network",
    tag: "SUPPORT",
    accent: "#42c9de",
    description:
      "Industry mentors and faculty guides available through the build to help teams sharpen ideas, architecture and pitches.",
  },
  {
    id: "h4",
    title: "Live Demos",
    tag: "SHOWCASE",
    accent: "#ff9b58",
    description:
      "Every qualifying team gets stage time. Demo live, gather feedback and compete for recognition across the tracks.",
  },
];

export const tracks: EventTrack[] = [
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    description:
      "Build intelligent systems that solve real problems — from assistants and vision to predictive tools.",
    icon: "brain-circuit",
    accent: "#923df2",
    problemStatements: [
      "Build an AI study companion for first-generation college students.",
      "Create a vision tool that helps preserve Odisha heritage artifacts digitally.",
    ],
    eligibility: "Open to all participants",
    active: true,
  },
  {
    id: "web-platforms",
    title: "Web & Platforms",
    description:
      "Craft fast, accessible platforms — dashboards, marketplaces and community tools.",
    icon: "globe",
    accent: "#2189ff",
    problemStatements: [
      "Design a campus utility platform that unifies events, notices and lost-and-found.",
      "Build a hyperlocal marketplace for Odisha artisans.",
    ],
    eligibility: "Open to all participants",
    active: true,
  },
  {
    id: "health-tech",
    title: "HealthTech",
    description:
      "Technology for wellbeing — access, awareness and preventive healthcare.",
    icon: "heart-pulse",
    accent: "#f044a8",
    problemStatements: [
      "Build a mental-wellness companion for exam season.",
      "Create a rural health-access navigator in local languages.",
    ],
    eligibility: "Open to all participants",
    active: true,
  },
  {
    id: "sustainability",
    title: "Sustainability",
    description:
      "Hack for the planet — climate, oceans, energy and sustainable communities.",
    icon: "leaf",
    accent: "#7ef29d",
    problemStatements: [
      "Build a tool that tracks and rewards low-carbon campus commuting.",
      "Prototype a coastal-risk awareness system for Odisha villages.",
    ],
    eligibility: "Open to all participants",
    active: true,
  },
  {
    id: "fintech",
    title: "FinTech & Commerce",
    description:
      "Payments, savings and inclusive finance for the next billion users.",
    icon: "landmark",
    accent: "#ff9b58",
    problemStatements: [
      "Design a group-savings tool for student clubs.",
      "Build a transparent donation tracker for local NGOs.",
    ],
    eligibility: "Open to all participants",
    active: true,
  },
  {
    id: "open-innovation",
    title: "Open Innovation",
    description:
      "Wildcard track — bring any bold idea that doesn't fit elsewhere.",
    icon: "rocket",
    accent: "#42c9de",
    problemStatements: ["Surprise us. Any problem, any stack, any audience."],
    eligibility: "Open to all participants",
    active: true,
  },
];

export const schedule: ScheduleItem[] = [
  {
    id: "s1",
    day: "To be announced",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Registration & Check-in",
    description: "Team check-in, kit distribution and venue onboarding.",
    location: "GIET Campus — Main Gate",
    status: "TBA",
  },
  {
    id: "s2",
    day: "To be announced",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Opening Ceremony",
    description: "Keynote, track briefings and hackathon kickoff.",
    location: "Innovation Arena",
    status: "TBA",
  },
  {
    id: "s3",
    day: "To be announced",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Hacking Window",
    description: "Heads-down build time with mentor office hours.",
    location: "Build Halls",
    status: "TBA",
  },
  {
    id: "s4",
    day: "To be announced",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Demo & Judging",
    description: "Live team demos and jury evaluation.",
    location: "Innovation Arena",
    status: "TBA",
  },
  {
    id: "s5",
    day: "To be announced",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Awards & Closing",
    description: "Winner announcements and closing ceremony.",
    location: "Innovation Arena",
    status: "TBA",
  },
];

/**
 * Award categories for INNOVATEX 6.0 (6 official awards).
 * Amounts are intentionally null — prize money is announced at the event.
 * NOTE: ids changed from p1..p3 to semantic ids (winner, first-runners-up, ...).
 */
export const prizes: Prize[] = [
  {
    id: "winner",
    title: "Winner",
    amount: null,
    category: "Champion Team",
    benefits: ["Winner trophy", "Certificates", "Champion recognition"],
    sponsor: null,
    accent: "#ff9b58",
  },
  {
    id: "first-runners-up",
    title: "1st Runners Up",
    amount: null,
    category: "Second Place",
    benefits: ["Runners-up trophy", "Certificates"],
    sponsor: null,
    accent: "#8d47e8",
  },
  {
    id: "best-design",
    title: "Best Design",
    amount: null,
    category: "Jury Award",
    benefits: ["Recognition plaque", "Certificates"],
    sponsor: null,
    accent: "#e15aa8",
  },
  {
    id: "most-innovative",
    title: "Most Innovative",
    amount: null,
    category: "Jury Award",
    benefits: ["Recognition plaque", "Certificates"],
    sponsor: null,
    accent: "#3d84e8",
  },
  {
    id: "peoples-choice",
    title: "People's Choice",
    amount: null,
    category: "Audience Award",
    benefits: ["Audience trophy", "Certificates"],
    sponsor: null,
    accent: "#7fd4e0",
  },
  {
    id: "dark-horse",
    title: "Dark Horse Award",
    amount: null,
    category: "Wildcard Excellence",
    benefits: ["Recognition plaque", "Certificates"],
    sponsor: null,
    accent: "#2e7d5b",
  },
];

export const sponsors: Sponsor[] = [
  {
    id: "sp1",
    name: "Title Partner",
    category: "Title Sponsorship",
    description: "Prime branding across the event and stage.",
    placeholder: true,
  },
  {
    id: "sp2",
    name: "Tech Partner",
    category: "Technology",
    description: "APIs, cloud credits and tooling for builders.",
    placeholder: true,
  },
  {
    id: "sp3",
    name: "Community Partner",
    category: "Community",
    description: "Developer communities and student chapters.",
    placeholder: true,
  },
  {
    id: "sp4",
    name: "Media Partner",
    category: "Media",
    description: "Coverage and storytelling for the event.",
    placeholder: true,
  },
  {
    id: "sp5",
    name: "Food & Hospitality",
    category: "Hospitality",
    description: "Keeping our builders energized.",
    placeholder: true,
  },
  {
    id: "sp6",
    name: "Your Brand Here",
    category: "Open",
    description: "Partner with INNOVATEX 6.0 — reach the next generation of builders.",
    placeholder: true,
  },
];

export const teamRoles: TeamRole[] = [
  {
    id: "t1",
    role: "Event Lead",
    department: "Organizing Committee",
    description: "Owns the overall event vision and execution.",
    filled: false,
  },
  {
    id: "t2",
    role: "Technical Lead",
    department: "Engineering",
    description: "Runs platform, infra and the open-world experience.",
    filled: false,
  },
  {
    id: "t3",
    role: "Design Lead",
    department: "Creative",
    description: "Shapes the visual identity of INNOVATEX 6.0.",
    filled: false,
  },
  {
    id: "t4",
    role: "Sponsorship Lead",
    department: "Partnerships",
    description: "Builds partner relationships and support.",
    filled: false,
  },
];

export const odishaSpots: OdishaSpot[] = [
  {
    id: "jagannath",
    name: "Jagannath Temple",
    subtitle: "Puri",
    description:
      "One of India's most revered landmarks, the towering shikhara of Jagannath Temple defines the skyline of Puri and anchors the Rath Yatra tradition.",
    image: "/images/odisha-jagannath.png",
  },
  {
    id: "lingaraj",
    name: "Lingaraj Temple",
    subtitle: "Bhubaneswar",
    description:
      "A masterpiece of Kalinga architecture in the Old Town of Bhubaneswar — carved stone rising over a thousand years of living heritage.",
    image: "/images/odisha-lingaraj.png",
  },
  {
    id: "konark",
    name: "Konark Sun Temple",
    subtitle: "Konark",
    description:
      "The 13th-century Sun Temple shaped as a colossal stone chariot — a UNESCO World Heritage icon of Odisha's craft.",
    image: "/images/odisha-konark.png",
  },
  {
    id: "chilika",
    name: "Chilika Lake",
    subtitle: "Ganjam / Khordha / Puri",
    description:
      "Asia's largest brackish-water lagoon — dolphins, migratory birds and mirror-like sunsets along the Odisha coast.",
    image: "/images/odisha-chilika.png",
  },
  {
    id: "coast",
    name: "Odisha Coastline",
    subtitle: "Bay of Bengal",
    description:
      "Golden beaches and palm-lined coastal roads where the Bay of Bengal meets the land — the inspiration for our Coastal Highway.",
    image: "/images/odisha-coast.png",
  },
  {
    id: "textile",
    name: "Sambalpuri Weaves",
    subtitle: "Handloom Heritage",
    description:
      "World-famous ikat weaves in red, white and black — the same threads that inspire our protagonist's gamucha.",
    image: "/images/odisha-textile.png",
  },
];

/**
 * The four chapters of the homepage scroll story — a cinematic drive
 * across Odisha that ends at the GIET Innovation Campus.
 */
export const journeyRegions: JourneyRegion[] = [
  {
    id: "coast",
    chapter: "01",
    name: "The Coastal Road",
    description:
      "Palm-lined highway, the Bay of Bengal on your right and dusk settling over the water — where every journey begins.",
    image: "/images/region-coast.png",
  },
  {
    id: "puri",
    chapter: "02",
    name: "The Sacred City",
    description:
      "Puri — ancient spires over golden sands, where a millennium of heritage watches over the modern world.",
    image: "/images/region-puri.png",
  },
  {
    id: "bhubaneswar",
    chapter: "03",
    name: "The Temple Metropolis",
    description:
      "Bhubaneswar — the city of temples turned tech corridor, where Kalinga stone meets startup energy.",
    image: "/images/region-bhubaneswar.png",
  },
  {
    id: "campus",
    chapter: "04",
    name: "The Innovation Campus",
    description:
      "GIET, Baniatangi — the final destination. Where ideas meet mentors, stages and the judges' table.",
    image: "/images/region-campus.png",
  },
];

/** Spirit-of-the-event expectations shown as a compact strip on the homepage. */
export const guidelines: Guideline[] = [
  {
    id: "g-team",
    icon: "users",
    title: "Form a team",
    description: "Register as a team and build together — solo entries follow the same registration flow.",
  },
  {
    id: "g-window",
    icon: "clock",
    title: "Build within the event window",
    description: "All development happens inside the announced hackathon window.",
  },
  {
    id: "g-original",
    icon: "code",
    title: "Original work only",
    description: "Demo work your team actually built during the event — judges will check.",
  },
  {
    id: "g-respect",
    icon: "heart-pulse",
    title: "Respect the campus",
    description: "Look after the venue, the people and each other. It is a community event.",
  },
];

/** Demo announcements — replaced by live data from the admin panel. */
export const demoAnnouncements = [
  {
    id: "demo-1",
    category: "REGISTRATION",
    title: "Registrations are open",
    description:
      "Registration for INNOVATEX 6.0 is now open. Create your team, pick a track and secure your slot at GIET.",
    date: "Recently announced",
    priority: "HIGH" as const,
  },
  {
    id: "demo-2",
    category: "EVENT",
    title: "Explore the Open World",
    description:
      "Take the Coastal GT for a spin — the interactive Odisha world is live in your browser. Discover Puri, Bhubaneswar and the GIET campus.",
    date: "Recently announced",
    priority: "NORMAL" as const,
  },
  {
    id: "demo-3",
    category: "SCHEDULE",
    title: "Event schedule announcement soon",
    description:
      "Official dates and the full run-of-show will be published by the organizers shortly. Watch this space.",
    date: "Recently announced",
    priority: "NORMAL" as const,
  },
];
