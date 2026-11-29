"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Code2,
  Flag,
  MapPin,
  PartyPopper,
  Ticket,
  Trophy,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { eventConfig, schedule } from "@/lib/content/event-data";
import { Eyebrow, Section, SectionBackdrop, SectionContainer, SlideIn, useScrollDrawn } from "../shared";
import { cn } from "@/lib/utils";

/** Phase icon per run-of-show row (matches the official six-phase format). */
const PHASE_ICONS: LucideIcon[] = [Ticket, WandSparkles, Flag, Code2, PartyPopper, Trophy];

/**
 * 02 / THE RUN OF SHOW — "Six phases. One weekend."
 * Mission-timeline: a sunset spine draws itself as you scroll while phase
 * cards zig-zag in from the left and right, each stamped with a ghost
 * phase number, exact time and a phase icon.
 */
export function RunOfShow() {
  const lineRef = useRef<HTMLDivElement>(null);
  const draw = useScrollDrawn(lineRef);

  return (
    <Section id="schedule" labelledBy="schedule-title" className="overflow-hidden">
      <SectionBackdrop src="/images/region-bhubaneswar.webp" opacity={0.16} />

      <SectionContainer className="relative z-10">
        {/* Header */}
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <SlideIn direction="left" className="lg:col-span-8">
            <Eyebrow index="02" label="The Run of Show" />
            <h2
              id="schedule-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              SIX PHASES.
              <br />
              <span className="text-gradient-brand">ONE WEEKEND.</span>
            </h2>
          </SlideIn>
          <SlideIn direction="right" delay={0.1} className="lg:col-span-4">
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
                {eventConfig.dates}
              </span>
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
                {eventConfig.mode} · {eventConfig.venue}
              </span>
            </div>
          </SlideIn>
        </div>

        {/* Timeline */}
        <div ref={lineRef} className="relative mt-14">
          {/* Spine — drawn by scroll progress */}
          <div aria-hidden className="absolute inset-y-0 left-4 w-px bg-ivory/10 sm:left-1/2">
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-gta-orange via-neon-pink to-electric-purple"
              style={{ scaleY: draw }}
            />
          </div>

          <ol className="space-y-7">
            {schedule.map((item, i) => {
              const Icon = PHASE_ICONS[i % PHASE_ICONS.length];
              const fromLeft = i % 2 === 0;
              return (
                <li key={item.id} className="relative">
                  {/* Node on the spine */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-8 z-10 size-3 -translate-x-1/2 rounded-full border-2 border-midnight",
                      item.status === "LIVE"
                        ? "animate-pulse-soft bg-[#7ef29d]"
                        : "bg-gradient-to-br from-sunset-orange to-neon-pink",
                      "left-4 sm:left-1/2"
                    )}
                  />
                  <div
                    className={cn(
                      "pl-12 sm:w-[calc(50%-2.75rem)] sm:pl-0",
                      fromLeft ? "sm:mr-auto" : "sm:ml-auto"
                    )}
                  >
                    <SlideIn
                      direction={fromLeft ? "left" : "right"}
                      delay={0.05}
                      tilt={fromLeft ? -1 : 1}
                    >
                      <article
                        className={cn(
                          "glass relative overflow-hidden rounded-3xl p-5 sm:p-6",
                          item.status === "LIVE" && "glass-lg glass-sheen"
                        )}
                      >
                        {/* Ghost phase number */}
                        <span
                          aria-hidden
                          className={cn(
                            "num-outline pointer-events-none absolute -top-2 font-display text-6xl font-black",
                            fromLeft ? "right-3" : "left-3"
                          )}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className="glass-chip flex size-9 items-center justify-center rounded-xl"
                            style={{ color: item.status === "LIVE" ? "#7ef29d" : "#ff9b58" }}
                          >
                            <Icon className="size-4" aria-hidden />
                          </span>
                          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/45">
                            PHASE {String(i + 1).padStart(2, "0")}
                          </span>
                          {item.status === "LIVE" && (
                            <span className="inline-flex items-center gap-1.5 font-hud text-[10px] font-semibold tracking-[0.22em] text-[#7ef29d]">
                              <span
                                className="size-1.5 animate-pulse-soft rounded-full bg-[#7ef29d]"
                                aria-hidden
                              />
                              LIVE
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-ivory sm:text-xl">
                          {item.activity}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ivory/60">
                          {item.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ivory/10 pt-4 font-hud text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/50">
                          <span className="inline-flex items-center gap-1.5 text-ivory/70">
                            <Clock className="size-3.5" aria-hidden />
                            {item.day}
                            {item.startTime !== "—" && ` · ${item.startTime}`}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="size-3.5" aria-hidden />
                            {item.location}
                          </span>
                        </div>
                      </article>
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
