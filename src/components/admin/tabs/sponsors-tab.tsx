"use client";

import { sponsors } from "@/lib/content/event-data";
import { Handshake, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "../page-header";

/**
 * Sponsor inventory from the event configuration. All slots are currently
 * placeholders — partner onboarding arrives with backend integration.
 */
export function SponsorsTab() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Partnerships"
        title="Sponsors"
        description="Partner slots for INNOVATEX 6.0. Confirmed sponsors and brand assets will replace these placeholders once partnerships are finalized."
        actions={
          <Badge
            variant="outline"
            className="border-white/15 bg-white/5 font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase"
          >
            {sponsors.length} slots
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sponsors.map((sponsor) => (
          <Card key={sponsor.id} className="border-white/10 bg-navy p-4">
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-lg border border-white/10 bg-navy-light">
                <Handshake className="size-5 text-cyan-brand" aria-hidden />
              </span>
              {sponsor.placeholder ? (
                <Badge
                  variant="outline"
                  className="border-amber-400/40 bg-amber-400/10 font-hud text-[10px] tracking-[0.2em] text-amber-300 uppercase"
                >
                  Placeholder
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="border-emerald-400/40 bg-emerald-400/10 font-hud text-[10px] tracking-[0.2em] text-emerald-300 uppercase"
                >
                  Confirmed
                </Badge>
              )}
            </div>
            <div className="mt-4">
              <p className="font-display text-base font-semibold text-ivory">{sponsor.name}</p>
              <p className="mt-0.5 font-hud text-[10px] tracking-[0.2em] text-cyan-brand/90 uppercase">
                {sponsor.category}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{sponsor.description}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-cyan-400/25 bg-cyan-400/5 px-4 py-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Sponsor data is driven by the event configuration file. Sponsor management (logos,
          tiers, confirmed status) arrives with backend integration.
        </p>
      </div>
    </div>
  );
}
