"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { eventConfig, odishaSpots, type OdishaSpot } from "@/lib/content/event-data";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader } from "../shared";

/** Alternating tile proportions for the staggered gallery. */
const ASPECTS = ["aspect-[4/5]", "aspect-[3/4]", "aspect-[4/3]"];

/** Stagger offsets: 2 columns on sm (odd tiles pushed down), 3 columns on lg (middle column pushed down). */
function tileOffset(index: number) {
  return cn(index % 2 === 1 && "sm:mt-10", index % 3 === 1 ? "lg:mt-12" : "lg:mt-0");
}

export function Odisha() {
  const [selected, setSelected] = useState<OdishaSpot | null>(null);

  return (
    <section
      id="odisha"
      aria-labelledby="odisha-title"
      className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[20%] top-0 h-[40vh] w-[60vw] rounded-full bg-sunset-orange/10 blur-[160px]" />
        <div className="absolute bottom-0 right-[-12%] h-[50vh] w-[50vw] rounded-full bg-electric-purple/15 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="odisha-title"
          pill="DESTINATION: ODISHA"
          title={
            <>
              Odisha — <span className="text-gradient-brand">The Next Frontier</span>
            </>
          }
          description="The open world is inspired by real places. Browse the gallery, open a landmark to read its story — then drive there in-game."
        />

        <div className="mt-12 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {odishaSpots.map((spot, i) => (
            <Reveal key={spot.id} delay={(i % 3) * 0.08} className={tileOffset(i)}>
              <SpotTile spot={spot} index={i} onOpen={() => setSelected(spot)} />
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="overflow-hidden border-ivory/15 bg-[#0d1226] p-0 text-ivory sm:max-w-2xl">
          {selected && (
            <div>
              <div className="relative">
                <img
                  src={selected.image}
                  alt={`${selected.name}, ${selected.subtitle}`}
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1226] via-transparent to-transparent" />
              </div>
              <div className="relative -mt-10 p-6 sm:p-8">
                <DialogHeader>
                  <span className="font-hud text-[11px] uppercase tracking-[0.3em] text-sunset-orange">
                    {selected.subtitle}
                  </span>
                  <DialogTitle className="mt-1 font-display text-3xl font-extrabold tracking-tight">
                    {selected.name}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    About {selected.name}, {selected.subtitle}
                  </DialogDescription>
                </DialogHeader>
                <p className="mt-4 text-base leading-relaxed text-ivory/80">
                  {selected.description}
                </p>
                <p className="mt-5 font-hud text-[11px] uppercase tracking-[0.25em] text-ivory/45">
                  Featured as a landmark in the {eventConfig.name} open world
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function SpotTile({
  spot,
  index,
  onOpen,
}: {
  spot: OdishaSpot;
  index: number;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${spot.name}, ${spot.subtitle}`}
      className={cn(
        "group relative block w-full overflow-hidden rounded-2xl border border-ivory/10 text-left transition duration-300 hover:border-sunset-orange/50 hover:shadow-[0_20px_60px_-20px_rgba(255,155,88,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset-orange/60",
        ASPECTS[index % ASPECTS.length]
      )}
    >
      <img
        src={spot.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/35 to-transparent" />
      <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5" aria-hidden />

      <div className="absolute inset-x-0 bottom-0 p-5">
        <span className="font-hud text-[10px] uppercase tracking-[0.3em] text-sunset-orange">
          {spot.subtitle}
        </span>
        <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ivory">
          {spot.name}
        </h3>
        <p className="mt-2 max-h-0 overflow-hidden text-sm leading-relaxed text-ivory/85 opacity-0 transition-all duration-500 group-hover:max-h-36 group-hover:opacity-100">
          {spot.description}
        </p>
        <span className="mt-3 inline-flex items-center gap-1 font-hud text-[11px] uppercase tracking-[0.25em] text-ivory/60 transition group-hover:text-ivory">
          Read story
          <ChevronRight className="size-3.5" aria-hidden />
        </span>
      </div>
    </button>
  );
}
