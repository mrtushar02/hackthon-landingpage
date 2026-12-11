"use client";

import {
  Instagram,
  Linkedin,
  MessageCircle,
  QrCode,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { eventConfig } from "@/lib/content/event-data";

/**
 * OFFICIAL CHANNELS (07) — the ways to stay connected with InnovateX.
 * A scannable QR joins the main WhatsApp corridor, with direct cards
 * underneath for WhatsApp, Instagram and LinkedIn.
 */
export function Journey() {
  const channels = [
    {
      id: "whatsapp",
      label: "WhatsApp",
      handle: "Event desk broadcasts",
      href: eventConfig.socials.whatsapp,
      icon: MessageCircle,
      accent: "#7ef29d",
    },
    {
      id: "instagram",
      label: "Instagram",
      handle: "@innovatex_5.0_giet",
      href: eventConfig.socials.instagram,
      icon: Instagram,
      accent: "#e15aa8",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "GIET Hackathon Club",
      href: eventConfig.socials.linkedin,
      icon: Linkedin,
      accent: "#7fd4e0",
    },
  ] as const;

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
              Official Channels
            </span>
            <h3 className="mt-4 font-display text-3xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl">
              STAY <span className="text-gradient-brand">CONNECTED.</span>
            </h3>
            <p className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-ivory/80 sm:text-base">
              Scan the QR code or tap the direct button to join our official communication
              corridors.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* QR tile */}
            <div className="glass mx-auto flex w-40 shrink-0 flex-col items-center rounded-2xl p-3.5 sm:mx-0">
              <div className="rounded-xl bg-ivory p-2.5">
                <QRCodeSVG
                  value={eventConfig.socials.whatsapp}
                  size={112}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#070811"
                />
              </div>
              <span className="mt-2.5 flex items-center gap-1.5 font-hud text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory/75">
                <QrCode className="size-3" aria-hidden />
                Scan to join
              </span>
            </div>

            {/* Direct cards */}
            <div className="flex flex-1 flex-col gap-2.5">
              {channels.map((channel) => {
                const Icon = channel.icon;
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
