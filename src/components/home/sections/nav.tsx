"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogIn, Menu, X } from "lucide-react";
import { navigate } from "@/lib/router";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { cn } from "@/lib/utils";
import { EASE } from "../shared";

const NAV_LINKS = [
  { id: "schedule", label: "Run of Show" },
  { id: "tracks", label: "Problem Statement" },
  { id: "guidelines", label: "Guidelines" },
  { id: "prizes", label: "Rewards" },
  { id: "world", label: "World" },
  { id: "giet", label: "GIET" },
] as const;

/**
 * Floating liquid-glass navigation. One deep-glass bar with a pill-group
 * of liquid links (scroll-spy highlights the active section), a frosted
 * login pill and a solid ivory Register pill.
 */
export function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: highlight the pill of the section currently in view.
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => !!el
    );
    if (sections.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Close the mobile sheet when switching to desktop viewport widths.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60]">
      <div className="pointer-events-auto mx-auto mt-4 max-w-6xl px-4 sm:px-6">
        <nav
          aria-label="Primary"
          className={cn(
            "flex h-14 items-center justify-between gap-3 rounded-full px-2.5 pl-3 transition-all duration-500 sm:h-16 sm:px-3 sm:pl-4",
            "glass-deep shadow-[0_24px_60px_rgba(2,4,12,0.55)]",
            scrolled && "bg-midnight/60"
          )}
        >
          {/* Brand pill */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="pill-link flex shrink-0 items-center gap-2.5 px-2 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
            aria-label="INNOVATEX 6.0 — back to top"
          >
            <ButterflyMark size={26} />
            <span className="font-display text-[15px] font-extrabold tracking-wide text-ivory">
              INNOVATEX{" "}
              <span className="text-gradient-pink-blue font-black">6.0</span>
            </span>
          </button>

          {/* Liquid link pills */}
          <ul className="hidden items-center gap-0.5 rounded-full border border-ivory/8 bg-white/[0.03] p-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  data-active={active === link.id}
                  onClick={() => go(link.id)}
                  className="pill-link px-3 py-1.5 font-hud text-[12px] font-semibold uppercase tracking-[0.14em] text-ivory/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate("login")}
              aria-label="Participant sign in"
              className="pill-link hidden size-10 items-center justify-center text-ivory/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40 sm:inline-flex"
            >
              <LogIn className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => navigate("register")}
              className="rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-midnight shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className="pill-link inline-flex size-10 items-center justify-center text-ivory/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40 lg:hidden"
            >
              {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="nav-sheet"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="pointer-events-auto mx-4 mt-3 sm:mx-6 lg:hidden"
          >
            <div className="glass-deep rounded-3xl p-3">
              <ul className="flex flex-col">
                {NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => go(link.id)}
                      className="pill-link w-full px-4 py-3.5 text-left font-hud text-base font-semibold uppercase tracking-[0.16em] text-ivory/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2 border-t border-ivory/10 p-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("register");
                  }}
                  className="flex-1 rounded-full bg-ivory px-5 py-3 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("login");
                  }}
                  className="pill-link glass-chip flex-1 px-5 py-3 font-hud text-sm font-semibold uppercase tracking-[0.18em] text-ivory/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40"
                >
                  Sign in
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
