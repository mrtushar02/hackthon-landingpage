"use client";

import { useRef, type MouseEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ChevronDown, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { scrollToSection, toTitleCase } from "../shared";

/** Small blurred light particles drifting over the hero (CSS only). */
const PARTICLES = [
  { left: "8%", top: "30%", size: 5, color: "#f044a8", delay: 0, duration: "7s" },
  { left: "22%", top: "64%", size: 3, color: "#42c9de", delay: 1.2, duration: "9s" },
  { left: "47%", top: "16%", size: 4, color: "#923df2", delay: 2.1, duration: "8s" },
  { left: "63%", top: "42%", size: 3, color: "#ff9b58", delay: 0.6, duration: "10s" },
  { left: "78%", top: "24%", size: 6, color: "#f044a8", delay: 3, duration: "7.5s" },
  { left: "88%", top: "58%", size: 3, color: "#42c9de", delay: 1.8, duration: "9.5s" },
  { left: "36%", top: "80%", size: 4, color: "#2189ff", delay: 2.6, duration: "8.5s" },
];

export function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  // Slow parallax on the background (scroll driven).
  const bgY = useTransform(scrollY, [0, 900], [0, 160]);
  const glowY = useTransform(scrollY, [0, 900], [0, -120]);

  // Subtle mouse parallax on the protagonist (spring smoothed).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 55, damping: 18 });
  const py = useSpring(my, { stiffness: 55, damping: 18 });

  const onMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 18);
    my.set(((e.clientY - rect.top) / rect.height - 0.5) * 10);
  };
  const onMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-title"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="relative flex min-h-[92vh] items-end overflow-hidden scroll-mt-24"
    >
      {/* Background layers */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <motion.img
          src="/images/hero-bg.png"
          alt=""
          style={{ y: bgY }}
          className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/55 to-midnight/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight/85 via-midnight/25 to-midnight/55" />
        <motion.div
          style={{ y: glowY }}
          className="absolute -top-48 right-[-12%] h-[60vh] w-[55vw] rounded-full bg-electric-purple/35 blur-[140px]"
        />
        <motion.div
          style={{ y: glowY }}
          className="absolute bottom-[-20%] left-[4%] h-[50vh] w-[45vw] rounded-full bg-neon-pink/20 blur-[160px]"
        />
        <div className="absolute inset-x-0 bottom-[-30%] left-1/2 h-[45vh] w-[80vw] -translate-x-1/2 rounded-full bg-sunset-orange/10 blur-[160px]" />
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full opacity-70 blur-[1.5px] animate-float"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: p.duration,
            }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-midnight to-transparent" />
      </div>

      {/* Composition */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-end gap-4 px-4 pb-24 pt-28 sm:px-6 md:grid-cols-12 md:gap-6 md:pb-24 lg:gap-8 lg:px-8">
        {/* Protagonist — above the copy on mobile, left column from md up */}
        <div className="pointer-events-none relative col-span-1 flex h-[32vh] items-end justify-center sm:h-[38vh] md:col-span-5 md:h-auto md:block">
          <motion.div
            style={{ x: px, y: py }}
            className="flex h-full items-end justify-center md:absolute md:inset-x-0 md:bottom-0 md:h-auto md:justify-center lg:justify-start"
          >
            <img
              src="/brand/protagonist.png"
              alt={`${eventConfig.name} protagonist wearing a Sambalpuri gamucha, ready to explore the open world`}
              className="h-full w-auto max-w-[80vw] select-none object-contain object-bottom drop-shadow-[0_30px_50px_rgba(0,0,0,0.7)] animate-float md:h-[62vh] md:max-w-none lg:h-[70vh]"
              draggable={false}
            />
          </motion.div>
        </div>

        {/* Headline */}
        <motion.div
          className="relative z-10 col-span-1 md:col-span-7"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-neon-pink/40 bg-neon-pink/10 px-3 py-1 font-hud text-[11px] font-semibold uppercase tracking-[0.28em] text-neon-pink backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-pink opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-neon-pink" />
              </span>
              Open World Experience
            </span>
            <span className="hidden h-px w-10 bg-gradient-to-r from-neon-pink/70 to-transparent sm:block" aria-hidden />
            <span className="font-hud text-[11px] uppercase tracking-[0.35em] text-ivory/55">
              {eventConfig.campaign}
            </span>
          </div>

          <h1
            id="hero-title"
            className="mt-5 font-display font-black leading-[0.86] tracking-tight text-ivory hero-title-shadow text-[clamp(3rem,8.5vw,7.25rem)]"
          >
            <span className="block">{eventConfig.name}</span>
            <span className="mt-1 flex flex-wrap items-end gap-x-5 gap-y-2">
              <span className="text-gradient-pink-blue [filter:drop-shadow(0_0_28px_rgba(240,68,168,0.35))] [text-shadow:none]">
                {eventConfig.edition}
              </span>
              <span
                className="font-script -rotate-2 pb-2 text-[clamp(1.6rem,4vw,3.25rem)] font-semibold leading-none text-neon-pink [text-shadow:none] [filter:drop-shadow(0_0_18px_rgba(240,68,168,0.45))]"
              >
                {toTitleCase(eventConfig.tagline)}
              </span>
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
            {eventConfig.description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Button
              size="lg"
              onClick={() => navigate("world")}
              className="group h-12 rounded-xl bg-gradient-to-r from-neon-pink via-[#c43bd6] to-electric-purple px-7 font-hud text-sm font-bold uppercase tracking-[0.22em] text-white glow-pink transition hover:scale-[1.02] hover:from-neon-pink hover:to-electric-purple"
            >
              Explore Open World
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("register")}
              className="h-12 rounded-xl border-ivory/35 bg-midnight/40 px-7 font-hud text-sm font-bold uppercase tracking-[0.22em] text-ivory backdrop-blur transition hover:border-ivory/70 hover:bg-ivory/10 hover:text-ivory dark:border-ivory/35 dark:bg-midnight/40 dark:hover:bg-ivory/10"
            >
              Register Now
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Floating open-world chip */}
      <button
        type="button"
        onClick={() => navigate("world")}
        className="absolute bottom-6 right-4 z-20 inline-flex items-center gap-2 rounded-full glass-chip px-4 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-brand transition hover:border-cyan-brand/60 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-brand/60 sm:right-6 lg:right-8 animate-float"
        aria-label="Enter the open world"
      >
        <Gamepad2 className="size-4" />
        Open World — Enter the map
      </button>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={() => scrollToSection("welcome")}
        aria-label="Scroll to the welcome section"
        className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 font-hud text-[10px] uppercase tracking-[0.35em] text-ivory/50 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60 md:flex"
      >
        Scroll
        <ChevronDown className="size-4 animate-bounce" />
      </button>
    </section>
  );
}
