"use client";

import {
  memo,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * ShatterType — a headline cut into liquid-glass shards.
 *
 * Behaviour (mirrors the React Bits Pro "Shatter Type" component):
 *   1. shards ASSEMBLE into the headline with a spring stagger on load;
 *   2. under the pointer the glass FLEXES — shards near the cursor are
 *      pushed apart while procedural crack rays and a specular glow
 *      track the cursor across the pane;
 *   3. on CLICK the headline SHATTERS — shards blast outward with a
 *      gravity bias, then reassemble automatically.
 *
 * Adapted to the InnovateX liquid-glass system: all randomness is
 * seeded (SSR/CSR-stable), fonts/styles are inherited from the caller,
 * and reduced-motion users get a static headline.
 */

/* ---------------- seeded randomness (SSR-stable) ---------------- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- shard geometry ---------------- */

type Pt = { x: number; y: number };

interface Shard {
  poly: Pt[];
  /** normalized centroid */
  cx: number;
  cy: number;
}

interface ShardVectors {
  scatter: { x: number; y: number; r: number };
  explode: { x: number; y: number; r: number };
  delay: number;
}

interface CrackRay {
  d: string;
  stroke: string;
  width: number;
  opacity: number;
}

function centroid(poly: Pt[]): Pt {
  let x = 0;
  let y = 0;
  for (const p of poly) {
    x += p.x;
    y += p.y;
  }
  return { x: x / poly.length, y: y / poly.length };
}

function shoelace(poly: Pt[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a / 2);
}

/** Split a convex polygon into two halves with a line through an interior point. */
function splitConvex(poly: Pt[], c: Pt, d: Pt): [Pt[], Pt[]] {
  const side = (p: Pt) => (p.x - c.x) * d.y - (p.y - c.y) * d.x;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % poly.length];
    const s1 = side(p1);
    const s2 = side(p2);
    if (s1 <= 0) left.push(p1);
    if (s1 >= 0) right.push(p1);
    if ((s1 < 0 && s2 > 0) || (s1 > 0 && s2 < 0)) {
      const t = Math.abs(s1) / (Math.abs(s1) + Math.abs(s2));
      const ip = { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t };
      left.push(ip);
      right.push(ip);
    }
  }
  return [left, right];
}

/** Recursively split the unit square into `count` organic convex shards. */
function buildShards(count: number, seed: number): Shard[] {
  const rnd = mulberry32(seed);
  const unit: Pt[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];
  let polys: Pt[][] = [unit];
  let guard = 0;
  while (polys.length < count && guard < count * 8) {
    guard += 1;
    // split the largest pane for balanced shard sizes
    let big = 0;
    let bigArea = -1;
    polys.forEach((p, i) => {
      const area = shoelace(p);
      if (area > bigArea) {
        bigArea = area;
        big = i;
      }
    });
    const c = centroid(polys[big]);
    const jitter = 0.1;
    const pivot = {
      x: Math.min(0.95, Math.max(0.05, c.x + (rnd() - 0.5) * jitter)),
      y: Math.min(0.95, Math.max(0.05, c.y + (rnd() - 0.5) * jitter)),
    };
    const theta = rnd() * Math.PI;
    const dir = { x: Math.cos(theta), y: Math.sin(theta) };
    const [pa, pb] = splitConvex(polys[big], pivot, dir);
    if (pa.length < 3 || pb.length < 3) continue;
    polys = polys.filter((_, i) => i !== big).concat([pa, pb]);
  }
  return polys.map((poly) => {
    const cc = centroid(poly);
    return { poly, cx: cc.x, cy: cc.y };
  });
}

/** Per-shard scatter (assemble) / blast (shatter) vectors, seeded. */
function buildVectors(shards: Shard[], seed: number): ShardVectors[] {
  const rnd = mulberry32(seed);
  return shards.map((s) => {
    const ang = Math.atan2(s.cy - 0.5, s.cx - 0.5) + (rnd() - 0.5) * 0.9;
    const scatterDist = 90 + rnd() * 160;
    const blastDist = 150 + rnd() * 260;
    return {
      scatter: {
        x: Math.cos(ang) * scatterDist,
        y: Math.sin(ang) * scatterDist - 70,
        r: (rnd() - 0.5) * 80,
      },
      explode: {
        x: Math.cos(ang) * blastDist,
        y: Math.sin(ang) * blastDist + 90 + rnd() * 130,
        r: (rnd() - 0.5) * 220,
      },
      delay: rnd() * 0.45,
    };
  });
}

/** Procedural jagged crack rays radiating from the pointer. */
function buildCrackRays(seed: number): CrackRay[] {
  const rnd = mulberry32(seed);
  const rays: CrackRay[] = [];
  const count = 9;
  for (let i = 0; i < count; i++) {
    const baseAng = (i / count) * Math.PI * 2 + rnd() * 0.7;
    const segs = 3 + Math.floor(rnd() * 3);
    let ang = baseAng;
    let x = 0;
    let y = 0;
    let d = "M 0 0";
    for (let s = 0; s < segs; s++) {
      ang += (rnd() - 0.5) * 1.1;
      const len = 24 + rnd() * 48;
      x += Math.cos(ang) * len;
      y += Math.sin(ang) * len;
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    const kind = i % 3;
    rays.push({
      d,
      stroke: kind === 0 ? "#e15aa8" : kind === 1 ? "#7fd4e0" : "#ffffff",
      width: kind === 2 ? 1.6 : 1.1,
      opacity: kind === 2 ? 0.85 : 0.5,
    });
  }
  return rays;
}

/* ---------------- pointer state ---------------- */

type CrackPos = { x: number; y: number };
type Phase = "idle" | "shattered";

/** Influence radius around the cursor (normalized units). */
const CRACK_RADIUS = 0.55;

/* ---------------- single glass shard ---------------- */

const ShardPiece = memo(function ShardPiece({
  shard,
  vectors,
  cursor,
  phase,
  textClassName,
  textStyle,
  children,
}: {
  shard: Shard;
  vectors: ShardVectors;
  cursor: MotionValue<CrackPos | null>;
  phase: Phase;
  textClassName?: string;
  textStyle?: CSSProperties;
  children: ReactNode;
}) {
  // flips true after the first assemble completes — later idle animations
  // (reassemble after a shatter) then start without the load stagger
  const [assembled, setAssembled] = useState(false);
  const clip = useMemo(
    () =>
      `polygon(${shard.poly
        .map((p) => `${(p.x * 100).toFixed(2)}% ${(p.y * 100).toFixed(2)}%`)
        .join(", ")})`,
    [shard]
  );

  // Glass flexes under the cursor: shards near the pointer are pushed away.
  const pushFor = (p: CrackPos | null) => {
    if (!p) return { f: 0, ux: 0, uy: 0 };
    const dx = shard.cx - p.x;
    const dy = shard.cy - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > CRACK_RADIUS || dist < 1e-5) return { f: 0, ux: 0, uy: 0 };
    return { f: (1 - dist / CRACK_RADIUS) ** 2, ux: dx / dist, uy: dy / dist };
  };
  const dx = useTransform(cursor, (p) => pushFor(p).f * 14 * pushFor(p).ux);
  const dy = useTransform(cursor, (p) => pushFor(p).f * 14 * pushFor(p).uy);
  const dr = useTransform(cursor, (p) => pushFor(p).f * 5 * Math.sign(pushFor(p).ux || 1));
  const sx = useSpring(dx, { stiffness: 260, damping: 24 });
  const sy = useSpring(dy, { stiffness: 260, damping: 24 });
  const srot = useSpring(dr, { stiffness: 200, damping: 20 });
  const glow = useTransform(cursor, (p) => {
    const { f } = pushFor(p);
    return 0.16 + f * 0.42;
  });

  return (
    // L1 — assemble / shatter choreography
    <motion.div
      className="absolute inset-0 will-change-transform"
      initial={{
        x: vectors.scatter.x,
        y: vectors.scatter.y,
        rotate: vectors.scatter.r,
        opacity: 0,
      }}
      animate={
        phase === "shattered"
          ? {
              x: vectors.explode.x,
              y: vectors.explode.y,
              rotate: vectors.explode.r,
              opacity: 0,
            }
          : { x: 0, y: 0, rotate: 0, opacity: 1 }
      }
      transition={
        phase === "shattered"
          ? {
              duration: 0.92,
              ease: [0.1, 0.72, 0.24, 1],
              opacity: { duration: 0.7, delay: 0.03 },
            }
          : {
              type: "spring",
              stiffness: 105,
              damping: 16,
              mass: 0.9,
              delay: assembled ? 0 : vectors.delay,
            }
      }
      onAnimationComplete={() => setAssembled(true)}
    >
      {/* L2 — cursor-driven crack displacement */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{ x: sx, y: sy, rotate: srot }}
      >
        {/* L3 — the shard window itself */}
        <div className="absolute inset-0" style={{ clipPath: clip }}>
          <div className={cn("absolute inset-0", textClassName)} style={textStyle}>
            {children}
          </div>
          {/* glass body — lights up as the cursor approaches */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-white/5 to-white/10"
            style={{ opacity: glow }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
});

/* ---------------- crack rays that track the cursor ---------------- */

const CrackOverlay = memo(function CrackOverlay({
  cursor,
  rays,
  glowId,
  visible,
}: {
  cursor: MotionValue<CrackPos | null>;
  rays: CrackRay[];
  glowId: string;
  visible: boolean;
}) {
  const tx = useSpring(useTransform(cursor, (p) => (p ? p.x * 100 : 50)), {
    stiffness: 340,
    damping: 30,
  });
  const ty = useSpring(useTransform(cursor, (p) => (p ? p.y * 100 : 50)), {
    stiffness: 340,
    damping: 30,
  });
  const o = useSpring(useTransform(cursor, (p): number => (p ? 1 : 0)), {
    stiffness: 220,
    damping: 26,
  });
  const left = useTransform(tx, (v) => `${v}%`);
  const top = useTransform(ty, (v) => `${v}%`);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 transition-opacity duration-300",
        visible ? "opacity-100" : "opacity-0"
      )}
    >
      <motion.div className="absolute size-0" style={{ left, top, opacity: o }}>
        <svg
          viewBox="-210 -210 420 420"
          width={420}
          height={420}
          className="absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
        >
          <defs>
            <radialGradient id={glowId}>
              <stop offset="0%" stopColor="rgba(255,255,255,0.5)" />
              <stop offset="55%" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>
          <circle r={90} fill={`url(#${glowId})`} opacity={0.5} />
          {rays.map((ray, i) => (
            <path
              key={i}
              d={ray.d}
              fill="none"
              stroke={ray.stroke}
              strokeWidth={ray.width}
              opacity={ray.opacity}
              strokeLinecap="round"
            />
          ))}
        </svg>
      </motion.div>
    </div>
  );
});

/* ---------------- public component ---------------- */

export interface ShatterTypeProps {
  /** The headline content — rendered into every shard. */
  children: ReactNode;
  /** Screen-reader label (the shard stage is aria-hidden). */
  text?: string;
  className?: string;
  /** Classes applied to every text copy so shards render pixel-identical. */
  textClassName?: string;
  textStyle?: CSSProperties;
  shardCount?: number;
  seed?: number;
}

export function ShatterType({
  children,
  text,
  className,
  textClassName,
  textStyle,
  shardCount = 12,
  seed = 20260313,
}: ShatterTypeProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const cursor = useMotionValue<CrackPos | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const timerRef = useRef<number | null>(null);

  const shards = useMemo(() => buildShards(shardCount, seed), [shardCount, seed]);
  const vectors = useMemo(() => buildVectors(shards, seed + 7), [shards, seed]);
  const rays = useMemo(() => buildCrackRays(seed + 13), [seed]);
  const glowId = `${useId().replace(/:/g, "")}-shatter-glow`;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    cursor.set({
      x: (e.clientX - r.left) / Math.max(r.width, 1),
      y: (e.clientY - r.top) / Math.max(r.height, 1),
    });
  };
  const onLeave = () => cursor.set(null);

  const shatter = () => {
    if (reduce || phase === "shattered") return;
    cursor.set(null);
    setPhase("shattered");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPhase("idle"), 1500);
  };

  if (reduce) {
    return (
      <div className={cn("relative", className)}>
        <div className={textClassName} style={textStyle}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn("relative cursor-pointer select-none", className)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={shatter}
    >
      {text ? <span className="sr-only">{text}</span> : null}
      {/* invisible copy — defines the layout box the shards clip against */}
      <div aria-hidden className={cn("invisible", textClassName)} style={textStyle}>
        {children}
      </div>
      {/* shard stage */}
      <div aria-hidden className="absolute inset-0">
        {shards.map((shard, i) => (
          <ShardPiece
            key={i}
            shard={shard}
            vectors={vectors[i]}
            cursor={cursor}
            phase={phase}
            textClassName={textClassName}
            textStyle={textStyle}
          >
            {children}
          </ShardPiece>
        ))}
        <CrackOverlay
          cursor={cursor}
          rays={rays}
          glowId={glowId}
          visible={phase === "idle"}
        />
      </div>
    </div>
  );
}
