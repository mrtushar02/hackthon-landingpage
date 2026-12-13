/**
 * INNOVATEX 6.0 — configurable event content.
 * Facts follow the InnovateX series at GIET Baniatangi:
 * 30-hour format, 13–14 March 2027, teams of 2–5, ₹500 per team.
 * Organizers can update any value here (or via the admin panel)
 * without touching UI components.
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

export interface JudgingCriterion {
  id: string;
  label: string;
  weight: number; // percent
}

/** Decorative geometry used by the generated partner logo mark. */
export type PartnerLogoShape = "orbit" | "crest" | "chevron" | "hex" | "rings" | "grid";

export interface Sponsor {
  id: string;
  name: string;
  category: string;
  website?: string;
  description: string;
  placeholder: boolean;
  /** Optional custom emblem / institutional logo URL. */
  logoUrl?: string;
  /**
   * Generated monogram mark shown on the partner card. These are original
   * typographic marks, not official trademarks — swap in real logo files
   * when the partnerships are confirmed.
   */
  logo: { monogram: string; shape: PartnerLogoShape };
}

export interface Highlight {
  id: string;
  title: string;
  description: string;
  tag: string;
  accent: string;
}

export interface Patron {
  id: string;
  name: string;
  title: string;
}

/**
 * The InnovateX 6.0 core team — ten lead roles covering every facet of
 * the weekend, exactly as published by the organizing desk.
 */
export const coreTeam: TeamGroup[] = [
  {
    id: "chief",
    role: "Chief Organizer",
    icon: "crown",
    accent: "#ff9b58",
    members: ["Subhankar Gaen", "Chandan Dash"],
  },
  {
    id: "operations",
    role: "Operations Lead",
    icon: "clipboard-list",
    accent: "#7fd4e0",
    members: ["Bibhudutta Mohanty"],
  },
  {
    id: "pr-outreach",
    role: "PR & Outreach Lead",
    icon: "megaphone",
    accent: "#e15aa8",
    members: ["Subham Pradhan"],
  },
  {
    id: "event-management",
    role: "Event Management Lead",
    icon: "calendar-check",
    accent: "#8d47e8",
    members: ["Dibya Prasad Mohanty", "Durga Prasad Behera"],
  },
  {
    id: "technical",
    role: "Technical Lead",
    icon: "cpu",
    accent: "#7ef29d",
    members: ["Tushar Ranjan Biswal"],
  },
  {
    id: "creative-design",
    role: "Creative Design Lead",
    icon: "palette",
    accent: "#ff4d9d",
    members: ["Smruti Ranjan Behera"],
  },
  {
    id: "security",
    role: "Security & Discipline Lead",
    icon: "shield",
    accent: "#ffc76b",
    members: ["Amit Kumar Sahoo"],
  },
  {
    id: "hospitality",
    role: "Hospitality & Accommodation Lead",
    icon: "hand-platter",
    accent: "#63e6be",
    members: ["Asmit Kumar Pattnayak", "Harapriya Behera"],
  },
  {
    id: "experience",
    role: "Event Experience Lead",
    icon: "sparkles",
    accent: "#ff8fab",
    members: ["Lipika Jena"],
  },
  {
    id: "media",
    role: "Media & Production Lead",
    icon: "clapperboard",
    accent: "#b197fc",
    members: ["Bibhu Prasad Panda"],
  },
];

export interface WelcomeCard {
  id: string;
  title: string;
  accent: string;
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

/** A pinned zone chip shown over the journey artwork. */
export interface ZonePin {
  chapter: string;
  label: string;
}

/** One card of the "04 / Guidelines" playbook section. */
export interface GuidelineCard {
  id: string;
  title: string;
  icon: string; // lucide icon name hint
  accent: string; // css color
  items: string[];
}

export const eventConfig = {
  name: "INNOVATEX",
  edition: "6.0",
  tagline: "THE NEXT FRONTIER",
  campaign: "EXPLORE. REGISTER. INNOVATE.",
  description:
    "An immersive celebration of innovation, technology, creativity, and collaboration, presented by Gandhi Institute for Education and Technology (GIET) Autonomous.",
  longDescription:
    "InnovateX 6.0 brings the energy of an open-world adventure to a real-world innovation challenge at GIET. Discover Odisha-inspired destinations, connect with builders and make your mark.",
  venue: "GIET Campus, Baniatangi, Odisha",
  registrationOpen: true,
  dates: "13–14 March 2027",
  deadline: "11 March 2027",
  mode: "30-hour hackathon",
  fee: "₹500 per team",
  teamSize: "Teams of 2–5",
  capacity: "400+ innovators",
  prizePool: "₹2,00,000",
  organizerLine: "Organized by the GIET innovation community",
  socials: {
    whatsapp: "https://chat.whatsapp.com/JkV3nAseOgCDFCzicxZAI8?s=cl&p=a&iam=2",
    instagram: "https://www.instagram.com/innovatex_6.0_giet?avpt=MWQ2c3Vycm44a3Fxag==",
    linkedin: "https://www.linkedin.com/company/giet-hackathon-club-baniatangi/",
    website: "https://giet.edu.in/",
  },
};

export const welcomeCards: WelcomeCard[] = [
  {
    id: "innovation",
    title: "Innovation",
    accent: "#ff9b58",
    description: "Bold ideas turned into working prototypes in one weekend.",
    image: "/images/card-innovation.webp",
  },
  {
    id: "technology",
    title: "Technology",
    accent: "#7fd4e0",
    description: "AI, platforms and the tools that shape tomorrow.",
    image: "/images/card-technology.webp",
  },
  {
    id: "collaboration",
    title: "Collaboration",
    accent: "#7ef29d",
    description: "Find your crew, share skills and build together.",
    image: "/images/card-collaboration.webp",
  },
  {
    id: "experience",
    title: "Experience",
    accent: "#e15aa8",
    description: "A weekend of building, mentorship and exploration.",
    image: "/images/card-experience.webp",
  },
];

/** Tracks for the 6.0 season — official challenge statements release at the opening ceremony. */
export const tracks: EventTrack[] = [
  {
    id: "technology-ai",
    title: "Technology & AI",
    description:
      "Intelligent systems, applied machine learning and automation that solve real problems.",
    icon: "brain-circuit",
    accent: "#ff9b58",
    problemStatements: [
      "Official challenge statement releases at the opening ceremony — 13 March 2027.",
    ],
    eligibility: "Teams of 2–5 · Open to all departments",
    active: true,
  },
  {
    id: "sustainable-futures",
    title: "Sustainable Futures",
    description:
      "Climate, clean energy, coastal resilience and sustainable communities.",
    icon: "leaf",
    accent: "#7ef29d",
    problemStatements: [
      "Official challenge statement releases at the opening ceremony — 13 March 2027.",
    ],
    eligibility: "Teams of 2–5 · Open to all departments",
    active: true,
  },
  {
    id: "digital-experiences",
    title: "Digital Experiences",
    description:
      "Web platforms, apps, games and immersive experiences people love to use.",
    icon: "globe",
    accent: "#e15aa8",
    problemStatements: [
      "Official challenge statement releases at the opening ceremony — 13 March 2027.",
    ],
    eligibility: "Teams of 2–5 · Open to all departments",
    active: true,
  },
  {
    id: "open-innovation",
    title: "Open Innovation",
    description: "Wildcard track — any bold idea that doesn't fit elsewhere.",
    icon: "rocket",
    accent: "#8d47e8",
    problemStatements: [
      "Official challenge statement releases at the opening ceremony — 13 March 2027.",
    ],
    eligibility: "Teams of 2–5 · Open to all departments",
    active: true,
  },
];

/** Judging weights used across every theme (InnovateX standard criteria). */
export const judgingCriteria: JudgingCriterion[] = [
  { id: "innovation", label: "Innovation", weight: 40 },
  { id: "complexity", label: "Technical Complexity", weight: 30 },
  { id: "design", label: "Design / UX", weight: 20 },
  { id: "impact", label: "Practical Impact", weight: 10 },
];

export const schedule: ScheduleItem[] = [
  {
    id: "s1",
    day: "Open now",
    startTime: "09:00 AM",
    endTime: "—",
    activity: "Registration Open",
    description: "Teams of 2–5 · ₹500 per team — lock your slot before the window closes on 11 March.",
    location: "innovateX Registration Desk",
    status: "LIVE",
  },
  {
    id: "s2",
    day: "Fri, 12 March 2027",
    startTime: "07:00 PM",
    endTime: "—",
    activity: "Problem Statement Release",
    description: "Official challenge statements revealed for every track.",
    location: "Online · All tracks",
    status: "SCHEDULED",
  },
  {
    id: "s3",
    day: "Sat, 13 March 2027",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    activity: "Opening Ceremony & Team Formations",
    description: "Check-in, keynote and the official kickoff.",
    location: "Main Stage",
    status: "SCHEDULED",
  },
  {
    id: "s4",
    day: "Sat, 13 March 2027",
    startTime: "10:00 AM",
    endTime: "—",
    activity: "Innovation Begins!",
    description: "The 30-hour build window opens. Heads down and build.",
    location: "Build Halls",
    status: "SCHEDULED",
  },
  {
    id: "s5",
    day: "Friday Night",
    startTime: "09:00 PM",
    endTime: "—",
    activity: "Night Party",
    description: "Music, food and a breather before the final push.",
    location: "Campus Grounds",
    status: "SCHEDULED",
  },
  {
    id: "s6",
    day: "Sun, 14 March 2027",
    startTime: "04:00 PM",
    endTime: "—",
    activity: "Awards & Closing",
    description: "Live demos, jury verdicts and the winners' stage.",
    location: "Main Stage",
    status: "SCHEDULED",
  },
];

/**
 * Award categories for INNOVATEX 6.0.
 * Cash amounts for the top three teams are confirmed at the event;
 * the headline pool follows the InnovateX series (₹2,00,000).
 */
export const prizes: Prize[] = [
  {
    id: "winner",
    title: "Winner",
    amount: null,
    category: "1st Prize",
    benefits: ["Champion team across INNOVATEX 6.0"],
    sponsor: null,
    accent: "#ffc857",
  },
  {
    id: "first-runners-up",
    title: "1st Runners Up",
    amount: null,
    category: "2nd Prize",
    benefits: ["1st Runners-Up team across INNOVATEX 6.0"],
    sponsor: null,
    accent: "#b9c7e8",
  },
];

export const sponsors: Sponsor[] = [
  {
    id: "sp0",
    name: "GIET",
    category: "Host Institution",
    website: "https://giet.edu.in/",
    description: "Gandhi Institute for Education & Technology, Bhubaneswar.",
    placeholder: false,
    logo: { monogram: "GIET", shape: "crest" },
    logoUrl: "/images/giet-logo.png",
  },
  {
    id: "sp1",
    name: "IIC",
    category: "Institution's Innovation Council",
    description: "Innovation and startup support at GIET.",
    placeholder: false,
    logo: { monogram: "IIC", shape: "orbit" },
  },
  {
    id: "sp2",
    name: "BPUT",
    category: "University",
    description: "Biju Patnaik University of Technology.",
    placeholder: false,
    logo: { monogram: "BPUT", shape: "crest" },
  },
  {
    id: "sp3",
    name: "AICTE",
    category: "Approval Body",
    description: "All India Council for Technical Education.",
    placeholder: false,
    logo: { monogram: "AICTE", shape: "chevron" },
  },
  {
    id: "sp4",
    name: "NBA",
    category: "Accreditation",
    description: "National Board of Accreditation.",
    placeholder: false,
    logo: { monogram: "NBA", shape: "hex" },
  },
  {
    id: "sp5",
    name: "NIRF",
    category: "Ranking Framework",
    description: "National Institutional Ranking Framework.",
    placeholder: false,
    logo: { monogram: "NIRF", shape: "rings" },
  },
  {
    id: "sp6",
    name: "GDG",
    category: "Community",
    description: "Google Developer Groups community partner.",
    placeholder: false,
    logo: { monogram: "GDG", shape: "grid" },
  },
];

/** One role group of the InnovateX 6.0 core team. */
export interface TeamGroup {
  id: string;
  role: string;
  icon: string; // lucide icon name hint
  accent: string; // css color
  members: string[];
}

/** Faculty patrons of InnovateX 6.0. */
export const patrons: Patron[] = [
  { id: "p1", name: "Prof. Dr. Satya Prakash Panda", title: "Chairman" },
  { id: "p2", name: "Prof. Snigdha Rani Panda", title: "Secretary" },
  { id: "p3", name: "Prof. Dr. Jyoti Prakash Mishra", title: "Vice Chairman" },
  { id: "p4", name: "Prof. Dr. Jibanananda Jena", title: "Principal" },
  { id: "p5", name: "Prof. Dr. Bikash Chandra Pattanaik", title: "Dean Administration" },
  { id: "p6", name: "Prof. Dr. Animesh Chhotray", title: "Dean Academics" },
];

/**
 * The four chapters of the homepage scroll story — a cinematic drive
 * across Odisha that ends at the GIET Innovation Campus.
 */
export const journeyRegions: JourneyRegion[] = [
  {
    id: "coast",
    chapter: "01",
    name: "The Coastal Run",
    description:
      "Palm-lined highway, the Bay of Bengal on your right and golden hour over the water.",
    image: "/images/region-coast.webp",
  },
  {
    id: "puri",
    chapter: "02",
    name: "The Sacred City",
    description: "Puri — ancient spires over golden sands, a millennium of living heritage.",
    image: "/images/region-puri.webp",
  },
  {
    id: "bhubaneswar",
    chapter: "03",
    name: "The Temple City",
    description: "Bhubaneswar's old town at dusk — stone towers over city lights.",
    image: "/images/region-bhubaneswar.webp",
  },
  {
    id: "campus",
    chapter: "04",
    name: "The Innovation Campus",
    description:
      "GIET, Baniatangi — the final stop. Where ideas meet mentors, stages and the judges' table.",
    image: "/images/region-campus.webp",
  },
];

/** Zone chips pinned over each journey chapter, GTA map style. */
export const zonePins: ZonePin[] = [
  { chapter: "01", label: "PURI" },
  { chapter: "02", label: "EKAMRA" },
  { chapter: "03", label: "OLD TOWN" },
  { chapter: "04", label: "GIET HQ" },
];

/** Headline numbers for the "Odisha is your world" panel — rendered by the rolling Counter. */
export const worldCounters = [
  { id: "zones", value: 4, label: "Destination zones" },
  { id: "ways", value: 2, label: "Ways to explore" },
  { id: "mission", value: 1, label: "Shared mission" },
];

/* ------------------------------------------------------------------ */
/* 07 / The Open World — closing "About Us" and "Contact" panels       */
/* ------------------------------------------------------------------ */

/** The About Us panel story — who engineers InnovateX. */
export const aboutStory = {
  chip: "About Us",
  body: "InnovateX is engineered by the GIET innovation community — students, faculty and industry mentors who believe one relentless weekend can change a trajectory. Six editions in, classroom ideas here have grown into funded startups and national-stage wins.",
};

/** Rolling stat numbers shown inside the About Us panel. */
export const aboutStats = [
  { id: "editions", value: 6, suffix: "", label: "Editions strong" },
  { id: "builders", value: 400, suffix: "+", label: "Builders last season" },
  { id: "mentors", value: 30, suffix: "+", label: "Mentors on the floor" },
] as const;

/** One row of the Contact panel — phone, social or venue line. */
export interface ContactChannel {
  id: string;
  label: string;
  value: string;
  /** Absolute href (tel:/https:) or null for a plain venue line. */
  href: string | null;
  icon: string; // lucide icon name hint
  accent: string; // css color
}

/** Direct lines to the InnovateX 6.0 organizing desk. */
export const contactChannels: ContactChannel[] = [
  {
    id: "call-chiranjeeb",
    label: "Event desk",
    value: "+91 6371850005",
    href: "tel:+916371850005",
    icon: "phone",
    accent: "#ff9b58",
  },
  {
    id: "call-sidhu",
    label: "Event desk",
    value: "+91 8018262335",
    href: "tel:+918018262335",
    icon: "phone-call",
    accent: "#ff9b58",
  },
  {
    id: "instagram",
    label: "Instagram",
    value: "@innovatex_6.0_giet",
    href: "https://www.instagram.com/innovatex_6.0_giet?avpt=MWQ2c3Vycm44a3Fxag==",
    icon: "instagram",
    accent: "#e15aa8",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "GIET Hackathon Club",
    href: "https://www.linkedin.com/company/giet-hackathon-club-baniatangi/",
    icon: "linkedin",
    accent: "#7fd4e0",
  },
  {
    id: "campus-web",
    label: "Campus",
    value: "giet.edu.in",
    href: "https://giet.edu.in/",
    icon: "globe",
    accent: "#8d47e8",
  },
  {
    id: "venue",
    label: "Find us",
    value: "GIET Baniatangi, Odisha",
    href: null,
    icon: "map-pin",
    accent: "#7ef29d",
  },
];

/**
 * The 04 / Guidelines playbook — rules of the game, judging split and
 * tips for a strong weekend, following the official InnovateX guideline set.
 */
export const guidelines: GuidelineCard[] = [
  {
    id: "team",
    title: "Team Composition",
    icon: "users",
    accent: "#ff9b58",
    items: [
      "Teams of 2–5 participants",
      "Can be formed before or at the event",
      "Interdisciplinary teams encouraged",
    ],
  },
  {
    id: "project",
    title: "Project Requirements",
    icon: "code",
    accent: "#e15aa8",
    items: [
      "Must be built during the hackathon",
      "Can use any tech stack",
      "Must include a demo / presentation",
    ],
  },
  {
    id: "time",
    title: "Time Management",
    icon: "timer",
    accent: "#7fd4e0",
    items: ["30-hour coding period", "Regular check-ins with mentors"],
  },
  {
    id: "judging",
    title: "Judging Criteria",
    icon: "scale",
    accent: "#8d47e8",
    items: [
      "Innovation (40%)",
      "Technical Complexity (30%)",
      "Design / UX (20%)",
      "Practical Impact (10%)",
    ],
  },
  {
    id: "conduct",
    title: "Code of Conduct",
    icon: "shield",
    accent: "#7ef29d",
    items: ["Respect all participants", "No harassment tolerated", "Open-source licenses required"],
  },
  {
    id: "tips",
    title: "Tips for Success",
    icon: "lightbulb",
    accent: "#ffc76b",
    items: ["Focus on a clear problem", "Build a working prototype", "Prepare a compelling pitch"],
  },
];

/** Submission pipeline shown in the Guidelines playbook. */
export const submissionProcess = [
  "Submit your GitHub repo link via DevPost",
  "A 3-minute demo video is required",
  "Include a README with setup instructions",
];

/** Support surface offered to teams during the build. */
export const helpfulResources = [
  "API & dataset library",
  "Design assets repository",
  "Mentorship schedule",
];

/** Demo announcements — replaced by live data from the admin panel. */
export const demoAnnouncements = [
  {
    id: "demo-1",
    category: "EVENT UPDATE",
    title: "InnovateX 6.0 lands at GIET Baniatangi",
    description:
      "13–14 March 2027 · 30-hour build. Team registration is open — 2–5 members, ₹500 per team. Lock your slot early.",
    date: "Recently announced",
    priority: "HIGH" as const,
  },
  {
    id: "demo-2",
    category: "REGISTRATION",
    title: "Registrations close 11 March",
    description:
      "Pick your track, form your crew and secure your team slot before the window shuts. Challenge statements drop at the opening ceremony.",
    date: "Recently announced",
    priority: "NORMAL" as const,
  },
  {
    id: "demo-3",
    category: "BUILD TOGETHER",
    title: "₹2,00,000 prize pool on the line",
    description:
      "Winners and runners-up crowned across every theme. Bring your boldest idea and demo it on the main stage.",
    date: "Recently announced",
    priority: "NORMAL" as const,
  },
];
