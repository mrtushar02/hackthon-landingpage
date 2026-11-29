"use client";

import { teamRoles } from "@/lib/content/event-data";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Reveal, Section, SectionContainer, SectionHeader } from "../shared";

/**
 * TEAM — the organizing committee as role cards. Names are announced
 * by the organizers; every seat shows "To be announced" until then.
 */
export function Team() {
  return (
    <Section id="team" labelledBy="team-title">
      <div
        aria-hidden
        className="ambient-orb right-[4%] bottom-[8%] h-[340px] w-[340px] bg-electric-purple/30"
      />

      <SectionContainer>
        <SectionHeader
          id="team-title"
          pill="The Crew"
          title={
            <>
              The people behind <span className="text-gradient-brand">it all</span>
            </>
          }
          description="The organizing committee of INNOVATEX 6.0 — names are announced shortly."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {teamRoles.map((member, i) => (
            <Reveal key={member.id} delay={i * 0.07} className="h-full">
              <article className="glass h-full rounded-3xl p-6 text-center">
                <span className="glass-chip mx-auto flex size-16 items-center justify-center rounded-full ring-1 ring-ivory/10">
                  <ButterflyMark size={30} />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-ivory">
                  {member.role}
                </h3>
                <p className="mt-1 font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-cyan-brand/80">
                  {member.department}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ivory/55">
                  {member.filled ? member.description : "To be announced"}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
