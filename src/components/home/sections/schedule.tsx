"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { schedule } from "@/lib/content/event-data";
import { Eyebrow, Section, SectionBackdrop, SectionContainer, SlideIn, useScrollDrawn } from "../shared";
import { cn } from "@/lib/utils";

/**
 * RUN OF SHOW — "Six phases. One weekend."
 * A vertical mission-timeline: the sunset spine draws itself as you
 * scroll, and phase cards alternate left / right along the line. The
 * coastal-highway photograph drifts faintly behind everything.
 */
export function Schedule() {
  const lineRef = useRef<HTMLDivElement>(null);
  const draw = useScrollDrawn(lineRef);

  return (
    <Section id="schedule" labelledBy="schedule-title" className="overflow-hidden">
      <SectionBackdrop src="/images/region-coast.webp" opacity={0.18} />

      <SectionContainer className="relative z-10">
        <SlideIn direction="up">
          <Eyebrow index="07" label="The Run of Show" />
          <h2
            id="schedule-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            SIX PHASES.
            <br />
            <span className="text-gradient-brand">ONE WEEKEND.</span>
          </h2>
        </SlideIn>

        {/* Timeline */}
        <div ref={lineRef} className="relative mt-14">
          {/* Spine — drawn by scroll progress */}
          <div aria-hidden className="absolute inset-y-0 left-4 w-px bg-ivory/10 sm:left-1/2">
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-gta-orange via-neon-pink to-electric-purple"
              style={{ scaleY: draw }}
            />
          </div>

          <ol className="space-y-6">
            {schedule.map((item, i) => {
              const fromLeft = i % 2 === 0;
              return (
                <li key={item.id} className="relative">
                  {/* Node on the spine */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-7 z-10 size-3 -translate-x-1/2 rounded-full border-2 border-midnight",
                      item.status === "LIVE"
                        ? "animate-pulse-soft bg-[#7ef29d]"
                        : "bg-gradient-to-br from-sunset-orange to-neon-pink",
                      "left-4 sm:left-1/2"
                    )}
                  />
                  <div
                    className={cn(
                      "pl-12 sm:w-[calc(50%-2.5rem)] sm:pl-0",
                      fromLeft ? "sm:mr-auto" : "sm:ml-auto"
                    )}
                  >
                    <SlideIn
                      direction={fromLeft ? "left" : "right"}
                      delay={0.05}
                      tilt={fromLeft ? -0.8 : 0.8}
                    >
                      <div
                        className={cn(
                          "glass rounded-2xl p-5",
                          item.status === "LIVE" && "glass-lg"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="glass-chip rounded-full px-3 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/70">
                            {item.day}
                          </span>
                          {item.status === "LIVE" && (
                            <span className="inline-flex items-center gap-1.5 font-hud text-[10px] tracking-[0.2em] text-[#7ef29d]">
                              <span
                                className="size-1.5 animate-pulse-soft rounded-full bg-[#7ef29d]"
                                aria-hidden
                              />
                              LIVE
                            </span>
                          )}
                        </div>
                        <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-ivory">
                          {item.activity}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ivory/60">
                          {item.description}
                        </p>
                        <div className="mt-4 font-hud text-[10px] uppercase tracking-[0.22em] text-ivory/40">
                          {item.location}
                        </div>
                      </div>
                    </SlideIn>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </SectionContainer>
    </Section>
  );
}
