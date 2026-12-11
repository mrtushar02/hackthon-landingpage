"use client";

import { Rocket, Users, Wrench, type LucideIcon } from "lucide-react";
import { aboutStats, aboutStory, coreTeam, patrons } from "@/lib/content/event-data";
import { Counter } from "@/components/ui/counter";
import { Eyebrow, Reveal3D, Section, SectionContainer, SlideIn } from "../shared";

const PILLARS: { icon: LucideIcon; title: string; line: string; accent: string }[] = [
  {
    icon: Wrench,
    title: "Build",
    line: "Ship a working prototype in one 30-hour push.",
    accent: "#ff9b58",
  },
  {
    icon: Users,
    title: "Mentor",
    line: "Industry mentors at every table, all weekend.",
    accent: "#7fd4e0",
  },
  {
    icon: Rocket,
    title: "Launch",
    line: "Demo live before judges and the campus crowd.",
    accent: "#e15aa8",
  },
];

/** About Us — the community behind InnovateX, shown right after the
 *  Experience section as a calm, single-panel read. */
export function About() {
  const builderCount = coreTeam.reduce((n, group) => n + group.members.length, 0);

  return (
    <Section id="about" labelledBy="about-title" className="overflow-hidden">
      <SectionContainer className="relative z-10">
        <Reveal3D>
          <div className="solid-card relative overflow-hidden rounded-[2rem] p-7 sm:p-12">
            <span
              aria-hidden
              className="num-outline absolute right-6 top-5 font-display text-6xl font-black opacity-60 sm:right-10 sm:top-8"
            >
              02
            </span>

            <div className="mx-auto max-w-3xl text-center">
              <SlideIn direction="up">
                <Eyebrow index="02" label={aboutStory.chip} />
                <h2
                  id="about-title"
                  className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
                >
                  BUILT BY THE
                  <br />
                  <span className="text-gradient-brand">COMMUNITY.</span>
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ivory/80 sm:text-base">
                  {aboutStory.body}
                </p>
              </SlideIn>
            </div>

            <div className="mt-9 flex flex-wrap justify-center gap-10 sm:gap-16">
              {aboutStats.map((stat) => (
                <SlideIn key={stat.id} direction="up" delay={0.05}>
                  <div className="text-center">
                    <Counter
                      value={stat.value}
                      suffix={stat.suffix}
                      fontSize="clamp(2rem, 4.5vw, 2.8rem)"
                      fontWeight={800}
                      textColor="#f4f1ea"
                      duration={1}
                      stagger={0.06}
                      bounce={0.22}
                    />
                    <p className="mt-1.5 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80 sm:text-[10px]">
                      {stat.label}
                    </p>
                  </div>
                </SlideIn>
              ))}
            </div>

            <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-2.5 sm:gap-4">
              {PILLARS.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <SlideIn key={pillar.title} direction="up" delay={0.05 * i}>
                    <div className="solid-card h-full rounded-2xl p-3.5 text-center transition duration-300 hover:-translate-y-1 sm:p-5">
                      <span
                        className="glass-chip mx-auto flex size-9 items-center justify-center rounded-xl sm:size-10"
                        style={{ color: pillar.accent }}
                      >
                        <Icon className="size-4 sm:size-5" aria-hidden />
                      </span>
                      <p className="mt-2.5 font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-ivory sm:text-sm">
                        {pillar.title}
                      </p>
                      <p className="mt-1 hidden text-[11px] leading-relaxed text-ivory/80 sm:block">
                        {pillar.line}
                      </p>
                    </div>
                  </SlideIn>
                );
              })}
            </div>

            <p className="mt-9 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-ivory/10 pt-5 text-center font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
              <span>{builderCount} core organizers</span>
              <span aria-hidden className="text-ivory/25">·</span>
              <span>{patrons.length} faculty patrons</span>
              <span aria-hidden className="text-ivory/25">·</span>
              <span>GIET Baniatangi</span>
            </p>
          </div>
        </Reveal3D>
      </SectionContainer>
    </Section>
  );
}
