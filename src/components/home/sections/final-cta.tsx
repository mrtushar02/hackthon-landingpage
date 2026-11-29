"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { navigate } from "@/lib/router";
import { PillGlass, PillPrimary, Reveal } from "../shared";

/**
 * FINAL CTA — full-width cinematic panel over the Puri artwork with
 * scroll parallax, closing the page before the footer.
 */
export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-9%", "9%"]);

  return (
    <section
      ref={ref}
      aria-labelledby="final-cta-title"
      className="relative overflow-hidden"
    >
      {/* Parallax backdrop */}
      <motion.div aria-hidden className="absolute inset-[-12%]" style={{ y: bgY }}>
        <img
          src="/images/region-puri.png"
          alt=""
          className="h-full w-full scale-[1.12] object-cover"
          draggable={false}
        />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/60 to-midnight"
      />

      <Reveal className="relative z-10 mx-auto max-w-3xl px-6 py-28 text-center sm:py-36">
        <p className="font-hud text-[11px] font-semibold uppercase tracking-[0.42em] text-ivory/55">
          YOUR STORY STARTS HERE
        </p>
        <h2
          id="final-cta-title"
          className="mt-6 font-display text-5xl font-black leading-[1.02] tracking-tight text-ivory sm:text-7xl"
        >
          READY TO
          <br />
          <span className="text-gradient-pink-blue">MAKE HISTORY?</span>
        </h2>
        <p className="mt-6 text-base text-ivory/65">
          Step into the world of InnovateX 6.0.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <PillPrimary onClick={() => navigate("register")}>Register now</PillPrimary>
          <PillGlass onClick={() => navigate("world")}>Explore first</PillGlass>
        </div>
      </Reveal>
    </section>
  );
}
