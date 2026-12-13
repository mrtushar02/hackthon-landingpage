"use client";

import { navigate } from "@/lib/router";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { PillPrimary, SlideIn } from "../shared";

/**
 * FINAL CTA — full-width closing panel over the persistent frame-sequence
 * background. No local backdrop image: the global sequence stays visible.
 */
export function FinalCta() {
  const { state } = useSiteState();
  const fc = state?.config.siteContent?.finalCta ?? DEFAULT_SITE_CONTENT.finalCta;
  const heroCopy = state?.config.siteContent?.hero ?? DEFAULT_SITE_CONTENT.hero;
  const revealed = state?.config?.datesRevealed ?? true;
  const dates = state?.config?.dates ?? "13–14 March 2027";
  const registrationOpen = state?.config?.registrationOpen ?? true;
  return (
    <section
      aria-labelledby="final-cta-title"
      className="relative overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-midnight/70 via-midnight/35 to-midnight/75"
      />

      <SlideIn
        direction="up"
        className="relative z-10 mx-auto max-w-3xl px-6 py-28 text-center sm:py-36"
      >
        <p className="font-hud text-[11px] font-semibold uppercase tracking-[0.42em] text-ivory/55">
          {revealed
            ? `${dates.toUpperCase()} · ${fc.locationSuffix}`
            : `DATES TO BE ANNOUNCED · ${fc.locationSuffix}`}
        </p>
        <h2
          id="final-cta-title"
          className="mt-6 font-display text-5xl font-black leading-[1.02] tracking-tight text-ivory sm:text-7xl"
        >
          {fc.headingLine1}
          <br />
          <span className="text-gradient-pink-blue">{fc.headingLine2}</span>
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <PillPrimary onClick={() => navigate("register")}>
            {registrationOpen ? heroCopy.secondaryCtaOpen : heroCopy.secondaryCtaClosed}
          </PillPrimary>
        </div>
      </SlideIn>
    </section>
  );
}
