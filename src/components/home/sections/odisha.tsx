"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { odishaSpots, type OdishaSpot } from "@/lib/content/event-data";
import { Reveal, Section, SectionContainer, SectionHeader } from "../shared";

/**
 * HERITAGE — a horizontally scrolling gallery of real Odisha landmarks.
 * Tall snap-aligned tiles with glass caption bars; every tile opens a
 * dialog with the full description.
 */
export function Heritage() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<OdishaSpot | null>(null);
  const [canScroll, setCanScroll] = useState({ prev: false, next: true });

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScroll({
      prev: el.scrollLeft > 8,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows]);

  const scrollBy = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <Section id="odisha" labelledBy="odisha-title" className="overflow-hidden">
      <div
        aria-hidden
        className="ambient-orb left-[6%] top-[10%] h-[380px] w-[380px] bg-electric-blue/25"
      />

      <SectionContainer>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            id="odisha-title"
            align="left"
            className="max-w-2xl"
            pill="Discover Odisha"
            title={
              <>
                The land behind <span className="text-gradient-brand">the world</span>
              </>
            }
            description="Every region in the open world is drawn from a real place. Consider this your invitation to visit them."
          />
          <Reveal delay={0.15} className="flex gap-2.5">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              disabled={!canScroll.prev}
              aria-label="Scroll gallery left"
              className="glass-chip flex size-11 items-center justify-center rounded-full text-ivory/75 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40 disabled:opacity-30"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              disabled={!canScroll.next}
              aria-label="Scroll gallery right"
              className="glass-chip flex size-11 items-center justify-center rounded-full text-ivory/75 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40 disabled:opacity-30"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </Reveal>
        </div>
      </SectionContainer>

      <Reveal delay={0.1}>
        <div className="relative">
          <ul
            ref={trackRef}
            className="scrollbar-cinematic flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-6 pb-6 pt-2 [scroll-padding-left:1.5rem] sm:px-10 lg:px-[max(1.5rem,calc((100vw-72rem)/2))]"
            aria-label="Odisha heritage gallery"
          >
            {odishaSpots.map((spot) => (
              <li
                key={spot.id}
                className="shrink-0 snap-center"
              >
                <button
                  type="button"
                  onClick={() => setSelected(spot)}
                  aria-haspopup="dialog"
                  aria-label={`${spot.name}, ${spot.subtitle} — open details`}
                  className="group relative h-[420px] w-[320px] overflow-hidden rounded-3xl border border-ivory/10 text-left transition duration-300 hover:border-ivory/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/70"
                >
                  <img
                    src={spot.image}
                    alt={spot.name}
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-transparent to-midnight/20"
                  />
                  <div className="glass absolute inset-x-3 bottom-3 rounded-2xl p-4">
                    <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-brand">
                      {spot.subtitle}
                    </p>
                    <p className="mt-1.5 font-display text-lg font-bold tracking-tight text-ivory">
                      {spot.name}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {/* Edge fades */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-midnight to-transparent sm:w-12"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-midnight to-transparent sm:w-12"
          />
        </div>
      </Reveal>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="glass-deep max-w-lg rounded-3xl border-ivory/15 p-0">
          {selected && (
            <div>
              <div className="relative h-56 overflow-hidden rounded-t-3xl">
                <img
                  src={selected.image}
                  alt={selected.name}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-navy to-transparent"
                />
              </div>
              <div className="p-6 sm:p-8">
                <DialogHeader className="space-y-0 text-left">
                  <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-brand">
                    {selected.subtitle}
                  </p>
                  <DialogTitle className="mt-2 font-display text-2xl font-black tracking-tight text-ivory">
                    {selected.name}
                  </DialogTitle>
                  <DialogDescription className="mt-3 text-sm leading-relaxed text-ivory/70 sm:text-base">
                    {selected.description}
                  </DialogDescription>
                </DialogHeader>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
