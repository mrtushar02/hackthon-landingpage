"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { destinations } from "@/lib/content/event-data";
import { Eyebrow, Section, SectionContainer, SlideIn, TiltCard } from "@/components/home/shared";
import { cn } from "@/lib/utils";

const ROUTE_STOPS = ["COAST", "PURI", "OLD TOWN", "GIET HQ"];

/**
 * YOUR MAP — "Four stops. One journey."
 * GTA pause-menu map backdrop with scroll parallax. Destination cards
 * fly in alternately from the left and right; a route strip traces the
 * drive from the coast to InnovateX HQ.
 */
export function MapSection() {
  const backdropRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: backdropRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-50, 50]);

  return (
    <Section id="map" labelledBy="map-title" className="overflow-hidden bg-dusk/40">
      <div ref={backdropRef} aria-hidden className="absolute inset-0 overflow-hidden">
        <motion.div className="absolute -inset-14 will-change-transform" style={{ y }}>
          { }
          <img
            src="/images/map-bg.webp"
            alt=""
            decoding="async"
            className="h-full w-full object-cover opacity-25"
            draggable={false}
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/40 to-midnight" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(120% 100% at 50% 30%, transparent 40%, rgba(7,8,17,0.85) 100%)",
          }}
        />
      </div>

      <SectionContainer className="relative z-10">
        <SlideIn direction="left">
          <Eyebrow index="03" label="Your Map" />
          <h2
            id="map-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            FOUR STOPS.
            <br />
            <span className="text-gradient-brand">ONE JOURNEY.</span>
          </h2>
        </SlideIn>

        {/* Route strip — the drive to HQ */}
        <SlideIn direction="right" delay={0.1}>
          <div className="mt-8 flex flex-wrap items-center gap-2.5" aria-hidden>
            {ROUTE_STOPS.map((stop, i) => (
              <span key={stop} className="flex items-center gap-2.5">
                <span className="glass-chip rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold tracking-[0.26em] text-ivory/75">
                  {stop}
                </span>
                {i < ROUTE_STOPS.length - 1 && (
                  <span className="h-px w-6 bg-gradient-to-r from-gta-orange/70 to-neon-pink/70" />
                )}
              </span>
            ))}
          </div>
        </SlideIn>

        <div className="mt-10 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((item, i) => (
            <SlideIn
              key={item.id}
              direction={i % 2 === 0 ? "left" : "right"}
              delay={0.08 * i}
              tilt={i % 2 === 0 ? -1.6 : 1.6}
            >
              <TiltCard max={9}>
                <article
                  className={cn(
                    "group relative overflow-hidden rounded-3xl border border-ivory/10",
                    item.tall ? "aspect-[4/6.4]" : "aspect-[4/4.6]"
                  )}
                >
                  { }
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/15 to-midnight/30"
                  />
                  <span
                    aria-hidden
                    className="num-outline absolute left-4 top-4 font-display text-4xl font-black"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    {item.tall && (
                      <span className="glass-chip mb-3 inline-flex rounded-full px-2.5 py-1 font-hud text-[9px] font-semibold tracking-[0.24em] text-gta-pink">
                        INNOVATEX HQ
                      </span>
                    )}
                    <p className="font-display text-lg font-black uppercase tracking-tight text-ivory">
                      {item.name}
                    </p>
                    <p className="mt-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/55">
                      {item.line}
                    </p>
                  </div>
                </article>
              </TiltCard>
            </SlideIn>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
