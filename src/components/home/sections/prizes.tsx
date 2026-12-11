"use client";

import { Counter } from "@/components/ui/counter";
import { ScratchCard } from "@/components/ui/scratch-card";
import { WinnersStageShowcase } from "@/components/awards/winners-stage-showcase";
import { EASE, Eyebrow, Reveal3D, Section, SectionContainer, SlideIn } from "../shared";

/**
 * REWARDS — "Winners Stage Showcase".
 *
 * The section opens with the scratch-to-reveal total prize pool, then hands
 * over to the cinematic podium: three static winner figures on the supplied
 * podium artwork, premium cash cards, interactive team folders and the Teams
 * Ranking Leaderboard. The judging criteria now live in an accessible
 * "Evaluation details" dialog inside the leaderboard panel.
 */
export function Prizes() {
  return (
    <Section id="prizes" labelledBy="prizes-title" className="overflow-hidden bg-dusk/30">
      <SectionContainer className="relative z-10">
        <SlideIn direction="up" className="mx-auto max-w-3xl text-center">
          <Eyebrow index="INNOVATEX 6.0" label="Awards" />
          <h2
            id="prizes-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            WINNERS STAGE <span className="text-gradient-pink-blue">SHOWCASE</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">
            Celebrating the brightest minds, boldest ideas and breakthrough innovations.
          </p>
          <p className="mt-7 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
            TOTAL PRIZE POOL
          </p>
          <div className="mt-4">
            <ScratchCard
              className="mx-auto h-[104px] w-full max-w-xl sm:h-[116px]"
              borderRadius={14}
              useImage={false}
              backgroundColor="#0b0e1a"
              topLayerColor="#c8ccd4"
              topText="SCRATCH TO REVEAL"
              textColor="#2b2d33"
              brushSize={30}
              font={{ fontSize: "11px", fontWeight: 700 }}
              ariaLabel="Scratch card that reveals the total prize pool of ₹2,00,000"
            >
              <div className="flex w-full items-center justify-between gap-4 px-5 sm:px-7">
                <div className="border-r border-dashed border-ivory/25 pr-4 text-left sm:pr-6">
                  <span className="block font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
                    Total prize pool
                  </span>
                  <span className="mt-1 block font-hud text-[8px] font-semibold uppercase tracking-[0.2em] text-ivory/60">
                    13 – 14 Mar 2027
                  </span>
                </div>
                <div className="text-gradient-pink-blue">
                  <Counter
                    value={200000}
                    locale="en-IN"
                    prefix="₹"
                    fontSize="clamp(1.5rem, 3.2vw, 2.1rem)"
                    fontWeight={800}
                    duration={1.1}
                    stagger={0.05}
                    bounce={0.22}
                  />
                </div>
              </div>
            </ScratchCard>
          </div>
        </SlideIn>

        <Reveal3D delay={0.12} className="mt-12 sm:mt-16">
          <WinnersStageShowcase />
        </Reveal3D>
      </SectionContainer>
    </Section>
  );
}

export { EASE };
