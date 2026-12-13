"use client";

import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * ShatterType — a headline cut into liquid-glass shards.
 *
 * Behaviour (mirrors the React Bits Pro "Shatter Type" component):
 *   1. shards ASSEMBLE into the headline with a spring stagger on load;
 *   2. on CLICK the headline SHATTERS — shards blast outward with a
 *      gravity bias, then reassemble automatically.
 *
 * Once every shard has settled, one uncut copy of the headline sits on top
 * of the stage: twelve separately clipped copies can never join without
 * antialiasing seams, however much they overlap.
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
  scatter: { x: number; y: number; r: number; rx: number; ry: number; z: number };
  explode: { x: number; y: number; r: number; rx: number; ry: number; z: number; scale: number };
  delay: number;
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
    const dx = s.cx - 0.5;
    const dy = s.cy - 0.5;
    const distance = Math.max(Math.hypot(dx, dy), 0.08);
    const ang = Math.atan2(dy, dx) + (rnd() - 0.5) * 0.42;
    const blastDist = 56 + distance * 100 + rnd() * 38;
    const outward = 0.6 + distance * 0.4;
    return {
      scatter: {
        x: Math.cos(ang) * (38 + rnd() * 46),
        y: Math.sin(ang) * (38 + rnd() * 46) - 20,
        r: (rnd() - 0.5) * 18,
        rx: (rnd() - 0.5) * 11,
        ry: (rnd() - 0.5) * 11,
        z: -20 - rnd() * 40,
      },
      explode: {
        x: Math.cos(ang) * blastDist * outward,
        y: Math.sin(ang) * blastDist * outward + 24 + rnd() * 46,
        r: (rnd() - 0.5) * 78,
        rx: (rnd() - 0.5) * 52,
        ry: (rnd() - 0.5) * 52,
        z: -70 - rnd() * 120,
        scale: 0.78 + rnd() * 0.16,
      },
      delay: distance * 0.16 + rnd() * 0.14,
    };
  });
}

/* ---------------- shatter phase ---------------- */
type Phase = "idle" | "shattered";

/* ---------------- single glass shard ---------------- */

const ShardPiece = memo(function ShardPiece({
  shard,
  vectors,
  phase,
  intro,
  textClassName,
  textStyle,
  inset,
  intact,
  crack,
  crackMask,
  push,
  onRest,
  children,
}: {
  shard: Shard;
  vectors: ShardVectors;
  phase: Phase;
  /** Play the assemble-on-load entrance. */
  intro: boolean;
  textClassName?: string;
  textStyle?: CSSProperties;
  /** Offsets the text copy by the stage bleed so it lines up with the layout copy. */
  inset?: string;
  /** True while the uncut copy covers the stage — the shard then paints no text. */
  intact: boolean;
  /** 0..1 — how hard the cursor is pressing on this shard. */
  crack: number;
  /** Radial mask that keeps fracture lines local to the cursor. */
  crackMask?: string;
  /** Direction the shard is nudged in when it cracks. */
  push: { x: number; y: number; r: number };
  /** Called once the shard has come to rest in the idle phase. */
  onRest: () => void;
  children: ReactNode;
}) {
  // flips true after the first assemble completes — later idle animations
  // (reassemble after a shatter) then start without the load stagger
  const [assembled, setAssembled] = useState(!intro);
  const clip = useMemo(() => {
    // Slightly overlap neighboring clips so the browser's polygon antialiasing
    // cannot reveal hairline gaps in the assembled headline.
    const overlap = 0.006;
    return `polygon(${shard.poly
      .map((p) => {
        const x = shard.cx + (p.x - shard.cx) * (1 + overlap);
        const y = shard.cy + (p.y - shard.cy) * (1 + overlap);
        return `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`;
      })
      .join(", ")})`;
  }, [shard]);

  const outline = useMemo(
    () => shard.poly.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" "),
    [shard]
  );

  return (
    // L1 — assemble / crack / shatter choreography
    <motion.div
      className="absolute inset-0 will-change-transform"
      style={{ transformPerspective: 900, transformStyle: "preserve-3d" }}
      initial={
        intro
          ? {
              x: vectors.scatter.x,
              y: vectors.scatter.y,
              rotate: vectors.scatter.r,
              rotateX: vectors.scatter.rx,
              rotateY: vectors.scatter.ry,
              z: vectors.scatter.z,
              scale: 0.94,
              opacity: 0,
            }
          : false
      }
      animate={
        phase === "shattered"
          ? {
              x: vectors.explode.x,
              y: vectors.explode.y,
              rotate: vectors.explode.r,
              rotateX: vectors.explode.rx,
              rotateY: vectors.explode.ry,
              z: vectors.explode.z,
              scale: vectors.explode.scale,
              opacity: 0,
            }
          : {
              // at rest, nudged off the centreline while the cursor cracks it
              x: push.x * crack,
              y: push.y * crack,
              z: 0,
              rotate: push.r * crack,
              rotateX: 0,
              rotateY: 0,
              scale: 1 + 0.012 * crack,
              opacity: 1,
            }
      }
      transition={
        phase === "shattered"
          ? {
              duration: 1.12,
              delay: vectors.delay * 0.18,
              ease: [0.18, 0.68, 0.22, 1],
              opacity: { duration: 0.88, delay: 0.08 + vectors.delay * 0.12 },
            }
          : {
              type: "spring",
              stiffness: assembled ? 155 : 105,
              damping: assembled ? 21 : 18,
              mass: 0.82,
              delay: assembled ? 0 : vectors.delay,
            }
      }
      onAnimationComplete={() => {
        setAssembled(true);
        if (phase === "idle") onRest();
      }}
    >
      {/* fracture lines — only drawn while the cursor is cracking this shard */}
      {crack > 0.02 ? (
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          style={{
            opacity: Math.min(1, crack * 1.25),
            maskImage: crackMask,
            WebkitMaskImage: crackMask,
          }}
        >
          <polygon
            points={outline}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.75"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : null}

      {/* L2 — slightly overlapping clip paths hide antialiasing hairlines. */}
      <div className="absolute inset-0" style={{ clipPath: clip }}>
        <div
          className={cn("absolute", !inset && "inset-0", textClassName)}
          style={{ ...textStyle, inset, visibility: intact ? "hidden" : undefined }}
        >
          {children}
        </div>
      </div>
    </motion.div>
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
  /**
   * Space kept around the headline inside the shard stage, as a CSS length in
   * em (relative to `textStyle`). Lets overhanging glyphs and their shadows
   * render without being clipped; the layout box itself is unchanged.
   */
  bleedX?: string;
  bleedY?: string;
  /**
   * Play the assemble-on-load entrance. Turn it off when an outer animation
   * (e.g. StrokeReveal) already introduces the headline.
   */
  intro?: boolean;
  /** Pointer distance, as a fraction of the stage, inside which a shard cracks. */
  crackRadius?: number;
}

export function ShatterType({
  children,
  text,
  className,
  textClassName,
  textStyle,
  shardCount = 12,
  seed = 20260313,
  bleedX,
  bleedY,
  intro = true,
  crackRadius = 0.14,
}: ShatterTypeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  // Keep the 16 shard duplicates unmounted until the user hovers/clicks the headline
  // when `intro` is false, preventing 16x duplicate GSAP/GradientText launch work.
  const [engaged, setEngaged] = useState(intro);
  // Keep the first render identical on server and client. The media query is
  // only trustworthy after hydration, and the shard stage is built entirely
  // on the client so Framer Motion's generated styles can't cause a mismatch.
  const reduce = mounted && Boolean(prefersReducedMotion);
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  // shards that have come to rest; once all of them have, the uncut copy
  // takes over and the assembled headline shows no clip-path seams
  const [resting, setResting] = useState<ReadonlySet<number>>(() => new Set());
  // pointer position over the stage, normalised to 0..1, plus the stage width
  const [pointer, setPointer] = useState<(Pt & { w: number }) | null>(null);
  const timerRef = useRef<number | null>(null);

  // The stage extends past the layout box by the bleed; matching negative
  // margins keep the headline exactly where it was.
  const inset = bleedX || bleedY ? `${bleedY ?? "0px"} ${bleedX ?? "0px"}` : undefined;
  const stageStyle: CSSProperties | undefined = inset
    ? {
        ...textStyle,
        padding: inset,
        margin: inset.split(" ").map((v) => `calc(${v} * -1)`).join(" "),
      }
    : undefined;

  const shards = useMemo(() => buildShards(shardCount, seed), [shardCount, seed]);
  const vectors = useMemo(() => buildVectors(shards, seed + 7), [shards, seed]);

  /** How hard each shard is being cracked by the cursor, 0..1. */
  const cracks = useMemo(() => {
    if (!pointer) return shards.map(() => 0);
    return shards.map((s) => {
      const d = Math.hypot(s.cx - pointer.x, s.cy - pointer.y);
      return Math.max(0, 1 - d / crackRadius);
    });
  }, [shards, pointer, crackRadius]);

  /** Direction each shard is nudged in — away from the centre of the stage. */
  const pushes = useMemo(
    () =>
      shards.map((s, i) => {
        const dx = s.cx - 0.5;
        const dy = s.cy - 0.5;
        const d = Math.max(Math.hypot(dx, dy), 0.05);
        return { x: (dx / d) * 3, y: (dy / d) * 3, r: (i % 2 === 0 ? 1 : -1) * 1.1 };
      }),
    [shards]
  );

  const cracking = cracks.some((c) => c > 0.02);
  const intact = phase === "idle" && !cracking && ((!intro && !engaged) || resting.size === shards.length);

  /**
   * Shards tile the whole stage, but the headline only fills part of it, so a
   * cracked shard's outline would otherwise draw long stray lines through the
   * empty space around the type. Masking to a disc around the cursor keeps the
   * fractures where the glass is actually being stressed.
   */
  const crackMask = useMemo(() => {
    if (!pointer) return undefined;
    const r = Math.round(crackRadius * pointer.w);
    return `radial-gradient(circle ${r}px at ${(pointer.x * 100).toFixed(1)}% ${(pointer.y * 100).toFixed(1)}%, #000 0%, #000 28%, transparent 100%)`;
  }, [pointer, crackRadius]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => {
      window.cancelAnimationFrame(frame);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const shatter = () => {
    if (reduce || phase === "shattered") return;
    setEngaged(true);
    setPhase("shattered");
    setResting(new Set());
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPhase("idle"), 1500);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    if (!engaged) setEngaged(true);
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setPointer({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      w: rect.width,
    });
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
      style={stageStyle}
      onClick={shatter}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setPointer(null)}
    >
      {text ? <span className="sr-only">{text}</span> : null}
      {/* invisible copy — defines the layout box the shards clip against */}
      <div aria-hidden className={cn("invisible", textClassName)} style={textStyle}>
        {children}
      </div>
      {/* The shard stage is client-only: its inline styles are generated by
          Framer Motion and cannot be reproduced byte-for-byte by SSR. */}
      {mounted ? (
        <div aria-hidden className="absolute inset-0">
          {engaged
            ? shards.map((shard, i) => (
                <ShardPiece
                  key={i}
                  shard={shard}
                  vectors={vectors[i]}
                  phase={phase}
                  intro={intro}
                  textClassName={textClassName}
                  textStyle={textStyle}
                  inset={inset}
                  intact={intact}
                  crack={cracks[i]}
                  crackMask={crackMask}
                  push={pushes[i]}
                  onRest={() =>
                    setResting((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
                  }
                >
                  {children}
                </ShardPiece>
              ))
            : null}
          {/* uncut copy — sits on top once every shard has settled, so the
              assembled headline is one seamless piece of type. */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute will-change-transform",
              !inset && "inset-0",
              textClassName
            )}
            style={{
              ...textStyle,
              inset,
              // composited like the shards, so the text antialiases the same way
              transform: "perspective(900px)",
              opacity: intact ? 1 : 0,
            }}
          >
            {children}
          </div>
        </div>
      ) : null}
    </div>
  );
}
