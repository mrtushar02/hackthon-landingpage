"use client";

import {
  CloudUpload,
  Code2,
  Lightbulb,
  LifeBuoy,
  Scale,
  ShieldCheck,
  Timer,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { type GuidelineCard } from "@/lib/content/event-data";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { Eyebrow, Section, SectionContainer, SlideIn, TiltCard } from "../shared";

const GUIDELINE_ICONS: Record<string, LucideIcon> = {
  users: Users,
  code: Code2,
  timer: Timer,
  scale: Scale,
  shield: ShieldCheck,
  lightbulb: Lightbulb,
};

function GuidelineTile({ card, index }: { card: GuidelineCard; index: number }) {
  const Icon = GUIDELINE_ICONS[card.icon] ?? ShieldCheck;
  const col = index % 3;
  const direction = col === 0 ? "left" : col === 1 ? "back" : "right";
  const tilt = col === 0 ? -1.4 : col === 2 ? 1.4 : 0;
  return (
    <SlideIn
      direction={direction}
      delay={0.06 * col}
      distance={72}
      tilt={tilt}
      className="h-full"
    >
      <TiltCard className="h-full" max={5}>
      <article className="solid-card glass-sheen uiverse-guideline-card group relative flex h-full flex-col rounded-3xl p-6 transition duration-300 hover:-translate-y-1">
        <span
          aria-hidden
          className="num-outline absolute right-5 top-4 font-display text-3xl font-black opacity-60"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-3.5">
          <span
            className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105"
            style={{ color: card.accent }}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          <h3 className="uiverse-guideline-inner-text font-display text-lg font-black tracking-tight">
            {card.title}
          </h3>
        </div>
        <ul className="mt-5 space-y-3">
          {card.items.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ivory/95">
              <span
                aria-hidden
                className="mt-[0.45rem] size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: card.accent }}
              />
              {item}
            </li>
          ))}
        </ul>
        <span
          aria-hidden
          className="mt-auto block pt-5"
        >
          <span
            className="block h-0.5 w-10 origin-left rounded-full transition-transform duration-500 group-hover:scale-x-[2.2]"
            style={{ backgroundColor: card.accent }}
          />
        </span>
      </article>
      </TiltCard>
    </SlideIn>
  );
}

/**
 * 05 / GUIDELINES — "The official playbook."
 * Rules of the game, judging split, conduct and success tips, plus the
 * submission pipeline — cards zig-zag in from the left and right over a
 * faint Odisha backdrop.
 */
export function Guidelines() {
  const { state } = useSiteState();
  const gs = state?.config.siteContent?.guidelinesSection ?? DEFAULT_SITE_CONTENT.guidelinesSection;

  return (
    <Section id="guidelines" labelledBy="guidelines-title" className="overflow-hidden">

      <SectionContainer className="relative z-10">
        <span
          aria-hidden
          className="num-outline pointer-events-none absolute -top-4 right-0 hidden font-display text-8xl font-black opacity-40 lg:block"
        >
          04
        </span>
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <SlideIn direction="left" className="lg:col-span-7">
            <Eyebrow index="04" label={gs.eyebrow} />
            <h2
              id="guidelines-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              {gs.headingLine1}
              <br />
              <span className="text-gradient-pink-blue">{gs.headingLine2}</span>
            </h2>
          </SlideIn>
          <SlideIn direction="right" delay={0.1} className="lg:col-span-5">
            <p className="max-w-sm text-base leading-relaxed text-ivory/85 lg:ml-auto">
              {gs.subtitle}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 lg:justify-end">
              <span className="glass-chip rounded-full px-3.5 py-1.5 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
                {gs.badgeLeft}
              </span>
              <span className="glass-chip rounded-full px-3.5 py-1.5 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-sunset-orange">
                {gs.badgeRight}
              </span>
            </div>
          </SlideIn>
        </div>

        {/* Playbook cards */}
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {gs.cards.map((card, i) => (
            <GuidelineTile key={card.id} card={card} index={i} />
          ))}
        </div>

        {/* Submission & resources */}
        <SlideIn direction="back" delay={0.08}>
          <div className="solid-card uiverse-guideline-card mt-12 grid gap-10 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-2">
            <div>
              <div className="flex items-center gap-3">
                <span className="glass-chip flex size-10 items-center justify-center rounded-2xl text-sunset-orange">
                  <CloudUpload className="size-5" aria-hidden />
                </span>
                <h3 className="uiverse-guideline-inner-text font-display text-xl font-black tracking-tight">
                  {gs.submissionTitle}
                </h3>
              </div>
              <ul className="mt-5 space-y-3">
                {gs.submissionProcess.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ivory/95"
                  >
                    <span
                      aria-hidden
                      className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-sunset-orange"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-ivory/10 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div className="flex items-center gap-3">
                <span className="glass-chip flex size-10 items-center justify-center rounded-2xl text-neon-pink">
                  <LifeBuoy className="size-5" aria-hidden />
                </span>
                <h3 className="uiverse-guideline-inner-text font-display text-xl font-black tracking-tight">
                  {gs.resourcesTitle}
                </h3>
              </div>
              <ul className="mt-5 space-y-3">
                {gs.helpfulResources.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ivory/95"
                  >
                    <span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-neon-pink" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="flex items-center gap-2 font-hud text-[11px] font-semibold uppercase tracking-[0.26em] text-ivory/90 lg:col-span-2">
              <Wrench className="size-3.5" aria-hidden />
              {gs.footerNote}
            </p>
          </div>
        </SlideIn>
      </SectionContainer>
    </Section>
  );
}
