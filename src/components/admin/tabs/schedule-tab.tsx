"use client";

import { useState } from "react";
import type { ScheduleItem } from "@/lib/content/event-data";
import { schedule as defaultSchedule } from "@/lib/content/event-data";
import { CalendarDays, Clock, Info, MapPin, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { apiFetch, errorMessage } from "../utils";
import { PageHeader } from "../page-header";

const STATUS_OPTIONS: ScheduleItem["status"][] = ["TBA", "SCHEDULED", "LIVE", "DONE"];

const STATUS_BADGE: Record<
  ScheduleItem["status"],
  { label: string; badgeClass: string; dotClass: string }
> = {
  TBA: {
    label: "TBA",
    badgeClass: "glass-chip text-amber-300",
    dotClass: "bg-amber-400",
  },
  SCHEDULED: {
    label: "Scheduled",
    badgeClass: "glass-chip text-cyan-300",
    dotClass: "bg-cyan-400",
  },
  LIVE: {
    label: "Live",
    badgeClass: "glass-chip text-emerald-300",
    dotClass: "bg-emerald-400",
  },
  DONE: {
    label: "Done",
    badgeClass: "glass-chip text-slate-300",
    dotClass: "bg-slate-400",
  },
};

export function ScheduleTab() {
  const { state, refresh } = useSiteState();
  const liveSchedule = state?.config.schedule ?? defaultSchedule;
  const [drafts, setDrafts] = useState<Record<string, ScheduleItem>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  function getItem(item: ScheduleItem): ScheduleItem {
    return drafts[item.id] ?? item;
  }

  function updateDraft(id: string, patch: Partial<ScheduleItem>, base: ScheduleItem) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? base), ...patch },
    }));
  }

  async function saveSchedule(nextItems: ScheduleItem[], id: string, message: string) {
    setSavingId(id);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify({ schedule: nextItems }),
      });
      broadcastSiteChange();
      await refresh();
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err, "Could not update schedule."));
    } finally {
      setSavingId(null);
    }
  }

  async function handleStatusChange(item: ScheduleItem, status: ScheduleItem["status"]) {
    const next = liveSchedule.map((entry) =>
      entry.id === item.id ? { ...getItem(item), status } : entry
    );
    await saveSchedule(next, item.id, `${item.activity} marked ${STATUS_BADGE[status].label}.`);
  }

  async function handleSaveItem(item: ScheduleItem) {
    const edited = getItem(item);
    const next = liveSchedule.map((entry) => (entry.id === item.id ? edited : entry));
    await saveSchedule(next, item.id, `Updated "${edited.activity}".`);
  }

  async function handleResetDefaults() {
    setDrafts({});
    await saveSchedule(defaultSchedule, "reset", "Schedule restored to defaults.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Schedule"
        description="Control run-of-show statuses, times and locations. Updates push immediately to the public timeline and participant dashboard."
        actions={
          <div className="flex items-center gap-2">
            <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-1 font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
              {liveSchedule.length} phases
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={savingId !== null}
              onClick={() => void handleResetDefaults()}
              className="rounded-full border-white/12 bg-white/[0.04] text-ivory hover:bg-white/[0.08]"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset defaults
            </Button>
          </div>
        }
      />

      <div className="glass rounded-2xl p-6">
        <ol className="relative space-y-0">
          <span
            className="absolute bottom-6 left-[7px] top-2 w-px bg-gradient-to-b from-electric-purple/60 via-electric-blue/40 to-transparent sm:left-[11px]"
            aria-hidden
          />
          {liveSchedule.map((rawItem, index) => {
            const item = getItem(rawItem);
            const badge = STATUS_BADGE[item.status];
            const isDirty = Boolean(drafts[rawItem.id]);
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

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] uppercase ${badge.badgeClass}`}
                      >
                        <span className={`size-1.5 rounded-full ${badge.dotClass}`} aria-hidden />
                        {badge.label}
                      </span>
                      <Select
                        value={item.status}
                        disabled={savingId === item.id}
                        onValueChange={(value) =>
                          void handleStatusChange(
                            rawItem,
                            value as ScheduleItem["status"]
                          )
                        }
                      >
                        <SelectTrigger
                          aria-label={`Status for ${item.activity}`}
                          className="h-8 min-w-[120px] rounded-full text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {STATUS_BADGE[opt].label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <span className="flex items-center gap-1.5 text-[11px] text-ivory/55">
                        <CalendarDays className="size-3 text-cyan-brand" aria-hidden />
                        Day
                      </span>
                      <Input
                        value={item.day}
                        onChange={(e) => updateDraft(rawItem.id, { day: e.target.value }, rawItem)}
                        aria-label={`${item.activity} day`}
                        className="h-8 rounded-lg border-white/12 bg-white/[0.04] text-xs text-ivory"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="flex items-center gap-1.5 text-[11px] text-ivory/55">
                        <Clock className="size-3 text-cyan-brand" aria-hidden />
                        Start time
                      </span>
                      <Input
                        value={item.startTime}
                        onChange={(e) =>
                          updateDraft(rawItem.id, { startTime: e.target.value }, rawItem)
                        }
                        aria-label={`${item.activity} start time`}
                        className="h-8 rounded-lg border-white/12 bg-white/[0.04] text-xs text-ivory"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="flex items-center gap-1.5 text-[11px] text-ivory/55">
                        <MapPin className="size-3 text-cyan-brand" aria-hidden />
                        Location
                      </span>
                      <Input
                        value={item.location}
                        onChange={(e) =>
                          updateDraft(rawItem.id, { location: e.target.value }, rawItem)
                        }
                        aria-label={`${item.activity} location`}
                        className="h-8 rounded-lg border-white/12 bg-white/[0.04] text-xs text-ivory"
                      />
                    </div>
                  </div>

                  <Separator className="my-3 bg-white/8" />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-ivory/65">{item.description}</p>
                    {isDirty ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingId === item.id}
                        onClick={() => void handleSaveItem(rawItem)}
                        className="rounded-full bg-ivory text-xs font-semibold text-midnight hover:bg-white"
                      >
                        <Save className="size-3.5" aria-hidden />
                        Save phase
                      </Button>
                    ) : null}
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
          Schedule status and timing edits are stored in the live event configuration and appear on
          the public Run of Show and Participant Dashboard instantly.
        </p>
      </div>
    </div>
  );
}
