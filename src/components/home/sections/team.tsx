"use client";

import { organizers, patrons } from "@/lib/content/event-data";
import { Eyebrow, Section, SectionBackdrop, SectionContainer, SlideIn } from "../shared";

/** Role accent palette — cycles across organizer cards. */
const ROLE_ACCENTS = ["#ff9b58", "#e15aa8", "#7fd4e0", "#8d47e8", "#7ef29d"];

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join("");
}

/**
 * THE CREW — organizer monogram cards glide in alternately from each
 * side over a faint Odisha-culture backdrop; patrons strip at the bottom.
 */
export function Team() {
  return (
    <Section id="team" labelledBy="team-title" className="overflow-hidden">
      <SectionBackdrop src="/images/odisha-textile.webp" opacity={0.14} />

      <SectionContainer className="relative z-10">
        <SlideIn direction="up">
          <Eyebrow index="09" label="The Crew" />
          <h2
            id="team-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl"
          >
            MEET THE
            <br />
            <span className="text-gradient-pink-blue">ORGANIZERS.</span>
          </h2>
        </SlideIn>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {organizers.map((person, i) => (
            <SlideIn
              key={person.id}
              direction={i % 2 === 0 ? "left" : "right"}
              delay={0.04 * i}
              distance={64}
              className="h-full"
            >
              <div className="glass group flex h-full flex-col rounded-2xl p-5 transition duration-300 hover:-translate-y-1">
                <span className="glass-chip flex size-11 items-center justify-center rounded-full font-display text-sm font-black text-ivory/85">
                  {initials(person.name)}
                </span>
                <h3 className="mt-3.5 font-display text-[15px] font-bold leading-snug tracking-tight text-ivory">
                  {person.name}
                </h3>
                <p
                  className="mt-1 font-hud text-[10px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: ROLE_ACCENTS[i % ROLE_ACCENTS.length] }}
                >
                  {person.role}
                </p>
                <a
                  href={`tel:${person.contact.replace(/\s/g, "")}`}
                  aria-label={`Call ${person.name}`}
                  className="mt-2.5 block py-1 font-hud text-xs tracking-[0.08em] text-ivory/55 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                >
                  {person.contact}
                </a>
              </div>
            </SlideIn>
          ))}
        </div>

        <SlideIn direction="up" delay={0.15}>
          <div className="glass-lg mt-10 rounded-3xl p-6">
            <p className="font-hud text-[10px] uppercase tracking-[0.3em] text-ivory/50">PATRONS</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5">
              {patrons.map((patron) => (
                <span key={patron.id} className="text-sm">
                  <span className="font-medium text-ivory/80">{patron.name}</span>
                  <span className="text-ivory/45"> — {patron.title}</span>
                </span>
              ))}
            </div>
          </div>
        </SlideIn>
      </SectionContainer>
    </Section>
  );
}
