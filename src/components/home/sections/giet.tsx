"use client";

import { ArrowUpRight } from "lucide-react";
import FruitStickerFooter from "@/components/ui/fruit-sticker-footer";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { Eyebrow, Section, SectionContainer, SlideIn, TiltCard } from "../shared";

/**
 * THE HOME BASE — live campus section edited through Settings -> Gallery & Places.
 */
export function Giet() {
  const { state } = useSiteState();
  const gs = state?.config.siteContent?.gietSection ?? DEFAULT_SITE_CONTENT.gietSection;

  return (
    <Section id="giet" labelledBy="giet-title" className="overflow-hidden">

      <SectionContainer className="relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left — parallax campus panel */}
          <SlideIn direction="left" distance={110} className="lg:col-span-6">
            <TiltCard max={4}>
            <div className="glass-lg relative overflow-hidden rounded-[2rem] p-2">
              <div className="relative overflow-hidden rounded-[1.7rem]">
                <img
                  src={gs.campusImage}
                  alt={`${gs.placeName} campus`}
                  loading="lazy"
                  decoding="async"
                  className="h-[320px] w-full object-cover sm:h-[420px]"
                  draggable={false}
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-transparent to-midnight/20"
                />
                <div className="glass-chip absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/45 px-3.5 py-2.5 backdrop-blur-md sm:right-auto">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/95 p-1 shadow-md">
                    <img
                      src="/images/giet-logo.png"
                      alt="GIET Bhubaneswar Official Logo"
                      className="size-full object-contain"
                      draggable={false}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-hud text-[9px] font-bold uppercase tracking-[0.22em] text-sunset-orange">
                      Official Host Institution
                    </p>
                    <p className="truncate font-display text-sm font-black tracking-tight text-ivory">
                      GIET · Bhubaneswar
                    </p>
                  </div>
                </div>
              </div>
            </div>
            </TiltCard>
          </SlideIn>

          {/* Right — venue intro */}
          <SlideIn direction="right" delay={0.12} distance={110} className="lg:col-span-6">
            <Eyebrow index="11" label={gs.eyebrow} />
            <FruitStickerFooter
              className="home-base-fruit"
              headingId="giet-title"
              headline={gs.headline}
              farewells={[gs.placeName]}
              lines={[gs.description]}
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
              <span className="glass-chip inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold tracking-[0.26em] text-cyan-brand">
                <img
                  src="/images/giet-logo.png"
                  alt=""
                  aria-hidden="true"
                  className="size-5 shrink-0 rounded-full bg-white/95 object-contain p-[1.5px]"
                  draggable={false}
                />
                {gs.locationPill}
              </span>
              <a
                href={gs.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 py-2 font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/70 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
              >
                <span className="border-b border-ivory/30 pb-1 transition group-hover:border-ivory/70">
                  {gs.mapsLabel}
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
