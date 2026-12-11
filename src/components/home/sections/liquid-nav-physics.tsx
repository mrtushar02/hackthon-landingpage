"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface WaterRipple {
  id: number;
  x: number;
  y: number;
  size: number;
}

const MAX_RIPPLES = 5;
const REST_DISPLACEMENT = 2;
const MAX_DISPLACEMENT = 30;

export interface LiquidWaterNavProps {
  scrolled: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Interactive clear-water navigation container with real spring-wave
 * physics, zero-blur SVG backdrop displacement, cursor caustic tracking
 * and expanding concentric water ripples on touch/click/drag.
 */
export function LiquidWaterNav({ scrolled, className, children }: LiquidWaterNavProps) {
  const rawId = useId();
  const filterId = `nav-water-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const navRef = useRef<HTMLElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const rafRef = useRef<number | null>(null);
  const rippleSeq = useRef(0);
  const lastMove = useRef<{ x: number; y: number; t: number } | null>(null);
  const wave = useRef({ amp: 0, vel: 0, phase: 0, active: false });

  const reduce = useReducedMotion() ?? false;
  const [waterSupported, setWaterSupported] = useState(false);
  const [ripples, setRipples] = useState<WaterRipple[]>([]);
  const [touching, setTouching] = useState(false);

  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const causticX = useSpring(pointerX, { stiffness: 220, damping: 22, mass: 0.7 });
  const causticY = useSpring(pointerY, { stiffness: 220, damping: 22, mass: 0.7 });
  const causticOpacity = useSpring(0, { stiffness: 260, damping: 26 });

  const scaleX = useSpring(1, { stiffness: 420, damping: 18, mass: 0.65 });
  const scaleY = useSpring(1, { stiffness: 420, damping: 18, mass: 0.65 });
  const dipY = useSpring(0, { stiffness: 360, damping: 19, mass: 0.7 });
  const rotateX = useSpring(0, { stiffness: 260, damping: 20, mass: 0.8 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 20, mass: 0.8 });

  const causticBg = useMotionTemplate`radial-gradient(240px 92px at ${causticX}% ${causticY}%, rgba(220, 248, 255, 0.24), rgba(165, 224, 255, 0.08) 42%, transparent 72%)`;

  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports) {
      setWaterSupported(CSS.supports("backdrop-filter", `url("#${filterId}")`));
    }
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      wave.current.active = false;
    };
  }, [filterId]);

  const exciteWave = (impulse: number) => {
    if (reduce) return;
    wave.current.vel += impulse;
    wave.current.amp = Math.min(28, wave.current.amp + impulse * 0.45);
    if (wave.current.active) return;

    wave.current.active = true;
    const tick = () => {
      const state = wave.current;
      const springForce = -0.14 * state.amp;
      state.vel = (state.vel + springForce) * 0.91;
      state.amp += state.vel;
      state.phase += 0.22;

      const energy = Math.abs(state.amp) + Math.abs(state.vel);
      const scale =
        REST_DISPLACEMENT + Math.min(MAX_DISPLACEMENT - REST_DISPLACEMENT, Math.abs(state.amp));

      if (dispRef.current) {
        dispRef.current.setAttribute("scale", scale.toFixed(2));
      }
      if (turbRef.current) {
        const fx = 0.011 + Math.abs(state.amp) * 0.00055 + Math.sin(state.phase) * 0.0012;
        const fy = 0.022 + Math.abs(state.amp) * 0.0009 + Math.cos(state.phase * 0.85) * 0.0018;
        turbRef.current.setAttribute("baseFrequency", `${fx.toFixed(4)} ${fy.toFixed(4)}`);
      }

      if (energy < 0.08) {
        state.amp = 0;
        state.vel = 0;
        state.active = false;
        rafRef.current = null;
        if (dispRef.current) dispRef.current.setAttribute("scale", String(REST_DISPLACEMENT));
        if (turbRef.current) turbRef.current.setAttribute("baseFrequency", "0.011 0.022");
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const spawnRipple = (clientX: number, clientY: number, strength = 1) => {
    if (reduce) return;
    const el = navRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const size = Math.max(rect.width, rect.height) * (0.42 + strength * 0.14);
    const id = ++rippleSeq.current;

    setRipples((prev) => [...prev.slice(-(MAX_RIPPLES - 1)), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  const updatePointerDynamics = (clientX: number, clientY: number, activeTouch: boolean) => {
    const el = navRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));

    pointerX.set(nx * 100);
    pointerY.set(ny * 100);
    causticOpacity.set(activeTouch ? 1 : 0.78);

    if (!reduce) {
      rotateY.set((nx - 0.5) * (activeTouch ? 6 : 3.2));
      rotateX.set(-(ny - 0.5) * (activeTouch ? 7 : 3.8));
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    setTouching(true);
    updatePointerDynamics(event.clientX, event.clientY, true);
    spawnRipple(event.clientX, event.clientY, 1.15);
    exciteWave(14);

    if (!reduce) {
      scaleX.set(1.016);
      scaleY.set(0.968);
      dipY.set(2.5);
      window.setTimeout(() => {
        scaleX.set(1);
        scaleY.set(1);
        dipY.set(0);
      }, 120);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    updatePointerDynamics(event.clientX, event.clientY, touching);
    if (reduce) return;

    const now = performance.now();
    const prev = lastMove.current;
    lastMove.current = { x: event.clientX, y: event.clientY, t: now };
    if (!prev) return;

    const dt = Math.max(8, now - prev.t);
    const speed = Math.hypot(event.clientX - prev.x, event.clientY - prev.y) / dt;
    if (speed > 0.35 || touching) {
      exciteWave(Math.min(7, speed * 3.4));
    }
    if ((touching || event.pointerType === "touch") && speed > 0.25 && dt > 55) {
      spawnRipple(event.clientX, event.clientY, 0.72);
    }
  };

  const handlePointerUp = () => {
    setTouching(false);
    if (!reduce) {
      scaleX.set(1);
      scaleY.set(1);
      dipY.set(0);
    }
  };

  const handlePointerLeave = () => {
    setTouching(false);
    lastMove.current = null;
    causticOpacity.set(0);
    if (!reduce) {
      rotateX.set(0);
      rotateY.set(0);
      scaleX.set(1);
      scaleY.set(1);
      dipY.set(0);
    }
  };

  const backdropStyle: CSSProperties = waterSupported
    ? { backdropFilter: `url("#${filterId}")` }
    : {};

  return (
    <>
      <svg
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        aria-hidden="true"
        focusable="false"
        width="0"
        height="0"
      >
        <defs>
          <filter
            id={filterId}
            x="-8%"
            y="-20%"
            width="116%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.011 0.022"
              numOctaves={2}
              seed={11}
              result="waterNoise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="waterNoise"
              scale={REST_DISPLACEMENT}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <motion.nav
        ref={navRef}
        aria-label="Primary"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        style={{
          scaleX,
          scaleY,
          y: dipY,
          rotateX,
          rotateY,
          transformPerspective: 900,
          ...backdropStyle,
        }}
        className={cn(
          "relative",
          "nav-liquid",
          scrolled && "nav-liquid--scrolled",
          className
        )}
      >
        {/* Clipped specular caustic bead + expanding water ripples */}
        <div
          className="nav-liquid-surface pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          aria-hidden="true"
        >
          <motion.div
            className="absolute inset-0"
            style={{ background: causticBg, opacity: causticOpacity }}
          />
          {ripples.map((ripple) => (
            <span
              key={ripple.id}
              className="nav-water-ripple"
              style={
                {
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: `${ripple.size}px`,
                  height: `${ripple.size}px`,
                } as CSSProperties
              }
            >
              <span className="nav-water-ripple__ring nav-water-ripple__ring--primary" />
              <span className="nav-water-ripple__ring nav-water-ripple__ring--secondary" />
              <span className="nav-water-ripple__drop" />
            </span>
          ))}
        </div>

        {children}
      </motion.nav>
    </>
  );
}
