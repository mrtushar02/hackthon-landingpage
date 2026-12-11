"use client";

import { useState } from "react";
import type { ScheduleItem } from "@/lib/content/event-data";
import { schedule as defaultSchedule } from "@/lib/content/event-data";
import {
  CalendarDays,
  Clock,
  Info,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

function validateScheduleItem(
  item: ScheduleItem,
  allItems: ScheduleItem[]
): string | null {
  const activity = item.activity.trim();
  const day = item.day.trim();
  const start = item.startTime.trim();
  const location = item.location.trim();

  if (activity.length < 2 || activity.length > 90) {
    return "Activity title must be between 2 and 90 characters.";
  }
  if (day.length < 2 || day.length > 40) {
    return "Day label must be between 2 and 40 characters.";
  }
  if (!start || start.length > 32) {
    return "Start time is required (max 32 characters).";
  }
  if (!location || location.length > 90) {
    return "Location is required (max 90 characters).";
  }
  const dup = allItems.some(
    (other) =>
      other.id !== item.id &&
      other.activity.trim().toLowerCase() === activity.toLowerCase()
  );
  if (dup) {
    return "Another schedule phase already uses that activity name.";
  }
  return null;
}

export function ScheduleTab() {
  const { state, refresh } = useSiteState();
  const liveSchedule = state?.config.schedule ?? defaultSchedule;
  const [drafts, setDrafts] = useState<Record<string, ScheduleItem>>({});
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  // Add-new-phase composer state
  const [addOpen, setAddOpen] = useState(false);
  const [newActivity, setNewActivity] = useState("");
  const [newDay, setNewDay] = useState("Day 1");
  const [newStart, setNewStart] = useState("10:00 AM");
  const [newLocation, setNewLocation] = useState("Main Auditorium");
  const [newDesc, setNewDesc] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  function getItem(item: ScheduleItem): ScheduleItem {
    return drafts[item.id] ?? item;
  }

  function updateDraft(id: string, patch: Partial<ScheduleItem>, base: ScheduleItem) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? base), ...patch },
    }));
    setItemErrors((prev) => {
      if (!prev[id]) return prev;
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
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
    const edited = { ...getItem(item), status };
    const next = liveSchedule.map((entry) => (entry.id === item.id ? edited : entry));
    const err = validateScheduleItem(edited, next);
    if (err) {
      setItemErrors((prev) => ({ ...prev, [item.id]: err }));
      toast.error(err);
      return;
    }
    await saveSchedule(next, item.id, `${edited.activity} marked ${STATUS_BADGE[status].label}.`);
  }

  async function handleSaveItem(item: ScheduleItem) {
    const edited = getItem(item);
    const next = liveSchedule.map((entry) => (entry.id === item.id ? edited : entry));
    const err = validateScheduleItem(edited, next);
    if (err) {
      setItemErrors((prev) => ({ ...prev, [item.id]: err }));
      toast.error(err);
      return;
    }
    await saveSchedule(next, item.id, `Updated "${edited.activity.trim()}".`);
  }

  async function handleDeleteItem(id: string, activity: string) {
    if (liveSchedule.length <= 1) {
      toast.error("At least one schedule phase must remain in the timeline.");
      return;
    }
    const next = liveSchedule.filter((entry) => entry.id !== id);
    await saveSchedule(next, id, `Removed "${activity}".`);
  }

  async function handleAddPhase(e: React.FormEvent) {
    e.preventDefault();
    const candidate: ScheduleItem = {
      id: `phase-${Date.now()}`,
      activity: newActivity.trim(),
      day: newDay.trim(),
      startTime: newStart.trim(),
      endTime: "—",
      location: newLocation.trim(),
      description: newDesc.trim() || "Organizer-scheduled milestone.",
      status: "SCHEDULED",
    };
    const next = [...liveSchedule, candidate];
    const err = validateScheduleItem(candidate, next);
    if (err) {
      setAddError(err);
      return;
    }
    setAddError(null);
    await saveSchedule(next, candidate.id, `Added "${candidate.activity}" to schedule.`);
    setNewActivity("");
    setNewDesc("");
    setAddOpen(false);
  }

  async function handleResetDefaults() {
    setDrafts({});
    setItemErrors({});
    await saveSchedule(defaultSchedule, "reset", "Schedule restored to defaults.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Schedule"
        description="Edit timeline phases, venues, and live status indicators with built-in validation. Changes sync instantly."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-1 font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
              {liveSchedule.length} phases
            </span>
            <Button
              type="button"
              size="sm"
              onClick={() => setAddOpen((v) => !v)}
              className="rounded-full bg-ivory text-midnight hover:bg-white"
            >
              <Plus className="size-3.5" aria-hidden />
              Add phase
            </Button>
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

      {addOpen ? (
        <form
          onSubmit={(e) => void handleAddPhase(e)}
          className="glass space-y-4 rounded-2xl p-5"
          noValidate
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-base font-semibold text-ivory">
              Add Schedule Phase
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-sch-act">Activity name</Label>
              <Input
                id="new-sch-act"
                value={newActivity}
                onChange={(e) => {
                  setNewActivity(e.target.value);
                  setAddError(null);
                }}
                placeholder="e.g. Mentor Checkpoint 1"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-sch-day">Day</Label>
              <Input
                id="new-sch-day"
                value={newDay}
                onChange={(e) => {
                  setNewDay(e.target.value);
                  setAddError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-sch-start">Start time</Label>
              <Input
                id="new-sch-start"
                value={newStart}
                onChange={(e) => {
                  setNewStart(e.target.value);
                  setAddError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-sch-loc">Location</Label>
              <Input
                id="new-sch-loc"
                value={newLocation}
                onChange={(e) => {
                  setNewLocation(e.target.value);
                  setAddError(null);
                }}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-sch-desc">Description</Label>
            <Input
              id="new-sch-desc"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief notes shown on timeline card…"
            />
          </div>
          {addError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {addError}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={savingId !== null}>
              Save phase
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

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
            const err = itemErrors[rawItem.id];
            return (
              <li key={item.id} className="relative pb-8 pl-8 last:pb-0 sm:pl-12">
                <span
                  className="glass-chip absolute left-0 top-1 flex size-4 items-center justify-center rounded-full sm:size-6"
                  aria-hidden
                >
                  <span className="size-1.5 rounded-full bg-cyan-brand sm:size-2" />
                </span>

                <div className="rounded-xl border border-white/12 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-hud text-[10px] font-semibold tracking-[0.25em] text-cyan-brand/90 uppercase">
                        Phase {String(index + 1).padStart(2, "0")} · {item.day}
                      </p>
                      <Input
                        value={item.activity}
                        onChange={(e) =>
                          updateDraft(rawItem.id, { activity: e.target.value }, rawItem)
                        }
                        aria-label={`Phase ${index + 1} activity name`}
                        className="mt-1.5 h-9 max-w-md rounded-lg font-display text-base font-semibold"
                      />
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
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={savingId !== null || liveSchedule.length <= 1}
                        aria-label={`Delete ${item.activity}`}
                        onClick={() => void handleDeleteItem(rawItem.id, rawItem.activity)}
                        className="size-8 text-ivory/55 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </Button>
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
                        className="h-8 rounded-lg text-xs"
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
                        className="h-8 rounded-lg text-xs"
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
                        className="h-8 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  {err ? (
                    <p role="alert" className="mt-2.5 text-xs font-medium text-destructive">
                      {err}
                    </p>
                  ) : null}

                  <Separator className="my-3 bg-white/8" />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Input
                      value={item.description}
                      onChange={(e) =>
                        updateDraft(rawItem.id, { description: e.target.value }, rawItem)
                      }
                      placeholder="Phase description…"
                      aria-label={`${item.activity} description`}
                      className="h-8 flex-1 rounded-lg text-xs"
                    />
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
          Schedule status, timing, and added phases are validated before saving and pushed live to
          the public Run of Show and Participant Dashboard.
        </p>
      </div>
    </div>
  );
}
