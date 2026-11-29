"use client";

import {
  Heart,
  Lightbulb,
  Medal,
  Palette,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { prizes } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { CategoryChip, Reveal, Section, SectionContainer, SectionHeader } from "../shared";

const PRIZE_ICONS: Record<string, LucideIcon> = {
  winner: Trophy,
  "first-runners-up": Medal,
  "best-design": Palette,
  "most-innovative": Lightbulb,
  "peoples-choice": Heart,
  "dark-horse": Zap,
};

function AwardCard({ id, title, amount, category, benefits, accent }: (typeof prizes)[number]) {
  const Icon = PRIZE_ICONS[id] ?? Trophy;
  const isWinner = id === "winner";

  return (
    <article
      className={
        isWinner
          ? "glass glass-sheen flex h-full flex-col rounded-3xl p-8 sm:p-10"
          : "glass flex h-full flex-col rounded-3xl p-6"
      }
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className="glass-chip flex items-center justify-center rounded-2xl"
          style={{ color: accent }}
        >
          <Icon className={isWinner ? "size-6" : "size-5"} aria-hidden />
        </span>
        <CategoryChip label={category} color={accent} />
      </div>

      <h3
        className={`mt-5 font-display font-black tracking-tight text-ivory ${
          isWinner ? "text-3xl sm:text-4xl" : "text-xl"
        }`}
      >
        {title}
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-ivory/60">{benefits.join(" · ")}</p>

      <p className="mt-auto pt-6 font-hud text-[11px] font-semibold uppercase tracking-[0.28em] text-ivory/45">
        {amount == null ? "Announced at the event" : amount}
      </p>
    </article>
  );
}

/**
 * PRIZES — six official award categories. Restrained glass cards,
 * no fake amounts: prize money is announced at the event.
 */
export function Prizes() {
  return (
    <Section id="prizes" labelledBy="prizes-title" className="overflow-hidden bg-navy/30">
      <div
        aria-hidden
        className="ambient-orb right-[-12%] top-[4%] h-[420px] w-[420px] bg-neon-pink/25"
      />
      <div
        aria-hidden
        className="ambient-orb bottom-[6%] left-[-8%] h-[360px] w-[360px] bg-electric-purple/30"
      />

      <SectionContainer>
        <SectionHeader
          id="prizes-title"
          pill="Awards"
          title={
            <>
              Take the <span className="text-gradient-pink-blue">crown</span>
            </>
          }
          description="Six official award categories. Prize money and perks are announced at the event."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {prizes.map((prize, i) => (
            <Reveal
              key={prize.id}
              delay={i * 0.06}
              className={
                prize.id === "winner" ? "h-full md:col-span-2 lg:col-span-2" : "h-full"
              }
            >
              <AwardCard {...prize} />
            </Reveal>
          ))}

          {/* Conversion tile keeps the grid balanced */}
          <Reveal delay={0.36} className="h-full">
            <div className="glass flex h-full flex-col justify-center rounded-3xl p-6 text-center">
              <h3 className="font-display text-lg font-bold tracking-tight text-ivory">
                Your team&apos;s name belongs here
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory/60">
                Six awards, one build window, one campus. Lock in your slot early.
              </p>
              <button
                type="button"
                onClick={() => navigate("register")}
                className="mx-auto mt-5 rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
              >
                Register now
              </button>
            </div>
          </Reveal>
        </div>
      </SectionContainer>
    </Section>
  );
}
