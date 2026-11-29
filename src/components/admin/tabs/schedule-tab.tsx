"use client";

import type { ScheduleItem } from "@/lib/content/event-data";
import { schedule } from "@/lib/content/event-data";
import { CalendarDays, Clock, Info, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "../page-header";

const STATUS_BADGE: Record<
  ScheduleItem["status"],
  { label: string; badgeClass: string }
> = {
  TBA: { label: "TBA", badgeClass: "border-amber-400/40 bg-amber-400/10 text-amber-300" },
  SCHEDULED: { label: "Scheduled", badgeClass: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300" },
  LIVE: { label: "Live", badgeClass: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300" },
  DONE: { label: "Done", badgeClass: "border-slate-400/40 bg-slate-400/10 text-slate-300" },
};

/**
 * Run-of-show timeline from the schedule config. Read-only for now —
 * schedule editing arrives with backend integration.
 */
export function ScheduleTab() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Schedule"
        description="The run-of-show for INNOVATEX 6.0. Official dates and times are published by the organizers — pending values are marked TBA."
        actions={
          <Badge
            variant="outline"
            className="border-amber-400/40 bg-amber-400/10 font-hud text-[10px] tracking-[0.2em] text-amber-300 uppercase"
          >
            {schedule.length} phases
          </Badge>
        }
      />

      <Card className="border-white/10 bg-navy">
        <CardContent className="pt-6">
          <ol className="relative space-y-0">
            {/* vertical timeline spine */}
            <span
              className="absolute bottom-6 left-[7px] top-2 w-px bg-gradient-to-b from-electric-purple/60 via-electric-blue/40 to-transparent sm:left-[11px]"
              aria-hidden
            />
            {schedule.map((item, index) => {
              const badge = STATUS_BADGE[item.status];
              return (
                <li key={item.id} className="relative pb-8 pl-8 last:pb-0 sm:pl-12">
                  <span
                    className="absolute left-0 top-1 flex size-4 items-center justify-center rounded-full border border-white/20 bg-navy sm:size-6"
                    aria-hidden
                  >
                    <span className="size-1.5 rounded-full bg-cyan-brand sm:size-2" />
                  </span>

                  <div className="rounded-lg border border-white/10 bg-navy-light/40 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-hud text-[10px] font-semibold tracking-[0.25em] text-cyan-brand/90 uppercase">
                          Phase {String(index + 1).padStart(2, "0")} · {item.day}
                        </p>
                        <h2 className="mt-1 font-display text-lg font-semibold text-ivory">
                          {item.activity}
                        </h2>
                      </div>
                      <Badge variant="outline" className={badge.badgeClass}>
                        {badge.label}
                      </Badge>
                    </div>

                    <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>

                    <Separator className="my-3 bg-white/10" />

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-3.5 text-cyan-brand" aria-hidden />
                        {item.startTime === "TBA" ? (
                          <span className="rounded border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 font-hud text-[10px] tracking-wider text-amber-300 uppercase">
                            TBA
                          </span>
                        ) : (
                          <span>
                            {item.startTime} – {item.endTime}
                          </span>
                        )}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-cyan-brand" aria-hidden />
                        {item.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-cyan-brand" aria-hidden />
                        Day: {item.day}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 rounded-lg border border-cyan-400/25 bg-cyan-400/5 px-4 py-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          This timeline is read from the event configuration. Schedule editing arrives with
          backend integration.
        </p>
      </div>
    </div>
  );
}
