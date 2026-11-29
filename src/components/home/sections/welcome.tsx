"use client";

import { eventConfig, welcomeCards } from "@/lib/content/event-data";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader, accentVar, gradientText } from "../shared";

type WelcomeCard = (typeof welcomeCards)[number];

export function Welcome() {
  return (
    <section
      id="welcome"
      aria-labelledby="welcome-title"
      className="relative scroll-mt-24 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[40vh] w-[70vw] -translate-x-1/2 rounded-full bg-electric-purple/15 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="welcome-title"
          pill="WELCOME TO"
          title={
            <>
              Welcome to <span className="text-gradient-brand">{eventConfig.name}</span>
            </>
          }
          description="Four forces shape the INNOVATEX experience — a hackathon that feels like stepping into a living, breathing world."
        />

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {welcomeCards.map((card, i) => (
            <Reveal
              key={card.id}
              delay={i * 0.08}
              className={cn(i === 0 && "md:row-span-2", i === 3 && "md:col-span-2")}
            >
              <WelcomeCardItem card={card} index={i} tall={i === 0} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function WelcomeCardItem({
  card,
  index,
  tall,
}: {
  card: WelcomeCard;
  index: number;
  tall: boolean;
}) {
  return (
    <article
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border border-ivory/10 bg-navy transition-all duration-500 hover:-translate-y-1 hover:scale-[1.01] hover:border-[var(--accent)] hover:shadow-[0_24px_70px_-24px_var(--accent)]",
        tall ? "min-h-[440px]" : "min-h-[280px]"
      )}
      style={accentVar(card.accent)}
    >
      <img
        src={card.image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/65 to-midnight/10" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-midnight/50 to-transparent" />

      <div className="relative flex h-full flex-col justify-end p-6 sm:p-7">
        <span className="font-hud text-[11px] uppercase tracking-[0.35em] text-ivory/55">
          0{index + 1} — Pillar
        </span>
        <h3
          className="mt-2 font-display text-3xl font-black uppercase tracking-tight sm:text-4xl"
          style={gradientText(card.accent)}
        >
          {card.title}
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory/80 sm:text-base">
          {card.description}
        </p>
        {tall && (
          <div className="mt-6 flex flex-wrap gap-2" aria-hidden>
            {["Hackathon", "Open world", "Mentors", "Demos"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-ivory/15 bg-midnight/50 px-3 py-1 font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/70 backdrop-blur"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
