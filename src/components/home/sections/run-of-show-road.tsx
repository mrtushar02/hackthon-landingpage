"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { roadAudio } from "@/lib/road-audio";

/* ------------------------------------------------------------------ */
/* Scroll driver                                                       */
/* ------------------------------------------------------------------ */

/**
 * Shared scroll progress for the run-of-show road. Spring-smoothed so the
 * Mustang accelerates and brakes like a real car instead of teleporting
 * between frames.
 */
export function useRoadProgress(targetRef: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start 78%", "end 62%"],
  });
  return useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.45 });
}

/* ------------------------------------------------------------------ */
/* Geometry                                                            */
/* ------------------------------------------------------------------ */

interface Geometry {
  d: string;
  roadW: number;
  carW: number;
  carL: number;
  mobile: boolean;
}

/**
 * The road is one continuous lane: it enters from the right edge at phase 1,
 * bends onto the vertical spine, runs the full length of the timeline and
 * bends out to the left as the section ends at phase 6.
 */
function buildGeometry(w: number, h: number): Geometry {
  const mobile = w < 640;
  const cx = mobile ? 16 : w / 2;
  const roadW = mobile ? 32 : 60;
  const carW = mobile ? 19 : 34;
  const carL = carW * 2.3;
  const yA = mobile ? 26 : 34;
  const yB = h - (mobile ? 30 : 36);
  const bend = mobile ? 62 : Math.min(200, Math.max(120, h * 0.2));
  const off = mobile ? 90 : 170;

  const d = [
    `M ${w + off} ${yA}`,
    `C ${cx + bend} ${yA}, ${cx} ${yA + bend * 0.1}, ${cx} ${yA + bend}`,
    `L ${cx} ${yB - bend}`,
    `C ${cx} ${yB - bend * 0.1}, ${cx - bend} ${yB}, ${-off} ${yB}`,
  ].join(" ");

  return { d, roadW, carW, carL, mobile };
}

interface Pt {
  x: number;
  y: number;
  /** heading in radians */
  a: number;
}

/** Length along the path at which the road reaches a given y (y is monotonic). */
function lengthAtY(path: SVGPathElement, y: number) {
  const total = path.getTotalLength();
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).y < y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** polyline offset sideways from the sampled centreline */
function offsetPath(pts: Pt[], off: number) {
  return pts
    .map((p, i) => {
      const x = p.x + Math.cos(p.a + Math.PI / 2) * off;
      const y = p.y + Math.sin(p.a + Math.PI / 2) * off;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

/* ------------------------------------------------------------------ */
/* Phase marker                                                        */
/* ------------------------------------------------------------------ */

function RoadMarker({
  x,
  y,
  live,
  progress,
  at,
}: {
  x: number;
  y: number;
  live: boolean;
  progress: MotionValue<number>;
  at: number;
}) {
  const opacity = useTransform(progress, [at - 0.03, at + 0.015], [0, 1]);
  const scale = useTransform(progress, [at - 0.03, at + 0.02, at + 0.08], [0.3, 1.25, 1]);
  return (
    <motion.g style={{ opacity, scale, transformOrigin: `${x}px ${y}px` }}>
      <circle cx={x} cy={y} r={13} fill="none" stroke={live ? "#7ef29d" : "#ff9b58"} strokeOpacity={0.35} strokeWidth={1.5} />
      <circle cx={x} cy={y} r={7} fill="#070811" />
      <circle cx={x} cy={y} r={5} fill={live ? "#7ef29d" : "#ff5c9a"} />
    </motion.g>
  );
}

/* ------------------------------------------------------------------ */
/* The car — top-down, but shaded as a solid body                      */
/* ------------------------------------------------------------------ */

const BODY =
  "M22 9 C32 4 68 4 78 9 C91 13 96 28 96 46 L96 72 C98 104 98 142 96 172 L96 198 C96 213 90 222 78 224 C60 228 40 228 22 224 C10 222 4 213 4 198 L4 172 C2 142 2 104 4 72 L4 46 C4 28 9 13 22 9 Z";

/**
 * Fastback coupe seen from above. Depth comes from stacked layers: a ground
 * shadow, darker "sill" copies under the shell (the body has thickness), a
 * shaded shell with side falloff, a raised cabin with its own shadow, and
 * specular highlights on the bonnet and roof.
 */
function MustangSvg() {
  return (
    <svg
      viewBox="0 0 100 230"
      className="h-full w-full overflow-visible"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="ros-body" x1="0.05" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stopColor="#ffc27d" />
          <stop offset="38%" stopColor="#ff5c9a" />
          <stop offset="100%" stopColor="#6f37d6" />
        </linearGradient>
        <linearGradient id="ros-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffa274" />
          <stop offset="100%" stopColor="#e14f9d" />
        </linearGradient>
        <linearGradient id="ros-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2a3358" />
          <stop offset="55%" stopColor="#0a0d1c" />
          <stop offset="100%" stopColor="#33406e" />
        </linearGradient>
        <linearGradient id="ros-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.42" />
          <stop offset="32%" stopColor="#000000" stopOpacity="0" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id="ros-bonnet" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ros-clip">
          <path d={BODY} />
        </clipPath>
        <filter id="ros-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <filter id="ros-soft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {/* ground shadow — offset so the car visibly floats above the road */}
      <ellipse
        cx="56"
        cy="126"
        rx="54"
        ry="118"
        fill="#000000"
        opacity="0.6"
        filter="url(#ros-blur)"
      />

      {/* wheels */}
      {[
        [0, 40, 13, 34],
        [87, 40, 13, 34],
        [0, 158, 14, 38],
        [86, 158, 14, 38],
      ].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="4" fill="#04050a" />
          <rect
            x={x + 2}
            y={y + 3}
            width={w - 4}
            height={h - 6}
            rx="2"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.1"
          />
        </g>
      ))}

      {/* body sill — the shell has thickness */}
      <path d={BODY} transform="translate(0 4.5)" fill="#2a0f3d" opacity="0.9" />
      <path d={BODY} transform="translate(0 2.2)" fill="#3d1454" opacity="0.9" />

      {/* mirrors */}
      <path d="M7 92 l-6 3 l1 6 l6 -3 z" fill="#c9488f" />
      <path d="M93 92 l6 3 l-1 6 l-6 -3 z" fill="#7c35c2" />

      {/* exhaust tips */}
      <circle cx="32" cy="226" r="3.6" fill="#0d0f1c" stroke="#9aa0b8" strokeWidth="1" />
      <circle cx="68" cy="226" r="3.6" fill="#0d0f1c" stroke="#9aa0b8" strokeWidth="1" />

      {/* shell */}
      <path d={BODY} fill="url(#ros-body)" />

      <g clipPath="url(#ros-clip)">
        {/* twin racing stripes */}
        <rect x="39" y="0" width="8" height="230" fill="#f2f0ea" opacity="0.94" />
        <rect x="53" y="0" width="8" height="230" fill="#f2f0ea" opacity="0.94" />
        {/* side falloff — the flanks roll away from the light */}
        <rect x="0" y="0" width="100" height="230" fill="url(#ros-shade)" />
        {/* bonnet bulge */}
        <ellipse cx="50" cy="52" rx="30" ry="34" fill="url(#ros-bonnet)" />
        {/* panel seams */}
        <path d="M20 30 C34 26 66 26 80 30" fill="none" stroke="#000000" strokeOpacity="0.3" strokeWidth="1" />
        <path d="M19 186 C34 182 66 182 81 186" fill="none" stroke="#000000" strokeOpacity="0.28" strokeWidth="1" />
        <path d="M4 76 L20 76 M96 76 L80 76" fill="none" stroke="#000000" strokeOpacity="0.25" strokeWidth="1" />
        <path d="M4 150 L20 150 M96 150 L80 150" fill="none" stroke="#000000" strokeOpacity="0.22" strokeWidth="1" />
        {/* hood scoop + vents */}
        <path d="M42 36 h16 l2 10 h-20 z" fill="#0a0c18" opacity="0.4" />
        <path d="M34 50 h9 l-1.5 16 h-6 z" fill="#0a0c18" opacity="0.6" />
        <path d="M66 50 h-9 l1.5 16 h6 z" fill="#0a0c18" opacity="0.6" />
        {/* specular edges */}
        <path
          d="M11 40 C8 92 8 150 11 200"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="2.2"
          filter="url(#ros-soft)"
        />
        <path
          d="M90 46 C93 96 93 148 90 196"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.16"
          strokeWidth="1.6"
          filter="url(#ros-soft)"
        />
      </g>

      {/* cabin — raised above the shell */}
      <path
        d="M25 86 C36 82 64 82 75 86 L79 114 C66 110 34 110 21 114 Z"
        fill="url(#ros-glass)"
      />
      <rect x="21" y="112" width="58" height="40" rx="9" fill="url(#ros-roof)" />
      <path d="M21 150 C34 146 66 146 79 150 L75 178 C62 174 38 174 25 178 Z" fill="url(#ros-glass)" />
      <path d="M13 96 L19 92 L19 176 L13 172 Z" fill="#0b0e1d" opacity="0.88" />
      <path d="M87 96 L81 92 L81 176 L87 172 Z" fill="#0b0e1d" opacity="0.88" />
      {/* cabin shadow cast on the shell */}
      <path
        d="M21 152 C34 148 66 148 79 152 L75 180 C62 176 38 176 25 180 Z"
        fill="#000000"
        opacity="0.35"
        filter="url(#ros-soft)"
      />
      {/* roof highlight + glass reflection */}
      <rect x="26" y="116" width="48" height="12" rx="6" fill="#ffffff" opacity="0.22" />
      <path
        d="M30 92 C40 89 56 89 66 91 L60 108 C50 106 40 106 30 108 Z"
        fill="#ffffff"
        opacity="0.14"
      />

      {/* rear wing */}
      <rect x="13" y="200" width="74" height="7" rx="3" fill="#0b0d1a" stroke="#ffffff" strokeOpacity="0.2" />
      <rect x="11" y="196" width="5" height="14" rx="2" fill="#0b0d1a" />
      <rect x="84" y="196" width="5" height="14" rx="2" fill="#0b0d1a" />
      <rect x="13" y="207" width="74" height="4" rx="2" fill="#000000" opacity="0.45" filter="url(#ros-soft)" />

      {/* headlamps */}
      <g filter="url(#ros-soft)" opacity="0.95">
        <path d="M9 20 C12 13 22 10 30 11 L29 24 C21 25 13 25 9 23 Z" fill="#ffe9a8" />
        <path d="M91 20 C88 13 78 10 70 11 L71 24 C79 25 87 25 91 23 Z" fill="#ffe9a8" />
      </g>
      <path d="M9 20 C12 13 22 10 30 11 L29 24 C21 25 13 25 9 23 Z" fill="#fff6da" />
      <path d="M91 20 C88 13 78 10 70 11 L71 24 C79 25 87 25 91 23 Z" fill="#fff6da" />

      {/* tri-bar tail lamps */}
      <g filter="url(#ros-soft)" opacity="0.95">
        {[13, 19, 25, 70.5, 76.5, 82.5].map((x) => (
          <rect key={x} x={x} y={209} width={4.5} height={10} rx="1.5" fill="#ff2d55" />
        ))}
      </g>
      {[13, 19, 25, 70.5, 76.5, 82.5].map((x) => (
        <rect key={x} x={x} y={210} width={4.5} height={8} rx="1.5" fill="#ff5a78" />
      ))}

      {/* shell outline */}
      <path d={BODY} fill="none" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="0.9" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Road + car                                                          */
/* ------------------------------------------------------------------ */

export function RoadTrack({
  targetRef,
  progress,
  liveFlags,
}: {
  targetRef: RefObject<HTMLElement | null>;
  progress: MotionValue<number>;
  liveFlags: boolean[];
}) {
  const reduce = useReducedMotion();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [nodes, setNodes] = useState<{ y: number; at: number }[]>([]);
  const [pts, setPts] = useState<Pt[]>([]);
  const pathRef = useRef<SVGPathElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);

  const geo = useMemo(() => buildGeometry(size.w, size.h), [size.w, size.h]);

  /* measure the timeline box, the phase rows and the centreline */
  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    const update = () => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
      const path = pathRef.current;
      const rows = Array.from(el.querySelectorAll("li"));
      if (!path || rows.length === 0) {
        setNodes([]);
        setPts([]);
        return;
      }
      const total = path.getTotalLength();
      setNodes(
        rows.map((row) => {
          const nodeY = row.offsetTop + 38;
          return { y: nodeY, at: lengthAtY(path, nodeY) / total };
        })
      );
      const sampled: Pt[] = [];
      const steps = Math.max(24, Math.round(total / 9));
      for (let i = 0; i <= steps; i++) {
        const len = (i / steps) * total;
        const p = path.getPointAtLength(len);
        const a = path.getPointAtLength(Math.max(0, len - 3));
        const b = path.getPointAtLength(Math.min(total, len + 3));
        sampled.push({ x: p.x, y: p.y, a: Math.atan2(b.y - a.y, b.x - a.x) });
      }
      setPts(sampled);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [targetRef, geo.d]);

  const place = useCallback(
    (p: number) => {
      const path = pathRef.current;
      if (!path) return;
      const total = path.getTotalLength();
      const len = Math.min(1, Math.max(0, p)) * total;
      const pt = path.getPointAtLength(len);
      const a = path.getPointAtLength(Math.max(0, len - 4));
      const b = path.getPointAtLength(Math.min(total, len + 4));
      x.set(pt.x);
      y.set(pt.y);
      rotate.set((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90);
    },
    [x, y, rotate]
  );

  useMotionValueEvent(progress, "change", place);

  useEffect(() => {
    place(progress.get());
  }, [place, progress, geo.d]);

  /* exhaust density + audio follow how hard the car is being driven */
  const velocity = useVelocity(progress);
  // Thin haze only — a light wisp off the tips, never a thick cloud.
  const exhaust = useTransform(velocity, (v) => 0.2 + Math.min(0.12, Math.abs(v) * 0.6));
  const reveal = useTransform(progress, (p) => 1 - Math.min(1, Math.max(0, p)));
  const carOpacity = useTransform(progress, [0, 0.02, 0.97, 1], [0, 1, 1, 0]);

  /* audio: start on the first gesture, then follow the car */
  useEffect(() => {
    if (reduce) return;
    (window as unknown as { __ixRoadAudio?: typeof roadAudio }).__ixRoadAudio = roadAudio;
    // A wheel-only visitor may never fire pointerdown/keydown, so cover
    // touch and wheel too. start() is a cheap no-op (resume only) once running.
    const kick = () => roadAudio.start();
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, kick, { passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, kick));
    };
  }, [reduce]);

  /**
   * Drive the engine every frame. While the section is on screen the engine
   * holds a low idle — so momentary pauses in scrolling never cut the sound —
   * and revs with the car's actual speed. It only winds down to silence once
   * the section leaves the viewport.
   */
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let level = 0.12;
    let inView = false;
    const el = targetRef.current;

    const io = el
      ? new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
          },
          { rootMargin: "20% 0px 20% 0px", threshold: 0 }
        )
      : null;
    if (el && io) io.observe(el);

    const tick = () => {
      const v = Math.abs(velocity.get());
      const rev = v > 0.0004 ? Math.min(1, v * 3.2) : 0;
      const target = inView ? 0.12 + rev * 0.88 : 0;
      // rev up quickly, settle gently; never fully mute while in view
      level += (target - level) * (target > level ? 0.4 : 0.16);
      if (!inView && level < 0.004) level = 0;
      roadAudio.update(level, inView || level > 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [reduce, velocity, targetRef]);

  /* paint: edge lines, tyre tracks and the chevron arrows */
  const paint = useMemo(() => {
    if (pts.length < 4) return null;
    const half = geo.roadW / 2;
    const edge = half - 6;
    const chevrons: { x: number; y: number; a: number }[] = [];
    for (let i = 3; i < pts.length - 3; i += 7) {
      const p = pts[i];
      chevrons.push({ x: p.x, y: p.y, a: (p.a * 180) / Math.PI });
    }
    return {
      edgeL: offsetPath(pts, -edge),
      edgeR: offsetPath(pts, edge),
      trackL: offsetPath(pts, -half * 0.42),
      trackR: offsetPath(pts, half * 0.42),
      crown: offsetPath(pts, 0),
      chevrons,
    };
  }, [pts, geo.roadW]);

  if (size.w === 0 || size.h === 0) return null;

  const cx = geo.mobile ? 16 : size.w / 2;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-visible">
      <svg
        viewBox={`0 0 ${size.w} ${size.h}`}
        width={size.w}
        height={size.h}
        className="absolute inset-0 overflow-visible"
      >
        <defs>
          <linearGradient id="ros-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff8a3d" />
            <stop offset="50%" stopColor="#e15aa8" />
            <stop offset="100%" stopColor="#8d47e8" />
          </linearGradient>
          <linearGradient id="ros-asphalt" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0b0d19" />
            <stop offset="50%" stopColor="#1b1e33" />
            <stop offset="100%" stopColor="#0b0d19" />
          </linearGradient>
          <pattern id="ros-grain" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="6" r="0.9" fill="#ffffff" opacity="0.03" />
            <circle cx="15" cy="13" r="1.1" fill="#000000" opacity="0.22" />
            <circle cx="10" cy="18" r="0.8" fill="#ffffff" opacity="0.022" />
            <circle cx="19" cy="3" r="0.9" fill="#000000" opacity="0.2" />
          </pattern>
          <mask
            id="ros-reveal"
            maskUnits="userSpaceOnUse"
            x={-400}
            y={-200}
            width={size.w + 800}
            height={size.h + 400}
          >
            <motion.path
              d={geo.d}
              fill="none"
              stroke="#ffffff"
              strokeWidth={geo.roadW + 70}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: reduce ? 0 : reveal }}
            />
          </mask>
        </defs>

        {/* measurement path — never painted */}
        <path ref={pathRef} d={geo.d} fill="none" stroke="none" />

        <g mask={reduce ? undefined : "url(#ros-reveal)"}>
          {/* neon shoulder glow */}
          <path
            d={geo.d}
            fill="none"
            stroke="url(#ros-road)"
            strokeWidth={geo.roadW + 34}
            strokeLinecap="round"
            opacity={0.3}
            style={{ filter: "blur(14px)" }}
          />
          {/* verge shadow — the carriageway sits proud of the ground */}
          <path
            d={geo.d}
            fill="none"
            stroke="#000000"
            strokeOpacity={0.55}
            strokeWidth={geo.roadW + 24}
            strokeLinecap="round"
            style={{ filter: "blur(5px)" }}
          />
          {/* gravel verge */}
          <path
            d={geo.d}
            fill="none"
            stroke="#191a26"
            strokeWidth={geo.roadW + 18}
            strokeLinecap="round"
          />
          <path
            d={geo.d}
            fill="none"
            stroke="url(#ros-grain)"
            strokeWidth={geo.roadW + 18}
            strokeLinecap="round"
          />
          {/* kerb: shadowed face, then the lit top */}
          <path
            d={geo.d}
            fill="none"
            stroke="#5d5f6b"
            strokeWidth={geo.roadW + 8}
            strokeLinecap="round"
          />
          <path
            d={geo.d}
            fill="none"
            stroke="#d7d4cb"
            strokeWidth={geo.roadW + 5}
            strokeLinecap="round"
          />
          {/* asphalt */}
          <path
            d={geo.d}
            fill="none"
            stroke="url(#ros-asphalt)"
            strokeWidth={geo.roadW - 2}
            strokeLinecap="round"
          />
          <path
            d={geo.d}
            fill="none"
            stroke="url(#ros-grain)"
            strokeWidth={geo.roadW - 2}
            strokeLinecap="round"
          />
          {/* crown — the middle of the lane catches the light */}
          {paint && (
            <path
              d={paint.crown}
              fill="none"
              stroke="#ffffff"
              strokeOpacity={0.07}
              strokeWidth={geo.roadW * 0.42}
              strokeLinecap="round"
            />
          )}

          {paint && (
            <>
              {/* tyre polish */}
              <path d={paint.trackL} fill="none" stroke="#000000" strokeOpacity={0.28} strokeWidth={geo.roadW * 0.16} />
              <path d={paint.trackR} fill="none" stroke="#000000" strokeOpacity={0.28} strokeWidth={geo.roadW * 0.16} />
              {/* solid white edge lines */}
              <path d={paint.edgeL} fill="none" stroke="#f4f1ea" strokeOpacity={0.9} strokeWidth={2.2} />
              <path d={paint.edgeR} fill="none" stroke="#f4f1ea" strokeOpacity={0.9} strokeWidth={2.2} />
              {/* painted chevrons */}
              {paint.chevrons.map((c, i) => (
                <path
                  key={`c${i}`}
                  d={`M -${geo.roadW * 0.2} -5 L 0 3 L ${geo.roadW * 0.2} -5`}
                  fill="none"
                  stroke="#f4f1ea"
                  strokeOpacity={0.5}
                  strokeWidth={2}
                  strokeLinecap="round"
                  transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.a.toFixed(1)})`}
                />
              ))}
            </>
          )}
        </g>

        {!reduce &&
          nodes.map((n, i) => (
            <RoadMarker
              key={i}
              x={cx}
              y={n.y}
              live={Boolean(liveFlags[i])}
              progress={progress}
              at={n.at}
            />
          ))}
        {reduce &&
          nodes.map((n, i) => (
            <g key={i}>
              <circle cx={cx} cy={n.y} r={13} fill="none" stroke={liveFlags[i] ? "#7ef29d" : "#ff9b58"} strokeOpacity={0.35} strokeWidth={1.5} />
              <circle cx={cx} cy={n.y} r={7} fill="#070811" />
              <circle cx={cx} cy={n.y} r={5} fill={liveFlags[i] ? "#7ef29d" : "#ff5c9a"} />
            </g>
          ))}
      </svg>

      {/* The Mustang */}
      {!reduce && (
        <motion.div
          className="absolute left-0 top-0 h-0 w-0 will-change-transform"
          style={{ x, y, rotate, opacity: carOpacity, transformOrigin: "0 0" }}
        >
          <div
            className="absolute"
            style={{
              width: geo.carW,
              height: geo.carL,
              left: -geo.carW / 2,
              top: -geo.carL / 2,
            }}
          >            {/* headlamp beams */}
            <div
              className="absolute left-1/2 -translate-x-1/2"
              style={{
                bottom: "94%",
                width: "240%",
                height: "110%",
                background:
                  "radial-gradient(ellipse at 50% 100%, rgba(255,238,190,0.6), rgba(255,190,120,0.18) 48%, transparent 72%)",
                filter: "blur(7px)",
              }}
            />
            {/* tail-lamp bloom */}
            <div
              className="absolute left-1/2 -translate-x-1/2"
              style={{
                top: "92%",
                width: "210%",
                height: "50%",
                background:
                  "radial-gradient(ellipse at 50% 0%, rgba(255,45,85,0.6), transparent 70%)",
                filter: "blur(8px)",
              }}
            />
            {/* exhaust gas — a thin, restrained wisp from each tip */}
            <motion.div className="absolute inset-x-0 bottom-0" style={{ opacity: exhaust }}>
              {Array.from({ length: 4 }, (_, i) => i * 0.22).map((delay, i) => (
                <span key={`l${i}`}>
                  <span className="exhaust-puff" style={{ left: "32%", animationDelay: `${delay}s` }} />
                  <span className="exhaust-puff" style={{ left: "68%", animationDelay: `${delay + 0.11}s` }} />
                </span>
              ))}
              {Array.from({ length: 2 }, (_, i) => i * 0.62).map((delay, i) => (
                <span key={`b${i}`}>
                  <span className="exhaust-billow" style={{ left: "38%", animationDelay: `${delay}s` }} />
                  <span className="exhaust-billow" style={{ left: "62%", animationDelay: `${delay + 0.31}s` }} />
                </span>
              ))}
            </motion.div>
            <div className="car-idle relative h-full w-full">
              <MustangSvg />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
