/**
 * INNOVATEX 6.0 — configurable event content.
 * Facts follow the InnovateX series at GIET Baniatangi:
 * 30-hour format, 13–14 March 2026, teams of 2–5, ₹500 per team.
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

export interface Organizer {
  id: string;
  name: string;
  role: string;
  contact: string;
}

export interface Patron {
  id: string;
  name: string;
  title: string;
}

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

/** One of the four stops on the "Four stops. One journey." map grid. */
export interface Destination {
  id: string;
  name: string;
  line: string;
  image: string;
  tall?: boolean;
}

export const eventConfig = {
  name: "INNOVATEX",
  edition: "6.0",
  tagline: "THE NEXT FRONTIER",
  campaign: "EXPLORE. REGISTER. INNOVATE.",
  description:
    "An immersive celebration of innovation, technology, creativity and collaboration — set inside a playable open-world Odisha.",
  longDescription:
    "InnovateX 6.0 brings the energy of an open-world adventure to a real-world innovation challenge at GIET. Discover Odisha-inspired destinations, connect with builders and make your mark.",
  venue: "GIET Campus, Baniatangi, Odisha",
  registrationOpen: true,
  dates: "13–14 March 2026",
  deadline: "11 March 2026",
  mode: "30-hour hackathon",
  fee: "₹500 per team",
  teamSize: "Teams of 2–5",
  capacity: "400+ innovators",
  prizePool: "₹2,00,000",
  organizerLine: "Organized by the GIET innovation community",
  socials: {
    instagram: "https://www.instagram.com/innovatex_5.0_giet",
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
    image: "/images/card-innovation.png",
  },
  {
    id: "technology",
    title: "Technology",
    accent: "#7fd4e0",
    description: "AI, platforms and the tools that shape tomorrow.",
    image: "/images/card-technology.png",
  },
  {
    id: "collaboration",
    title: "Collaboration",
    accent: "#7ef29d",
    description: "Find your crew, share skills and build together.",
    image: "/images/card-collaboration.png",
  },
  {
    id: "experience",
    title: "Experience",
    accent: "#e15aa8",
    description: "A weekend of building, mentorship and exploration.",
    image: "/images/card-experience.png",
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
      "Official challenge statement releases at the opening ceremony — 13 March 2026.",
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
      "Official challenge statement releases at the opening ceremony — 13 March 2026.",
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
      "Official challenge statement releases at the opening ceremony — 13 March 2026.",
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
      "Official challenge statement releases at the opening ceremony — 13 March 2026.",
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
    startTime: "TBA",
    endTime: "TBA",
    activity: "Registration Open",
    description: "Secure your team slot — teams of 2–5, ₹500 per team.",
    location: "innovateX Registration Desk",
    status: "LIVE",
  },
  {
    id: "s2",
    day: "11 March 2026",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Registration Closes",
    description: "Last window to lock in your team and track.",
    location: "innovateX Registration Desk",
    status: "SCHEDULED",
  },
  {
    id: "s3",
    day: "13 March 2026",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Check-in & Opening",
    description: "Team check-in, keynote and official kickoff.",
    location: "GIET Baniatangi",
    status: "SCHEDULED",
  },
  {
    id: "s4",
    day: "13 March 2026",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Problem Statement Release",
    description: "Official challenge statements revealed per track.",
    location: "Main Stage",
    status: "SCHEDULED",
  },
  {
    id: "s5",
    day: "13–14 March 2026",
    startTime: "TBA",
    endTime: "TBA",
    activity: "30-Hour Build Window",
    description: "Heads-down build time with regular mentor check-ins.",
    location: "Build Halls",
    status: "SCHEDULED",
  },
  {
    id: "s6",
    day: "14 March 2026",
    startTime: "TBA",
    endTime: "TBA",
    activity: "Demos, Judging & Awards",
    description: "Live demos, jury evaluation and the winners' stage.",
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
    category: "Every Theme",
    benefits: ["Top project from each theme crowned as Winner"],
    sponsor: null,
    accent: "#ff9b58",
  },
  {
    id: "first-runners-up",
    title: "1st Runners Up",
    amount: null,
    category: "Every Theme",
    benefits: ["Outstanding second-best project from every theme"],
    sponsor: null,
    accent: "#e15aa8",
  },
  {
    id: "second-runners-up",
    title: "2nd Runners Up",
    amount: null,
    category: "Overall",
    benefits: ["Third-best team across the event"],
    sponsor: null,
    accent: "#8d47e8",
  },
];

export const sponsors: Sponsor[] = [
  {
    id: "sp1",
    name: "IIC",
    category: "Institution's Innovation Council",
    description: "Innovation and startup support at GIET.",
    placeholder: false,
  },
  {
    id: "sp2",
    name: "BPUT",
    category: "University",
    description: "Biju Patnaik University of Technology.",
    placeholder: false,
  },
  {
    id: "sp3",
    name: "AICTE",
    category: "Approval Body",
    description: "All India Council for Technical Education.",
    placeholder: false,
  },
  {
    id: "sp4",
    name: "NBA",
    category: "Accreditation",
    description: "National Board of Accreditation.",
    placeholder: false,
  },
  {
    id: "sp5",
    name: "NIRF",
    category: "Ranking Framework",
    description: "National Institutional Ranking Framework.",
    placeholder: false,
  },
  {
    id: "sp6",
    name: "GDG",
    category: "Community",
    description: "Google Developer Groups community partner.",
    placeholder: false,
  },
];

/** Student organizing committee — contacts from the InnovateX desk. */
export const organizers: Organizer[] = [
  { id: "o1", name: "Chiranjeeb Kumar Sahoo", role: "Chief Organizer", contact: "+91 6371850005" },
  { id: "o2", name: "Sidhuprakash Jena", role: "Chief Organizer", contact: "+91 8018262335" },
  { id: "o3", name: "Subhankar Gaen", role: "Lead Organizer", contact: "+91 7605918102" },
  { id: "o4", name: "Uday Raj", role: "Event Organizer", contact: "+91 8809663721" },
  { id: "o5", name: "Srijan Yadav", role: "Event Organizer", contact: "+91 8877032560" },
  { id: "o6", name: "Smruti Ranjan Behera", role: "Creative & Design Lead", contact: "+91 9692460105" },
  { id: "o7", name: "Subham Pradhan", role: "Outreach Lead", contact: "+91 7848049774" },
  { id: "o8", name: "Bibhudutta Mohanty", role: "Institutional Outreach Lead", contact: "+91 7894401737" },
  { id: "o9", name: "Sneha Patra", role: "Participant Experience Lead", contact: "+91 7750858379" },
  { id: "o10", name: "Jayshree Jena", role: "Communication Lead", contact: "+91 7978958908" },
];

/** Faculty patrons of InnovateX 6.0. */
export const patrons: Patron[] = [
  { id: "p1", name: "Prof. Dr. Satya Prakash Panda", title: "Chairman" },
  { id: "p2", name: "Prof. Snigdha Rani Panda", title: "Secretary" },
  { id: "p3", name: "Prof. Dr. Jyoti Prakash Mishra", title: "Vice Chairman" },
  { id: "p4", name: "Prof. Dr. Jibanananda Jena", title: "Principal" },
  { id: "p5", name: "Prof. Dr. Bikash Chandra Pattanaik", title: "Dean Administration" },
  { id: "p6", name: "Prof. Dr. Animesh Chhotray", title: "Dean Academics" },
];

/** The four stops of the homepage map grid. */
export const destinations: Destination[] = [
  {
    id: "puri",
    name: "Puri Coastline",
    line: "Sea breeze · Golden hour · Heritage",
    image: "/images/odisha-coast.png",
  },
  {
    id: "ekamra",
    name: "Ekamra Heritage",
    line: "Temple silhouettes · Old town",
    image: "/images/odisha-lingaraj.png",
  },
  {
    id: "culture",
    name: "Odisha Culture",
    line: "Craft · Food · Local stories",
    image: "/images/odisha-textile.png",
  },
  {
    id: "giet",
    name: "GIET Campus",
    line: "The destination · InnovateX HQ",
    image: "/images/region-campus.png",
    tall: true,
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
    name: "The Coastal Run",
    description:
      "Palm-lined highway, the Bay of Bengal on your right and golden hour over the water.",
    image: "/images/region-coast.png",
  },
  {
    id: "puri",
    chapter: "02",
    name: "The Sacred City",
    description: "Puri — ancient spires over golden sands, a millennium of living heritage.",
    image: "/images/region-puri.png",
  },
  {
    id: "bhubaneswar",
    chapter: "03",
    name: "The Temple City",
    description: "Bhubaneswar's old town at dusk — stone towers over city lights.",
    image: "/images/region-bhubaneswar.png",
  },
  {
    id: "campus",
    chapter: "04",
    name: "The Innovation Campus",
    description:
      "GIET, Baniatangi — the final stop. Where ideas meet mentors, stages and the judges' table.",
    image: "/images/region-campus.png",
  },
];

/** Zone chips pinned over each journey chapter, GTA map style. */
export const zonePins: ZonePin[] = [
  { chapter: "01", label: "PURI" },
  { chapter: "02", label: "EKAMRA" },
  { chapter: "03", label: "OLD TOWN" },
  { chapter: "04", label: "GIET HQ" },
];

/** Headline numbers for the "Odisha is your world" panel. */
export const worldStats = [
  { id: "zones", value: "04", label: "Destination zones" },
  { id: "ways", value: "02", label: "Ways to explore" },
  { id: "mission", value: "01", label: "Shared mission" },
];

/** Demo announcements — replaced by live data from the admin panel. */
export const demoAnnouncements = [
  {
    id: "demo-1",
    category: "EVENT UPDATE",
    title: "The next chapter of innovation begins here",
    description:
      "InnovateX 6.0 lands at GIET Baniatangi on 13–14 March 2026. Team registration is open — lock your slot early.",
    date: "Recently announced",
    priority: "HIGH" as const,
  },
  {
    id: "demo-2",
    category: "OPEN WORLD",
    title: "Odisha is your playground",
    description:
      "Travel from the coast to heritage streets and discover the InnovateX campus destination — the playable world is live in your browser.",
    date: "Recently announced",
    priority: "NORMAL" as const,
  },
  {
    id: "demo-3",
    category: "BUILD TOGETHER",
    title: "Bring your boldest idea",
    description:
      "Gather your team, choose a track and get ready to turn a problem into a prototype. Challenge statements release at the opening ceremony.",
    date: "Recently announced",
    priority: "NORMAL" as const,
  },
];
