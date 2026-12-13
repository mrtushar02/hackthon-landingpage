"use client"

// Dune Mustang Footer — a soft, sun-baked site footer. A floating card holds the
// brand, link columns and socials; behind it a valley of rounded apricot dunes,
// speckled with tiny wildflowers, rolls down to a winding road, and a Mustang
// fastback — twin ivory racing stripes, tri-bar lamps, the pony in the grille —
// hauls along it toward you.
//
// Storyboard. When the footer scrolls into view the dunes rise out of the
// ground back to front, the horizon shrubs pop up, and the road paves itself
// from the far crest down to your feet. The card floats up and its type
// settles in a stagger. Then the Mustang crests the horizon, grows as it winds
// closer, barks its V8 and rolls out of frame, and comes round again. The dunes
// sit at different depths, so scrolling the footer into view and moving the
// pointer across it shift them in parallax. Click the car (it is a real button)
// and it revs for real, flashes its lamps and puts its foot down.
//
// One file, React only. Every shape is drawn here as SVG — nothing fetched,
// no images — so the scene recolours with a palette and survives installation.

import * as React from "react"

export interface DuneMustangCarColors {
  /** Main paint. */
  body: string
  /** The lit top surfaces: bonnet and roof. */
  bodyTop: string
  /** The shaded flank, and the far side of the shell. */
  bodySide: string
  /** The twin racing stripes. */
  stripe: string
  glass: string
  wheel: string
  lights: string
  grille: string
  trim: string
}

export interface DuneMustangPalette {
  /** Sky, top to horizon. */
  sky: [string, string]
  /** The soft glow low on the horizon (sun, or moon at night). */
  glow: string
  /** Each dune layer's light, mid and shadow tone, far to near. */
  far: [string, string, string]
  mid: [string, string, string]
  ground: [string, string, string]
  front: [string, string, string]
  near: [string, string, string]
  /** The horizon shrubs: light and shadow. */
  shrub: [string, string]
  /** Wildflower speckles scattered over the dunes. */
  specks: string[]
  road: string
  roadEdge: string
  roadShade: string
  car: DuneMustangCarColors
  /** The card. */
  card: string
  ink: string
  muted: string
  line: string
  /** Logo, focus rings and hover fills. */
  accent: string
  accentInk: string
  /** Night: stars come out and the car runs with its headlamps on. */
  night: boolean
}

export type DuneMustangTheme = "apricot" | "rose" | "sage" | "dusk"

export type DuneMustangPreset = "auto" | DuneMustangTheme

export interface DuneMustangLink {
  label: string
  href?: string
  /** Runs instead of navigating, for in-page anchors and client routes. */
  onClick?: () => void
}

export interface DuneMustangColumn {
  title: string
  links: DuneMustangLink[]
}

export type DuneMustangSocialIcon =
  | "facebook"
  | "x"
  | "instagram"
  | "linkedin"
  | "github"
  | "youtube"
  | "globe"

export interface DuneMustangSocial {
  icon: DuneMustangSocialIcon
  href?: string
  /** Accessible name. Defaults to the network's name. */
  label?: string
}

export interface DuneMustangFooterProps {
  /** Brand name beside the mark. */
  name?: string
  /** Where the brand links to. */
  brandHref?: string
  /** Replace the built-in pony roundel. */
  logo?: React.ReactNode
  /** Optional institutional or host badge aligned beside the brand mark. */
  brandAccessory?: React.ReactNode
  /** Link columns, top right of the card. */
  columns?: DuneMustangColumn[]
  /** Round social buttons, bottom right of the card. */
  socials?: DuneMustangSocial[]
  /** Bottom-left line. Defaults to "© <year> <name>. All rights reserved." */
  copyright?: string
  /** Colours. "auto" is apricot, or dusk under a .dark ancestor. */
  preset?: DuneMustangPreset
  /** Colour overrides, merged over the preset. */
  palette?: DuneMustangPaletteOverrides
  /** Which scatter of wildflowers to grow. Any integer. */
  seed?: number
  /** Seconds the car takes from the horizon to your feet. Defaults to 11. */
  tripSeconds?: number
  /** The word in the car's speech bubble. Defaults to "VROOM!". */
  honk?: string
  /** Rev once, unprompted, on the first run. Defaults to true. */
  greet?: boolean
  /** Play the engine through Web Audio when the car is clicked. Defaults to true. */
  sound?: boolean
  /** Scroll and pointer parallax on the dunes. Defaults to true. */
  parallax?: boolean
  /** Widest the card gets. Defaults to "1040px". */
  maxWidth?: string
  /** Face for all the type. */
  fontFamily?: string
  /** Root height. A definite length, never a percentage. The footer grows past it when the card needs more room. */
  height?: string
  /** The least height of landscape kept clear under the card. Defaults to "300px". */
  sceneMinHeight?: string
  /** Optional backdrop photograph rendered behind the sunset road and glass card. */
  backgroundImage?: string
  /** Extra interactive panels rendered inside the frosted footer card. */
  extraContent?: React.ReactNode
  /** Extra root class names. */
  className?: string
}

const PRESETS: DuneMustangPresetMap = {
  apricot: {
    sky: ["#f6f3f0", "#fbe7d6"],
    glow: "#ffd9b8",
    far: ["#fbe3d0", "#f5c8a6", "#eeb086"],
    mid: ["#fad2b2", "#f3b282", "#e8925b"],
    ground: ["#f9c59a", "#f29c5d", "#e5732f"],
    front: ["#f8b078", "#ef8442", "#dc5f1e"],
    near: ["#f69a5a", "#e96a27", "#cf4b12"],
    shrub: ["#f6a065", "#df5f26"],
    specks: ["#ffffff", "#fff1e8", "#ffd5c4", "#ffbfa0"],
    road: "#fadcc4",
    roadEdge: "#ea8d52",
    roadShade: "#d8662b",
    car: {
      body: "#e0601f",
      bodyTop: "#ffb479",
      bodySide: "#9c3a10",
      stripe: "#fff3e4",
      glass: "#3a1c0f",
      wheel: "#241309",
      lights: "#fff6e2",
      grille: "#3a1d0f",
      trim: "#ffd9b8",
    },
    card: "#ffffff",
    ink: "#1d1712",
    muted: "#6f655e",
    line: "#eee8e3",
    accent: "#ee6a2a",
    accentInk: "#ffffff",
    night: false,
  },
  rose: {
    sky: ["#f8f3f4", "#fbe4e6"],
    glow: "#ffd3dc",
    far: ["#f9e0e4", "#f1c4cc", "#e7aab6"],
    mid: ["#f6d0d6", "#eeafbb", "#e08e9f"],
    ground: ["#f5c3cb", "#ec9cac", "#dc7189"],
    front: ["#f3b0bd", "#e78399", "#d35d7b"],
    near: ["#f09cae", "#e06b88", "#c64a6d"],
    shrub: ["#ef9fb2", "#d4587a"],
    specks: ["#ffffff", "#fff2f5", "#ffd6e0", "#ffe9c9"],
    road: "#fbe3e6",
    roadEdge: "#e2869c",
    roadShade: "#c95f7a",
    car: {
      body: "#d63f68",
      bodyTop: "#ffa3ba",
      bodySide: "#82203f",
      stripe: "#fff2f6",
      glass: "#2b0f1c",
      wheel: "#210d15",
      lights: "#fff4f0",
      grille: "#371424",
      trim: "#ffd6e2",
    },
    card: "#ffffff",
    ink: "#21161a",
    muted: "#74636a",
    line: "#f0e6e9",
    accent: "#e0567c",
    accentInk: "#ffffff",
    night: false,
  },
  sage: {
    sky: ["#f3f5f0", "#e9efdc"],
    glow: "#f3f0c8",
    far: ["#e6eed8", "#d1dfbc", "#bacd9f"],
    mid: ["#d9e6c4", "#bed39c", "#a0bc79"],
    ground: ["#cfe0b3", "#aac785", "#88aa5e"],
    front: ["#c0d79f", "#97b96c", "#739a47"],
    near: ["#adcb88", "#82a955", "#5f8a35"],
    shrub: ["#a9c37a", "#5f8838"],
    specks: ["#ffffff", "#fffbe6", "#fff0a8", "#f6d6e4"],
    road: "#f2ecd9",
    roadEdge: "#b7a77c",
    roadShade: "#8f8458",
    car: {
      body: "#4b7328",
      bodyTop: "#a9c97b",
      bodySide: "#2c4715",
      stripe: "#fbf8e8",
      glass: "#1b2414",
      wheel: "#191d12",
      lights: "#fffbe8",
      grille: "#212c15",
      trim: "#dbe8c2",
    },
    card: "#ffffff",
    ink: "#171c12",
    muted: "#646b5b",
    line: "#e7ebe0",
    accent: "#5d8a35",
    accentInk: "#ffffff",
    night: false,
  },
  dusk: {
    sky: ["#100d1f", "#3a2140"],
    glow: "#ff9a6a",
    far: ["#4a2a46", "#3b2140", "#2c1934"],
    mid: ["#5d3047", "#4a253e", "#361b33"],
    ground: ["#6f3a40", "#55283a", "#3c1c30"],
    front: ["#7c4038", "#5e2b33", "#421e2d"],
    near: ["#8a4731", "#69302a", "#481f24"],
    shrub: ["#7f3d34", "#3e1b26"],
    specks: ["#ffdcae", "#ffc58a", "#f7b4d4", "#ffffff"],
    road: "#a87a6c",
    roadEdge: "#e08e5c",
    roadShade: "#2f1824",
    car: {
      body: "#ff5c9a",
      bodyTop: "#ffc27d",
      bodySide: "#6f37d6",
      stripe: "#f2f0ea",
      glass: "#0a0d1c",
      wheel: "#04050a",
      lights: "#ffe9c2",
      grille: "#0a0c18",
      trim: "#ffb27d",
    },
    card: "#18131a",
    ink: "#f6ece6",
    muted: "#a99891",
    line: "#2d2429",
    accent: "#ff8a4c",
    accentInk: "#1a0f0a",
    night: true,
  },
}

const DEFAULT_COLUMNS: DuneMustangColumn[] = [
  { title: "Explore", links: [{ label: "Our Story" }, { label: "How It Works" }, { label: "User Stories" }] },
  { title: "App", links: [{ label: "Download for iOS" }, { label: "Download for Android" }] },
  { title: "Legal Pages", links: [{ label: "Privacy Policy" }, { label: "Terms & Conditions" }] },
]

const DEFAULT_SOCIALS: DuneMustangSocial[] = [
  { icon: "facebook", href: "https://facebook.com" },
  { icon: "x", href: "https://x.com" },
  { icon: "instagram", href: "https://instagram.com" },
  { icon: "linkedin", href: "https://linkedin.com" },
]

const SOCIAL_NAMES: DuneMustangSocialNameMap = {
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  github: "GitHub",
  youtube: "YouTube",
  globe: "Website",
}

const SANS_STACK = '"Inter", "Inter Variable", "Geist", "Helvetica Neue", Arial, system-ui, sans-serif'

// #region scene
// Pure geometry, lifted out and executed by tests/dune-mustang-footer.test.mjs.

/** The scene's viewBox. Every layer shares it, anchored bottom-centre and cropped to cover. */
export const DMF_W = 1440
export const DMF_H = 900
/** The road's vanishing line: road width and car size grow with distance below it. */
export const DMF_HORIZON = 572

/** Seeded PRNG (mulberry32) → [0, 1). */
export function dmfRng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A rounded dune: crest at (cx, top), falling to `base` with its own width on each side. */
export interface DmfDome {
  cx: number
  wl: number
  wr: number
  top: number
  base: number
}

/** Height of a dune's surface at x. Below `base` far from the crest, never above `top`. */
export function dmfDomeY(d: DmfDome, x: number) {
  const u = (x - d.cx) / (x < d.cx ? d.wl : d.wr)
  return d.base - (d.base - d.top) * Math.exp(-u * u * 1.15)
}

/** Closed SVG path for a dune, filled down past the bottom of the scene. */
export function dmfDomePath(d: DmfDome) {
  const x0 = d.cx - d.wl * 2.6
  const x1 = d.cx + d.wr * 2.6
  const steps = 48
  let s = "M" + x0.toFixed(1) + " " + (DMF_H + 80)
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps
    s += "L" + x.toFixed(1) + " " + dmfDomeY(d, x).toFixed(1)
  }
  return s + "L" + x1.toFixed(1) + " " + (DMF_H + 80) + "Z"
}

/** Just the crest line of a dune, for its rim light. */
export function dmfCrestPath(d: DmfDome) {
  const x0 = d.cx - d.wl * 1.7
  const x1 = d.cx + d.wr * 1.7
  let s = ""
  for (let i = 0; i <= 32; i++) {
    const x = x0 + ((x1 - x0) * i) / 32
    s += (i ? "L" : "M") + x.toFixed(1) + " " + (dmfDomeY(d, x) + 1).toFixed(1)
  }
  return s
}

/**
 * Flat ground seen from a low camera. A ground point (X, Z) — X across, Z away
 * from you — lands on screen at x = centre + X·F/Z, y = horizon + F/Z, so a
 * ground unit at Z = 1 is F px and things shrink toward the vanishing line.
 */
export const DMF_F = 328
export function dmfProject(X: number, Z: number): [number, number] {
  const g = DMF_F / Math.max(0.05, Z)
  return [DMF_W / 2 + X * g, DMF_HORIZON + g]
}

/** One sample along the road's centreline. */
export interface DmfSample {
  /** Ground position and the unit normal to the driver's right. */
  X: number
  Z: number
  nX: number
  nZ: number
  /** Ground distance from the far end. */
  s: number
  /** Screen position, and the unit screen direction of travel (toward you). */
  x: number
  y: number
  dx: number
  dy: number
}

/**
 * Samples a Catmull–Rom curve through ground points [X, Z], far to near, into
 * the road. Building it on the ground and projecting keeps the width true to
 * perspective and the edges from folding over on the tight far bend.
 */
export function dmfRoad(pts: number[][], perSeg: number) {
  const out = [] as DmfSample[]
  const P = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]
  for (let g = 0; g < pts.length - 1; g++) {
    const [p0, p1, p2, p3] = [P(g - 1), P(g), P(g + 1), P(g + 2)]
    for (let i = g === 0 ? 0 : 1; i <= perSeg; i++) {
      const t = i / perSeg
      const t2 = t * t
      const t3 = t2 * t
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      const X = cr(p0[0], p1[0], p2[0], p3[0])
      const Z = cr(p0[1], p1[1], p2[1], p3[1])
      const [x, y] = dmfProject(X, Z)
      out.push({ X, Z, nX: 0, nZ: 0, s: 0, x, y, dx: 0, dy: 1 })
    }
  }
  for (let i = 0; i < out.length; i++) {
    const p = out[Math.max(0, i - 1)]
    const n = out[Math.min(out.length - 1, i + 1)]
    const gl = Math.hypot(n.X - p.X, n.Z - p.Z) || 1
    const tX = (n.X - p.X) / gl
    const tZ = (n.Z - p.Z) / gl
    // facing (tX, tZ), the right hand points along (tZ, -tX)
    out[i].nX = tZ
    out[i].nZ = -tX
    const sl = Math.hypot(n.x - p.x, n.y - p.y) || 1
    out[i].dx = (n.x - p.x) / sl
    out[i].dy = (n.y - p.y) / sl
    if (i > 0) out[i].s = out[i - 1].s + Math.hypot(out[i].X - out[i - 1].X, out[i].Z - out[i - 1].Z)
  }
  return out
}

/** The road sample at ground distance s, interpolated, clamped to its ends. */
export function dmfAt(road: DmfSample[], s: number) {
  const last = road[road.length - 1]
  if (s <= 0) return road[0]
  if (s >= last.s) return last
  let lo = 0
  let hi = road.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (road[mid].s <= s) lo = mid
    else hi = mid
  }
  const a = road[lo]
  const b = road[hi]
  const t = (s - a.s) / (b.s - a.s || 1)
  const L = (u: number, v: number) => u + (v - u) * t
  const dx = L(a.dx, b.dx)
  const dy = L(a.dy, b.dy)
  const dl = Math.hypot(dx, dy) || 1
  const nX = L(a.nX, b.nX)
  const nZ = L(a.nZ, b.nZ)
  const nl = Math.hypot(nX, nZ) || 1
  return { X: L(a.X, b.X), Z: L(a.Z, b.Z), nX: nX / nl, nZ: nZ / nl, s, x: L(a.x, b.x), y: L(a.y, b.y), dx: dx / dl, dy: dy / dl }
}

/**
 * A band running along the road between two signed ground offsets from the
 * centreline, in ground units (± half the road width are its edges). Paved
 * only as far as ground distance `upto`, which is how the road lays itself down.
 */
export function dmfBand(road: DmfSample[], a: number, b: number, upto: number) {
  if (upto <= 0) return ""
  const left = [] as string[]
  const right = [] as string[]
  const push = (p: DmfSample) => {
    const l = dmfProject(p.X + p.nX * a, p.Z + p.nZ * a)
    const r = dmfProject(p.X + p.nX * b, p.Z + p.nZ * b)
    left.push(l[0].toFixed(1) + " " + l[1].toFixed(1))
    right.push(r[0].toFixed(1) + " " + r[1].toFixed(1))
  }
  for (const p of road) {
    if (p.s > upto) {
      push(dmfAt(road, upto))
      break
    }
    push(p)
  }
  if (left.length < 2) return ""
  return "M" + left.join("L") + "L" + right.reverse().join("L") + "Z"
}

/** Dashed perspective highway centerline along the road spine. */
export function dmfCenterDashes(road: DmfSample[], upto: number, halfW = 0.018) {
  if (upto <= 0) return ""
  const maxS = Math.min(upto, road[road.length - 1].s)
  let d = ""
  let cur = 0.35
  while (cur < maxS) {
    const p0 = dmfAt(road, cur)
    const len = Math.max(0.14, Math.min(1.5, p0.Z * 0.11))
    const end = Math.min(maxS, cur + len)
    if (end - cur > 0.04) {
      const p1 = dmfAt(road, end)
      const l0 = dmfProject(p0.X - p0.nX * halfW, p0.Z - p0.nZ * halfW)
      const r0 = dmfProject(p0.X + p0.nX * halfW, p0.Z + p0.nZ * halfW)
      const l1 = dmfProject(p1.X - p1.nX * halfW, p1.Z - p1.nZ * halfW)
      const r1 = dmfProject(p1.X + p1.nX * halfW, p1.Z + p1.nZ * halfW)
      d += `M${l0[0].toFixed(1)} ${l0[1].toFixed(1)}L${l1[0].toFixed(1)} ${l1[1].toFixed(1)}L${r1[0].toFixed(1)} ${r1[1].toFixed(1)}L${r0[0].toFixed(1)} ${r0[1].toFixed(1)}Z`
    }
    cur += len * 2.2
  }
  return d
}

/**
 * How fast the car covers ground at depth Z, relative to at your feet. A car at
 * constant speed would crawl for ages near the horizon; easing it keeps the far
 * stretch brief while the near one still rushes past.
 */
export function dmfPace(Z: number) {
  return Math.pow(Math.max(0.2, Z), 1.15)
}

/** Seconds a run takes at pace factor 1, so the loop can be scaled to a duration. */
export function dmfTripCost(road: DmfSample[]) {
  let t = 0
  for (let i = 1; i < road.length; i++) t += (road[i].s - road[i - 1].s) / dmfPace((road[i].Z + road[i - 1].Z) / 2)
  return t
}

/** Ground distance at which a fraction `f` of the run's time has passed. */
export function dmfAtTime(road: DmfSample[], f: number) {
  const goal = dmfTripCost(road) * Math.min(1, Math.max(0, f))
  let t = 0
  for (let i = 1; i < road.length; i++) {
    const step = (road[i].s - road[i - 1].s) / dmfPace((road[i].Z + road[i - 1].Z) / 2)
    if (t + step >= goal) return road[i - 1].s + ((goal - t) / (step || 1)) * (road[i].s - road[i - 1].s)
    t += step
  }
  return road[road.length - 1].s
}

/** Convex hull (monotone chain) of [x, y] points, counter-clockwise. */
export function dmfHull(points: number[][]) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lower = [] as number[][]
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop()
    lower.push(q)
  }
  const upper = [] as number[][]
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop()
    upper.push(q)
  }
  upper.pop()
  lower.pop()
  return lower.concat(upper)
}

/** [x, y][] → closed SVG path. */
export function dmfPoly(points: number[][]) {
  return points.length ? "M" + points.map((q) => q[0].toFixed(2) + " " + q[1].toFixed(2)).join("L") + "Z" : ""
}

/* ------------------------------------------------------------------ */
/* The car — a fastback coupe, seen from the road                       */
/* ------------------------------------------------------------------ */

/** A wheel: centre in the car's local units, and the two screen radii. */
export interface DmfWheel {
  c: number[]
  rx: number
  ry: number
}

/** Every polygon the render loop needs to redraw for the car each frame. */
export interface DmfCarGeo {
  /** The whole silhouette, filled with the shaded flank tone. */
  hull: number[][]
  /** Raised rear GT decklid wing. */
  spoiler: number[][]
  /** Left & right aerodynamic wing mirrors. */
  mirrors: number[][][]
  /** Hood heat-extractor vents flanking the stripes. */
  vents: number[][][]
  /** Windshield diagonal specular glint. */
  screenGlare: number[][]
  /** The front face: bumper, grille surround, bonnet lip. */
  face: number[][]
  /** The bonnet's top surface, from the lip back to the windscreen. */
  bonnet: number[][]
  /** The greenhouse silhouette. */
  cabHull: number[][]
  /** The windscreen glass. */
  screen: number[][]
  /** The roof's top surface. */
  roof: number[][]
  /** The side glass, when the bend shows us a flank. */
  cabSide: number[][]
  /** The twin racing stripes down the bonnet. */
  stripeA: number[][]
  stripeB: number[][]
  /** Roofline racing stripe extensions. */
  roofStripeA: number[][]
  roofStripeB: number[][]
  /** Underglow pool on tarmac. */
  underglow: number[][]
  /** The contact shadow. */
  shadow: number[][]
  wheels: DmfWheel[]
  /** Screen offset from the front face to the tail. */
  back: number[]
  /** 0 head-on … 1 broadside. */
  side: number
}

/**
 * The Mustang, heading along unit screen direction (dx, dy).
 *
 * Drawn as one closed outline in screen space, then shaded in layers. Modelling
 * the shell and the greenhouse as two boxes pushed back along z is what turned
 * the car into a crate: the tail climbed past the roof and the cabin floated
 * loose. A single silhouette cannot come apart, so the only thing the bend does
 * is lean the greenhouse above the shoulder line and lift the nose a little.
 *
 * Local units: ground at y = 0, up is negative, the car is 47 wide and 35 tall.
 */
export function dmfCar(dx: number, dy: number): DmfCarGeo {
  // Clamp turn tangent so the chassis never warps or bends into a parallelogram;
  // perspective turn depth shows only through rigid rear-haunch peek, wing offset & wheel turn.
  const yaw = Math.max(-0.85, Math.min(0.85, dx))
  const side = Math.min(1, Math.abs(yaw) * 1.15)
  const lift = Math.min(1.3, Math.abs(dy) * 1.1)
  const back = [-yaw * 2.4, -lift * 1.15]

  const SHOULDER = -20.6
  const ROOF = -29.8
  // Strictly vertical pitch relief on the greenhouse — zero horizontal shear so A-pillars & roof stay rigid.
  const D = (x: number, y: number): number[] => {
    const h = Math.max(0, SHOULDER - y) / (SHOULDER - ROOF)
    return [x, y - lift * 0.25 * h]
  }

  // Low, wide S650 / Shelby Mustang Fastback front fascia & greenhouse silhouette (~51.2 wide x 29.8 tall).
  const faceOutline = [
    [-23.0, -4.0],
    [-25.2, -7.8],
    [-25.6, -13.2],
    [-24.8, -18.2],
    [-21.2, -20.6],
    [21.2, -20.6],
    [24.8, -18.2],
    [25.6, -13.2],
    [25.2, -7.8],
    [23.0, -4.0],
  ]

  // Include subtle rear-quarter haunch peek on the trailing side when curving along the road.
  const haunchX = back[0] * 0.42
  const hull = [
    [-23.0 + Math.min(0, haunchX), -4.0],
    [-25.6 + Math.min(0, haunchX * 1.1), -12.6],
    [-24.8 + Math.min(0, haunchX * 0.7), -18.2],
    [-21.2, -20.6],
    D(-17.0, -24.0),
    D(-11.4, -29.2),
    D(-10.0, -29.8),
    D(10.0, -29.8),
    D(11.4, -29.2),
    D(17.0, -24.0),
    [21.2, -20.6],
    [24.8 + Math.max(0, haunchX * 0.7), -18.2],
    [25.6 + Math.max(0, haunchX * 1.1), -12.6],
    [23.0 + Math.max(0, haunchX), -4.0],
  ]
  const face = faceOutline.map(([x, y]) => [x, y])

  // Sculpted long GT hood from front fender shoulder up to the cowl.
  const bonnet = [
    [-21.2, -20.6],
    [21.2, -20.6],
    D(17.0, -24.0),
    D(-17.0, -24.0),
  ]

  // Twin Shelby racing stripes tapering naturally up the bonnet.
  const stripe = (x0: number, x1: number) => [
    [x0, -20.55],
    [x1, -20.55],
    D(x1 * 0.84, -24.0),
    D(x0 * 0.84, -24.0),
  ]

  // Matching twin stripes across the fastback roof crown.
  const roofStripe = (x0: number, x1: number) => [
    D(x0 * 0.68, -29.2),
    D(x1 * 0.68, -29.2),
    D(x1 * 0.64, -29.8),
    D(x0 * 0.64, -29.8),
  ]

  // Low-drag aerodynamic wing mirrors flanking the A-pillars.
  const mirrors: number[][][] = [
    [D(-17.4, -23.6), D(-23.2, -24.5), D(-22.7, -22.5), D(-17.8, -22.3)],
    [D(17.4, -23.6), D(23.2, -24.5), D(22.7, -22.5), D(17.8, -22.3)],
  ]

  // Dual functional GT heat-extractor vents flanking the twin stripes.
  const vents: number[][][] = [
    [[-12.6, -21.2], [-8.6, -21.2], D(-7.9, -22.8), D(-11.4, -22.8)],
    [[8.6, -21.2], [12.6, -21.2], D(11.4, -22.8), D(7.9, -22.8)],
  ]

  // Pedestal carbon rear GT wing peeking cleanly above the rear decklid.
  const wingShift = back[0] * 0.45
  const wingLift = -lift * 0.45
  const spoiler = [
    [-16.4 + wingShift, -25.4 + wingLift],
    [16.4 + wingShift, -25.4 + wingLift],
    [15.4 + wingShift, -26.8 + wingLift],
    [-15.4 + wingShift, -26.8 + wingLift],
  ]

  // Raked fastback windscreen + specular glare + thin lit roof.
  const screen = [D(-16.0, -24.0), D(16.0, -24.0), D(11.4, -29.2), D(-11.4, -29.2)]
  const screenGlare = [D(-12.6, -24.4), D(-5.8, -24.4), D(-3.2, -28.8), D(-8.0, -28.8)]
  const roof = [D(-11.4, -29.2), D(11.4, -29.2), D(10.0, -29.8), D(-10.0, -29.8)]
  const cabHull = dmfHull(screen.concat(roof))

  // Subtle side-glass sliver visible only on the trailing flank in turns.
  const cabSide =
    Math.abs(yaw) > 0.14
      ? (() => {
          const sx = yaw < 0 ? 1 : -1
          return [
            D(sx * 16.0, -24.0),
            D(sx * (17.2 + Math.abs(haunchX) * 0.55), -23.6),
            D(sx * (12.2 + Math.abs(haunchX) * 0.35), -28.9),
            D(sx * 11.4, -29.2),
          ]
        })()
      : []

  // Wide low-profile radial tyres planted cleanly on y = 0 tarmac.
  const ry = 7.4
  const rx = 3.5 + 2.0 * side
  const wheels: DmfWheel[] = []
  for (const sx of [-1, 1]) {
    wheels.push({ c: [sx * 21.4, -7.4], rx, ry })
    wheels.push({ c: [sx * 20.8 + back[0] * 0.52, -7.8 - lift * 0.42], rx: rx * 0.92, ry: ry * 0.94 })
  }

  const underglow = dmfHull([
    [-23.8, -1.2],
    [23.8, -1.2],
    [20.8 + back[0] * 0.5, -3.4],
    [-20.8 + back[0] * 0.5, -3.4],
  ])

  const shadow = dmfHull([
    [-26.5, 0.2],
    [26.5, 0.2],
    [23.2 + back[0], -3.2],
    [-23.2 + back[0], -3.2],
  ])

  return {
    hull,
    spoiler,
    mirrors,
    vents,
    screenGlare,
    face,
    bonnet,
    cabHull,
    screen,
    roof,
    cabSide,
    stripeA: stripe(-5.6, -1.6),
    stripeB: stripe(1.6, 5.6),
    roofStripeA: roofStripe(-5.6, -1.6),
    roofStripeB: roofStripe(1.6, 5.6),
    underglow,
    shadow,
    wheels,
    back,
    side,
  }
}

/** One wheel rim + spoke cross path inside the tyre ellipse. */
export function dmfWheelRimPath(c: number[], rx: number, ry: number) {
  const irx = rx * 0.62
  const iry = ry * 0.62
  let d = ""
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2
    d += (i ? "L" : "M") + (c[0] + irx * Math.cos(a)).toFixed(2) + " " + (c[1] + iry * Math.sin(a)).toFixed(2)
  }
  d += "Z"
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2
    d += "M" + c[0].toFixed(2) + " " + c[1].toFixed(2) +
      "L" + (c[0] + irx * Math.cos(a)).toFixed(2) + " " + (c[1] + iry * Math.sin(a)).toFixed(2)
  }
  return d
}

/** Visible performance brake caliper wedge inside a wheel rim. */
export function dmfWheelCaliperPath(c: number[], rx: number, ry: number) {
  const crx = rx * 0.42
  const cry = ry * 0.34
  return `M ${(c[0] - crx * 0.4).toFixed(2)} ${(c[1] - cry * 0.7).toFixed(2)} L ${(c[0] + crx * 0.7).toFixed(2)} ${(c[1] - cry * 0.3).toFixed(2)} L ${(c[0] + crx * 0.5).toFixed(2)} ${(c[1] + cry * 0.7).toFixed(2)} L ${(c[0] - crx * 0.5).toFixed(2)} ${(c[1] + cry * 0.4).toFixed(2)} Z`
}

/** One wheel as an SVG path: an ellipse of screen radii rx, ry centred at c. */
export function dmfWheelPath(c: number[], rx: number, ry: number) {
  let d = ""
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * Math.PI * 2
    d += (i ? "L" : "M") + (c[0] + rx * Math.cos(a)).toFixed(2) + " " + (c[1] + ry * Math.sin(a)).toFixed(2)
  }
  return d + "Z"
}

/** viewBox → CSS px under preserveAspectRatio="xMidYMax slice". */
export function dmfFit(w: number, h: number) {
  const s = Math.max(w / DMF_W, h / DMF_H)
  return { s, ox: (w - DMF_W * s) / 2, oy: h - DMF_H * s }
}

/** Cubic ease-out on [0, 1], clamped. */
export function dmfEaseOut(t: number) {
  const c = Math.min(1, Math.max(0, t))
  return 1 - Math.pow(1 - c, 3)
}
// #endregion

// Sweeping coastal highway [X, Z], from the sunset horizon smoothly down toward bottom center.
const ROAD_PTS = [
  [2.4, 20],
  [2.6, 10],
  [1.9, 5.2],
  [0.85, 3.0],
  [0.05, 1.85],
  [-0.22, 1.05],
  [-0.12, 0.55],
]
/** Generous two-lane highway width, in ground units. */
const ROAD_W = 1.06
/** Car size per unit of projected scale (F / Z). */
const CAR_K = 0.0078
/** Center the Mustang cleanly inside the coastal road ribbon so both edges maintain wide clearance. */
const LANE = 0.0

type DmfLayerKey = "far" | "mid" | "ground" | "front" | "near"

interface DmfLayerDef {
  key: DmfLayerKey
  /** How far the layer moves in parallax, 0 (horizon) to 1 (at your feet). */
  depth: number
  domes: DmfDome[]
  /** Wildflowers per dune. */
  specks: number
  /** Speckle radius at the bottom of the scene. */
  speckR: number
}

const LAYERS: DmfLayerDef[] = [
  {
    key: "far",
    depth: 0.12,
    specks: 26,
    speckR: 2.6,
    domes: [
      { cx: -60, wl: 260, wr: 300, top: 392, base: 640 },
      { cx: 1500, wl: 300, wr: 260, top: 398, base: 640 },
      { cx: 610, wl: 250, wr: 230, top: 512, base: 640 },
      { cx: 1040, wl: 230, wr: 300, top: 520, base: 640 },
    ],
  },
  {
    key: "mid",
    depth: 0.26,
    specks: 60,
    speckR: 3,
    domes: [
      { cx: 300, wl: 420, wr: 330, top: 452, base: 720 },
      { cx: 1210, wl: 330, wr: 420, top: 476, base: 720 },
    ],
  },
  {
    key: "ground",
    depth: 0.44,
    specks: 340,
    speckR: 3.4,
    domes: [{ cx: 860, wl: 560, wr: 640, top: 582, base: 800 }],
  },
  {
    key: "front",
    depth: 0.7,
    specks: 120,
    speckR: 4,
    domes: [
      { cx: 40, wl: 300, wr: 360, top: 618, base: 960 },
      { cx: 1440, wl: 330, wr: 320, top: 600, base: 960 },
    ],
  },
  {
    key: "near",
    depth: 1,
    specks: 90,
    speckR: 4.6,
    domes: [
      { cx: 150, wl: 260, wr: 250, top: 790, base: 1040 },
      { cx: 1380, wl: 280, wr: 260, top: 770, base: 1040 },
    ],
  },
]

/** Shrubs on the far crests, half hidden by the dunes in front. */
const SHRUBS = [
  { x: 560, y: 524, r: 26 },
  { x: 930, y: 550, r: 20 },
]

/** A shrub's silhouette: lumps of [dx, dy, r] in units of its radius. */
const SHRUB_LOBES = [
  [0, 0.05, 0.86],
  [-0.52, 0.22, 0.58],
  [0.54, 0.2, 0.6],
  [-0.24, -0.4, 0.56],
  [0.28, -0.36, 0.54],
]

/** One speck: [x, y, r, colourIndex, opacity]. */
function growSpecks(seed: number) {
  const rnd = dmfRng(seed)
  return LAYERS.map((L) =>
    L.domes.map((d) => {
      const out = [] as number[][]
      const x0 = d.cx - d.wl * 2
      const x1 = d.cx + d.wr * 2
      const yMax = Math.min(DMF_H + 10, d.base + 120)
      let guard = 0
      while (out.length < L.specks && guard++ < L.specks * 30) {
        const x = x0 + rnd() * (x1 - x0)
        // bias toward the near (lower) part of each dune
        const y = d.top + Math.sqrt(rnd()) * (yMax - d.top)
        if (y < dmfDomeY(d, x) + 3) continue
        const near = Math.min(1, Math.max(0.15, (y - 380) / (DMF_H - 380)))
        const r = L.speckR * near * (0.45 + rnd() * 0.75)
        out.push([x, y, Math.max(0.5, r), Math.floor(rnd() * 4), 0.35 + rnd() * 0.6])
      }
      return out
    }),
  )
}

/** Stars for the night sky: [x%, y%, size px, delay s]. */
function growStars(seed: number) {
  const rnd = dmfRng(seed * 7 + 3)
  return Array.from({ length: 70 }, () => [rnd() * 100, rnd() * 52, 0.8 + rnd() * 1.6, rnd() * 6])
}

let audioCtx = null as AudioContext | null

/** A V8 bark — synthesised, nothing fetched: stacked saws through a sweeping filter. */
function playRev() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    if (!audioCtx) audioCtx = new AC()
    const ctx = audioCtx
    if (ctx.state === "suspended") ctx.resume()
    const t0 = ctx.currentTime + 0.01
    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.Q.value = 5
    const master = ctx.createGain()
    master.gain.value = 0.12
    lp.connect(master)
    master.connect(ctx.destination)
    // the filter sweep is the rev itself
    lp.frequency.setValueAtTime(300, t0)
    lp.frequency.exponentialRampToValueAtTime(2200, t0 + 0.3)
    lp.frequency.exponentialRampToValueAtTime(760, t0 + 0.62)
    lp.frequency.exponentialRampToValueAtTime(260, t0 + 1.25)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(0.9, t0 + 0.05)
    g.gain.setValueAtTime(0.85, t0 + 0.6)
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.3)
    g.connect(lp)
    const base = 54
    const stack: [number, number, number][] = [
      [0.5, 4, 0.26],
      [1, 0, 0.5],
      [2, 7, 0.32],
      [3, -9, 0.18],
    ]
    for (const [mul, det, lvl] of stack) {
      const o = ctx.createOscillator()
      o.type = "sawtooth"
      o.frequency.setValueAtTime(base * mul, t0)
      o.frequency.exponentialRampToValueAtTime(base * mul * 2.1, t0 + 0.28)
      o.frequency.exponentialRampToValueAtTime(base * mul * 1.15, t0 + 1.2)
      o.detune.value = det
      const og = ctx.createGain()
      og.gain.value = lvl
      o.connect(og)
      og.connect(g)
      o.start(t0)
      o.stop(t0 + 1.35)
    }
    // exhaust crackle
    const len = Math.floor(ctx.sampleRate * 0.14)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5)
    const src = ctx.createBufferSource()
    src.buffer = buf
    const bp = ctx.createBiquadFilter()
    bp.type = "bandpass"
    bp.frequency.value = 1700
    bp.Q.value = 1.1
    const ng = ctx.createGain()
    ng.gain.value = 0.22
    src.connect(bp)
    bp.connect(ng)
    ng.connect(master)
    src.start(t0 + 0.02)
  } catch {
    // no audio is fine
  }
}

export default function DuneMustangFooter({
  name = "Dunehaul",
  brandHref = "#",
  logo,
  brandAccessory,
  columns = DEFAULT_COLUMNS,
  socials = DEFAULT_SOCIALS,
  copyright,
  preset = "auto",
  palette,
  seed = 11,
  tripSeconds = 11,
  honk = "VROOM!",
  greet = true,
  sound = true,
  parallax = true,
  maxWidth = "1040px",
  fontFamily = SANS_STACK,
  height = "780px",
  sceneMinHeight = "300px",
  backgroundImage,
  extraContent,
  className = "",
}: DuneMustangFooterProps) {
  const rootRef = React.useRef(null as HTMLElement | null)
  const sceneRef = React.useRef(null as HTMLDivElement | null)
  const layerRefs = React.useRef([] as (HTMLDivElement | null)[])
  const roadRefs = React.useRef([] as (SVGPathElement | null)[])
  const carRef = React.useRef(null as SVGGElement | null)
  const partRefs = React.useRef({} as DmfPartMap)
  const puffRefs = React.useRef([] as (SVGCircleElement | null)[])
  const hitRef = React.useRef(null as HTMLButtonElement | null)
  const bubbleRef = React.useRef(null as HTMLDivElement | null)
  const revAt = React.useRef(-Infinity)
  const boostAt = React.useRef(-Infinity)
  const revealAt = React.useRef(null as number | null)
  const [inView, setInView] = React.useState(false)
  const [dark, setDark] = React.useState(false)
  const uid = "dmf" + React.useId().replace(/[^A-Za-z0-9_-]/g, "")

  const base = preset === "auto" ? (dark ? PRESETS.dusk : PRESETS.apricot) : PRESETS[preset] || PRESETS.apricot
  const c = { ...base, ...(palette || {}), car: { ...base.car, ...((palette && palette.car) || {}) } }
  const specks = React.useMemo(() => growSpecks(seed), [seed])
  const stars = React.useMemo(() => growStars(seed), [seed])
  const road = React.useMemo(() => dmfRoad(ROAD_PTS, 36), [])

  const opts = React.useRef({ tripSeconds, greet, sound, parallax, night: c.night })
  opts.current = { tripSeconds, greet, sound, parallax, night: c.night }

  // "auto" follows a .dark class on the page, the way 21st and shadcn theme.
  React.useEffect(() => {
    if (preset !== "auto") return
    const read = () => {
      const root = rootRef.current
      setDark(document.documentElement.classList.contains("dark") || !!(root && root.closest(".dark")))
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [preset])

  // The reveal starts once, the first time a sixth of the footer is on screen.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        if (revealAt.current === null) revealAt.current = reduced ? -Infinity : performance.now()
        setInView(true)
        io.disconnect()
      },
      { threshold: 0.16 },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [])

  const revNow = React.useCallback((withSound: boolean) => {
    const now = performance.now()
    if (now - revAt.current < 450) return
    revAt.current = now
    boostAt.current = now
    if (withSound && opts.current.sound) playRev()
    const b = bubbleRef.current
    if (b && b.animate) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      b.getAnimations().forEach((a) => a.cancel())
      b.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
          : [
              { opacity: 0, transform: "translate(-50%, 6px) scale(.4) rotate(-12deg)" },
              { opacity: 1, transform: "translate(-50%, -4px) scale(1.12) rotate(4deg)", offset: 0.14 },
              { opacity: 1, transform: "translate(-50%, 0) scale(1) rotate(-2deg)", offset: 0.26 },
              { opacity: 1, transform: "translate(-50%, -2px) scale(1) rotate(0deg)", offset: 0.8 },
              { opacity: 0, transform: "translate(-50%, -14px) scale(.9) rotate(0deg)" },
            ],
        { duration: 1300, easing: "cubic-bezier(.2,.8,.2,1)" },
      )
    }
  }, [])

  // The scene loop: paving the road, driving the car, smoke, parallax.
  React.useEffect(() => {
    const root = rootRef.current
    const scene = sceneRef.current
    const car = carRef.current
    if (!root || !scene || !car) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const total = road[road.length - 1].s
    const cost = dmfTripCost(road)
    const parts = partRefs.current

    let w = scene.clientWidth
    let h = scene.clientHeight
    let fit = dmfFit(w, h)
    let raf = 0
    let visible = false
    let last = performance.now()
    // car progress along the road in viewBox units; parked mid-valley under reduced motion
    let s = reduced ? dmfAtTime(road, 0.62) : -1
    let waitUntil = 0
    let greeted = false
    let paved = -1
    let px = 0
    let py = 0
    let tx = 0
    let ty = 0
    let scrollE = 1
    const offs = LAYERS.map(() => [0, 0])
    const puffs = Array.from({ length: puffRefs.current.length }, () => ({ x: 0, y: 0, r: 0, born: -1e9, life: 900 }))
    let puffNext = 0
    let puffI = 0

    const pave = (upto: number) => {
      if (Math.abs(upto - paved) < 0.5) return
      paved = upto
      const hw = ROAD_W / 2
      const bands = [
        [-hw * 1.14, hw * 1.14],
        [-hw, hw],
        [-hw * 0.94, -hw * 0.89],
        [hw * 0.89, hw * 0.94],
      ]
      bands.forEach((b, i) => {
        const el = roadRefs.current[i]
        if (el) el.setAttribute("d", dmfBand(road, b[0], b[1], upto))
      })
      const centerEl = roadRefs.current[4]
      if (centerEl) centerEl.setAttribute("d", dmfCenterDashes(road, upto, 0.018))
    }

    const set = (k: keyof DmfPartMap, d: string) => {
      const el = parts[k]
      if (el) el.setAttribute("d", d)
    }

    const frame = () => {
      raf = 0
      // performance.now, not the rAF stamp: they share a clock in browsers but not in every harness
      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const o = opts.current
      const t0 = revealAt.current
      const since = t0 === null ? -1 : now - t0

      // 1. pave: from 0.8s to 2.2s the road lays itself down from the crest
      if (t0 === null) pave(0)
      else if (since === Infinity || t0 === -Infinity) pave(total + 1)
      else pave(since > 2400 ? total + 1 : dmfAtTime(road, dmfEaseOut((since - 800) / 1600)))

      // 2. drive
      const go = t0 !== null && (t0 === -Infinity || since > 1900)
      if (go && !reduced) {
        if (s < 0) {
          if (now >= waitUntil) s = 0
        } else {
          const p = dmfAt(road, s)
          const boost = 1 + 0.9 * Math.exp(-(now - boostAt.current) / 900)
          // constant speed over the ground reads as speeding up on screen as it nears
          s += (cost / o.tripSeconds) * dmfPace(p.Z) * boost * dt
          if (s > total) {
            s = -1
            waitUntil = now + 1800
          }
        }
      }
      let carVisible = false
      if (s >= 0) {
        const p = dmfAt(road, s)
        const lX = p.X + p.nX * LANE
        const lZ = Math.max(0.2, p.Z + p.nZ * LANE)
        const [lx, ly] = dmfProject(lX, lZ)
        const sc = (DMF_F / lZ) * CAR_K
        const since2 = now - revAt.current
        const bounce = reduced ? 0 : Math.sin(Math.min(1, since2 / 420) * Math.PI) * 2.2
        const idle = reduced ? 0 : Math.sin(now / 62) * 0.18
        const rollDeg = reduced ? 0 : Math.max(-2.2, Math.min(2.2, p.dx * 2.4))
        const fade = Math.min(1, s / 2.2)
        car.setAttribute(
          "transform",
          "translate(" + lx.toFixed(2) + " " + ly.toFixed(2) + ") scale(" + sc.toFixed(4) + ") rotate(" + rollDeg.toFixed(2) + " 0 -6)",
        )
        car.style.opacity = String(fade)
        const geo = dmfCar(p.dx, p.dy)
        const lift = -bounce + idle
        const up = (q: number[][]) => q.map((v) => [v[0], v[1] + lift])
        set("shadow", dmfPoly(geo.shadow))
        set("underglow", dmfPoly(geo.underglow))
        set("spoiler", dmfPoly(up(geo.spoiler)))
        set("mirrors", geo.mirrors.map((m) => dmfPoly(up(m))).join(""))
        set("vents", geo.vents.map((v) => dmfPoly(up(v))).join(""))
        set("hull", dmfPoly(up(geo.hull)))
        set("face", dmfPoly(up(geo.face)))
        set("bonnet", dmfPoly(up(geo.bonnet)))
        set("stripeA", dmfPoly(up(geo.stripeA)))
        set("stripeB", dmfPoly(up(geo.stripeB)))
        set("cabHull", dmfPoly(up(geo.cabHull)))
        set("screen", dmfPoly(up(geo.screen)))
        set("screenGlare", dmfPoly(up(geo.screenGlare)))
        set("roof", dmfPoly(up(geo.roof)))
        set("roofStripeA", dmfPoly(up(geo.roofStripeA)))
        set("roofStripeB", dmfPoly(up(geo.roofStripeB)))
        set("cabSide", dmfPoly(up(geo.cabSide)))
        set(
          "wheels",
          geo.wheels.map((wh) => dmfWheelPath([wh.c[0], wh.c[1] + lift * 0.3], wh.rx, wh.ry)).join(""),
        )
        set(
          "rims",
          geo.wheels.map((wh) => dmfWheelRimPath([wh.c[0], wh.c[1] + lift * 0.3], wh.rx, wh.ry)).join(""),
        )
        set(
          "calipers",
          geo.wheels.map((wh) => dmfWheelCaliperPath([wh.c[0], wh.c[1] + lift * 0.3], wh.rx, wh.ry)).join(""),
        )
        const face = parts.details
        if (face) face.setAttribute("transform", "translate(0 " + lift.toFixed(2) + ")")
        const flash = Math.exp(-since2 / 260)
        if (parts.beams) parts.beams.style.opacity = String(o.night ? 0.8 : flash * 0.85)
        if (parts.flare) parts.flare.style.opacity = String(Math.max(o.night ? 0.75 : 0, flash))

        // exhaust smoke from the tail while it is rolling
        if (!reduced && go && now > puffNext && sc > 0.25) {
          puffNext = now + 150
          const pf = puffs[puffI++ % puffs.length]
          const side = geo.back[0] < 0 ? -1 : 1
          pf.x = lx + side * 9 * sc
          pf.y = ly - 8 * sc
          pf.r = 3.4 * sc
          pf.born = now
        }

        // the greeting, once, a third of the way down the first run
        if (o.greet && !greeted && !reduced && p.Z < 3.4) {
          greeted = true
          revNow(false)
        }

        // keep the button and the bubble over the car, in CSS px
        const L = offs[2]
        const cx = fit.ox + lx * fit.s + L[0]
        const cy = fit.oy + ly * fit.s + L[1]
        const size = Math.max(44, 58 * sc * fit.s)
        const hit = hitRef.current
        if (hit) {
          hit.style.transform = "translate(" + (cx - size / 2).toFixed(1) + "px," + (cy - size * 0.92).toFixed(1) + "px)"
          hit.style.width = size.toFixed(1) + "px"
          hit.style.height = size.toFixed(1) + "px"
          hit.style.visibility = fade > 0.5 && cy < h + 10 ? "visible" : "hidden"
        }
        const bub = bubbleRef.current
        if (bub) {
          bub.style.left = cx.toFixed(1) + "px"
          bub.style.top = (cy - 50 * sc * fit.s - 12).toFixed(1) + "px"
        }
        carVisible = true
      }
      if (!carVisible) {
        car.style.opacity = "0"
        if (hitRef.current) hitRef.current.style.visibility = "hidden"
      }

      // 3. smoke
      puffs.forEach((pf, i) => {
        const el = puffRefs.current[i]
        if (!el) return
        const a = (now - pf.born) / pf.life
        if (a < 0 || a > 1) {
          el.style.opacity = "0"
          return
        }
        el.setAttribute("cx", (pf.x + a * pf.r * 1.5).toFixed(1))
        el.setAttribute("cy", (pf.y - a * pf.r * 2).toFixed(1))
        el.setAttribute("r", (pf.r * (0.6 + a * 1.8)).toFixed(2))
        el.style.opacity = ((1 - a) * 0.32).toFixed(3)
      })

      // 4. parallax: scrolling into view lifts the near dunes faster than the far ones
      if (o.parallax && !reduced) {
        const r = root.getBoundingClientRect()
        const vh = window.innerHeight || 1
        scrollE = Math.min(1, Math.max(0, (vh - r.top) / Math.max(1, r.height)))
        tx += (px - tx) * Math.min(1, dt * 4)
        ty += (py - ty) * Math.min(1, dt * 4)
      } else {
        scrollE = 1
        tx = 0
        ty = 0
      }
      LAYERS.forEach((Ly, i) => {
        const el = layerRefs.current[i]
        if (!el) return
        const ox = -tx * Ly.depth * 22
        const oy = (1 - scrollE) * Ly.depth * 140 - ty * Ly.depth * 8
        offs[i][0] = ox
        offs[i][1] = oy
        el.style.transform = "translate3d(" + ox.toFixed(2) + "px," + oy.toFixed(2) + "px,0)"
      })

      if (visible) raf = requestAnimationFrame(frame)
    }

    const kick = () => {
      if (!raf && visible) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const onMove = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect()
      px = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1
      py = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1
    }
    const onLeave = () => {
      px = 0
      py = 0
    }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    const ro = new ResizeObserver(() => {
      w = scene.clientWidth
      h = scene.clientHeight
      fit = dmfFit(w, h)
      kick()
    })
    ro.observe(scene)
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting)
      if (visible) kick()
    })
    io.observe(root)
    // one frame even before it's seen, so the scene is laid out for a capture
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
    }
  }, [road, revNow])

  const year = new Date().getFullYear()
  const line = copyright ?? "© " + year + " " + name + ". All rights reserved."
  const g = (k: string) => uid + "-" + k
  const layerColors = [c.far, c.mid, c.ground, c.front, c.near]

  return (
    <footer
      ref={rootRef}
      className={"dmf-root" + (inView ? " dmf-in" : "") + (c.night ? " dmf-night" : "") + (className ? " " + className : "")}
      style={
        {
          minHeight: height,
          "--dmf-card": c.card,
          "--dmf-ink": c.ink,
          "--dmf-muted": c.muted,
          "--dmf-line": c.line,
          "--dmf-accent": c.accent,
          "--dmf-accent-ink": c.accentInk,
          "--dmf-max": maxWidth,
          "--dmf-scene-min": sceneMinHeight,
          "--dmf-sans": fontFamily,
          background: backgroundImage
            ? "#070811"
            : "linear-gradient(180deg, " + c.sky[0] + " 0%, " + c.sky[0] + " 22%, " + c.sky[1] + " 62%)",
        } as React.CSSProperties
      }
    >
      <style>{DMF_CSS}</style>

      {backgroundImage ? (
        <div className="dmf-bg-wrap" aria-hidden="true">
          <img src={backgroundImage} alt="" loading="lazy" decoding="async" className="dmf-bg-photo" />
          <div className="dmf-bg-scrim" />
        </div>
      ) : null}

      <div ref={sceneRef} className="dmf-scene" aria-hidden="true">
        {!backgroundImage ? (
          <div
            className="dmf-glow"
            style={{ background: "radial-gradient(closest-side, " + c.glow + ", transparent)" }}
          />
        ) : null}
        {!backgroundImage && c.night ? (
          <div className="dmf-stars">
            {stars.map((st, i) => (
              <i
                key={i}
                style={
                  {
                    left: st[0] + "%",
                    top: st[1] + "%",
                    width: st[2] + "px",
                    height: st[2] + "px",
                    animationDelay: -st[3] + "s",
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        ) : null}

        {LAYERS.map((L, li) => {
          if (backgroundImage && li !== 2) return null
          const col = layerColors[li]
          return (
            <div key={L.key} className={"dmf-layer dmf-layer-" + L.key} style={{ "--dmf-i": li } as React.CSSProperties}>
              <div
                ref={(el) => {
                  layerRefs.current[li] = el
                }}
                className="dmf-drift"
              >
                <svg viewBox={"0 0 " + DMF_W + " " + DMF_H} preserveAspectRatio="xMidYMax slice">
                  <defs>
                    <radialGradient id={g("d" + li)} cx="0.4" cy="0.08" r="0.8" fx="0.36" fy="0.04">
                      <stop offset="0" stopColor={col[0]} />
                      <stop offset="0.42" stopColor={col[1]} />
                      <stop offset="1" stopColor={col[2]} />
                    </radialGradient>
                    {li === 1 ? (
                      <linearGradient id={g("haze")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={c.sky[1]} stopOpacity="0" />
                        <stop offset="0.55" stopColor={c.sky[1]} stopOpacity={c.night ? 0.35 : 0.6} />
                        <stop offset="1" stopColor={c.sky[1]} stopOpacity="0" />
                      </linearGradient>
                    ) : null}
                  </defs>
                  {li === 1 ? <rect x="-300" y="430" width={DMF_W + 600} height="230" fill={"url(#" + g("haze") + ")"} /> : null}
                  {li === 0
                    ? SHRUBS.map((b, bi) => (
                        <g key={bi} className="dmf-shrub" style={{ "--dmf-sd": bi } as React.CSSProperties}>
                          <defs>
                            <radialGradient
                              id={g("s" + bi)}
                              gradientUnits="userSpaceOnUse"
                              cx={b.x - b.r * 0.35}
                              cy={b.y - b.r * 0.55}
                              r={b.r * 1.5}
                            >
                              <stop offset="0" stopColor={c.shrub[0]} />
                              <stop offset="1" stopColor={c.shrub[1]} />
                            </radialGradient>
                          </defs>
                          {SHRUB_LOBES.map((l, i) => (
                            <circle key={i} cx={b.x + l[0] * b.r} cy={b.y + l[1] * b.r} r={l[2] * b.r} fill={"url(#" + g("s" + bi) + ")"} />
                          ))}
                          {SHRUB_LOBES.map((l, i) => (
                            <circle
                              key={"f" + i}
                              cx={b.x + (l[0] * 0.8 + 0.12) * b.r}
                              cy={b.y + (l[1] * 0.7 - 0.1) * b.r}
                              r={b.r * 0.06}
                              fill={c.specks[i % c.specks.length]}
                              opacity="0.7"
                            />
                          ))}
                        </g>
                      ))
                    : null}
                  {!backgroundImage && L.domes.map((d, di) => (
                    <g key={di}>
                      <path d={dmfDomePath(d)} fill={"url(#" + g("d" + li) + ")"} />
                      <path d={dmfCrestPath(d)} fill="none" stroke={col[0]} strokeWidth={1.5 + li * 0.5} strokeLinecap="round" opacity={c.night ? 0.35 : 0.7} />
                      {specks[li][di].map((p, pi) => (
                        <circle
                          key={pi}
                          cx={p[0].toFixed(1)}
                          cy={p[1].toFixed(1)}
                          r={p[2].toFixed(2)}
                          fill={c.specks[p[3] % c.specks.length]}
                          opacity={(p[4] * (c.night ? 0.55 : 1)).toFixed(2)}
                        />
                      ))}
                    </g>
                  ))}
                  {li === 2 ? (
                    <g>
                      <defs>
                        <linearGradient id={g("fade")} gradientUnits="userSpaceOnUse" x1="0" y1="586" x2="0" y2="640">
                          <stop offset="0" stopColor="#fff" stopOpacity="0" />
                          <stop offset="1" stopColor="#fff" stopOpacity="1" />
                        </linearGradient>
                        <mask id={g("mask")} maskUnits="userSpaceOnUse" x="-300" y="0" width={DMF_W + 600} height={DMF_H + 200}>
                          <rect x="-300" y="560" width={DMF_W + 600} height={DMF_H} fill={"url(#" + g("fade") + ")"} />
                        </mask>
                        <linearGradient id={g("road")} gradientUnits="userSpaceOnUse" x1="0" y1="586" x2="0" y2="900">
                          <stop offset="0" stopColor={c.road} stopOpacity="0.85" />
                          <stop offset="1" stopColor={c.road} />
                        </linearGradient>
                        <linearGradient id={g("beam")} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor={c.car.lights} stopOpacity="0.85" />
                          <stop offset="1" stopColor={c.car.lights} stopOpacity="0" />
                        </linearGradient>
                        {/* the paint: a Vice-sunset sweep across the shell */}
                        <linearGradient id={g("paint")} x1="0.1" y1="0" x2="0.9" y2="1">
                          <stop offset="0" stopColor={c.car.bodyTop} />
                          <stop offset="0.42" stopColor={c.car.body} />
                          <stop offset="1" stopColor={c.car.bodySide} />
                        </linearGradient>
                        <linearGradient id={g("glass")} x1="0.05" y1="0" x2="0.95" y2="1">
                          <stop offset="0" stopColor={c.car.glass} />
                          <stop offset="0.52" stopColor="#ffffff" stopOpacity="0.16" />
                          <stop offset="1" stopColor={c.car.glass} />
                        </linearGradient>
                        <filter id={g("soft")} x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="3" />
                        </filter>
                      </defs>
                      <g mask={"url(#" + g("mask") + ")"}>
                        <path ref={(el) => { roadRefs.current[0] = el }} fill={c.roadShade} opacity={c.night ? 0.65 : 0.36} />
                        <path ref={(el) => { roadRefs.current[1] = el }} fill={"url(#" + g("road") + ")"} />
                        <path ref={(el) => { roadRefs.current[2] = el }} fill={c.roadEdge} opacity="0.82" />
                        <path ref={(el) => { roadRefs.current[3] = el }} fill={c.roadEdge} opacity="0.82" />
                        <path ref={(el) => { roadRefs.current[4] = el }} fill={c.car.trim} opacity={c.night ? 0.45 : 0.6} />
                      </g>
                      {Array.from({ length: 10 }, (_, i) => (
                        <circle
                          key={i}
                          ref={(el) => {
                            puffRefs.current[i] = el
                          }}
                          fill={c.car.lights}
                          opacity="0.5"
                          filter={"url(#" + g("soft") + ")"}
                          style={{ opacity: 0 }}
                        />
                      ))}
                      <g ref={carRef} style={{ opacity: 0 }}>
                        {/* headlamps, only at night or on a rev */}
                        <path
                          ref={(el) => { partRefs.current.beams = el }}
                          d="M-20 -16 L-64 58 L64 58 L20 -16 Z"
                          fill={"url(#" + g("beam") + ")"}
                          style={{ opacity: 0, mixBlendMode: "screen" }}
                        />
                        <path ref={(el) => { partRefs.current.shadow = el }} fill={c.roadShade} opacity="0.52" filter={"url(#" + g("soft") + ")"} />
                        <path ref={(el) => { partRefs.current.underglow = el }} fill={c.accent} opacity="0.34" filter={"url(#" + g("soft") + ")"} />
                        <path ref={(el) => { partRefs.current.wheels = el }} fill={c.car.wheel} />
                        <path ref={(el) => { partRefs.current.calipers = el }} fill={c.accent} opacity="0.9" />
                        <path
                          ref={(el) => { partRefs.current.rims = el }}
                          fill="none"
                          stroke={c.car.trim}
                          strokeWidth="0.7"
                          strokeOpacity="0.65"
                        />
                        <path ref={(el) => { partRefs.current.spoiler = el }} fill={c.car.wheel} opacity="0.95" />
                        <path ref={(el) => { partRefs.current.mirrors = el }} fill={c.car.body} />
                        <path ref={(el) => { partRefs.current.hull = el }} fill={c.car.bodySide} />
                        <path ref={(el) => { partRefs.current.face = el }} fill={"url(#" + g("paint") + ")"} />
                        <path ref={(el) => { partRefs.current.bonnet = el }} fill={c.car.bodyTop} />
                        <path ref={(el) => { partRefs.current.stripeA = el }} fill={c.car.stripe} opacity="0.96" />
                        <path ref={(el) => { partRefs.current.stripeB = el }} fill={c.car.stripe} opacity="0.96" />
                        <path ref={(el) => { partRefs.current.vents = el }} fill={c.car.grille} opacity="0.88" />
                        <path ref={(el) => { partRefs.current.cabHull = el }} fill={c.car.bodySide} />
                        <path ref={(el) => { partRefs.current.roof = el }} fill={c.car.bodyTop} />
                        <path ref={(el) => { partRefs.current.roofStripeA = el }} fill={c.car.stripe} opacity="0.92" />
                        <path ref={(el) => { partRefs.current.roofStripeB = el }} fill={c.car.stripe} opacity="0.92" />
                        <path ref={(el) => { partRefs.current.cabSide = el }} fill={"url(#" + g("glass") + ")"} />
                        <path ref={(el) => { partRefs.current.screen = el }} fill={"url(#" + g("glass") + ")"} />
                        <path ref={(el) => { partRefs.current.screenGlare = el }} fill="#ffffff" opacity="0.16" />
                        <g ref={(el) => { partRefs.current.details = el }}>
                          <CarFace colors={c.car} />
                          <path
                            ref={(el) => { partRefs.current.flare = el }}
                            d="M-24.8 -16.8 a4.6 4.6 0 1 0 9.2 0 a4.6 4.6 0 1 0 -9.2 0 M15.6 -16.8 a4.6 4.6 0 1 0 9.2 0 a4.6 4.6 0 1 0 -9.2 0"
                            fill={c.car.lights}
                            filter={"url(#" + g("soft") + ")"}
                            style={{ opacity: 0 }}
                          />
                        </g>
                      </g>
                    </g>
                  ) : null}
                </svg>
              </div>
            </div>
          )
        })}
        <svg className="dmf-grain" aria-hidden="true">
          <filter id={g("grain")}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
          </filter>
          <rect width="100%" height="100%" filter={"url(#" + g("grain") + ")"} />
        </svg>
      </div>

      <div className="dmf-wrap">
        <div className="dmf-card">
          <div className="dmf-top">
            <a className="dmf-brand dmf-r" style={{ "--d": 0 } as React.CSSProperties} href={brandHref}>
              {logo ?? <CarMark />}
              <span>{name}</span>
            </a>
            {brandAccessory ? (
              <div className="dmf-r" style={{ "--d": 0.6 } as React.CSSProperties}>
                {brandAccessory}
              </div>
            ) : null}
            {columns.length ? (
              <div className="dmf-cols">
                {columns.map((col, ci) => (
                  <nav className="dmf-col" key={col.title} aria-label={col.title}>
                    <h3 className="dmf-r" style={{ "--d": 1 + ci } as React.CSSProperties}>
                      {col.title}
                    </h3>
                    <ul>
                      {col.links.map((l, li) => (
                        <li key={l.label} className="dmf-r" style={{ "--d": 1.6 + ci + li * 0.45 } as React.CSSProperties}>
                          <a
                            className="dmf-link"
                            href={l.href || "#"}
                            onClick={
                              l.onClick
                                ? (e) => {
                                    e.preventDefault()
                                    l.onClick?.()
                                  }
                                : undefined
                            }
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            ) : null}
          </div>
          {extraContent ? (
            <div className="dmf-extra dmf-r" style={{ "--d": 3.5 } as React.CSSProperties}>
              {extraContent}
            </div>
          ) : null}
          <div className="dmf-rule" />
          <div className="dmf-bar">
            <p className="dmf-r" style={{ "--d": 4.5 } as React.CSSProperties}>
              {line}
            </p>
            {socials.length ? (
              <ul className="dmf-social">
                {socials.map((s, i) => (
                  <li key={s.icon + i} className="dmf-r" style={{ "--d": 4.6 + i * 0.4 } as React.CSSProperties}>
                    <a href={s.href || "#"} aria-label={s.label || SOCIAL_NAMES[s.icon]}>
                      <SocialIcon icon={s.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
      <div className="dmf-spacer" />

      <button
        ref={hitRef}
        type="button"
        className="dmf-hit"
        aria-label="Rev the Mustang's engine"
        onClick={() => revNow(true)}
      />
      <div ref={bubbleRef} className="dmf-bubble" aria-hidden="true">
        {honk}
      </div>
    </footer>
  )
}

/**
 * The car's face in local units — the part that never changes shape: the wide
 * grille with the pony, the tri-bar lamps, the lower intake, the splitter.
 */
function CarFace({ colors }: { colors: DuneMustangCarColors }) {
  return (
    <g>
      {/* aggressive wide carbon front splitter + side canard winglets */}
      <path d="M-24.2 -3.8 H24.2 L22.4 -1.9 H-22.4 Z" fill={colors.wheel} opacity="0.96" />
      <path d="M-25.2 -6.0 L-23.0 -3.8 L-22.4 -2.4 L-25.6 -3.5 Z" fill={colors.wheel} />
      <path d="M25.2 -6.0 L23.0 -3.8 L22.4 -2.4 L25.6 -3.5 Z" fill={colors.wheel} />
      <path d="M-22.0 -2.4 H22.0" stroke={colors.trim} strokeWidth="0.48" opacity="0.72" />

      {/* lower cooling air dam + surround */}
      <path d="M-16.8 -10.2 H16.8 L15.2 -5.0 Q14.8 -4.2 13.5 -4.2 H-13.5 Q-14.8 -4.2 -15.2 -5.0 Z" fill={colors.grille} />
      <path
        d="M-16.8 -10.2 H16.8 L15.2 -5.0 Q14.8 -4.2 13.5 -4.2 H-13.5 Q-14.8 -4.2 -15.2 -5.0 Z"
        fill="none"
        stroke={colors.trim}
        strokeWidth="0.4"
        opacity="0.35"
      />
      {/* GT center radar/aero slat + badge bar inside lower intake */}
      <rect x="-6.4" y="-8.2" width="12.8" height="2.0" rx="0.6" fill={colors.bodySide} opacity="0.72" />
      <rect x="-3.8" y="-7.6" width="7.6" height="0.9" rx="0.4" fill={colors.trim} opacity="0.82" />

      {/* vertical corner brake-cooling aero curtains */}
      <path d="M-24.0 -12.6 L-19.6 -12.6 L-18.4 -5.8 L-22.6 -5.8 Z" fill={colors.grille} opacity="0.92" />
      <path d="M24.0 -12.6 L19.6 -12.6 L18.4 -5.8 L22.6 -5.8 Z" fill={colors.grille} opacity="0.92" />

      {/* corner fog projector lamps */}
      <circle cx="-21.0" cy="-8.2" r="1.45" fill={colors.lights} opacity="0.82" />
      <circle cx="-21.0" cy="-8.2" r="0.65" fill="#ffffff" />
      <circle cx="21.0" cy="-8.2" r="1.45" fill={colors.lights} opacity="0.82" />
      <circle cx="21.0" cy="-8.2" r="0.65" fill="#ffffff" />

      {/* smoked angular S650 headlamp housings */}
      <path d="M-25.0 -19.6 L-15.4 -18.8 L-15.6 -13.6 L-24.6 -14.8 Z" fill={colors.grille} />
      <path d="M25.0 -19.6 L15.4 -18.8 L15.6 -13.6 L24.6 -14.8 Z" fill={colors.grille} />

      {/* wide hexagonal Mustang shark-nose upper grille + metallic surround */}
      <path d="M-14.6 -19.2 H14.6 L13.4 -12.0 Q13.0 -11.0 11.6 -11.0 H-11.6 Q-13.0 -11.0 -13.4 -12.0 Z" fill={colors.grille} />
      <path
        d="M-14.6 -19.2 H14.6 L13.4 -12.0 Q13.0 -11.0 11.6 -11.0 H-11.6 Q-13.0 -11.0 -13.4 -12.0 Z"
        fill="none"
        stroke={colors.trim}
        strokeWidth="0.65"
        strokeOpacity="0.54"
      />
      {/* hexagonal honeycomb mesh pattern */}
      <g stroke={colors.trim} strokeOpacity="0.18" strokeWidth="0.45">
        <path d="M-14.0 -17.4 H14.0" />
        <path d="M-13.8 -15.6 H13.8" />
        <path d="M-13.5 -13.8 H13.5" />
        <path d="M-13.2 -12.2 H13.2" />
        <path d="M-10.2 -19.0 L-9.2 -11.2" />
        <path d="M-5.2 -19.0 L-4.5 -11.2" />
        <path d="M5.2 -19.0 L4.5 -11.2" />
        <path d="M10.2 -19.0 L9.2 -11.2" />
      </g>

      {/* signature galloping Pony emblem in bright metallic sheen */}
      <g transform="translate(-4.6 -17.8) scale(0.39)">
        <PonyMark fill={colors.lights} />
      </g>

      {/* slanted iconic Mustang Tri-Bar DRLs + glowing HID projector core */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 20.2} 0)`}>
          {/* outer amber turn-signal marker */}
          <rect
            x={s > 0 ? 3.2 : -4.1}
            y={-18.6}
            width="0.9"
            height="3.0"
            rx="0.45"
            fill="#ff8a3d"
            opacity="0.92"
          />
          {/* main HID projector eye */}
          <circle cx={s * -2.2} cy={-16.8} r="1.6" fill={colors.lights} />
          <circle cx={s * -2.2} cy={-16.8} r="0.78" fill="#ffffff" />
          {/* three slanted LED signature bars */}
          {[-2.1, 0, 2.1].map((o) => (
            <rect
              key={o}
              x={o - 0.55}
              y={-19.2}
              width="1.1"
              height="4.8"
              rx="0.55"
              fill={colors.lights}
              transform={`rotate(${s * 12} ${o} -16.8)`}
            />
          ))}
        </g>
      ))}

      {/* sculpted bumper creases, bonnet shut line & power bulge highlights */}
      <path d="M-20.8 -20.4 H20.8" stroke={colors.bodySide} strokeWidth="0.6" opacity="0.5" />
      <path d="M-17.2 -11.6 Q-18.6 -8.8 -18.2 -5.6" fill="none" stroke={colors.bodyTop} strokeWidth="0.45" opacity="0.5" />
      <path d="M17.2 -11.6 Q18.6 -8.8 18.2 -5.6" fill="none" stroke={colors.bodyTop} strokeWidth="0.45" opacity="0.5" />
      {/* subtle windshield wipers resting above bonnet cowl */}
      <path d="M-13.6 -23.8 L-2.6 -24.1 M2.6 -24.1 L13.6 -23.8" stroke={colors.wheel} strokeWidth="0.65" opacity="0.72" />
    </g>
  )
}

/** The pony badge: a galloping horse, facing left. 24 × 16 local units. */
function PonyMark({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      {/* barrel and rump */}
      <ellipse cx="12.6" cy="9.4" rx="5.4" ry="2.6" />
      <ellipse cx="16.6" cy="8.9" rx="2.9" ry="2.7" />
      {/* neck */}
      <path d="M9.6 10.4 L6.4 5.2 L9.4 3.9 L12.6 9.4 Z" />
      {/* head, ear, mane */}
      <ellipse cx="5.6" cy="4" rx="2.7" ry="1.35" transform="rotate(-22 5.6 4)" />
      <path d="M6.6 2.6 l-0.6 -1.7 l-1.1 1.4 Z" />
      <path d="M8.4 3.9 L10.2 4.6 L8.8 6.4 Z" />
      {/* tail */}
      <path d="M18.4 7.4 C20.4 6.2 22.4 7 22.6 9.2 C21.2 8.8 20.2 9.2 19.4 10.2 Z" />
      {/* legs, mid-gallop */}
      <g stroke={fill} strokeWidth="1.5" strokeLinecap="round">
        <path d="M10.6 11 L7.2 15.2" />
        <path d="M11.8 11.2 L9.6 15.4" />
        <path d="M15.6 11.2 L18.2 14.8" />
        <path d="M16.6 11 L19.8 13.8" />
      </g>
    </g>
  )
}

/** The brand mark: the pony in a sun-coloured roundel. */
function CarMark() {
  return (
    <svg className="dmf-mark" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="var(--dmf-accent)" />
      <g transform="translate(4 8)">
        <PonyMark fill="var(--dmf-accent-ink)" />
      </g>
    </svg>
  )
}

function SocialIcon({ icon }: { icon: DuneMustangSocialIcon }) {
  const p = {
    viewBox: "0 0 24 24",
    width: 18,
    height: 18,
    "aria-hidden": true,
    fill: "currentColor",
  } as React.SVGProps<SVGSVGElement>
  if (icon === "facebook")
    return (
      <svg {...p}>
        <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
      </svg>
    )
  if (icon === "x")
    return (
      <svg {...p}>
        <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" />
      </svg>
    )
  if (icon === "instagram")
    return (
      <svg {...p} fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    )
  if (icon === "linkedin")
    return (
      <svg {...p}>
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
      </svg>
    )
  if (icon === "github")
    return (
      <svg {...p}>
        <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3z" />
      </svg>
    )
  if (icon === "globe")
    return (
      <svg {...p} fill="none" stroke="currentColor" strokeWidth={1.7}>
        <circle cx="12" cy="12" r="9.2" />
        <path d="M2.8 12h18.4M12 2.8c2.6 2.6 3.9 5.8 3.9 9.2S14.6 18.6 12 21.2C9.4 18.6 8.1 15.4 8.1 12S9.4 5.4 12 2.8z" />
      </svg>
    )
  return (
    <svg {...p}>
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1 31.6 31.6 0 0 0 .5-5.8 31.6 31.6 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
    </svg>
  )
}

type DuneMustangPresetMap = { [K in DuneMustangTheme]: DuneMustangPalette }
type DuneMustangSocialNameMap = { [K in DuneMustangSocialIcon]: string }
type DuneMustangPaletteOverrides = Partial<Omit<DuneMustangPalette, "car">> & { car?: Partial<DuneMustangCarColors> }
type DmfPartMap = {
  shadow?: SVGPathElement | null
  underglow?: SVGPathElement | null
  beams?: SVGPathElement | null
  wheels?: SVGPathElement | null
  rims?: SVGPathElement | null
  calipers?: SVGPathElement | null
  spoiler?: SVGPathElement | null
  mirrors?: SVGPathElement | null
  vents?: SVGPathElement | null
  hull?: SVGPathElement | null
  face?: SVGPathElement | null
  bonnet?: SVGPathElement | null
  stripeA?: SVGPathElement | null
  stripeB?: SVGPathElement | null
  roofStripeA?: SVGPathElement | null
  roofStripeB?: SVGPathElement | null
  cabHull?: SVGPathElement | null
  screen?: SVGPathElement | null
  screenGlare?: SVGPathElement | null
  roof?: SVGPathElement | null
  cabSide?: SVGPathElement | null
  details?: SVGGElement | null
  flare?: SVGPathElement | null
}

const DMF_CSS = `
.dmf-root {
  position: relative; display: grid; grid-template-rows: auto minmax(var(--dmf-scene-min), 1fr);
  width: 100%; overflow: hidden; isolation: isolate; color: var(--dmf-ink);
  font-family: var(--dmf-sans); -webkit-font-smoothing: antialiased;
}
.dmf-bg-wrap { position: absolute; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.dmf-bg-photo {
  width: 100%; height: 100%; max-width: none; object-fit: cover; object-position: center bottom; display: block;
}
.dmf-bg-scrim {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, #070811 0%, rgba(7, 8, 17, 0.48) 18%, rgba(7, 8, 17, 0.14) 55%, rgba(7, 8, 17, 0.34) 100%);
}
.dmf-scene { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.dmf-glow {
  position: absolute; left: 50%; top: 30%; width: 120%; height: 46%; transform: translateX(-50%);
  opacity: 0; transition: opacity 2.4s ease;
}
.dmf-in .dmf-glow { opacity: .9; }
.dmf-stars { position: absolute; inset: 0; }
.dmf-stars i {
  position: absolute; border-radius: 50%; background: #fff; opacity: .7;
  animation: dmf-twinkle 4.8s ease-in-out infinite;
}
.dmf-layer {
  position: absolute; inset: 0; opacity: 0; transform: translate3d(0, calc(90px + var(--dmf-i) * 40px), 0);
  transition: opacity .9s ease calc(var(--dmf-i) * 110ms), transform 1.6s cubic-bezier(.16,1,.3,1) calc(var(--dmf-i) * 110ms);
}
.dmf-in .dmf-layer { opacity: 1; transform: none; }
.dmf-layer-near { filter: drop-shadow(0 -8px 22px rgba(120, 40, 0, .16)); }
.dmf-layer-front { filter: drop-shadow(0 -6px 18px rgba(120, 40, 0, .12)); }
.dmf-night .dmf-layer-near, .dmf-night .dmf-layer-front { filter: drop-shadow(0 -8px 22px rgba(0, 0, 0, .35)); }
.dmf-drift { position: absolute; inset: 0; will-change: transform; }
.dmf-drift svg, .dmf-grain {
  position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-width: none; overflow: visible;
}
.dmf-grain { opacity: .07; mix-blend-mode: multiply; overflow: hidden; }
.dmf-night .dmf-grain { opacity: .12; mix-blend-mode: screen; }
.dmf-shrub {
  transform-box: fill-box; transform-origin: 50% 100%; transform: scale(0);
  transition: transform .9s cubic-bezier(.34,1.56,.64,1) calc(700ms + var(--dmf-sd) * 160ms);
}
.dmf-in .dmf-shrub { transform: none; }

.dmf-wrap {
  position: relative; z-index: 2; padding: clamp(20px, 3.6vw, 44px) 16px 0;
}
.dmf-card {
  position: relative; width: 100%; max-width: var(--dmf-max); margin: 0 auto;
  background: var(--dmf-card); border-radius: 18px; padding: clamp(14px, 2vw, 20px) clamp(16px, 2.2vw, 22px) clamp(12px, 1.8vw, 16px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  -webkit-backdrop-filter: blur(18px) saturate(155%);
  backdrop-filter: blur(18px) saturate(155%);
  box-shadow: 0 1px 0 rgba(255,255,255,.22) inset, 0 0 0 1px rgba(255, 255, 255, .06), 0 30px 60px -32px rgba(0, 0, 0, .55), 0 12px 24px -18px rgba(0, 0, 0, .35);
  opacity: 0; transform: translateY(28px) scale(.985);
  transition: opacity .9s ease .2s, transform 1.2s cubic-bezier(.16,1,.3,1) .2s;
}
.dmf-night .dmf-card { box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 0 0 1px rgba(255,255,255,.06), 0 30px 70px -30px rgba(0,0,0,.65); }
.dmf-extra { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--dmf-line); }
.dmf-in .dmf-card { opacity: 1; transform: none; }
.dmf-r {
  opacity: 0; transform: translateY(10px); filter: blur(4px);
  transition: opacity .7s ease, transform .9s cubic-bezier(.16,1,.3,1), filter .7s ease;
  transition-delay: calc(450ms + var(--d) * 70ms);
}
.dmf-in .dmf-r { opacity: 1; transform: none; filter: none; }

.dmf-top { display: flex; justify-content: space-between; gap: 32px 48px; flex-wrap: wrap; }
.dmf-brand {
  display: inline-flex; align-items: center; gap: 9px; align-self: flex-start;
  color: var(--dmf-ink); text-decoration: none; font-weight: 800; font-size: 21px; letter-spacing: -.02em;
  border-radius: 8px; outline: none;
}
.dmf-mark { width: 28px; height: 28px; flex: none; transition: transform .5s cubic-bezier(.34,1.56,.64,1); }
.dmf-brand:hover .dmf-mark { transform: rotate(-10deg) scale(1.06); }
.dmf-cols { display: grid; grid-template-columns: repeat(3, auto); gap: 24px clamp(28px, 5vw, 64px); }
.dmf-col h3 { margin: 0 0 8px; font-size: 13.5px; font-weight: 650; letter-spacing: -.005em; color: var(--dmf-ink); }
.dmf-col ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.dmf-link {
  position: relative; display: inline-block; padding: 2px 0; font-size: 13.5px; line-height: 1.45;
  color: var(--dmf-muted); text-decoration: none; border-radius: 4px; outline: none;
  transition: color .25s ease, transform .35s cubic-bezier(.16,1,.3,1);
}
.dmf-link::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 1px; height: 1.5px; border-radius: 2px;
  background: var(--dmf-accent); transform: scaleX(0); transform-origin: 100% 50%;
  transition: transform .4s cubic-bezier(.16,1,.3,1);
}
.dmf-link:hover { color: var(--dmf-ink); transform: translateX(2px); }
.dmf-link:hover::after { transform: scaleX(1); transform-origin: 0 50%; }
.dmf-rule {
  height: 1px; margin: 12px 0 10px; background: var(--dmf-line);
  transform: scaleX(0); transform-origin: 0 50%; transition: transform 1.2s cubic-bezier(.16,1,.3,1) .7s;
}
.dmf-in .dmf-rule { transform: none; }
.dmf-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.dmf-bar p { margin: 0; font-size: 11.5px; color: var(--dmf-muted); }
.dmf-social { display: flex; gap: 8px; margin: 0; padding: 0; list-style: none; }
.dmf-social a {
  display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%;
  color: var(--dmf-ink); border: 1px solid var(--dmf-line); background: var(--dmf-card); outline: none;
  box-shadow: 0 1px 2px rgba(60, 30, 10, .06);
  transition: background .3s ease, color .3s ease, border-color .3s ease, transform .45s cubic-bezier(.34,1.56,.64,1), box-shadow .3s ease;
}
.dmf-social a:hover {
  background: var(--dmf-accent); color: var(--dmf-accent-ink); border-color: var(--dmf-accent);
  transform: translateY(-3px); box-shadow: 0 10px 18px -8px var(--dmf-accent);
}
.dmf-social a:active { transform: translateY(0) scale(.94); }
.dmf-link:focus-visible, .dmf-brand:focus-visible, .dmf-social a:focus-visible, .dmf-hit:focus-visible {
  outline: 2px solid var(--dmf-accent); outline-offset: 3px;
}
.dmf-spacer { position: relative; z-index: 1; pointer-events: none; }

.dmf-hit {
  position: absolute; left: 0; top: 0; z-index: 3; padding: 0; margin: 0; border: 0; border-radius: 14px;
  background: transparent; cursor: pointer; visibility: hidden; -webkit-tap-highlight-color: transparent;
}
.dmf-bubble {
  position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none; opacity: 0;
  transform: translate(-50%, 0); padding: 6px 11px 7px; border-radius: 999px;
  background: var(--dmf-card); color: var(--dmf-accent); font-weight: 900; font-size: 13px; letter-spacing: .04em;
  box-shadow: 0 0 0 1px rgba(60, 30, 10, .06), 0 10px 22px -10px rgba(120, 50, 10, .45); white-space: nowrap;
}
.dmf-bubble::after {
  content: ""; position: absolute; left: 50%; bottom: -5px; width: 10px; height: 10px; margin-left: -5px;
  background: var(--dmf-card); transform: rotate(45deg); border-radius: 0 0 3px 0;
}

@keyframes dmf-twinkle { 0%, 100% { opacity: .15; } 50% { opacity: .85; } }

@media (max-width: 760px) {
  .dmf-top { flex-direction: column; }
  .dmf-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; }
  .dmf-bar { flex-direction: column-reverse; align-items: flex-start; }
}

@media (prefers-reduced-motion: reduce) {
  .dmf-layer, .dmf-card, .dmf-r, .dmf-rule, .dmf-shrub, .dmf-glow, .dmf-link, .dmf-link::after, .dmf-social a, .dmf-mark {
    transition: none !important;
  }
  .dmf-stars i { animation: none; }
}
`
