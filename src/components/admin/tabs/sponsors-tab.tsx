"use client";

import { sponsors } from "@/lib/content/event-data";
import { Handshake, Info } from "lucide-react";
import { PageHeader } from "../page-header";

/**
 * Sponsor inventory from the event configuration. All slots are currently
 * placeholders — partner onboarding arrives with backend integration.
 * PURE LIQUID GLASS surfaces.
 */
export function SponsorsTab() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Partnerships"
        title="Sponsors"
        description="Partner slots for INNOVATEX 6.0. Confirmed sponsors and brand assets will replace these placeholders once partnerships are finalized."
        actions={
          <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-1 font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
            {sponsors.length} slots
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sponsors.map((sponsor) => (
          <div key={sponsor.id} className="glass rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="glass-chip flex size-11 items-center justify-center rounded-xl p-2.5">
                <Handshake className="size-5 text-cyan-brand" aria-hidden />
              </span>
              {sponsor.placeholder ? (
                <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
                  Placeholder
                </span>
              ) : (
                <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.2em] text-emerald-300 uppercase">
                  Confirmed
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="font-display text-base font-semibold text-ivory">{sponsor.name}</p>
              <p className="mt-0.5 font-hud text-[10px] tracking-[0.2em] text-cyan-brand/90 uppercase">
                {sponsor.category}
              </p>
              <p className="mt-2 text-sm text-ivory/60">{sponsor.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-chip flex items-start gap-2 rounded-xl px-4 py-3 text-sm text-ivory/60">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Sponsor data is driven by the event configuration file. Sponsor management (logos,
          tiers, confirmed status) arrives with backend integration.
        </p>
      </div>
    </div>
  );
}
