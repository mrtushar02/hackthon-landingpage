"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { navigate } from "@/lib/router";
import { Reveal } from "../shared";

/**
 * FINAL CTA — full-width cinematic panel over the GIET campus artwork
 * with scroll parallax, closing the page before the footer.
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
      className="relative overflow-hidden px-6 py-28 sm:py-36"
    >
      {/* Parallax backdrop */}
      <motion.div aria-hidden className="absolute inset-[-12%]" style={{ y: bgY }}>
        <img
          src="/images/region-campus.png"
          alt=""
          className="h-full w-full scale-[1.12] object-cover"
          draggable={false}
        />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/55 to-midnight"
      />

      <Reveal className="relative z-10 mx-auto max-w-2xl">
        <div className="glass glass-sheen rounded-[2rem] p-8 text-center sm:p-12">
          <span className="section-pill">Final Stop</span>
          <h2
            id="final-cta-title"
            className="hero-title-shadow mt-6 font-display text-3xl font-black leading-[1.05] tracking-tight text-ivory sm:text-5xl"
          >
            Your journey ends at the{" "}
            <span className="text-gradient-pink-blue">GIET Innovation Campus</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ivory/70">
            Register your team, pick a track and be there when the frontier opens.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate("register")}
              className="rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
            >
              Register now
            </button>
            <button
              type="button"
              onClick={() => navigate("world")}
              className="glass-chip inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-ivory transition hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
            >
              <Gamepad2 className="size-4" aria-hidden />
              Enter the open world
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
