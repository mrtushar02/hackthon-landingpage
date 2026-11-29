"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { ShatterType } from "@/components/ui/shatter-type";
import { EASE } from "../shared";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

const HERO_TITLE_CLASS =
  "hero-title-shadow font-display font-black leading-[0.92] tracking-tight text-ivory";

/**
 * Cinematic hero — full-bleed coastal dusk artwork with a slow Ken-Burns
 * drift and scroll parallax into the page background. The INNOVATEX 6.0
 * headline is cut into liquid-glass shards (ShatterType): it assembles on
 * load, cracks under the cursor and shatters on click.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "20%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.02, 1.08]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);

  return (
    <section
      ref={ref}
      aria-label="INNOVATEX 6.0 — open world hackathon"
      className="vignette relative flex min-h-screen flex-col overflow-hidden"
    >
      {/* Parallax backdrop */}
      <motion.div aria-hidden className="absolute inset-0" style={{ y: bgY, scale: bgScale }}>
        <img
          src="/images/hero-bg.png"
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
        />
      </motion.div>

      {/* Cinematic grade: blend top and bottom into the page background */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/15 to-midnight"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-midnight/70 via-transparent to-midnight/30"
      />

      {/* Floating liquid-glass shards — ambient 3D dressing */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] hidden md:block">
        <motion.span
          className="glass-chip absolute right-[11%] top-[24%] block h-10 w-16 rotate-12 rounded-2xl opacity-40"
          animate={reduce ? undefined : { y: [0, -16, 0], rotate: [12, 20, 12] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.span
          className="glass-chip absolute right-[21%] top-[52%] block h-14 w-9 -rotate-6 rounded-2xl opacity-30"
          animate={reduce ? undefined : { y: [0, 12, 0], rotate: [-6, -15, -6] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
        />
        <motion.span
          className="glass-chip absolute right-[7%] top-[68%] block size-8 rotate-45 rounded-xl opacity-35"
          animate={reduce ? undefined : { y: [0, -10, 0], rotate: [45, 58, 45] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        />
        <motion.span
          className="glass-chip absolute right-[30%] top-[76%] block h-8 w-12 -rotate-3 rounded-xl opacity-25"
          animate={reduce ? undefined : { y: [0, 10, 0], rotate: [-3, -10, -3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pb-40 pt-32 sm:pb-44"
        style={{ opacity: contentOpacity, y: contentY }}
      >
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-3xl"
        >
          <motion.div variants={item}>
            <span className="section-pill">GIET · Baniatangi · Odisha</span>
          </motion.div>

          <motion.div variants={item} className="mt-6">
            <h1 className="sr-only">InnovateX 6.0 — the open world hackathon at GIET, Baniatangi, Odisha</h1>
            <ShatterType
              shardCount={12}
              className={HERO_TITLE_CLASS}
              textClassName={HERO_TITLE_CLASS}
              textStyle={{ fontSize: "clamp(3.5rem, 9vw, 8rem)" }}
            >
              <span className="block">INNOVATEX</span>
              <span className="text-gradient-pink-blue block">6.0</span>
            </ShatterType>
          </motion.div>

          <motion.p
            variants={item}
            className="mt-7 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg"
          >
            {eventConfig.description}
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate("world")}
              className="group inline-flex items-center gap-2.5 rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
            >
              <Gamepad2 className="size-[18px] transition group-hover:scale-110" aria-hidden />
              Enter the open world
            </button>
            <button
              type="button"
              onClick={() => navigate("register")}
              className="glass-chip inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-ivory transition hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
            >
              Register now
            </button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom chrome: scroll cue */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end px-6 pb-7 sm:px-10">
        <div
          className="mx-auto flex flex-col items-center gap-3 sm:mx-0 sm:items-start"
          aria-hidden
        >
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.45em] text-ivory/55">
            Scroll
          </span>
          <motion.span
            className="block h-12 w-px origin-top bg-gradient-to-b from-ivory/50 via-ivory/25 to-transparent"
            animate={reduce ? undefined : { scaleY: [0.5, 1, 0.5], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </div>
    </section>
  );
}
