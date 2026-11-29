"use client";

import { Clock, Code2, HeartPulse, Lightbulb, Users, type LucideIcon } from "lucide-react";
import { guidelines } from "@/lib/content/event-data";
import { Reveal, Section, SectionContainer, SectionHeader } from "../shared";

const GUIDELINE_ICONS: Record<string, LucideIcon> = {
  users: Users,
  clock: Clock,
  code: Code2,
  "heart-pulse": HeartPulse,
};

/**
 * GUIDELINES — the spirit of the event in four compact glass rows.
 * Generic expectations only; official rules are published by organizers.
 */
export function Guidelines() {
  return (
    <Section labelledBy="guidelines-title" className="py-20 sm:py-24">
      <SectionContainer>
        <SectionHeader
          id="guidelines-title"
          pill="Guidelines"
          title="The spirit of the event"
          description="Four simple expectations keep the weekend fair, focused and fun."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {guidelines.map((g, i) => {
            const Icon = GUIDELINE_ICONS[g.icon] ?? Lightbulb;
            return (
              <Reveal key={g.id} delay={i * 0.07} className="h-full">
                <div className="glass h-full rounded-2xl p-5">
                  <div className="flex items-center gap-3">
                    <span className="glass-chip flex size-9 shrink-0 items-center justify-center rounded-xl text-cyan-brand">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <h3 className="font-display text-base font-bold tracking-tight text-ivory">
                      {g.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/60">
                    {g.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </SectionContainer>
    </Section>
  );
}
