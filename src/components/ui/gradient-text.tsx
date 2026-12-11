"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * GradientText — an animated gradient that fills the text it wraps.
 *
 * Ported from React Bits. The original drives one requestAnimationFrame loop
 * and one clock per instance, which is fine for a standalone label but wrong
 * here: ShatterType renders the headline once per shard, so seventeen copies
 * on seventeen clocks would disagree about where the colours are and the
 * seams between shards would show. This port keeps a single shared clock and
 * a single loop for every instance, so all copies paint the same image.
 */

const VARIANTS = ["linear", "flow", "conic"] as const;
const ANGLES = { horizontal: 90, vertical: 180, diagonal: 135 } as const;
const TAU = Math.PI * 2;

type Variant = (typeof VARIANTS)[number];
type Direction = keyof typeof ANGLES;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

interface Settings {
  colors: string[];
  speed: number;
  variant: Variant;
  angle: number;
  scale: number;
  yoyo: boolean;
  pauseOnHover: boolean;
  followPointer: boolean;
}

interface Sub {
  root: HTMLElement;
  settings: { current: Settings };
  inside: boolean;
  visible: boolean;
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  pull: number;
}

/* ------------------------------------------------------------------ */
/* Shared driver                                                       */
/* ------------------------------------------------------------------ */

const subs = new Set<Sub>();
let raf = 0;
let last = 0;
let time = 0;
let reduce = false;

function paint(sub: Sub) {
  const s = sub.settings.current;
  const list = s.colors;
  const cycle = time / s.speed;
  let image: string;

  if (s.variant === "flow") {
    const blobs = list.map((color, i) => {
      const spin = cycle * TAU;
      const rate = 0.55 + ((i * 0.618) % 1) * 0.5;
      let x = 50 + 44 * Math.sin(spin * rate + i * 2.1);
      let y = 50 + 40 * Math.sin(spin * (rate * 0.83 + 0.21) + i * 1.3);
      if (i === 0) {
        x += (sub.px * 100 - x) * sub.pull;
        y += (sub.py * 100 - y) * sub.pull;
      }
      return `radial-gradient(ellipse ${(22 + 12 * s.scale).toFixed(1)}% ${(60 + 30 * s.scale).toFixed(1)}% at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${color} 0%, transparent 100%)`;
    });
    image = `${blobs.join(", ")}, linear-gradient(${s.angle}deg, ${list.join(", ")})`;
  } else if (s.variant === "conic") {
    const sway = s.yoyo ? Math.sin(cycle * Math.PI) * 50 : cycle * 360;
    const cx = 50 + (sub.px * 100 - 50) * sub.pull;
    const cy = 260 + (sub.py * 100 - 260) * sub.pull;
    const stops = [...list, list[0]]
      .map((color, i) => `${color} ${((i / list.length) * 60 * (3 / s.scale)).toFixed(2)}deg`)
      .join(", ");
    image = `repeating-conic-gradient(from ${(sway - 30).toFixed(2)}deg at ${cx.toFixed(2)}% ${cy.toFixed(2)}%, ${stops})`;
  } else {
    const loop = [...list, list[0]];
    const period = 100 * s.scale;
    let offset: number;
    if (s.yoyo) {
      const swing = cycle % 2;
      const t = swing < 1 ? swing : 2 - swing;
      offset = (0.5 - Math.cos(Math.PI * t) / 2) * (period - 100);
    } else {
      offset = (cycle % 1) * period;
    }
    offset += (sub.px - 0.5) * period * 0.5 * sub.pull;
    const stops = loop.map(
      (color, i) => `${color} ${((i / (loop.length - 1)) * period - offset).toFixed(2)}%`
    );
    image = `repeating-linear-gradient(${s.angle}deg, ${stops.join(", ")})`;
  }

  sub.root.style.setProperty("--gt-gradient", image);
}

function tick(now: number) {
  raf = 0;
  if (!subs.size) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;

  let paused = reduce;
  for (const s of subs) if (s.settings.current.pauseOnHover && s.inside) paused = true;
  if (!paused) time += dt;

  let settling = false;
  let visible = false;
  const stiffness = 160;

  for (const s of subs) {
    const target = s.settings.current.followPointer && s.inside ? 1 : 0;
    s.pull += (target - s.pull) * (1 - Math.exp(-dt * 6));
    s.vx += ((s.x - s.px) * stiffness - s.vx * 2 * Math.sqrt(stiffness)) * dt;
    s.vy += ((s.y - s.py) * stiffness - s.vy * 2 * Math.sqrt(stiffness)) * dt;
    s.px += s.vx * dt;
    s.py += s.vy * dt;
    if (Math.abs(s.pull - target) > 0.001 || Math.abs(s.vx) + Math.abs(s.vy) > 0.001) {
      settling = true;
    }
    if (s.visible) visible = true;
    paint(s);
  }

  if (!visible || (paused && !settling)) return;
  raf = requestAnimationFrame(tick);
}

function wake() {
  if (raf || !subs.size) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export interface GradientTextProps {
  children: ReactNode;
  colors?: string[];
  animationSpeed?: number;
  variant?: Variant;
  angle?: number;
  direction?: Direction;
  scale?: number;
  yoyo?: boolean;
  glow?: number;
  showBorder?: boolean;
  borderWidth?: number;
  pauseOnHover?: boolean;
  followPointer?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function GradientText({
  children,
  colors = ["#5227FF", "#FF9FFC", "#B497CF"],
  animationSpeed = 8,
  variant = "linear",
  angle = 90,
  direction,
  scale = 3,
  yoyo = true,
  glow = 0,
  showBorder = false,
  borderWidth = 1.5,
  pauseOnHover = false,
  followPointer = false,
  className = "",
  style,
}: GradientTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const settingsRef = useRef<Settings>(null!);
  const wakeRef = useRef<(() => void) | null>(null);

  const palette = colors.length > 1 ? colors : [colors[0] ?? "#ffffff", colors[0] ?? "#ffffff"];

  settingsRef.current = {
    colors: palette,
    speed: Math.max(0.2, animationSpeed),
    variant: VARIANTS.includes(variant) ? variant : "linear",
    angle: direction ? (ANGLES[direction] ?? angle) : angle,
    scale: clamp(scale, 1, 6),
    yoyo,
    pauseOnHover,
    followPointer,
  };

  useEffect(() => {
    wakeRef.current?.();
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // StrokeReveal paints the outline copy with -webkit-text-stroke and strips
    // every background, so a GradientText inside it can never be seen.
    if (root.closest(".stroke-reveal__outline")) return;

    reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const sub: Sub = {
      root,
      settings: settingsRef,
      inside: false,
      visible: true,
      x: 0.5,
      y: 0.5,
      px: 0.5,
      py: 0.5,
      vx: 0,
      vy: 0,
      pull: 0,
    };
    subs.add(sub);
    wakeRef.current = wake;

    const locate = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      sub.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      sub.y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    };
    const onEnter = (event: PointerEvent) => {
      locate(event);
      if (!sub.inside) {
        sub.px = sub.x;
        sub.py = sub.y;
      }
      sub.inside = true;
      wake();
    };
    const onMove = (event: PointerEvent) => {
      locate(event);
      wake();
    };
    const onLeave = () => {
      sub.inside = false;
      wake();
    };

    const observer = new IntersectionObserver((entries) => {
      sub.visible = entries.some((entry) => entry.isIntersecting);
      if (sub.visible) wake();
    });
    observer.observe(root);

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    paint(sub);
    wake();

    return () => {
      subs.delete(sub);
      observer.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      wakeRef.current = null;
      if (!subs.size && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
  }, []);

  const loop = [...palette, palette[0]];

  return (
    <span
      ref={rootRef}
      className={`gradient-text${showBorder ? " gradient-text--border" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          "--gt-gradient": `linear-gradient(${direction ? (ANGLES[direction] ?? angle) : angle}deg, ${loop.join(", ")})`,
          "--gt-border": `${borderWidth}px`,
          "--gt-glow": clamp(glow, 0, 1),
          ...style,
        } as CSSProperties
      }
    >
      <span className="gradient-text__inner">
        <span className="gradient-text__content">{children}</span>
        {glow > 0 ? (
          <span className="gradient-text__glow" aria-hidden="true">
            {children}
          </span>
        ) : null}
      </span>
    </span>
  );
}
