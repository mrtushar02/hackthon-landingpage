"use client";

import { ArrowUpRight, Handshake } from "lucide-react";
import { eventConfig, sponsors as defaultSponsors } from "@/lib/content/event-data";
import { useSiteState } from "@/lib/live/site-state-context";
import { resolveSponsorIcon } from "@/lib/sponsor-icons";
import { Eyebrow, Section, SectionContainer, SlideIn } from "../shared";
import { PartnerLogo } from "./partner-logo";

/** Rotating accent for the badge top bars and logo marks. */
const ACCENTS = ["#ff9b58", "#e15aa8", "#7fd4e0", "#8d47e8", "#7ef29d", "#ffc76b"];

/** Prefilled WhatsApp enquiry to the official event desk. */
const PARTNER_MESSAGE = encodeURIComponent(
  "Hi InnovateX team, I'd like to become a partner / sponsor for InnovateX 6.0. Could you share the partnership details?"
);
const PARTNER_HREF = `https://wa.me/${eventConfig.socials.whatsapp.replace("https://wa.me/", "")}?text=${PARTNER_MESSAGE}`;

/**
 * 06 / PARTNERS — "Backed by the institute."
 * Live database-synced alliance wall: reads admin-configured sponsors with custom
 * icons and colors when present, falling back cleanly to default partners.
 */
export function Sponsors() {
  const { state } = useSiteState();
  const sponsorsList =
    state?.config.sponsors ??
    defaultSponsors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      icon: "Handshake",
      accent: ACCENTS[idx % ACCENTS.length],
      logo: s.logo,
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
            <Eyebrow index="06" label="Partners" />
            <h2
              id="sponsors-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl"
            >
              BACKED BY THE
              <br />
              <span className="text-gradient-brand">INSTITUTE.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/80">
              Institutions, councils and communities that make InnovateX 6.0 possible.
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
        <div className="relative z-10 mt-12 space-y-4" aria-label="Partners and accreditations">
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="edge-fade-x overflow-hidden">
              <div
                className={rowIdx === 0 ? "marquee-track" : "marquee-track-reverse"}
                style={{ animationDuration: rowIdx === 0 ? "36s" : "42s" }}
              >
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-stretch gap-4 pe-4" aria-hidden={half === 1}>
                    {row.map((sponsor, idx) => {
                      const accent = sponsor.accent || ACCENTS[idx % ACCENTS.length];
                      const CustomIcon = sponsor.icon && sponsor.icon !== "Monogram"
                        ? resolveSponsorIcon(sponsor.icon)
                        : null;
                      return (
                        <div
                          key={`${half}-${sponsor.id}`}
                          className="glass-lg group relative flex w-64 shrink-0 flex-col items-center overflow-hidden rounded-3xl px-5 pb-5 pt-7 text-center transition duration-300 hover:-translate-y-1 hover:border-ivory/20"
                        >
                          <span
                            aria-hidden
                            className="absolute inset-x-0 top-0 h-[3px] opacity-80 transition duration-500 group-hover:opacity-100"
                            style={{
                              background: `linear-gradient(90deg, ${accent}, transparent 85%)`,
                            }}
                          />
                          {CustomIcon && sponsor.id.startsWith("sponsor-") ? (
                            <span
                              className="glass-chip flex size-16 items-center justify-center rounded-2xl border border-white/15"
                              style={{ color: accent }}
                            >
                              <CustomIcon className="size-8" aria-hidden />
                            </span>
                          ) : (
                            <PartnerLogo
                              monogram={sponsor.logo.monogram}
                              shape={sponsor.logo.shape}
                              accent={accent}
                            />
                          )}
                          <p className="mt-4 text-gradient-brand font-display text-xl font-black">
                            {sponsor.name}
                          </p>
                          <p className="mt-2 font-hud text-[9px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-ivory/75">
                            {sponsor.category}
                          </p>
                          <span
                            aria-hidden
                            className="mx-auto mt-3 block h-0.5 w-8 rounded-full transition-all duration-500 group-hover:w-14"
                            style={{ backgroundColor: accent }}
                          />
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
                  Partnership desk · open
                </p>
                <h3 className="mt-2 font-display text-xl font-black leading-tight tracking-tight text-ivory sm:text-3xl">
                  Want to become a partner or sponsor?
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-ivory/75 sm:text-base">
                  Put your brand in front of 400+ builders at GIET. Talk to the event desk about
                  partnership tiers, visibility and on-ground activations.
                </p>
              </div>
            </div>

            <a
              href={PARTNER_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="partners-cta__button inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 font-hud text-xs font-bold uppercase tracking-[0.2em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
            >
              Become a partner
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </SlideIn>
      </SectionContainer>
    </Section>
  );
}
