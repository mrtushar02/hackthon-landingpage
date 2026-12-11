"use client";

import { useState } from "react";
import {
  CalendarDays,
  Globe2,
  Lock,
  Megaphone,
  Radio,
  Save,
  Send,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  broadcastSiteChange,
  useSiteState,
} from "@/lib/live/site-state-context";
import { apiFetch, errorMessage } from "../utils";
import { PageHeader } from "../page-header";

function GlassPanel({
  title,
  description,
  icon: Icon,
  badge,
  children,
}: {
  title: string;
  description: string;
  icon: typeof Radio;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="glass-chip flex size-9 items-center justify-center rounded-xl text-cyan-brand">
            <Icon className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-ivory">{title}</h2>
            <p className="mt-0.5 text-xs text-ivory/55">{description}</p>
          </div>
        </div>
        {badge}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  disabled,
  onChange,
  label,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div>
        <p className="text-sm font-semibold text-ivory">{title}</p>
        <p className="mt-0.5 text-xs text-ivory/60">{description}</p>
      </div>
      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-label={label}
      />
    </div>
  );
}

export function LiveControlsTab() {
  const { state, connected, refresh } = useSiteState();
  const config = state?.config;
  const [saving, setSaving] = useState(false);

  const [bannerText, setBannerText] = useState<string | null>(null);
  const [dates, setDates] = useState<string | null>(null);
  const [deadline, setDeadline] = useState<string | null>(null);
  const [resultsLabel, setResultsLabel] = useState<string | null>(null);

  // Instant Quick Broadcast composer
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");
  const [broadcastError, setBroadcastError] = useState<string | null>(null);
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  const [dateError, setDateError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [resultsError, setResultsError] = useState<string | null>(null);

  async function patch(payload: Record<string, unknown>, message: string) {
    setSaving(true);
    try {
      await apiFetch("/api/site", { method: "PATCH", body: JSON.stringify(payload) });
      broadcastSiteChange();
      await refresh();
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the change."));
    } finally {
      setSaving(false);
    }
  }

  function handleSaveBanner() {
    const text = (bannerText ?? config?.bannerText ?? "").trim();
    if (text.length < 3 || text.length > 240) {
      setBannerError("Banner copy must be between 3 and 240 characters.");
      return;
    }
    setBannerError(null);
    void patch({ bannerText: text }, "Hero banner text updated live.");
  }

  function handleSaveDates() {
    const nextDates = (dates ?? config?.dates ?? "").trim();
    const nextDeadline = (deadline ?? config?.deadline ?? "").trim();
    if (!nextDates || !nextDeadline) {
      setDateError("Event dates and registration deadline cannot be empty.");
      return;
    }
    setDateError(null);
    void patch({ dates: nextDates, deadline: nextDeadline }, "Event schedule dates saved.");
  }

  function handleSaveResultsLabel() {
    const nextLabel = (resultsLabel ?? config?.resultsDateLabel ?? "").trim();
    if (!nextLabel) {
      setResultsError("Results date label cannot be empty.");
      return;
    }
    setResultsError(null);
    void patch({ resultsDateLabel: nextLabel }, "Results date label saved.");
  }

  async function handleQuickBroadcast(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = broadcastTitle.trim();
    const cleanBody = broadcastBody.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 120) {
      setBroadcastError("Broadcast title must be between 3 and 120 characters.");
      return;
    }
    if (cleanBody.length < 6 || cleanBody.length > 500) {
      setBroadcastError("Broadcast message must be between 6 and 500 characters.");
      return;
    }
    setBroadcastError(null);
    setSendingBroadcast(true);
    try {
      await apiFetch("/api/announcements", {
        method: "POST",
        body: JSON.stringify({
          category: "ALERT",
          priority: "URGENT",
          title: cleanTitle,
          description: cleanBody,
          date: new Date().toISOString().slice(0, 10),
          published: true,
        }),
      });
      broadcastSiteChange();
      await refresh();
      setBroadcastTitle("");
      setBroadcastBody("");
      toast.success("Urgent broadcast pushed live to visitor notification bells!");
    } catch (err) {
      toast.error(errorMessage(err, "Could not push broadcast."));
    } finally {
      setSendingBroadcast(false);
    }
  }

  const registrationOpen = config?.registrationOpen ?? true;
  const bannerActive = config?.bannerActive ?? false;
  const psUnlocked = config?.problemStatementsUnlocked ?? false;
  const datesRevealed = config?.datesRevealed ?? true;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live operations"
        title="Live controls"
        description="Real-time command switches, hero Coming Soon banner, and instant participant broadcasts."
        actions={
          <div className="glass-chip flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold">
            <span
              className={`size-2 rounded-full ${connected ? "bg-emerald-400" : "bg-amber-400"}`}
              aria-hidden
            />
            {connected ? `Live Stream v${state?.version ?? 0}` : "Reconnecting…"}
          </div>
        }
      />

      {/* Live Status Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass rounded-2xl px-4 py-3">
          <p className="font-hud text-[10px] tracking-[0.18em] text-ivory/55 uppercase">
            Registrations
          </p>
          <p className={`mt-1 text-sm font-bold ${registrationOpen ? "text-emerald-300" : "text-red-300"}`}>
            {registrationOpen ? "Open" : "Closed"}
          </p>
        </div>
        <div className="glass rounded-2xl px-4 py-3">
          <p className="font-hud text-[10px] tracking-[0.18em] text-ivory/55 uppercase">
            Coming Soon Banner
          </p>
          <p className={`mt-1 text-sm font-bold ${bannerActive ? "text-cyan-300" : "text-ivory/60"}`}>
            {bannerActive ? "Visible on Hero" : "Hidden"}
          </p>
        </div>
        <div className="glass rounded-2xl px-4 py-3">
          <p className="font-hud text-[10px] tracking-[0.18em] text-ivory/55 uppercase">
            Problem Vault
          </p>
          <p className={`mt-1 text-sm font-bold ${psUnlocked ? "text-emerald-300" : "text-amber-300"}`}>
            {psUnlocked ? "Unlocked Live" : "Locked"}
          </p>
        </div>
        <div className="glass rounded-2xl px-4 py-3">
          <p className="font-hud text-[10px] tracking-[0.18em] text-ivory/55 uppercase">
            Event Dates
          </p>
          <p className={`mt-1 text-sm font-bold ${datesRevealed ? "text-emerald-300" : "text-amber-300"}`}>
            {datesRevealed ? "Revealed" : "Hidden (TBA)"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Core Access & Release Gates */}
        <GlassPanel
          title="Stage & registration gates"
          description="Control team onboarding and problem statement visibility globally."
          icon={Globe2}
        >
          <ToggleRow
            title="Accepting registrations"
            description="Opens or closes the signup form and API submission endpoint."
            checked={registrationOpen}
            disabled={saving}
            onChange={(value) =>
              void patch(
                { registrationOpen: value },
                value ? "Registrations opened." : "Registrations closed."
              )
            }
            label="Toggle registration window"
          />
          <ToggleRow
            title="Unlock problem statements"
            description="Reveals uploaded challenges across #tracks, downloads, and participant portal."
            checked={psUnlocked}
            disabled={saving}
            onChange={(value) =>
              void patch(
                { problemStatementsUnlocked: value },
                value ? "Problem statements unlocked." : "Problem statements locked."
              )
            }
            label="Toggle problem statements unlock"
          />
        </GlassPanel>

        {/* Coming Soon / Hero Broadcast Banner */}
        <GlassPanel
          title="Coming soon / stage banner"
          description="Display a live highlight pill at the top of the public hero section."
          icon={Sparkles}
        >
          <ToggleRow
            title="Show hero announcement banner"
            description="Great for 'Coming Soon', check-in reminders, or live hackathon alerts."
            checked={bannerActive}
            disabled={saving}
            onChange={(value) =>
              void patch(
                { bannerActive: value },
                value ? "Hero banner enabled live." : "Hero banner hidden."
              )
            }
            label="Toggle hero banner"
          />
          <div className="space-y-1.5">
            <Label htmlFor="live-banner-text">Banner message</Label>
            <Input
              id="live-banner-text"
              maxLength={240}
              value={bannerText ?? config?.bannerText ?? ""}
              onChange={(e) => {
                setBannerText(e.target.value);
                if (bannerError) setBannerError(null);
              }}
              placeholder="Coming Soon — Official dates & tracks dropping soon!"
            />
          </div>
          {bannerError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {bannerError}
            </p>
          ) : null}
          <Button size="sm" disabled={saving} onClick={handleSaveBanner}>
            <Save className="size-4" aria-hidden />
            Save banner copy
          </Button>
        </GlassPanel>

        {/* Date Reveal & Schedule Dates */}
        <GlassPanel
          title="Date reveal & timeline lock"
          description="Reveal or mask event dates and submission deadlines across the site."
          icon={CalendarDays}
        >
          <ToggleRow
            title="Reveal official dates"
            description="When disabled, visitors see 'To be announced' across fact sheets and headers."
            checked={datesRevealed}
            disabled={saving}
            onChange={(value) =>
              void patch(
                { datesRevealed: value },
                value ? "Event dates revealed." : "Event dates masked as TBA."
              )
            }
            label="Toggle date reveal"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-dates">Event dates</Label>
              <Input
                id="event-dates"
                value={dates ?? config?.dates ?? ""}
                onChange={(e) => {
                  setDates(e.target.value);
                  if (dateError) setDateError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="event-deadline">Registration deadline</Label>
              <Input
                id="event-deadline"
                value={deadline ?? config?.deadline ?? ""}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  if (dateError) setDateError(null);
                }}
              />
            </div>
          </div>
          {dateError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {dateError}
            </p>
          ) : null}
          <Button size="sm" disabled={saving} onClick={handleSaveDates}>
            <Save className="size-4" aria-hidden />
            Save dates
          </Button>
        </GlassPanel>

        {/* Results Publication */}
        <GlassPanel
          title="Winners stage publication"
          description="Switch podium state from locked pre-event to deliberation or live published."
          icon={Trophy}
          badge={
            <span className="glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.14em] text-cyan-brand uppercase">
              {config?.resultsStatus === "published" ? null : <Lock className="size-3" />}
              {config?.resultsStatus ?? "pre-event"}
            </span>
          }
        >
          <div className="space-y-1.5">
            <Label htmlFor="results-status">Results status</Label>
            <Select
              value={config?.resultsStatus ?? "pre-event"}
              onValueChange={(value) => void patch({ resultsStatus: value }, "Results status updated.")}
            >
              <SelectTrigger id="results-status" className="h-10 w-full rounded-xl text-sm">
                <SelectValue placeholder="Select results status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pre-event">Pre-event — results locked</SelectItem>
                <SelectItem value="pending">Pending — jury deliberation</SelectItem>
                <SelectItem value="published">Published — show winners</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="results-label">Results date label</Label>
            <Input
              id="results-label"
              value={resultsLabel ?? config?.resultsDateLabel ?? ""}
              onChange={(e) => {
                setResultsLabel(e.target.value);
                if (resultsError) setResultsError(null);
              }}
            />
          </div>
          {resultsError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {resultsError}
            </p>
          ) : null}
          <Button size="sm" disabled={saving} onClick={handleSaveResultsLabel}>
            <Save className="size-4" aria-hidden />
            Save results label
          </Button>
        </GlassPanel>
      </div>

      {/* Instant Urgent Stage Broadcast Dispatcher */}
      <GlassPanel
        title="Quick stage broadcast"
        description="Publish an urgent notification immediately to every online participant bell & toast feed."
        icon={Megaphone}
      >
        <form
          onSubmit={(e) => void handleQuickBroadcast(e)}
          className="grid gap-3 md:grid-cols-[1fr_2fr_auto] md:items-end"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="qc-title">Alert headline</Label>
            <Input
              id="qc-title"
              maxLength={120}
              value={broadcastTitle}
              onChange={(e) => {
                setBroadcastTitle(e.target.value);
                if (broadcastError) setBroadcastError(null);
              }}
              placeholder="e.g. Demo Submissions Close in 30m"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qc-body">Message</Label>
            <Textarea
              id="qc-body"
              rows={1}
              maxLength={500}
              value={broadcastBody}
              onChange={(e) => {
                setBroadcastBody(e.target.value);
                if (broadcastError) setBroadcastError(null);
              }}
              placeholder="Commit final code and submit links before 4:00 PM at the Auditorium."
              className="min-h-10 resize-none"
            />
          </div>
          <Button
            type="submit"
            disabled={sendingBroadcast}
            className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
          >
            <Send className="size-4" aria-hidden />
            {sendingBroadcast ? "Pushing…" : "Push live alert"}
          </Button>
        </form>
        {broadcastError ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {broadcastError}
          </p>
        ) : null}
      </GlassPanel>
    </div>
  );
}
