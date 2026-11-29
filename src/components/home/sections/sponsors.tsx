"use client";

import { Building2, Clock, ExternalLink, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { sponsors, type Sponsor } from "@/lib/content/event-data";
import { Reveal, SectionHeader } from "../shared";

export function Sponsors() {
  return (
    <section
      id="sponsors"
      aria-labelledby="sponsors-title"
      className="relative scroll-mt-24 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-12%] top-[10%] h-[40vh] w-[40vw] rounded-full bg-cyan-brand/8 blur-[160px]" />
        <div className="absolute bottom-0 right-[-12%] h-[45vh] w-[40vw] rounded-full bg-electric-purple/12 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="sponsors-title"
          pill="PARTNERS"
          title={
            <>
              Backed by <span className="text-gradient-brand">Believers</span>
            </>
          }
          description="INNOVATEX 6.0 is powered by partners who support the next generation of builders."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((sponsor, i) => (
            <Reveal key={sponsor.id} delay={(i % 3) * 0.07}>
              <SponsorCard sponsor={sponsor} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-ivory/10 bg-navy/50 px-6 py-5 text-center sm:flex-row sm:text-left">
            <p className="text-base text-ivory/75">
              Interested in partnering? <span className="text-ivory">Reach us at the event desk.</span>
            </p>
            <Button
              variant="outline"
              onClick={() =>
                toast("Partnership details will be shared by the organizing team.", {
                  description: "Visit the event desk on campus to talk to the partnerships crew.",
                })
              }
              className="shrink-0 border-ivory/25 bg-transparent font-hud text-[12px] uppercase tracking-[0.2em] text-ivory hover:bg-ivory/10 hover:text-ivory"
            >
              <Handshake className="size-4" />
              Become a partner
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function SponsorCard({ sponsor }: { sponsor: Sponsor }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-ivory/10 bg-navy/60 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-ivory/20 hover:bg-navy-light/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-hud text-[11px] uppercase tracking-[0.25em] text-cyan-brand">
          {sponsor.category}
        </span>
        {sponsor.placeholder && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-ivory/25 px-2 py-0.5 font-hud text-[9px] uppercase tracking-[0.15em] text-ivory/50">
            <Clock className="size-3" aria-hidden />
            Announcement soon
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ivory">
        {sponsor.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ivory/65">{sponsor.description}</p>

      <div className="mt-auto pt-5">
        {sponsor.website && !sponsor.placeholder ? (
          <a
            href={sponsor.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-hud text-[11px] uppercase tracking-[0.2em] text-neon-pink hover:underline"
          >
            Visit partner
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/40">
            <Building2 className="size-3.5" aria-hidden />
            Partner slot
          </span>
        )}
      </div>
    </article>
  );
}
