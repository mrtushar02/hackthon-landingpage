"use client";

import { MapPin } from "lucide-react";
import { schedule } from "@/lib/content/event-data";
import { Reveal, Section, SectionContainer, SectionHeader } from "../shared";

function TbaChip() {
  return (
    <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/55">
      TBA
    </span>
  );
}

/**
 * TIMELINE — five phases on a subtle rail: horizontal on desktop,
 * vertical on mobile. TBA chips until organizers publish timings.
 */
export function Schedule() {
  return (
    <Section id="schedule" labelledBy="schedule-title">
      <div
        aria-hidden
        className="ambient-orb left-[-8%] bottom-[10%] h-[360px] w-[360px] bg-electric-purple/30"
      />

      <SectionContainer>
        <SectionHeader
          id="schedule-title"
          pill="Timeline"
          title={
            <>
              The run of <span className="text-gradient-brand">show</span>
            </>
          }
          description="Five phases from check-in to the awards stage. Official timings will be announced by organizers."
        />

        <ol className="relative mt-16 grid gap-10 lg:grid-cols-5 lg:gap-4">
          {/* Desktop connector line through the phase dots */}
          <span
            aria-hidden
            className="absolute left-0 right-0 top-[5px] hidden h-px bg-ivory/12 lg:block"
          />

          {schedule.map((phase, i) => (
            <li
              key={phase.id}
              className="relative pl-9 lg:pl-0"
            >
              {/* Mobile connector */}
              {i < schedule.length - 1 && (
                <span
                  aria-hidden
                  className="absolute left-[5px] top-6 -bottom-10 w-px bg-ivory/12 lg:hidden"
                />
              )}

              <Reveal delay={i * 0.08}>
                <div className="flex items-center gap-3.5 lg:mb-5">
                  <span
                    aria-hidden
                    className="relative z-10 block size-[11px] shrink-0 rounded-full border border-ivory/40 bg-navy"
                  />
                  <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.35em] text-cyan-brand">
                    Phase {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="glass rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold tracking-tight text-ivory">
                      {phase.activity}
                    </h3>
                    {phase.status === "TBA" && <TbaChip />}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/60">
                    {phase.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-hud text-xs uppercase tracking-[0.16em] text-ivory/45">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" aria-hidden />
                      {phase.location}
                    </span>
                    <span>
                      {phase.day}
                      {phase.startTime !== "TBA" && phase.endTime !== "TBA"
                        ? ` · ${phase.startTime}–${phase.endTime}`
                        : ""}
                    </span>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-10">
          <p className="text-center font-hud text-xs uppercase tracking-[0.24em] text-ivory/40">
            Official timings will be announced by organizers
          </p>
        </Reveal>
      </SectionContainer>
    </Section>
  );
}
