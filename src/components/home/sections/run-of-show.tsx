"use client";

import { useMemo, useRef, useState } from "react";
import {
  Clock,
  Code2,
  Flag,
  MapPin,
  PartyPopper,
  Ticket,
  Trophy,
  Volume2,
  VolumeX,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { schedule as defaultSchedule } from "@/lib/content/event-data";
import { useSiteState } from "@/lib/live/site-state-context";
import { Eyebrow, Section, SectionContainer, SlideIn } from "../shared";
import { RoadTrack, useRoadProgress } from "./run-of-show-road";
import { roadAudio } from "@/lib/road-audio";
import { cn } from "@/lib/utils";

/** Phase icon per run-of-show row (matches the official six-phase format). */
const PHASE_ICONS: LucideIcon[] = [Ticket, WandSparkles, Flag, Code2, PartyPopper, Trophy];

/**
 * 02 / THE RUN OF SHOW — "Six phases. One weekend."
 * A sunset highway draws itself as you scroll: the Mustang swings in from
 * the right at phase 1, runs the lane past every phase card with exhaust
 * rolling off the tail, then cuts left as the section closes at phase 6.
 */
export function RunOfShow() {
  const { state } = useSiteState();
  const schedule = state?.config.schedule ?? defaultSchedule;
  const lineRef = useRef<HTMLDivElement>(null);
  const progress = useRoadProgress(lineRef);
  const [soundOn, setSoundOn] = useState(true);
  const liveFlags = useMemo(
    () => schedule.map((item) => item.status === "LIVE"),
    [schedule]
  );

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    roadAudio.start();
    roadAudio.setMuted(!next);
  };

  return (
    <Section id="schedule" labelledBy="schedule-title" className="overflow-hidden">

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
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                className="glass-chip inline-flex items-center gap-2 rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/80 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
              >
                {soundOn ? (
                  <Volume2 className="size-3.5 text-gta-pink" aria-hidden />
                ) : (
                  <VolumeX className="size-3.5 text-ivory/50" aria-hidden />
                )}
                {soundOn ? "Engine sound on" : "Engine sound off"}
              </button>
            </div>
          </SlideIn>
        </div>

        {/* Timeline */}
        <div ref={lineRef} className="relative mt-14">
          {/* The road is drawn by scroll and the Mustang drives it */}
          <RoadTrack targetRef={lineRef} progress={progress} liveFlags={liveFlags} />

          <ol className="relative z-10 space-y-7 pb-28 pt-24">
            {schedule.map((item, i) => {
              const Icon = PHASE_ICONS[i % PHASE_ICONS.length];
              const fromLeft = i % 2 === 0;
              return (
                <li key={item.id} className="relative">
                  <div
                    className={cn(
                      "pl-12 sm:w-[calc(50%-3.25rem)] sm:pl-0",
                      fromLeft ? "sm:mr-auto" : "sm:ml-auto"
                    )}
                  >
                    <SlideIn
                      direction={fromLeft ? "left" : "right"}
                      delay={0.05}
                      tilt={fromLeft ? -1 : 1}
                    >
                      {/* From Uiverse.io by dylanharriscameron - https://uiverse.io/dylanharriscameron/stupid-mole-90
                          MIT License, Copyright (c) dylanharriscameron (Dylan) */}
                      <article
                        className={cn(
                          "glass uiverse-mole-card relative overflow-hidden rounded-3xl p-5 sm:p-6",
                          item.status === "LIVE" && "glass-lg glass-sheen"
                        )}
                      >
                        <div className="uiverse-mole-bg" aria-hidden="true" />
                        <div className="uiverse-mole-blob" aria-hidden="true" />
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
                          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/80">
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
                        <p className="mt-2 text-sm leading-relaxed text-ivory/80">
                          {item.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ivory/10 pt-4 font-hud text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/80">
                          <span className="inline-flex items-center gap-1.5 text-ivory/85">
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
