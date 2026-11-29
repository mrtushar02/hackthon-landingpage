"use client";

import { ArrowUpRight } from "lucide-react";
import { welcomeCards } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { Eyebrow, Reveal, Section, SectionContainer, TiltCard } from "../shared";

/**
 * 01 / THE EXPERIENCE — "More than a hackathon." Big display statement
 * with one short paragraph, an ENTER THE WORLD text link and a row of
 * four liquid-glass tilt tiles with cinematic imagery.
 */
export function EventWhy() {
  return (
    <Section id="event" labelledBy="event-title" className="overflow-hidden">
      {/* ambient dusk light */}
      <div
        aria-hidden
        className="ambient-orb left-[-14%] top-[4%] h-[460px] w-[460px] bg-gta-orange/25"
      />
      <div
        aria-hidden
        className="ambient-orb bottom-[2%] right-[-12%] h-[420px] w-[420px] bg-electric-purple/30"
      />

      <SectionContainer>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Statement */}
          <Reveal className="lg:col-span-7">
            <Eyebrow index="01" label="The Experience" />
            <h2
              id="event-title"
              className="mt-5 font-display text-[2.6rem] font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              MORE THAN A
              <br />
              <span className="text-gradient-brand">HACKATHON.</span>
            </h2>
          </Reveal>

          {/* Short paragraph + world link */}
          <Reveal delay={0.12} className="flex flex-col justify-end lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-ivory/65">
              InnovateX 6.0 brings the energy of an open-world adventure to a
              real-world innovation challenge at GIET. Discover Odisha-inspired
              destinations, connect with builders and make your mark.
            </p>
            <button
              type="button"
              onClick={() => navigate("world")}
              className="group mt-6 inline-flex w-fit items-center gap-2 font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/70 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
            >
              <span className="border-b border-ivory/30 pb-1 transition group-hover:border-ivory/70">
                Enter the world
              </span>
              <ArrowUpRight
                className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </button>
          </Reveal>
        </div>

        {/* Liquid glass tiles */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {welcomeCards.map((card, i) => (
            <Reveal key={card.id} delay={0.08 * i} className="h-full">
              <TiltCard className="h-full">
                <article className="glass-lg glass-sheen group flex h-full flex-col overflow-hidden rounded-3xl">
                  <div className="relative h-36 overflow-hidden sm:h-40">
                    <img
                      src={card.image}
                      alt={`${card.title} — InnovateX 6.0`}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/20 to-transparent"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: card.accent }}
                      />
                      <h3 className="font-hud text-sm font-bold uppercase tracking-[0.22em] text-ivory">
                        {card.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ivory/60">
                      {card.description}
                    </p>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </SectionContainer>
    </Section>
  );
}
