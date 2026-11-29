"use client";

import { schedule } from "@/lib/content/event-data";
import { Eyebrow, Reveal, Section, SectionContainer } from "../shared";

/**
 * RUN OF SHOW — six phase cards in an asymmetric glass grid;
 * LIVE status gets a soft pulse dot, scheduled rows stay quiet.
 */
export function Schedule() {
  return (
    <Section id="schedule" labelledBy="schedule-title">
      <SectionContainer>
        <Reveal>
          <Eyebrow index="07" label="The Run of Show" />
          <h2
            id="schedule-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            SIX PHASES.
            <br />
            <span className="text-gradient-brand">ONE WEEKEND.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/65">
            From registration to the winners&apos; stage — the road through InnovateX 6.0.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {schedule.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.06} className="h-full">
              <div className="glass flex h-full flex-col rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="glass-chip rounded-full px-3 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/70">
                    {item.day}
                  </span>
                  {item.status === "LIVE" ? (
                    <span className="inline-flex items-center gap-1.5 font-hud text-[10px] tracking-[0.2em] text-[#7ef29d]">
                      <span
                        className="size-1.5 animate-pulse-soft rounded-full bg-[#7ef29d]"
                        aria-hidden
                      />
                      LIVE
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-ivory">
                  {item.activity}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/60">{item.description}</p>
                <div className="mt-auto pt-4 font-hud text-[10px] uppercase tracking-[0.22em] text-ivory/40">
                  {item.location}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
