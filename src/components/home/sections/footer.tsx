"use client";

import { CalendarDays, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { Separator } from "@/components/ui/separator";
import { SocialButtons, scrollToSection, toTitleCase } from "../shared";

const EXPLORE_LINKS: { label: string; id: string }[] = [
  { label: "Home", id: "hero" },
  { label: "Event", id: "event" },
  { label: "Tracks", id: "tracks" },
  { label: "Schedule", id: "schedule" },
];

const JOIN_LINKS: { label: string; view: "register" | "login" | "admin" }[] = [
  { label: "Register", view: "register" },
  { label: "Participant Login", view: "login" },
  { label: "Admin", view: "admin" },
];

function notifyPlaceholder(label: string) {
  toast(`${label} page coming soon.`, {
    description: "Official documents will be published by the organizers.",
  });
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ivory/10 bg-[#060810] pb-[env(safe-area-inset-bottom)]">
      <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-electric-purple/70 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
              aria-label={`${eventConfig.name} ${eventConfig.edition} — back to top`}
            >
              <ButterflyMark size={40} glow />
              <span className="font-hud text-lg font-bold uppercase tracking-[0.2em] text-ivory">
                {eventConfig.name}{" "}
                <span className="text-gradient-brand">{eventConfig.edition}</span>
              </span>
            </button>
            <p className="font-script -rotate-1 origin-left mt-2 text-2xl text-neon-pink">
              {toTitleCase(eventConfig.tagline)}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/65">
              {eventConfig.description}
            </p>
            <SocialButtons className="mt-6" size="sm" />
          </div>

          {/* Explore */}
          <nav aria-label="Footer — explore" className="lg:col-span-2">
            <h3 className="font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/50">Explore</h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="py-1 text-sm text-ivory/75 transition hover:text-neon-pink focus-visible:outline-none focus-visible:text-neon-pink"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Join */}
          <nav aria-label="Footer — join" className="lg:col-span-2">
            <h3 className="font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/50">Join</h3>
            <ul className="mt-4 space-y-2.5">
              {JOIN_LINKS.map((link) => (
                <li key={link.view}>
                  <button
                    type="button"
                    onClick={() => navigate(link.view)}
                    className="py-1 text-sm text-ivory/75 transition hover:text-neon-pink focus-visible:outline-none focus-visible:text-neon-pink"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/50">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
                <span>{eventConfig.venue}</span>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
                <span>Email — to be announced</span>
              </li>
              <li className="flex gap-2.5">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
                <span>Dates — to be announced</span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-ivory/10" />

        <div className="flex flex-col items-center justify-between gap-3 text-xs text-ivory/50 sm:flex-row">
          <p>© 2026 {eventConfig.name} {eventConfig.edition}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => notifyPlaceholder("Terms")}
              className="transition hover:text-ivory focus-visible:outline-none focus-visible:text-ivory"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => notifyPlaceholder("Privacy")}
              className="transition hover:text-ivory focus-visible:outline-none focus-visible:text-ivory"
            >
              Privacy
            </button>
            <span className="font-hud text-[10px] uppercase tracking-[0.25em]">
              Odisha x Next-Gen Gaming
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
