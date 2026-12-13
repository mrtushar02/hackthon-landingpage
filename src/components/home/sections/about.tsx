"use client";

import { Rocket, Sparkles, Users, Wrench, type LucideIcon } from "lucide-react";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { Counter } from "@/components/ui/counter";
import { Eyebrow, Reveal3D, Section, SectionContainer, SlideIn } from "../shared";

const PILLAR_ICONS: Record<string, LucideIcon> = {
  wrench: Wrench,
  users: Users,
  rocket: Rocket,
  sparkles: Sparkles,
};

/** About Us — the community behind InnovateX, backed live by siteContent. */
export function About() {
  const { state } = useSiteState();
  const sc = state?.config.siteContent ?? DEFAULT_SITE_CONTENT;
  const about = sc.about;
  const builderCount = sc.crewsSection.members.length;
  const visionaryCount = sc.leadershipSection.visionaries.length;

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
                <Eyebrow index="02" label={about.chip} />
                <h2
                  id="about-title"
                  className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
                >
                  {about.headingLine1}
                  <br />
                  <span className="text-gradient-brand">{about.headingLine2}</span>
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ivory/80 sm:text-base">
                  {about.body}
                </p>
              </SlideIn>
            </div>

            <div className="mt-9 flex flex-wrap justify-center gap-10 sm:gap-16">
              {about.stats.map((stat) => (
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

            <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
              {about.pillars.map((pillar, i) => {
                const Icon = PILLAR_ICONS[pillar.icon] ?? Sparkles;
                const direction = i % 3 === 0 ? "left" : i % 3 === 1 ? "back" : "right";
                return (
                  <SlideIn key={pillar.id} direction={direction} delay={0.06 * i}>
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
                      <p className="mt-1 text-[11px] leading-relaxed text-ivory/80">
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
              <span>{visionaryCount} faculty patrons</span>
              <span aria-hidden className="text-ivory/25">·</span>
              <span>GIET Baniatangi</span>
            </p>
          </div>
        </Reveal3D>
      </SectionContainer>
    </Section>
  );
}
