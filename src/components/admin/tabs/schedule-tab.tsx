"use client";

import type { ScheduleItem } from "@/lib/content/event-data";
import { schedule } from "@/lib/content/event-data";
import { CalendarDays, Clock, Info, MapPin } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "../page-header";

const STATUS_BADGE: Record<
  ScheduleItem["status"],
  { label: string; badgeClass: string; dotClass: string }
> = {
  TBA: {
    label: "TBA",
    badgeClass:
      "glass-chip text-amber-300",
    dotClass: "bg-amber-400",
  },
  SCHEDULED: {
    label: "Scheduled",
    badgeClass:
      "glass-chip text-cyan-300",
    dotClass: "bg-cyan-400",
  },
  LIVE: {
    label: "Live",
    badgeClass:
      "glass-chip text-emerald-300",
    dotClass: "bg-emerald-400",
  },
  DONE: {
    label: "Done",
    badgeClass:
      "glass-chip text-slate-300",
    dotClass: "bg-slate-400",
  },
};

/**
 * Run-of-show timeline from the schedule config. Read-only for now —
 * schedule editing arrives with backend integration. PURE LIQUID GLASS.
 */
export function ScheduleTab() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Schedule"
        description="The run-of-show for INNOVATEX 6.0. Official dates and times are published by the organizers — pending values are marked TBA."
        actions={
          <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-1 font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
            {schedule.length} phases
          </span>
        }
      />

      <div className="glass rounded-2xl p-6">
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
                  className="glass-chip absolute left-0 top-1 flex size-4 items-center justify-center rounded-full sm:size-6"
                  aria-hidden
                >
                  <span className="size-1.5 rounded-full bg-cyan-brand sm:size-2" />
                </span>

                <div className="glass-chip rounded-xl p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-hud text-[10px] font-semibold tracking-[0.25em] text-cyan-brand/90 uppercase">
                        Phase {String(index + 1).padStart(2, "0")} · {item.day}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-ivory">
                        {item.activity}
                      </h2>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] uppercase ${badge.badgeClass}`}
                    >
                      <span className={`size-1.5 rounded-full ${badge.dotClass}`} aria-hidden />
                      {badge.label}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-ivory/60">{item.description}</p>

                  <Separator className="my-3 bg-white/8" />

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ivory/60">
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-3.5 text-cyan-brand" aria-hidden />
                      {item.startTime === "TBA" ? (
                        <span className="glass-chip rounded-full px-2 py-0.5 font-hud text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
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
      </div>

      <div className="glass-chip flex items-start gap-2 rounded-xl px-4 py-3 text-sm text-ivory/60">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          This timeline is read from the event configuration. Schedule editing arrives with
          backend integration.
        </p>
      </div>
    </div>
  );
}
