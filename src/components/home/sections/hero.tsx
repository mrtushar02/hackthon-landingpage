"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Gamepad2, Sparkles } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { useSiteState } from "@/lib/live/site-state-context";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { ShatterType } from "@/components/ui/shatter-type";
import { StrokeReveal } from "@/components/ui/stroke-reveal";
import { GradientText } from "@/components/ui/gradient-text";
import { EASE } from "../shared";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.03 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.52, ease: EASE } },
};

const HERO_TITLE_CLASS =
  "hero-title-shadow font-display font-black leading-[0.92] tracking-tight text-ivory";

const HERO_TITLE_STYLE = { fontSize: "clamp(3rem, 7.2vw, 6.75rem)" };

/**
 * The four colours from the React Bits example. White is repeated and placed
 * first — in `flow` mode the first blob is the topmost layer — so ivory stays
 * the primary colour and rose / indigo / violet only drift through as accents.
 */
const WORDMARK_COLORS = [
  "#ffffff",
  "#ffffff",
  "#f43f5e",
  "#ffffff",
  "#6366f1",
  "#ffffff",
  "#a855f7",
  "#ffffff",
];

/**
 * The wordmark markup. Kept as one constant so the outline copy drawn by
 * StrokeReveal and the shards cut by ShatterType are the same nodes.
 */
const HEADLINE = (
  <>
    <GradientText
      className="gradient-text--block"
      colors={WORDMARK_COLORS}
      variant="flow"
      animationSpeed={9}
      scale={2}
      angle={90}
    >
      <span className="block">
        <span className="hero-wordmark-initial">𝙸</span>
        <span className="hero-wordmark-math">NNOVATE</span>
        <span className="hero-wordmark-math hero-wordmark-x">X</span>
      </span>
    </GradientText>
    <span className="text-gradient-pink-blue block">6.0</span>
  </>
);

/**
 * Cinematic hero — the full-viewport frame-sequence background lives in
 * Shell and is driven by document scroll position. This section only adds
 * the graded overlays, content motion, and the shatter-glass headline.
 */
export function Hero() {
  const { state } = useSiteState();
  const sc = state?.config.siteContent ?? DEFAULT_SITE_CONTENT;
  const heroCopy = sc.hero;
  const registrationOpen = state?.config.registrationOpen ?? eventConfig.registrationOpen;
  const bannerActive = state?.config.bannerActive ?? false;
  const bannerText = state?.config.bannerText ?? "";
  const dynamicHeadline = (
    <>
      <GradientText
        className="gradient-text--block"
        colors={WORDMARK_COLORS}
        variant="flow"
        animationSpeed={9}
        scale={2}
        angle={90}
      >
        <span className="block">
          {heroCopy.titlePrefix === "INNOVATE" ? (
            <>
              <span className="hero-wordmark-initial">𝙸</span>
              <span className="hero-wordmark-math">NNOVATE</span>
            </>
          ) : (
            <span className="hero-wordmark-math">{heroCopy.titlePrefix}</span>
          )}
          <span className="hero-wordmark-math hero-wordmark-x">{heroCopy.titleAccent}</span>
        </span>
      </GradientText>
      <span className="text-gradient-pink-blue block">{heroCopy.version}</span>
    </>
  );
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], reduce ? [1, 1] : [1, 0.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);

  return (
    <section
      ref={ref}
      aria-label="INNOVATEX 6.0 — open world hackathon"
      className="vignette relative flex min-h-screen flex-col overflow-hidden"
    >
      {/* Cinematic grade over the persistent Shell video. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-midnight/60 via-midnight/10 to-midnight/75"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-midnight/50 via-transparent to-midnight/25"
      />

      {/* Content */}
      <motion.div
        className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pb-20 pt-20 sm:pb-24 sm:pt-24"
        style={{ opacity: contentOpacity, y: contentY }}
      >
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-3xl"
        >
          <motion.div variants={item} className="flex flex-wrap items-center gap-2.5">
            <span className="section-pill inline-flex items-center gap-2.5">
              <img
                src="/images/giet-logo.png"
                alt="GIET Bhubaneswar crest"
                className="size-5 shrink-0 rounded-full bg-white/95 object-contain p-[1.5px] shadow-sm"
                draggable={false}
              />
              <span>{heroCopy.locationBadge}</span>
            </span>
            {bannerActive && bannerText ? (
              <span
                role="status"
                className="glass-chip inline-flex items-center gap-1.5 rounded-full border-sunset-orange/45 px-3.5 py-1.5 font-hud text-[10px] font-semibold tracking-[0.2em] text-sunset-orange uppercase"
              >
                <Sparkles className="size-3.5" aria-hidden />
                {bannerText}
              </span>
            ) : null}
          </motion.div>

          <motion.div variants={item} className="mt-4">
            <h1 className="sr-only">
              {heroCopy.titlePrefix}{heroCopy.titleAccent} {heroCopy.version} — {heroCopy.locationBadge}
            </h1>
            <ShatterType
              shardCount={16}
              className={HERO_TITLE_CLASS}
              textClassName={HERO_TITLE_CLASS}
              textStyle={HERO_TITLE_STYLE}
              bleedX="0.5em"
              bleedY="0.2em"
              intro={false}
            >
              <StrokeReveal
                strokeColor="#ff9b58"
                strokeWidth={1.6}
                drawDuration={1.1}
                fillDelay={0.15}
                stagger={0.05}
                ease="power2.out"
                trigger="mount"
                fillMode="wipe"
                wipeFrom="left"
                delay={0.35}
              >
                {dynamicHeadline}
              </StrokeReveal>
            </ShatterType>
          </motion.div>

          <motion.p
            variants={item}
            className="mt-5 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg"
          >
            {heroCopy.description}
          </motion.p>

          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate("world")}
              className="group inline-flex items-center gap-2.5 rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
            >
              <Gamepad2 className="size-[18px] transition group-hover:scale-110" aria-hidden />
              {heroCopy.primaryCta}
            </button>
            <button
              type="button"
              onClick={() => navigate("register")}
              className="glass-chip inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-ivory transition hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
            >
              {registrationOpen ? heroCopy.secondaryCtaOpen : heroCopy.secondaryCtaClosed}
            </button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom chrome: scroll cue */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex items-end justify-end px-6 pb-6 sm:px-10">
        <div
          className="hidden flex-col items-center gap-2 sm:flex"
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
