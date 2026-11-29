"use client";

import { toast } from "sonner";
import { CalendarDays, Mail, MapPin } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { SocialButtons, scrollToSection } from "../shared";

const EXPLORE_LINKS = [
  { id: "world", label: "World" },
  { id: "event", label: "Event" },
  { id: "tracks", label: "Tracks" },
  { id: "prizes", label: "Prizes" },
];

const PARTICIPATE_LINKS = [
  { label: "Register", action: () => navigate("register") },
  { label: "Participant login", action: () => navigate("login") },
  { label: "Participant dashboard", action: () => navigate("participant") },
  { label: "Admin", action: () => navigate("admin") },
];

function FooterLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left text-sm text-ivory/60 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
    >
      {label}
    </button>
  );
}

/**
 * FOOTER — deep navy glass base pinned to the viewport bottom
 * (mt-auto in the page shell), safe-area aware.
 */
export function SiteFooter() {
  const comingSoon = () =>
    toast("Coming soon", {
      description: "Legal pages will be published with the official site launch.",
    });

  return (
    <footer className="mt-auto border-t border-ivory/10 bg-navy/60 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-6xl px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <ButterflyMark size={34} />
              <span className="font-display text-lg font-extrabold tracking-wide text-ivory">
                INNOVATEX <span className="text-gradient-pink-blue font-black">6.0</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/55">
              {eventConfig.organizerLine}
            </p>
            <SocialButtons className="mt-6" />
          </div>

          {/* Explore */}
          <nav aria-label="Explore">
            <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/45">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.id}>
                  <FooterLink
                    label={link.label}
                    onClick={() => scrollToSection(link.id)}
                  />
                </li>
              ))}
            </ul>
          </nav>

          {/* Participate */}
          <nav aria-label="Participate">
            <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/45">
              Participate
            </h3>
            <ul className="mt-5 space-y-3">
              {PARTICIPATE_LINKS.map((link) => (
                <li key={link.label}>
                  <FooterLink label={link.label} onClick={link.action} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/45">
              Contact
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-ivory/60">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-ivory/40" aria-hidden />
                <span>
                  GIET Campus, Baniatangi
                  <br />
                  Khordha, Odisha
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-ivory/40" aria-hidden />
                <span>To be announced</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CalendarDays className="size-4 shrink-0 text-ivory/40" aria-hidden />
                <span>Event dates to be announced</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-7 sm:flex-row">
          <p className="text-xs text-ivory/45">
            © 2026 INNOVATEX 6.0 · {eventConfig.venue}
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={comingSoon}
              className="text-xs text-ivory/45 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={comingSoon}
              className="text-xs text-ivory/45 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
            >
              Privacy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
