"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Cpu,
  Crown,
  GraduationCap,
  HandPlatter,
  Megaphone,
  Palette,
  ClipboardList,
  Shield,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { coreTeam, patrons, type TeamGroup } from "@/lib/content/event-data";
import { EASE, Eyebrow, Section, SectionBackdrop, SectionContainer, SlideIn } from "../shared";
import { cn } from "@/lib/utils";

/** Lucide lookup for the core-team role icons. */
const ROLE_ICONS: Record<string, LucideIcon> = {
  crown: Crown,
  "clipboard-list": ClipboardList,
  megaphone: Megaphone,
  "calendar-check": CalendarCheck,
  cpu: Cpu,
  palette: Palette,
  shield: Shield,
  "hand-platter": HandPlatter,
  sparkles: Sparkles,
  clapperboard: Clapperboard,
};

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join("");
}

const SLIDE_W = 160;
const TILE = 110;
/** Cards further than this many slots from the active one fade out of the fan. */
const FAN_SPREAD = 3;

/**
 * RoleCarousel — the fan-style coverflow from the CardCarousel motion
 * design, re-themed for the crew: each slide is a liquid-glass role tile
 * (accent bar, role crest, member monograms) that fans out on hover and
 * snaps with a spring when the chevrons or dots steer it.
 */
function RoleCarousel({ groups }: { groups: TeamGroup[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const hovered = isHovered;
  const group = groups[activeIndex];

  const toPrev = () => setActiveIndex((prev) => Math.max(0, prev - 1));
  const toNext = () => setActiveIndex((prev) => Math.min(groups.length - 1, prev + 1));

  return (
    <div
      className="relative flex w-full select-none flex-col items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Stage — clips the deck bleed while the active tile stays centered */}
      <div className="relative mx-auto flex h-[208px] w-full max-w-3xl items-center justify-center overflow-hidden sm:h-[216px]">
        <div className="relative flex h-full w-[160px] items-center justify-start">
          <motion.div
            className="flex w-fit items-center"
            animate={{ x: -activeIndex * SLIDE_W }}
            transition={{ type: "spring", bounce: 0.1, duration: 0.8 }}
          >
            {groups.map((g, i) => {
              const isActive = activeIndex === i;
              const diff = i - activeIndex;
              const Icon = ROLE_ICONS[g.icon] ?? Shield;
              const faded = hovered && Math.abs(diff) > FAN_SPREAD;

              return (
                <motion.div
                  key={g.id}
                  className="flex shrink-0 flex-col items-center gap-1.5 will-change-[transform,scale]"
                  style={{ width: `${SLIDE_W}px` }}
                  animate={{
                    rotate: hovered ? diff * 12 : diff * 4,
                    scale: isActive ? 1.06 : hovered ? 0.64 : 0.82,
                    y: hovered ? diff * 16 : 0,
                    opacity: faded ? 0 : 1,
                  }}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.8 }}
                >
                  <div
                    className={cn(
                      "max-w-[150px] truncate text-center font-hud text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-all duration-300 md:text-xs",
                      isActive
                        ? "scale-100 text-ivory opacity-100"
                        : "scale-75 text-ivory/40 opacity-0"
                    )}
                  >
                    {g.role}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    aria-label={`Show the ${g.role} squad`}
                    aria-pressed={isActive}
                    className="glass-lg relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-white/10 shadow-[0_18px_40px_rgba(2,4,12,0.55)] transition-shadow duration-300 hover:shadow-[0_22px_52px_rgba(2,4,12,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
                    style={{
                      width: `${TILE}px`,
                      height: `${TILE}px`,
                      background: `linear-gradient(165deg, ${g.accent}2e 0%, rgba(12,16,32,0.92) 58%)`,
                    }}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-[3px]"
                      style={{ backgroundColor: g.accent }}
                    />
                    <span
                      className="mt-3 flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]"
                      style={{ color: g.accent }}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span aria-hidden className="mb-4 flex items-center -space-x-2">
                      {g.members.slice(0, 2).map((member) => (
                        <span
                          key={member}
                          className="flex size-7 items-center justify-center rounded-full border border-ivory/25 bg-midnight/85 font-display text-[9px] font-black text-ivory/85"
                        >
                          {initials(member)}
                        </span>
                      ))}
                      {g.members.length > 2 ? (
                        <span className="flex size-7 items-center justify-center rounded-full border border-ivory/25 bg-midnight/85 font-display text-[8px] font-black text-ivory/70">
                          +{g.members.length - 2}
                        </span>
                      ) : null}
                    </span>
                    <span className="absolute bottom-1.5 w-full text-center font-hud text-[8px] font-semibold uppercase tracking-[0.2em] text-ivory/45">
                      {g.members.length} {g.members.length === 1 ? "lead" : "leads"}
                    </span>
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-chip mt-4 flex items-center justify-center gap-2 rounded-full border border-white/5 px-1.5 py-0.5 shadow-md">
        <button
          type="button"
          onClick={toPrev}
          disabled={activeIndex === 0}
          aria-label="Previous role"
          className="cursor-pointer rounded-full p-1 text-ivory/55 transition-colors hover:bg-white/5 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
        >
          <ChevronLeft className="size-3.5" aria-hidden />
        </button>
        <div className="flex items-center justify-center gap-1">
          {groups.map((g, i) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to ${g.role}`}
              aria-current={activeIndex === i}
              className={cn(
                "h-1 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40",
                activeIndex === i ? "w-4 bg-ivory" : "w-1 bg-ivory/30 hover:bg-ivory/60"
              )}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={toNext}
          disabled={activeIndex === groups.length - 1}
          aria-label="Next role"
          className="cursor-pointer rounded-full p-1 text-ivory/55 transition-colors hover:bg-white/5 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
        >
          <ChevronRight className="size-3.5" aria-hidden />
        </button>
      </div>

      {/* Active squad reveal */}
      <div className="mt-7 min-h-[104px] w-full max-w-xl px-2 text-center" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <p
              className="font-hud text-[11px] font-bold uppercase tracking-[0.3em]"
              style={{ color: group.accent }}
            >
              {group.role}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
              {group.members.map((member) => (
                <span
                  key={member}
                  className="glass flex items-center gap-2.5 rounded-full py-2 pl-2.5 pr-4"
                >
                  <span
                    aria-hidden
                    className="flex size-8 items-center justify-center rounded-full border font-display text-[10px] font-black text-ivory/90"
                    style={{ borderColor: `${group.accent}66`, backgroundColor: `${group.accent}1f` }}
                  >
                    {initials(member)}
                  </span>
                  <span className="font-display text-sm font-bold tracking-tight text-ivory">
                    {member}
                  </span>
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * 09 / THE CREW — the InnovateX 6.0 core team.
 * A fan carousel of the ten lead roles sits inside a deep-glass panel:
 * hover fans the deck, chevrons and dots steer it, and the active squad's
 * names reveal beneath. Faculty patrons close the section in a wrap strip.
 */
export function Team() {
  const builderCount = coreTeam.reduce((n, group) => n + group.members.length, 0);

  return (
    <Section id="team" labelledBy="team-title" className="overflow-hidden">
      <SectionBackdrop src="/images/odisha-textile.webp" opacity={0.14} />

      <SectionContainer className="relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SlideIn direction="left">
            <Eyebrow index="09" label="The Crew" />
            <h2
              id="team-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl"
            >
              MEET THE CORE
              <br />
              <span className="text-gradient-pink-blue">TEAM.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/60">
              Ten leads run the weekend — from the build floor to the stage. Hover the deck to
              fan it out, or steer with the dots.
            </p>
          </SlideIn>

          <SlideIn direction="right" delay={0.1}>
            <div className="flex flex-wrap gap-2.5">
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                {builderCount} organizers
              </span>
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                {patrons.length} patrons
              </span>
            </div>
          </SlideIn>
        </div>

        {/* Role deck */}
        <SlideIn direction="up" delay={0.12}>
          <div className="glass-lg glass-sheen relative mt-10 overflow-hidden rounded-[2rem] px-3 py-9 sm:px-8 sm:py-10">
            <span
              aria-hidden
              className="num-outline absolute left-6 top-5 hidden font-display text-5xl font-black opacity-70 sm:block"
            >
              09
            </span>
            <RoleCarousel groups={coreTeam} />
          </div>
        </SlideIn>

        {/* Faculty patrons */}
        <div className="mt-10">
          <SlideIn direction="left">
            <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/45">
              Faculty patrons
            </p>
          </SlideIn>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {patrons.map((person, i) => (
              <SlideIn
                key={person.id}
                direction={i % 2 === 0 ? "left" : "right"}
                delay={0.04 * i}
                distance={48}
              >
                <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3 transition duration-300 hover:-translate-y-0.5">
                  <span className="glass-chip flex size-9 shrink-0 items-center justify-center rounded-full text-sunset-orange">
                    <GraduationCap className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-[13px] font-bold leading-snug tracking-tight text-ivory">
                      {person.name}
                    </p>
                    <p className="font-hud text-[9px] font-semibold uppercase tracking-[0.2em] text-ivory/45">
                      {person.title}
                    </p>
                  </div>
                </div>
              </SlideIn>
            ))}
          </div>
        </div>
      </SectionContainer>
    </Section>
  );
}
