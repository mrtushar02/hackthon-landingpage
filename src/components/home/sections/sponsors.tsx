"use client";

import { ArrowUpRight, Handshake } from "lucide-react";
import { sponsors as defaultSponsors } from "@/lib/content/event-data";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import type { LiveSponsorItem } from "@/lib/live/site-state";
import { useSiteState } from "@/lib/live/site-state-context";
import { resolveSponsorIcon } from "@/lib/sponsor-icons";
import { Eyebrow, Section, SectionContainer, SlideIn } from "../shared";
import { PartnerLogo } from "./partner-logo";

/** Rotating accent for the badge top bars and logo marks. */
const ACCENTS = ["#ff9b58", "#e15aa8", "#7fd4e0", "#8d47e8", "#7ef29d", "#ffc76b"];

/** Prefilled WhatsApp enquiry to Chief Organizer Chandan Dash (+91 77352 89562). */
const PARTNER_MESSAGE = encodeURIComponent(
  "Hi Chandan, I'd like to become a partner / sponsor for InnovateX 6.0. Could you share the partnership details?"
);
const PARTNER_HREF = `https://wa.me/917735289562?text=${PARTNER_MESSAGE}`;

/**
 * 06 / PARTNERS — "Backed by the institute."
 * Live database-synced alliance wall: reads admin-configured sponsors with custom
 * icons and colors when present, falling back cleanly to default partners.
 */
export function Sponsors() {
  const { state } = useSiteState();
  const ps = state?.config.siteContent?.partnersSection ?? DEFAULT_SITE_CONTENT.partnersSection;
  const sponsorsList: LiveSponsorItem[] =
    state?.config.sponsors ??
    defaultSponsors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      icon: "Brand",
      accent: ACCENTS[idx % ACCENTS.length],
      logo: s.logo,
      logoUrl: s.logoUrl,
      confirmed: !s.placeholder,
    }));

  const mid = Math.ceil(sponsorsList.length / 2);
  const rows =
    sponsorsList.length <= 2
      ? [sponsorsList]
      : [sponsorsList.slice(0, mid), sponsorsList.slice(mid)];

  return (
    <Section id="sponsors" labelledBy="sponsors-title" className="overflow-hidden">

      <SectionContainer className="relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SlideIn direction="left">
            <Eyebrow index="06" label={ps.eyebrow} />
            <h2
              id="sponsors-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl"
            >
              {ps.headingLine1}
              <br />
              <span className="text-gradient-brand">{ps.headingLine2}</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/80">
              {ps.subtitle}
            </p>
          </SlideIn>

          <SlideIn direction="right" delay={0.1}>
            <div className="flex flex-wrap gap-2.5">
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/80">
                The alliance
              </span>
              <span className="glass-chip rounded-full px-4 py-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-sunset-orange">
                {sponsorsList.length} partners
              </span>
            </div>
          </SlideIn>
        </div>
      </SectionContainer>

      {sponsorsList.length > 0 ? (
        <div className="relative z-10 mt-9 space-y-3" aria-label="Partners and accreditations">
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="edge-fade-x overflow-hidden">
              <div
                className={rowIdx === 0 ? "marquee-track" : "marquee-track-reverse"}
                style={{ animationDuration: rowIdx === 0 ? "34s" : "39s" }}
              >
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-stretch gap-3 pe-3" aria-hidden={half === 1}>
                    {row.map((sponsor, idx) => {
                      const accent = sponsor.accent || ACCENTS[idx % ACCENTS.length];
                      const useBrandMark =
                        !sponsor.logoUrl &&
                        (sponsor.icon === "Brand" ||
                          sponsor.icon === "Monogram" ||
                          (sponsor.icon === "Handshake" && sponsor.id.startsWith("sp")));
                      const CustomIcon = !useBrandMark && sponsor.icon
                        ? resolveSponsorIcon(sponsor.icon)
                        : null;
                      return (
                        <div
                          key={`${half}-${sponsor.id}`}
                          className="glass-lg group relative flex w-[198px] shrink-0 items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-2.5 text-left transition duration-300 hover:-translate-y-0.5 hover:border-ivory/25 sm:w-[216px]"
                        >
                          <span
                            aria-hidden
                            className="absolute inset-y-2 left-0 w-[2.5px] rounded-full opacity-80 transition duration-500 group-hover:opacity-100"
                            style={{ backgroundColor: accent }}
                          />
                          {sponsor.logoUrl ? (
                            <span
                              className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/95 p-1 shadow-sm"
                            >
                              <img
                                src={sponsor.logoUrl}
                                alt={`${sponsor.name} logo`}
                                className="h-full w-full object-contain"
                                loading="lazy"
                              />
                            </span>
                          ) : CustomIcon ? (
                            <span
                              className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15"
                              style={{ color: accent }}
                            >
                              <CustomIcon className="size-5" aria-hidden />
                            </span>
                          ) : (
                            <PartnerLogo
                              monogram={sponsor.logo.monogram}
                              shape={sponsor.logo.shape}
                              accent={accent}
                              brandName={sponsor.name}
                              size="sm"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-sm font-black tracking-tight text-ivory sm:text-[15px]">
                              {sponsor.name}
                            </p>
                            <p className="mt-0.5 truncate font-hud text-[8.5px] font-semibold uppercase tracking-[0.16em] text-ivory/65">
                              {sponsor.category}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Partnership enquiry */}
      <SectionContainer className="relative z-10 mt-12">
        <SlideIn direction="up" delay={0.12}>
          <div className="partners-cta flex flex-col items-start gap-6 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-3 sm:gap-4">
              <span className="partners-cta__icon flex size-11 shrink-0 items-center justify-center rounded-2xl sm:size-14">
                <Handshake className="size-5 text-sunset-orange sm:size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="flex items-center gap-2 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-sunset-orange sm:tracking-[0.3em]">
                  <span className="size-1.5 rounded-full bg-sunset-orange" aria-hidden="true" />
                  {ps.ctaBadge}
                </p>
                <h3 className="mt-2 font-display text-xl font-black leading-tight tracking-tight text-ivory sm:text-3xl">
                  {ps.ctaHeading}
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-ivory/75 sm:text-base">
                  {ps.ctaDescription}
                </p>
              </div>
            </div>

            <a
              href={ps.ctaHref || PARTNER_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="partners-cta__button inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 font-hud text-xs font-bold uppercase tracking-[0.2em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
            >
              {ps.ctaButtonLabel}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </SlideIn>
      </SectionContainer>
    </Section>
  );
}
