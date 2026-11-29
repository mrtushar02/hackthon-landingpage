"use client";

import { motion } from "framer-motion";
import { Award, Medal, Trophy, type LucideIcon } from "lucide-react";
import { judgingCriteria, prizes } from "@/lib/content/event-data";
import { Counter } from "@/components/ui/counter";
import { EASE, Eyebrow, Reveal3D, Section, SectionBackdrop, SectionContainer, SlideIn, TiltCard } from "../shared";

const PRIZE_ICONS: LucideIcon[] = [Trophy, Medal, Award];
/** Podium order — center card elevated, sides flanking lower. */
const PODIUM_ORDER = [1, 0, 2] as const;

/**
 * REWARDS — "Take the crown." Depth-podium layout over a golden Chilika
 * sunset: the top award stands center and tall, flanked by the runners-up
 * gliding in from each side. Judging criteria animate as scroll bars.
 */
export function Prizes() {
  return (
    <Section id="prizes" labelledBy="prizes-title" className="overflow-hidden bg-dusk/30">
      <SectionBackdrop src="/images/odisha-chilika.webp" opacity={0.26} />

      <SectionContainer className="relative z-10">
        <SlideIn direction="up" className="mx-auto max-w-3xl text-center">
          <Eyebrow index="05" label="The Rewards" />
          <h2
            id="prizes-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            TAKE THE <span className="text-gradient-pink-blue">CROWN.</span>
          </h2>
          <p className="mt-5 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/55">
            TOTAL PRIZE POOL
          </p>
          <div className="mt-3 text-gradient-pink-blue">
            <Counter
              value={200000}
              locale="en-IN"
              prefix="₹"
              fontSize="clamp(2.6rem, 6vw, 4rem)"
              fontWeight={800}
              duration={1.1}
              stagger={0.05}
              bounce={0.22}
            />
          </div>
        </SlideIn>

        {/* Podium */}
        <div className="mt-14 grid items-end gap-4 sm:grid-cols-3">
          {PODIUM_ORDER.map((prizeIndex, position) => {
            const prize = prizes[prizeIndex];
            const Icon = PRIZE_ICONS[prizeIndex] ?? Trophy;
            const center = position === 1;
            const direction = center ? "up" : position === 0 ? "left" : "right";
            return (
              <SlideIn
                key={prize.id}
                direction={direction}
                delay={center ? 0.1 : 0.18}
                className={center ? "sm:order-2" : position === 0 ? "sm:order-1" : "sm:order-3"}
              >
                <TiltCard className="h-full" max={7}>
                <div
                  className={
                    center
                      ? "glass-lg glass-sheen relative h-full rounded-3xl p-7 sm:-translate-y-6"
                      : "glass relative h-full rounded-3xl p-6"
                  }
                >
                  {center && (
                    <span
                      aria-hidden
                      className="sunset-band absolute inset-x-0 top-0 h-1 rounded-t-3xl"
                    />
                  )}
                  <div className="flex items-center justify-between">
                    <span
                      className="glass-chip flex size-11 items-center justify-center rounded-2xl"
                      style={{ color: prize.accent }}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    {center && (
                      <span className="glass-chip rounded-full px-3 py-1 font-hud text-[9px] font-semibold tracking-[0.24em] text-sunset-orange">
                        TOP AWARD
                      </span>
                    )}
                  </div>
                  <h3
                    className={
                      center
                        ? "mt-5 font-display text-2xl font-black tracking-tight text-ivory"
                        : "mt-4 font-display text-lg font-bold tracking-tight text-ivory/90"
                    }
                  >
                    {prize.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/60">
                    {prize.benefits.join(" ")}
                  </p>
                  <p className="mt-4 font-hud text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/45">
                    {prize.category}
                  </p>
                </div>
                </TiltCard>
              </SlideIn>
            );
          })}
        </div>

        {/* Judging criteria */}
        <Reveal3D delay={0.15} className="mx-auto mt-12 max-w-3xl">
          <div className="glass-lg rounded-3xl p-6 sm:p-7">
            <span className="font-hud text-[10px] uppercase tracking-[0.3em] text-ivory/50">
              JUDGING CRITERIA
            </span>
            <div className="mt-5 space-y-4">
              {judgingCriteria.map((criterion, i) => (
                <div key={criterion.id}>
                  <div className="flex items-center justify-between">
                    <span className="font-hud text-xs font-semibold uppercase tracking-[0.2em] text-ivory/75">
                      {criterion.label}
                    </span>
                    <span className="font-display text-sm font-black text-ivory">
                      {criterion.weight}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-sunset-orange via-neon-pink to-electric-purple"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${criterion.weight}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 1.1,
                        delay: 0.15 + i * 0.1,
                        ease: EASE,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal3D>
      </SectionContainer>
    </Section>
  );
}
