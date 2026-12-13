"use client";

import { Counter } from "@/components/ui/counter";
import { ScratchCard } from "@/components/ui/scratch-card";
import { WinnersStageShowcase } from "@/components/awards/winners-stage-showcase";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { EASE, Eyebrow, Reveal3D, Section, SectionContainer, SlideIn } from "../shared";

export function Prizes() {
  const { state } = useSiteState();
  const pz = state?.config.siteContent?.prizesSection ?? DEFAULT_SITE_CONTENT.prizesSection;
  const rawPool = state?.config.eventSettings?.prizePool ?? "₹2,00,000";
  const parsedPool = Number(rawPool.replace(/[^0-9]/g, "")) || 200000;

  return (
    <Section id="prizes" labelledBy="prizes-title" className="overflow-hidden bg-dusk/30">
      <SectionContainer className="relative z-10">
        <SlideIn direction="up" className="mx-auto max-w-3xl text-center">
          <Eyebrow index="INNOVATEX 6.0" label={pz.eyebrow} />
          <h2
            id="prizes-title"
            className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            {pz.headingLine1} <span className="text-gradient-pink-blue">{pz.headingLine2}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">
            {pz.subtitle}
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
              topText={pz.scratchLabel}
              textColor="#2b2d33"
              brushSize={30}
              font={{ fontSize: "11px", fontWeight: 700 }}
              ariaLabel={`Scratch card that reveals the total prize pool of ${rawPool}`}
            >
              <div className="flex w-full items-center justify-between gap-4 px-5 sm:px-7">
                <div className="border-r border-dashed border-ivory/25 pr-4 text-left sm:pr-6">
                  <span className="block font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/80">
                    Total prize pool
                  </span>
                  <span className="mt-1 block font-hud text-[8px] font-semibold uppercase tracking-[0.2em] text-ivory/60">
                    {pz.dateLabel}
                  </span>
                </div>
                <div className="text-gradient-pink-blue">
                  <Counter
                    value={parsedPool}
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
