"use client";

import { ArrowUpRight } from "lucide-react";
import FruitStickerFooter from "@/components/ui/fruit-sticker-footer";
import { Eyebrow, Section, SectionContainer, SlideIn, TiltCard } from "../shared";

/**
 * THE HOME BASE — campus photograph flying in from the left under
 * parallax glass, venue intro gliding in from the right, with a
 * full-bleed campus skyline breathing behind the section.
 */
export function Giet() {
  return (
    <Section id="giet" labelledBy="giet-title" className="overflow-hidden">

      <SectionContainer className="relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left — parallax campus panel */}
          <SlideIn direction="left" distance={110} className="lg:col-span-6">
            <TiltCard max={4}>
            <div className="glass-lg relative overflow-hidden rounded-[2rem] p-2">
              <div className="relative overflow-hidden rounded-[1.7rem]">
                { }
                <img
                  src="/images/giet-campus-home.webp"
                  alt="GIET campus at sunset with the illuminated fountain"
                  loading="lazy"
                  decoding="async"
                  className="h-[320px] w-full object-cover sm:h-[420px]"
                  draggable={false}
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-midnight/20"
                />
              </div>
            </div>
            </TiltCard>
          </SlideIn>

          {/* Right — venue intro */}
          <SlideIn direction="right" delay={0.12} distance={110} className="lg:col-span-6">
            <Eyebrow index="11" label="The Home Base" />
            <FruitStickerFooter
              className="home-base-fruit"
              headingId="giet-title"
              headline="MEET US AT"
              farewells={["GIET."]}
              lines={[
                "Gandhi Institute for Education and Technology, Baniatangi — the real-world home of InnovateX 6.0.",
              ]}
              stickers={[]}
              accent="#ff9b58"
              ink="#f2f0ea"
              muted="rgba(242, 240, 234, 0.8)"
              background="transparent"
              fontSans="var(--font-display), sans-serif"
              height="auto"
              showContact={false}
              showBar={false}
            />
            <div className="-mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="glass-chip inline-flex rounded-full px-4 py-2 font-hud text-[10px] font-semibold tracking-[0.26em] text-cyan-brand">
                BHUBANESWAR · ODISHA · INDIA
              </span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=GIET+Baniatangi"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 py-2 font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/70 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
              >
                <span className="border-b border-ivory/30 pb-1 transition group-hover:border-ivory/70">
                  Find the campus
                </span>
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </a>
            </div>
          </SlideIn>
        </div>
      </SectionContainer>
    </Section>
  );
}
