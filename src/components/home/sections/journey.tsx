"use client";

import {
  Globe,
  Instagram,
  Linkedin,
  MessageCircle,
  QrCode,
  Send,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";

const CHANNEL_ICON_MAP: Record<string, LucideIcon> = {
  whatsapp: MessageCircle,
  instagram: Instagram,
  linkedin: Linkedin,
  telegram: Send,
  youtube: Youtube,
  globe: Globe,
};

/**
 * OFFICIAL CHANNELS (07) — live-editable QR code & direct communication channels.
 */
export function Journey() {
  const { state } = useSiteState();
  const cs = state?.config.siteContent?.channelsSection ?? DEFAULT_SITE_CONTENT.channelsSection;

  return (
    <section
      id="world"
      aria-label="Official channels — stay connected"
      className="relative overflow-hidden bg-midnight/35 py-24 sm:py-32"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/40 to-midnight/70"
      />

      <div className="relative flex items-center justify-center px-4 sm:px-6">
        <div className="glass glass-sheen relative w-full max-w-2xl rounded-[2rem] p-6 sm:p-9">
          <span
            aria-hidden
            className="num-outline absolute right-6 top-5 font-display text-5xl font-black opacity-70 sm:right-8 sm:top-6"
          >
            07
          </span>

          <div className="text-center">
            <span className="glass-chip inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
              <span aria-hidden className="size-1.5 rounded-full bg-cyan-brand" />
              {cs.badge}
            </span>
            <h3 className="mt-4 font-display text-3xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl">
              {cs.headingLine1} <span className="text-gradient-brand">{cs.headingLine2}</span>
            </h3>
            <p className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-ivory/80 sm:text-base">
              {cs.subtitle}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* QR tile */}
            <a
              href={cs.qrHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join the official community via QR code"
              className="glass mx-auto flex w-40 shrink-0 flex-col items-center rounded-2xl p-3.5 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50 sm:mx-0"
            >
              <div className="overflow-hidden rounded-xl shadow-sm">
                <img
                  src={cs.qrImage}
                  alt="Official Group QR Code"
                  width={128}
                  height={128}
                  loading="lazy"
                  className="size-28 rounded-xl object-cover sm:size-32"
                />
              </div>
              <span className="mt-2.5 flex items-center gap-1.5 font-hud text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory/75">
                <QrCode className="size-3" aria-hidden />
                {cs.qrCaption}
              </span>
            </a>

            {/* Direct cards */}
            <div className="flex flex-1 flex-col gap-2.5">
              {cs.channels.map((channel) => {
                const Icon = CHANNEL_ICON_MAP[channel.icon.toLowerCase()] ?? Globe;
                return (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass group flex items-center gap-3 rounded-2xl p-3 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
                    aria-label={`Open ${channel.label}: ${channel.handle}`}
                  >
                    <span
                      className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ color: channel.accent }}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-ivory">
                        {channel.label}
                      </span>
                      <span className="block truncate text-[11px] text-ivory/75">{channel.handle}</span>
                    </span>
                    <span
                      aria-hidden
                      className="glass-chip rounded-full px-3 py-1 font-hud text-[9px] font-bold uppercase tracking-[0.18em] text-ivory/85 transition group-hover:text-ivory"
                    >
                      Open
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
