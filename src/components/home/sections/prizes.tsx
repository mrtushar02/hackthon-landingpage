"use client";

import { motion } from "framer-motion";
import { Award, Medal, Trophy, type LucideIcon } from "lucide-react";
import { eventConfig, judgingCriteria, prizes } from "@/lib/content/event-data";
import { CategoryChip, EASE, Eyebrow, Reveal, Section, SectionContainer } from "../shared";

const PRIZE_ICONS: LucideIcon[] = [Trophy, Medal, Award];

/**
 * REWARDS — split layout: headline + prize-pool glass panel on the left,
 * award rows and animated judging-criteria bars on the right.
 */
export function Prizes() {
  return (
    <Section id="prizes" labelledBy="prizes-title" className="overflow-hidden bg-dusk/30">
      <SectionContainer>
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left — headline + pool */}
          <Reveal className="lg:col-span-5">
            <Eyebrow index="06" label="The Rewards" />
            <h2
              id="prizes-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              TAKE THE
              <br />
              <span className="text-gradient-pink-blue">CROWN.</span>
            </h2>

            <div className="glass-lg mt-8 rounded-3xl p-6 sm:p-7">
              <span className="font-hud text-[10px] uppercase tracking-[0.3em] text-ivory/50">
                PRIZE POOL
              </span>
              <p className="text-gradient-pink-blue mt-2 font-display text-5xl font-black sm:text-6xl">
                {eventConfig.prizePool}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ivory/60">
                Cash prizes for the top three teams, plus category awards across every theme.
              </p>
            </div>
          </Reveal>

          {/* Right — award rows + judging criteria */}
          <div className="lg:col-span-7">
            <div className="space-y-4">
              {prizes.map((prize, i) => {
                const Icon = PRIZE_ICONS[i] ?? Trophy;
                return (
                  <Reveal key={prize.id} delay={i * 0.08}>
                    <div className="glass flex items-center gap-4 rounded-2xl p-5">
                      <span
                        className="glass-chip flex size-11 shrink-0 items-center justify-center rounded-2xl"
                        style={{ color: prize.accent }}
                      >
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-lg font-bold tracking-tight text-ivory">
                          {prize.title}
                        </h3>
                        <p className="mt-1 text-sm text-ivory/60">{prize.benefits.join(" ")}</p>
                      </div>
                      <CategoryChip
                        label={prize.category}
                        color={prize.accent}
                        className="hidden shrink-0 sm:inline-flex"
                      />
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.24}>
              <div className="glass-lg mt-4 rounded-3xl p-6">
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
            </Reveal>
          </div>
        </div>
      </SectionContainer>
    </Section>
  );
}
