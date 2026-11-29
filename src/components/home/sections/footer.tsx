"use client";

import { ArrowUp, Globe, Instagram, Linkedin, type LucideIcon } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { scrollToSection } from "../shared";

const EXPLORE_LINKS = [
  { id: "schedule", label: "Run of Show" },
  { id: "tracks", label: "Problem Statement" },
  { id: "guidelines", label: "Guidelines" },
  { id: "prizes", label: "Rewards" },
  { id: "world", label: "Open World" },
  { id: "gallery", label: "Gallery" },
  { id: "giet", label: "GIET" },
];

const PARTICIPATE_LINKS = [
  { label: "Register", action: () => navigate("register") },
  { label: "Sign in", action: () => navigate("login") },
  { label: "Dashboard", action: () => navigate("participant") },
  { label: "Admin", action: () => navigate("admin") },
];

const SOCIAL_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Instagram", href: eventConfig.socials.instagram, icon: Instagram },
  { label: "LinkedIn", href: eventConfig.socials.linkedin, icon: Linkedin },
  { label: "Website", href: eventConfig.socials.website, icon: Globe },
];

/**
 * FOOTER — minimal reference-style footer pinned to the viewport bottom
 * (mt-auto in the page shell), safe-area aware.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ivory/10 bg-navy/50 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-6xl px-6 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-14">
        {/* Row 1 — brand + navigation */}
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div>
            <div className="flex items-center gap-3">
              <ButterflyMark size={30} />
              <span className="font-display text-lg font-extrabold tracking-wide text-ivory">
                INNOVATEX <span className="text-gradient-pink-blue font-black">6.0</span>
              </span>
            </div>
            <div className="mt-5 flex gap-2.5">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="glass-chip inline-flex size-10 items-center justify-center rounded-full text-ivory/65 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                >
                  <Icon className="size-[18px]" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <div className="flex gap-16">
            <nav aria-label="Explore">
              <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/45">
                Explore
              </h3>
              <ul className="mt-5 space-y-3">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className="py-2 text-left text-sm text-ivory/60 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Participate">
              <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/45">
                Participate
              </h3>
              <ul className="mt-5 space-y-3">
                {PARTICIPATE_LINKS.map((link) => (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={link.action}
                      className="py-2 text-left text-sm text-ivory/60 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        {/* Row 2 — legal + back to top */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-6 sm:flex-row">
          <p className="text-xs text-ivory/45">© 2026 INNOVATEX 6.0 · GIET_ODISHA</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-2 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory/55 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
          >
            Back to top
            <ArrowUp className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}
