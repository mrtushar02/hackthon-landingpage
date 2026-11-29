"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Gamepad2 } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { EASE } from "../shared";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

/**
 * Cinematic hero — full-bleed coastal dusk artwork with a slow Ken-Burns
 * drift and scroll parallax into the page background. No character art.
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
      aria-label="INNOVATEX 6.0 — the next frontier"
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

          <motion.h1
            variants={item}
            className="hero-title-shadow mt-6 font-display font-black leading-[0.92] tracking-tight text-ivory"
            style={{ fontSize: "clamp(3.5rem, 9vw, 8rem)" }}
          >
            INNOVATEX
            <span className="flex flex-wrap items-baseline gap-x-6">
              <span className="text-gradient-pink-blue">6.0</span>
              <span className="font-script text-2xl font-semibold normal-case tracking-normal text-ivory/90 [-rotate-2] sm:text-4xl">
                The Next Frontier
              </span>
            </span>
          </motion.h1>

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

      {/* Bottom chrome: scroll cue + explore panel */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between px-6 pb-7 sm:px-10">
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

        <button
          type="button"
          onClick={() => navigate("world")}
          className="glass glass-sheen group hidden items-center gap-5 rounded-2xl p-4 pr-5 text-left transition hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50 sm:flex"
          aria-label="Explore the six districts of the open world — Puri, Bhubaneswar and GIET"
        >
          <span>
            <span className="block font-hud text-[10px] font-semibold uppercase tracking-[0.4em] text-cyan-brand">
              Explore
            </span>
            <span className="mt-1.5 block text-sm font-medium text-ivory/85">
              6 districts · Puri · Bhubaneswar · GIET
            </span>
          </span>
          <ArrowUpRight
            className="size-4 text-ivory/60 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ivory"
            aria-hidden
          />
        </button>
      </div>
    </section>
  );
}
