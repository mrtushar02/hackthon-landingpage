"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { destinations } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { Eyebrow, Reveal, Section, SectionContainer, TiltCard } from "@/components/home/shared";
import { cn } from "@/lib/utils";

/**
 * YOUR MAP — "Four stops. One journey." A GTA pause-menu style map backdrop
 * with scroll parallax behind a four-stop destination grid; the GIET stop
 * runs taller and carries the InnovateX HQ chip.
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
          <img
            src="/images/map-bg.png"
            alt=""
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
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow index="03" label="Your Map" />
            <h2
              id="map-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              FOUR STOPS.
              <br />
              <span className="text-gradient-brand">ONE JOURNEY.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate("world")}
            className="group inline-flex items-center gap-2 font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/70 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
          >
            <span className="border-b border-ivory/30 pb-1 transition group-hover:border-ivory/70">
              Open world map
            </span>
            <ArrowUpRight
              className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </button>
        </div>

        <div className="mt-14 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.07}>
              <TiltCard className="h-full">
                <article
                  className={cn(
                    "group relative overflow-hidden rounded-3xl border border-ivory/10",
                    item.tall ? "aspect-[4/6.4]" : "aspect-[4/4.6]"
                  )}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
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
                  <span className="glass-chip absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-ivory/70 transition group-hover:text-ivory">
                    <ArrowUpRight className="size-4" aria-hidden />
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
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
