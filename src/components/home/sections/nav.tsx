"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, LogIn, Menu, X } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import { eventConfig } from "@/lib/content/event-data";
import { scrollToSection } from "../shared";

const NAV_LINKS = [
  { label: "Home", id: "hero" },
  { label: "About", id: "about" },
  { label: "Event", id: "event" },
  { label: "Tracks", id: "tracks" },
  { label: "Schedule", id: "schedule" },
  { label: "Sponsors", id: "sponsors" },
];

const ACTIVE_OFFSET = 150;

export function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Track scroll position: nav opacity + active section highlight.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);

      let current: string | null = null;
      let best = -Infinity;
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top - ACTIVE_OFFSET;
        if (top <= 0 && top > best) {
          best = top;
          current = link.id;
        }
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <header id="top" className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        aria-label="Primary navigation"
        className={cn(
          "mx-auto flex h-14 max-w-7xl items-center justify-between rounded-2xl border px-3 transition-all duration-300 sm:px-4",
          scrolled
            ? "border-ivory/15 bg-[#0b0f1f]/90 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl"
            : "border-ivory/10 bg-navy/45 backdrop-blur-md"
        )}
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => go("hero")}
          aria-label={`${eventConfig.name} ${eventConfig.edition} — back to top`}
          className="flex items-center gap-2.5 rounded-lg px-1 py-1 transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
        >
          <ButterflyMark size={30} glow />
          <span className="font-hud text-sm font-bold uppercase tracking-[0.2em] text-ivory sm:text-base">
            {eventConfig.name}{" "}
            <span className="text-gradient-brand">{eventConfig.edition}</span>
          </span>
        </button>

        {/* Center links (desktop) */}
        <ul className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => go(link.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative rounded-md px-3 py-2.5 font-hud text-[12px] font-semibold uppercase tracking-[0.22em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60",
                    isActive ? "text-ivory" : "text-ivory/60 hover:text-ivory"
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("login")}
            className="hidden font-hud text-[12px] font-semibold uppercase tracking-[0.18em] text-ivory/80 hover:bg-ivory/5 hover:text-ivory sm:inline-flex"
          >
            <LogIn className="size-4" />
            Participant Login
          </Button>
          <Button
            size="sm"
            onClick={() => navigate("world")}
            className="h-9 bg-gradient-to-r from-neon-pink to-electric-purple px-4 font-hud text-[12px] font-bold uppercase tracking-[0.2em] text-white glow-pink transition hover:scale-[1.03] hover:from-neon-pink hover:to-electric-purple"
          >
            Explore
            <ArrowRight className="size-4" />
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-ivory/15 bg-ivory/5 text-ivory transition hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60 lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-ivory/15 bg-[#0b0f1f]/95 p-3 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <ul className="flex flex-col" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => go(link.id)}
                    aria-current={active === link.id ? "location" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-4 py-3.5 font-hud text-[13px] font-semibold uppercase tracking-[0.2em] text-ivory/75 transition hover:bg-ivory/5 hover:text-ivory",
                      active === link.id && "bg-ivory/5 text-ivory"
                    )}
                  >
                    {link.label}
                    {active === link.id && (
                      <span className="size-1.5 rounded-full bg-neon-pink" aria-hidden />
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-ivory/10 pt-3">
              <Button
                variant="outline"
                onClick={() => {
                  setOpen(false);
                  navigate("login");
                }}
                className="h-10 border-ivory/25 bg-transparent font-hud text-[12px] uppercase tracking-[0.18em] text-ivory hover:bg-ivory/10 hover:text-ivory"
              >
                <LogIn className="size-4" />
                Login
              </Button>
              <Button
                onClick={() => {
                  setOpen(false);
                  navigate("world");
                }}
                className="h-10 bg-gradient-to-r from-neon-pink to-electric-purple font-hud text-[12px] font-bold uppercase tracking-[0.18em] text-white"
              >
                Explore World
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
