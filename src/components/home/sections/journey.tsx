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
import {
  journeyRegions,
  worldStats,
  zonePins,
  type JourneyRegion,
  type ZonePin,
} from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { Eyebrow, PillPrimary } from "@/components/home/shared";
import { cn } from "@/lib/utils";

const TOTAL = journeyRegions.length + 1;
/** Crossfade width, expressed as a fraction of total scroll progress. */
const FADE = 0.07;
const INTRO_PIN_LABELS = ["01 · PURI", "02 · EKAMRA", "04 · GIET HQ"];

/** Crossfade opacity curve for one panel of the sticky scroll story. */
function usePanelOpacity(progress: MotionValue<number>, index: number) {
  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  return useTransform(
    progress,
    index === 0
      ? [0, end, Math.min(1, end + FADE)]
      : index === TOTAL - 1
        ? [Math.max(0, start - FADE), start, 1]
        : [Math.max(0, start - FADE), start, end, Math.min(1, end + FADE)],
    index === 0 ? [1, 1, 0] : index === TOTAL - 1 ? [0, 1, 1] : [0, 1, 1, 0]
  );
}

/** Removes a panel from the tab order and hit-testing once its fade reaches zero. */
function usePanelVisibility(opacity: MotionValue<number>) {
  return useTransform(opacity, (v) => (v <= 0.01 ? "hidden" : "visible"));
}

interface IntroPanelProps {
  progress: MotionValue<number>;
  active: boolean;
}

/** Panel 0 — "Odisha is your world" title card over the coastal artwork. */
function IntroPanel({ progress, active }: IntroPanelProps) {
  const opacity = usePanelOpacity(progress, 0);
  const visibility = usePanelVisibility(opacity);

  return (
    <motion.div
      aria-hidden={!active}
      style={{ opacity, visibility, zIndex: 1, pointerEvents: active ? "auto" : "none" }}
      className="absolute inset-0"
    >
      <img
        src="/images/region-coast.png"
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35"
        draggable={false}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/40 to-midnight/70"
      />

      <div
        aria-hidden
        className="absolute right-10 top-24 hidden flex-col gap-2.5 lg:flex"
      >
        {INTRO_PIN_LABELS.map((pin) => (
          <span
            key={pin}
            className="glass-chip rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold tracking-[0.3em] text-ivory/80"
          >
            {pin}
          </span>
        ))}
      </div>

      <div className="relative flex h-full items-center justify-center px-6">
        <div className="max-w-3xl text-center">
          <Eyebrow index="02" label="The Open World" />
          <h2 className="mt-5 font-display text-5xl font-black leading-[1.0] tracking-tight text-ivory sm:text-7xl">
            ODISHA IS YOUR
            <br />
            <span className="text-gradient-brand">WORLD.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-ivory/70">
            From ocean roads to ancient silhouettes, every destination has a
            story. Take the wheel or explore on foot — your journey leads to
            the heart of InnovateX.
          </p>
          <div className="mt-10 flex justify-center gap-10 sm:gap-14">
            {worldStats.map((stat) => (
              <div key={stat.id}>
                <p className="font-display text-4xl font-black text-ivory sm:text-5xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/50">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10" inert={!active}>
            <PillPrimary onClick={() => navigate("world")}>Start exploring</PillPrimary>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface ChapterPanelProps {
  region: JourneyRegion;
  pin: ZonePin;
  index: number;
  progress: MotionValue<number>;
  active: boolean;
}

/** One full-screen chapter — parallax artwork, ken-burns zoom, glass info card. */
function ChapterPanel({ region, pin, index, progress, active }: ChapterPanelProps) {
  const reduce = useReducedMotion();
  const opacity = usePanelOpacity(progress, index);
  const visibility = usePanelVisibility(opacity);

  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  const from = Math.max(0, start - FADE);
  const to = Math.min(1, end + FADE);

  const parallaxY = useTransform(
    progress,
    [from, to],
    reduce ? ["0%", "0%"] : ["-6%", "6%"]
  );
  const kenBurns = useTransform(
    progress,
    [from, to],
    reduce ? [1.15, 1.15] : [1.15, 1.22]
  );

  return (
    <motion.div
      aria-hidden={!active}
      style={{ opacity, visibility, zIndex: index + 1, pointerEvents: active ? "auto" : "none" }}
      className="absolute inset-0"
    >
      <motion.div className="absolute inset-0 will-change-transform" style={{ y: parallaxY }}>
        <motion.img
          src={region.image}
          alt={`${region.name} — cinematic view of chapter ${region.chapter} in Odisha`}
          className="h-full w-full object-cover will-change-transform"
          style={{ scale: kenBurns }}
          draggable={false}
        />
      </motion.div>

      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/15 to-midnight/55"
      />

      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto w-full max-w-6xl px-6 pb-16 sm:pb-24">
          <div className="glass glass-sheen max-w-md rounded-3xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="glass-chip rounded-full px-3 py-1 font-hud text-[10px] font-semibold tracking-[0.3em] text-cyan-brand">
                {pin.label}
              </span>
              <span className="font-hud text-[10px] font-semibold tracking-[0.3em] text-ivory/45">
                CHAPTER {region.chapter}
              </span>
            </div>
            <h3 className="mt-4 font-display text-3xl font-black tracking-tight text-ivory sm:text-4xl">
              {region.name}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ivory/70">
              {region.description}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * THE JOURNEY — the GTA × Odisha scroll story. A ~520vh section pins a
 * full-screen viewport; scrolling cross-fades from the intro title card
 * through the four chapters (coast → Puri → Bhubaneswar → GIET campus)
 * with per-panel parallax and a chapter progress rail.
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

  const scrollToPanel = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + ((i + 0.5) / TOTAL) * scrollable,
      behavior: "smooth",
    });
  };

  const railItems = [
    { id: "intro", label: "Introduction — Odisha is your world" },
    ...journeyRegions.map((region) => ({
      id: region.id,
      label: `Chapter ${region.chapter} — ${region.name}`,
    })),
  ];

  return (
    <section
      id="world"
      ref={wrapRef}
      aria-label="The open world — Odisha in four chapters"
      className="relative h-[520vh] bg-midnight"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <IntroPanel progress={scrollYProgress} active={active === 0} />
        {journeyRegions.map((region, i) => (
          <ChapterPanel
            key={region.id}
            region={region}
            pin={zonePins[i]}
            index={i + 1}
            progress={scrollYProgress}
            active={active === i + 1}
          />
        ))}

        {/* Chapter progress rail */}
        <div className="absolute right-4 top-1/2 z-30 -translate-y-1/2 sm:right-8">
          <div className="relative flex flex-col items-center gap-7">
            <span
              aria-hidden
              className="absolute bottom-1 left-1/2 top-1 w-px -translate-x-1/2 bg-ivory/15"
            />
            {railItems.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToPanel(i)}
                aria-label={item.label}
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
