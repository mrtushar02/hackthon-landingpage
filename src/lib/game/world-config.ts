/**
 * ODISHA — THE NEXT FRONTIER
 * World configuration: districts, road network, landmarks, hotspots.
 * The minimap and full map are derived from these actual coordinates.
 *
 * Coordinate system: x = east(+)/west(-), z = south(+)/north(-), y = up.
 * World is ~2200 x 1600 units. 1 unit = 1 metre.
 */

export type RegionId =
  | "coastal-highway"
  | "coastal-connector"
  | "puri"
  | "bhubaneswar"
  | "khordha"
  | "giet";

export interface DistrictConfig {
  id: RegionId;
  name: string;
  shortName: string;
  description: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawnPoint: [number, number, number];
  accent: string;
}

export interface RoadSegment {
  /** polyline points [x, z] */
  points: [number, number][];
  width: number;
}

export interface Landmark {
  id: string;
  title: string;
  location: string;
  description: string;
  position: [number, number, number];
  radius: number;
  type: "info" | "portal" | "viewpoint";
  destination?: "register";
  accent: string;
}

export interface Collider {
  /** AABB rectangle on the ground plane */
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/* ------------------------------------------------------------------ */
/* Districts                                                           */
/* ------------------------------------------------------------------ */

export const districts: DistrictConfig[] = [
  {
    id: "coastal-highway",
    name: "Coastal Highway",
    shortName: "COAST",
    description: "Golden sunset, ocean breeze and the open road.",
    bounds: { minX: -1050, maxX: -260, minZ: 150, maxZ: 520 },
    spawnPoint: [-620, 0, 372],
    accent: "#ff9b58",
  },
  {
    id: "coastal-connector",
    name: "Coastal Connector",
    shortName: "CONNECTOR",
    description: "Green roads linking the coast to the heritage cities.",
    bounds: { minX: -260, maxX: 150, minZ: -50, maxZ: 520 },
    spawnPoint: [-100, 0, 300],
    accent: "#7ef29d",
  },
  {
    id: "puri",
    name: "Puri Heritage District",
    shortName: "PURI",
    description: "Home of the Jagannath Temple and living traditions.",
    bounds: { minX: 150, maxX: 620, minZ: -320, maxZ: 120 },
    spawnPoint: [360, 0, 40],
    accent: "#f044a8",
  },
  {
    id: "bhubaneswar",
    name: "Bhubaneswar Heritage District",
    shortName: "BHUBANESWAR",
    description: "Kalinga architecture in the heart of the Old Town.",
    bounds: { minX: 620, maxX: 1010, minZ: -420, maxZ: 60 },
    spawnPoint: [830, 0, -60],
    accent: "#923df2",
  },
  {
    id: "khordha",
    name: "Khordha Connector",
    shortName: "KHORDHA",
    description: "The green approach to the GIET campus.",
    bounds: { minX: 700, maxX: 1010, minZ: 60, maxZ: 240 },
    spawnPoint: [880, 0, 160],
    accent: "#42c9de",
  },
  {
    id: "giet",
    name: "GIET Innovation Campus",
    shortName: "GIET",
    description: "The destination — InnovateX 6.0 headquarters.",
    bounds: { minX: 620, maxX: 1120, minZ: 240, maxZ: 560 },
    spawnPoint: [880, 0, 300],
    accent: "#2189ff",
  },
];

/* ------------------------------------------------------------------ */
/* Road network                                                        */
/* ------------------------------------------------------------------ */

export const roads: RoadSegment[] = [
  // Coastal highway (main west-east along the shore)
  {
    points: [
      [-1050, 380],
      [-800, 376],
      [-620, 372],
      [-420, 376],
      [-260, 384],
    ],
    width: 13,
  },
  // Coastal connector (coast → inland toward Puri)
  {
    points: [
      [-260, 384],
      [-160, 340],
      [-80, 250],
      [-20, 150],
      [60, 60],
      [170, 20],
      [260, 10],
      [330, 20],
    ],
    width: 11,
  },
  // Puri main street (through the district toward Bhubaneswar)
  {
    points: [
      [330, 20],
      [430, 20],
      [520, -10],
      [620, -60],
    ],
    width: 11,
  },
  // Bhubaneswar old town road
  {
    points: [
      [620, -60],
      [760, -80],
      [900, -100],
      [960, -60],
    ],
    width: 11,
  },
  // Khordha connector (city → campus, bends south)
  {
    points: [
      [900, -100],
      [930, -10],
      [920, 90],
      [890, 170],
      [880, 240],
    ],
    width: 11,
  },
  // GIET campus main avenue
  {
    points: [
      [880, 240],
      [880, 320],
      [880, 400],
      [880, 470],
    ],
    width: 12,
  },
];

/* ------------------------------------------------------------------ */
/* Landmarks / hotspots                                                */
/* ------------------------------------------------------------------ */

export const landmarks: Landmark[] = [
  {
    id: "coast-viewpoint",
    title: "Sunset Viewpoint",
    location: "COASTAL HIGHWAY",
    description:
      "The Bay of Bengal at golden hour. A classic stop on the Odisha coast — the light that inspired the Coastal Highway.",
    position: [-460, 0, 420],
    radius: 16,
    type: "viewpoint",
    accent: "#ff9b58",
  },
  {
    id: "jagannath-temple",
    title: "JAGANNATH TEMPLE",
    location: "PURI — ODISHA",
    description:
      "One of the most revered landmarks of India. The towering shikhara of Jagannath Temple defines Puri's skyline and anchors the Rath Yatra. (Exterior viewing — sacred interiors are not part of this experience.)",
    position: [380, 0, -90],
    radius: 26,
    type: "info",
    accent: "#f044a8",
  },
  {
    id: "puri-bazaar",
    title: "Puri Heritage Bazaar",
    location: "PURI",
    description:
      "Traditional storefronts, handicrafts and street food — the living street culture around the temple quarter.",
    position: [330, 0, 60],
    radius: 18,
    type: "info",
    accent: "#ff9b58",
  },
  {
    id: "lingaraj-temple",
    title: "LINGARAJ TEMPLE",
    location: "BHUBANESWAR — ODISHA",
    description:
      "A masterpiece of Kalinga architecture rising over the Old Town of Bhubaneswar — carved stone and a thousand years of living heritage. (Exterior viewing only.)",
    position: [870, 0, -180],
    radius: 26,
    type: "info",
    accent: "#923df2",
  },
  {
    id: "old-town",
    title: "Old Town Streets",
    location: "BHUBANESWAR",
    description:
      "Lanes of stone-carved homes and workshops around the Lingaraj complex.",
    position: [790, 0, -40],
    radius: 18,
    type: "info",
    accent: "#42c9de",
  },
  {
    id: "giet-gate",
    title: "GIET CAMPUS",
    location: "KHORDHA — ODISHA",
    description: "Welcome to the GIET Innovation Campus — home of INNOVATEX 6.0.",
    position: [880, 0, 245],
    radius: 20,
    type: "info",
    accent: "#2189ff",
  },
  {
    id: "registration-hq",
    title: "REGISTRATION HQ",
    location: "GIET INNOVATION CAMPUS",
    description:
      "The InnovateX 6.0 registration headquarters. Enter to complete your hackathon registration.",
    position: [880, 0, 430],
    radius: 14,
    type: "portal",
    destination: "register",
    accent: "#f044a8",
  },
];

/** Vehicle spawn — parked on the coastal highway, centred in the lane */
const spawnPose = nearestRoadPose(-596, 388);
export const vehicleSpawn: [number, number, number] = [spawnPose.x, 0, spawnPose.z];
/** Heading (radians, atan2(x, z)) that lines the car up with the road */
export const vehicleSpawnHeading = spawnPose.heading;

/** Player spawn */
export const playerSpawn: [number, number, number] = [-620, 0, 372];

/** Camera intro end position (behind the protagonist, facing the coast road) */
export const introEndCamera = {
  position: [-634, 4.2, 392] as [number, number, number],
  lookAt: [-600, 1.4, 372] as [number, number, number],
};

/* ------------------------------------------------------------------ */
/* Static colliders (buildings etc. — AABB)                           */
/* ------------------------------------------------------------------ */

export const colliders: Collider[] = [
  // Jagannath temple complex
  { minX: 320, maxX: 445, minZ: -150, maxZ: -40 },
  // Puri shops row
  { minX: 300, maxX: 330, minZ: 30, maxZ: 100 },
  // Lingaraj complex
  { minX: 810, maxX: 940, minZ: -240, maxZ: -120 },
  // Old town houses
  { minX: 750, maxX: 830, minZ: -70, maxZ: -10 },
  // GIET academic blocks
  { minX: 760, maxX: 850, minZ: 290, maxZ: 370 },
  { minX: 915, maxX: 1000, minZ: 290, maxZ: 370 },
  // Registration HQ
  { minX: 830, maxX: 930, minZ: 415, maxZ: 470 },
  // Coastal shacks
  { minX: -540, maxX: -500, minZ: 330, maxZ: 355 },
  { minX: -740, maxX: -700, minZ: 330, maxZ: 355 },
];

/** World ground bounds for movement */
export const worldBounds = {
  minX: -1060,
  maxX: 1120,
  minZ: -430,
  maxZ: 500,
};

/* Ocean: south of the coast line (z > shoreline for x < 60) */
export const shorelineZ = 460;
export const oceanStartX = 80; // ocean exists for x < oceanStartX

export function districtAt(x: number, z: number): DistrictConfig {
  for (const d of districts) {
    const b = d.bounds;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return d;
  }
  return districts[0];
}

/* ------------------------------------------------------------------ */
/* Road geometry helpers (shared by the mesh builder and the physics)  */
/* ------------------------------------------------------------------ */

/** Height of the asphalt crown — the middle of the lane sits proud of the edges. */
export const ROAD_CROWN = 0.09;
/** Height of the asphalt at the kerb line. */
export const ROAD_EDGE = 0.03;
/** Raised kerb block that frames the carriageway. */
export const CURB_HEIGHT = 0.17;
export const CURB_WIDTH = 0.32;
/** Gravel verge that slopes from the kerb back down to the ground. */
export const SHOULDER_WIDTH = 1.7;

export interface RoadPose {
  x: number;
  z: number;
  /** direction of travel along the road: atan2(dx, dz) */
  heading: number;
  /** signed lateral offset from the centreline */
  lateral: number;
  halfWidth: number;
  road: RoadSegment;
}

/** Closest point on the road network, with the lane frame at that point. */
export function nearestRoadPose(x: number, z: number): RoadPose {
  let best: RoadPose | null = null;
  let bestD2 = Infinity;
  for (const road of roads) {
    for (let i = 0; i < road.points.length - 1; i++) {
      const [x1, z1] = road.points[i];
      const [x2, z2] = road.points[i + 1];
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len2 = dx * dx + dz * dz || 1;
      const t = Math.min(1, Math.max(0, ((x - x1) * dx + (z - z1) * dz) / len2));
      const px = x1 + dx * t;
      const pz = z1 + dz * t;
      const d2 = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (d2 < bestD2) {
        bestD2 = d2;
        const len = Math.sqrt(len2);
        // signed lateral offset from the centreline
        const lateral = ((x - px) * dz - (z - pz) * dx) / len;
        best = {
          x: px,
          z: pz,
          heading: Math.atan2(dx, dz),
          lateral,
          halfWidth: road.width / 2,
          road,
        };
      }
    }
  }
  return best ?? { x, z, heading: 0, lateral: 0, halfWidth: 6, road: roads[0] };
}

/**
 * Height of the drivable surface at a point — the crowned asphalt, the kerb
 * and the gravel verge, or the bare ground off the road. Vehicles and the
 * protagonist ride on this so the road reads as a real raised surface.
 */
export function roadSurfaceHeight(x: number, z: number): number {
  const pose = nearestRoadPose(x, z);
  const d = Math.abs(pose.lateral);
  const hw = pose.halfWidth;
  const asphaltHalf = hw - CURB_WIDTH;
  if (d <= asphaltHalf) {
    const k = d / asphaltHalf;
    return ROAD_EDGE + (ROAD_CROWN - ROAD_EDGE) * (1 - k * k);
  }
  if (d <= hw) return CURB_HEIGHT;
  if (d <= hw + SHOULDER_WIDTH) {
    const k = (d - hw) / SHOULDER_WIDTH;
    return CURB_HEIGHT * 0.55 * (1 - k);
  }
  return 0;
}

export function fastTravelTargets(): DistrictConfig[] {
  return districts.filter((d) => d.id !== "coastal-connector" && d.id !== "khordha");
}
