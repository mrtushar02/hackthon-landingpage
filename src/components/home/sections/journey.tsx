"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { journeyRegions, type JourneyRegion } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";

const TOTAL = journeyRegions.length;
/** Crossfade width, expressed as a fraction of total scroll progress. */
const FADE = 0.07;

interface PanelProps {
  region: JourneyRegion;
  index: number;
  progress: MotionValue<number>;
  active: boolean;
  isLast: boolean;
}

/**
 * One full-screen chapter of the journey. Visibility, crossfade and
 * parallax are all driven by the parent's scroll progress — no scroll-jacking,
 * all chapters remain in the DOM (inactive ones are aria-hidden).
 */
function JourneyPanel({ region, index, progress, active, isLast }: PanelProps) {
  const reduce = useReducedMotion();
  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  const isFirst = index === 0;

  const opacity = useTransform(
    progress,
    isFirst
      ? [0, end, Math.min(1, end + FADE)]
      : isLast
        ? [Math.max(0, start - FADE), start, 1]
        : [Math.max(0, start - FADE), start, end, Math.min(1, end + FADE)],
    isFirst ? [1, 1, 0] : isLast ? [0, 1, 1] : [0, 1, 1, 0]
  );

  const parallaxY = useTransform(
    progress,
    [Math.max(0, start - FADE), Math.min(1, end + FADE)],
    reduce ? ["0%", "0%"] : ["-6%", "6%"]
  );

  return (
    <motion.div
      aria-hidden={!active}
      style={{ opacity, zIndex: index + 1, pointerEvents: active ? "auto" : "none" }}
      className="absolute inset-0"
    >
      {/* Parallax artwork */}
      <motion.div className="absolute inset-0 will-change-transform" style={{ y: parallaxY }}>
        <img
          src={region.image}
          alt={`${region.name} — cinematic view of chapter ${region.chapter} in Odisha`}
          className="h-full w-full scale-[1.18] object-cover"
          draggable={false}
        />
      </motion.div>

      {/* Cinematic grade for legibility */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/15 to-midnight/55"
      />

      {/* Region info card */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto w-full max-w-6xl px-6 pb-16 sm:pb-24">
          <div className="glass glass-sheen max-w-md rounded-3xl p-6 sm:p-7">
            <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.4em] text-cyan-brand">
              Chapter {region.chapter}
            </span>
            <h3 className="mt-3 font-display text-3xl font-black tracking-tight text-ivory sm:text-4xl">
              {region.name}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ivory/70">{region.description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                tabIndex={active ? 0 : -1}
                onClick={() => navigate("world")}
                className="glass-chip inline-flex items-center gap-2 rounded-full px-4 py-2 font-hud text-xs font-semibold uppercase tracking-[0.18em] text-ivory/80 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
              >
                <Gamepad2 className="size-3.5" aria-hidden />
                Explore in-game
              </button>
              {isLast && (
                <button
                  type="button"
                  tabIndex={active ? 0 : -1}
                  onClick={() => navigate("register")}
                  className="rounded-full bg-ivory px-5 py-2 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
                >
                  Register now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * THE JOURNEY — the GTA × Odisha scroll story. A ~420vh section pins a
 * full-screen viewport; scrolling cross-fades through the four chapters
 * (coast → Puri → Bhubaneswar → GIET campus) with per-panel parallax and
 * a chapter progress rail.
 */
export function Journey() {
  const wrapRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(TOTAL - 1, Math.max(0, Math.floor(v * TOTAL))));
  });

  const scrollToChapter = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + ((i + 0.5) / TOTAL) * scrollable,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="world"
      ref={wrapRef}
      aria-label="The journey across Odisha — four chapters"
      className="relative h-[420vh] bg-midnight"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {journeyRegions.map((region, i) => (
          <JourneyPanel
            key={region.id}
            region={region}
            index={i}
            progress={scrollYProgress}
            active={active === i}
            isLast={i === TOTAL - 1}
          />
        ))}

        {/* Chapter progress rail */}
        <div className="absolute right-4 top-1/2 z-30 -translate-y-1/2 sm:right-8">
          <div className="relative flex flex-col items-center gap-7">
            <span
              aria-hidden
              className="absolute bottom-1 left-1/2 top-1 w-px -translate-x-1/2 bg-ivory/15"
            />
            {journeyRegions.map((region, i) => (
              <button
                key={region.id}
                type="button"
                onClick={() => scrollToChapter(i)}
                aria-label={`Chapter ${region.chapter} — ${region.name}`}
                aria-current={active === i ? "step" : undefined}
                className="group relative z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/60"
              >
                <span
                  aria-hidden
                  className={cn(
                    "block rounded-full transition-all duration-500",
                    active === i
                      ? "size-3 bg-ivory"
                      : "size-2 bg-ivory/30 group-hover:bg-ivory/70"
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
