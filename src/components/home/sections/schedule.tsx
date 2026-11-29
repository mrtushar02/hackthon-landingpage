"use client";

import { Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { schedule, type ScheduleItem } from "@/lib/content/event-data";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader } from "../shared";

function isTBA(value: string) {
  return !value || value.toUpperCase() === "TBA" || value.toLowerCase().startsWith("to be announced");
}

const STATUS_STYLES: Record<ScheduleItem["status"], string> = {
  TBA: "border-sunset-orange/40 bg-sunset-orange/10 text-sunset-orange",
  SCHEDULED: "border-cyan-brand/40 bg-cyan-brand/10 text-cyan-brand",
  LIVE: "border-neon-pink/50 bg-neon-pink/15 text-neon-pink",
  DONE: "border-ivory/20 bg-ivory/5 text-ivory/50",
};

export function Schedule() {
  return (
    <section
      id="schedule"
      aria-labelledby="schedule-title"
      className="relative scroll-mt-24 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-[-10%] top-[20%] h-[40vh] w-[40vw] rounded-full bg-electric-blue/8 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="schedule-title"
          pill="RUN OF SHOW"
          title={
            <>
              The <span className="text-gradient-brand">Schedule</span>
            </>
          }
          description="The arc of the event — from check-in to the closing ceremony."
        />

        <ol className="relative mt-14 space-y-6 border-l border-ivory/15 pl-8 sm:space-y-8 sm:pl-10">
          {schedule.map((item, i) => (
            <li key={item.id} className="relative" aria-label={item.activity}>
              <span
                aria-hidden
                className="absolute top-5 flex size-6 items-center justify-center rounded-full border border-electric-purple/60 bg-midnight -left-[45px] sm:-left-[53px]"
              >
                <span className="size-2 rounded-full bg-gradient-to-r from-neon-pink to-electric-purple shadow-[0_0_12px_rgba(240,68,168,0.8)]" />
              </span>
              <Reveal delay={i * 0.05}>
                <article className="rounded-2xl border border-ivory/10 bg-navy/60 p-5 transition hover:border-ivory/20 hover:bg-navy-light/50 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 font-hud text-[10px] font-semibold uppercase tracking-[0.2em]",
                        isTBA(item.startTime) ? STATUS_STYLES.TBA : "border-ivory/20 bg-ivory/5 text-ivory/80"
                      )}
                    >
                      {isTBA(item.startTime) ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" aria-hidden />
                          TBA
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" aria-hidden />
                          {item.startTime} – {item.endTime}
                        </span>
                      )}
                    </span>
                    <span className="font-hud text-[11px] uppercase tracking-[0.25em] text-ivory/50">
                      {item.day}
                    </span>
                    {item.status !== "TBA" && (
                      <Badge variant="outline" className={cn("font-hud text-[10px] uppercase tracking-[0.2em]", STATUS_STYLES[item.status])}>
                        {item.status}
                      </Badge>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ivory">
                    {item.activity}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/70">{item.description}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-ivory/55">
                    <MapPin className="size-3.5 text-cyan-brand" aria-hidden />
                    {item.location}
                  </p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-10">
          <p className="text-center font-hud text-[11px] uppercase tracking-[0.3em] text-ivory/45">
            Official timings will be announced by organizers.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
