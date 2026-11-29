"use client";

import { highlights, type Highlight } from "@/lib/content/event-data";
import { Reveal, SectionHeader, accentVar, withAlpha } from "../shared";

export function Highlights() {
  return (
    <section
      id="event"
      aria-labelledby="event-title"
      className="relative scroll-mt-24 border-y border-ivory/5 bg-navy/25 py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute right-[-15%] top-[-10%] h-[50vh] w-[45vw] rounded-full bg-neon-pink/10 blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-[45vh] w-[40vw] rounded-full bg-electric-blue/10 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            align="left"
            id="event-title"
            pill="EVENT HIGHLIGHTS"
            title={
              <>
                A Hackathon You Can <span className="text-gradient-brand">Walk Through</span>
              </>
            }
            description="INNOVATEX 6.0 blends a competitive build weekend with a playable open-world Odisha."
          />
          <span className="hidden shrink-0 font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/45 lg:block">
            Scroll to explore
          </span>
        </div>

        <div className="scrollbar-cinematic -mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 xl:grid-cols-4">
          {highlights.map((item, i) => (
            <Reveal key={item.id} delay={(i % 4) * 0.06} className="snap-start">
              <HighlightCard item={item} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function HighlightCard({ item, index }: { item: Highlight; index: number }) {
  return (
    <article
      className="group relative flex h-full min-h-[250px] w-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-ivory/10 bg-navy/80 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:bg-navy-light/80 hover:shadow-[0_0_50px_-12px_var(--accent)] sm:w-[360px] lg:w-auto"
      style={accentVar(item.accent)}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 bg-[var(--accent)] opacity-70 transition-opacity group-hover:opacity-100"
      />
      <div className="flex items-center justify-between">
        <span
          className="rounded-full border px-2.5 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.25em]"
          style={{
            borderColor: withAlpha(item.accent, "55"),
            backgroundColor: withAlpha(item.accent, "14"),
            color: item.accent,
          }}
        >
          {item.tag}
        </span>
        <span className="font-hud text-[11px] tracking-[0.3em] text-ivory/35">
          0{index + 1}
        </span>
      </div>

      <div className="mt-8">
        <h3 className="font-display text-2xl font-extrabold tracking-tight text-ivory">
          {item.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ivory/70">{item.description}</p>
      </div>

      <div
        className="mt-6 flex items-center gap-2 font-hud text-[11px] uppercase tracking-[0.25em]"
        style={{ color: item.accent }}
      >
        <span className="h-px w-6 bg-current" aria-hidden />
        INNOVATEX 6.0
      </div>
    </article>
  );
}
