"use client";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { teamRoles, type TeamRole } from "@/lib/content/event-data";
import { Reveal, SectionHeader } from "../shared";

export function Team() {
  return (
    <section
      id="team"
      aria-labelledby="team-title"
      className="relative scroll-mt-24 border-y border-ivory/5 bg-navy/25 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[40vh] w-[60vw] -translate-x-1/2 rounded-full bg-electric-purple/12 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="team-title"
          pill="THE CREW"
          title={
            <>
              Meet the <span className="text-gradient-brand">Organizing Crew</span>
            </>
          }
          description="The people behind INNOVATEX 6.0. Crew profiles will be revealed by the organizers."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {teamRoles.map((role, i) => (
            <Reveal key={role.id} delay={i * 0.07}>
              <RoleCard role={role} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function RoleCard({ role }: { role: TeamRole }) {
  return (
    <article className="group flex h-full flex-col items-center rounded-2xl border border-ivory/10 bg-navy/60 p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-electric-purple/50 hover:shadow-[0_0_50px_-15px_rgba(146,61,242,0.6)]">
      <div className="relative mt-2">
        <div
          aria-hidden
          className="absolute -inset-3 rounded-full bg-electric-purple/30 blur-xl opacity-0 transition group-hover:opacity-100"
        />
        <div className="relative flex size-24 items-center justify-center rounded-full border border-ivory/15 bg-gradient-to-br from-navy-light to-midnight">
          <ButterflyMark size={44} glow className="opacity-80" />
        </div>
        {!role.filled && (
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-ivory/15 bg-[#0d1226] px-2.5 py-0.5 font-hud text-[9px] uppercase tracking-[0.2em] text-ivory/65">
            To be announced
          </span>
        )}
      </div>

      <h3 className="mt-7 font-display text-xl font-extrabold tracking-tight text-ivory">
        {role.role}
      </h3>
      <p className="mt-1 font-hud text-[11px] uppercase tracking-[0.25em] text-cyan-brand">
        {role.department}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-ivory/65">{role.description}</p>
    </article>
  );
}
