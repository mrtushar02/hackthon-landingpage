"use client";

import { Award, Check, Crown, Star, Trophy, type LucideIcon } from "lucide-react";
import { prizes, type Prize } from "@/lib/content/event-data";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader, accentVar, withAlpha } from "../shared";

const PRIZE_ICONS: LucideIcon[] = [Crown, Trophy, Award];

export function Prizes() {
  return (
    <section
      id="prizes"
      aria-labelledby="prizes-title"
      className="relative scroll-mt-24 border-y border-ivory/5 bg-navy/25 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-10%] h-[45vh] w-[70vw] -translate-x-1/2 rounded-full bg-sunset-orange/10 blur-[160px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[40vh] w-[40vw] rounded-full bg-neon-pink/10 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="prizes-title"
          pill="REWARDS"
          title={
            <>
              Compete for <span className="text-gradient-brand">Glory</span>
            </>
          }
          description="Recognition, trophies and rewards across the championship and every track."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-3 lg:gap-6">
          {prizes.map((prize, i) => (
            <Reveal key={prize.id} delay={i * 0.08} className={cn(i === 0 && "md:-mt-4 md:mb-4")}>
              <PrizeCard prize={prize} index={i} />
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/45">
          Prize details will be published by the organizers
        </p>
      </div>
    </section>
  );
}

function PrizeCard({ prize, index }: { prize: Prize; index: number }) {
  const Icon = PRIZE_ICONS[index] ?? Trophy;
  const featured = index === 0;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition duration-300 hover:-translate-y-1 sm:p-8",
        featured
          ? "border-sunset-orange/40 bg-gradient-to-b from-navy to-[#1a1430] glow-pink hover:border-sunset-orange/70"
          : "border-ivory/10 bg-navy/60 hover:border-[var(--accent)] hover:shadow-[0_20px_60px_-20px_var(--accent)]"
      )}
      style={accentVar(prize.accent)}
    >
      <div
        aria-hidden
        className="absolute -right-16 -top-16 size-48 rounded-full blur-[70px]"
        style={{ background: withAlpha(prize.accent, "35") }}
      />
      {featured && (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sunset-orange to-transparent"
        />
      )}

      <div className="relative flex items-start justify-between gap-3">
        <span
          className="flex size-12 items-center justify-center rounded-xl border"
          style={{
            borderColor: withAlpha(prize.accent, "55"),
            color: prize.accent,
            backgroundColor: withAlpha(prize.accent, "12"),
          }}
        >
          <Icon className="size-6" aria-hidden />
        </span>
        <span
          className="rounded-full border px-2.5 py-1 font-hud text-[10px] uppercase tracking-[0.2em]"
          style={{ borderColor: withAlpha(prize.accent, "55"), color: prize.accent }}
        >
          {prize.category}
        </span>
      </div>

      <h3 className="relative mt-6 font-display text-3xl font-extrabold tracking-tight text-ivory">
        {prize.title}
      </h3>

      <div className="relative mt-4 rounded-xl border border-ivory/10 bg-midnight/50 p-5">
        <p className="font-hud text-[10px] uppercase tracking-[0.3em] text-ivory/50">Prize pool</p>
        <p className="text-gradient-brand mt-1 font-display text-2xl font-black">
          {prize.amount ?? "To be announced"}
        </p>
        {prize.sponsor && <p className="mt-1 text-xs text-ivory/55">Powered by {prize.sponsor}</p>}
      </div>

      <ul className="relative mt-5 space-y-2.5">
        {prize.benefits.map((benefit) => (
          <li key={benefit} className="flex items-center gap-2.5 text-sm text-ivory/80">
            <Check className="size-4 shrink-0" style={{ color: prize.accent }} aria-hidden />
            {benefit}
          </li>
        ))}
      </ul>

      {featured && (
        <span className="relative mt-auto inline-flex items-center gap-1.5 pt-5 font-hud text-[11px] uppercase tracking-[0.25em] text-sunset-orange">
          <Star className="size-3.5" aria-hidden />
          Championship tier
        </span>
      )}
    </article>
  );
}
