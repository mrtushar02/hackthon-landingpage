"use client";

import { useState } from "react";
import { CalendarDays, Globe2, Lock, Radio, Save, Trophy } from "lucide-react";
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
  children,
}: {
  title: string;
  description: string;
  icon: typeof Radio;
  children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-2xl">
      <div className="flex items-start gap-3 border-b border-white/8 px-5 py-4">
        <span className="glass-chip flex size-9 items-center justify-center rounded-xl">
          <Icon className="size-4 text-cyan-brand" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-base font-semibold text-ivory">{title}</h2>
          <p className="mt-0.5 text-xs text-ivory/55">{description}</p>
        </div>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
  label,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <div className="glass-chip flex items-center justify-between gap-4 rounded-xl p-4">
      <div>
        <p className="text-sm font-medium text-ivory">{title}</p>
        <p className="mt-0.5 text-xs text-ivory/60">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

export function LiveControlsTab() {
  const { state, connected, refresh } = useSiteState();
  const config = state?.config;
  const [saving, setSaving] = useState(false);
  const [dates, setDates] = useState<string | null>(null);
  const [deadline, setDeadline] = useState<string | null>(null);
  const [resultsLabel, setResultsLabel] = useState<string | null>(null);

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

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live site"
        title="Live controls"
        description="Changes here are pushed to every visitor immediately — no redeploy or refresh needed."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <GlassPanel
          title="Registration window"
          description="Open or close new team signups across the whole site."
          icon={Globe2}
        >
          <ToggleRow
            title="Accepting registrations"
            description="Closes the public form and blocks new submissions at the API."
            checked={config?.registrationOpen ?? true}
            onChange={(value) => void patch({ registrationOpen: value }, value ? "Registrations opened." : "Registrations closed.")}
            label="Toggle registration window"
          />
          <p className="text-xs text-ivory/50">
            Existing registrations and participant dashboards stay available while closed.
          </p>
        </GlassPanel>

        <GlassPanel
          title="Problem statements"
          description="Unlock or lock uploaded challenge statements across all tracks."
          icon={Lock}
        >
          <ToggleRow
            title="Unlock problem statements"
            description="When enabled, uploaded challenge statements become visible on the public site and registration form."
            checked={config?.problemStatementsUnlocked ?? false}
            onChange={(value) =>
              void patch(
                { problemStatementsUnlocked: value },
                value ? "Problem statements unlocked." : "Problem statements locked."
              )
            }
            label="Toggle problem statements unlock"
          />
          <p className="text-xs text-ivory/50">
            Upload or edit per-track challenge statements in the Tracks tab.
          </p>
        </GlassPanel>

        <GlassPanel
          title="Date reveal"
          description="Control whether event dates are visible to visitors."
          icon={CalendarDays}
        >
          <ToggleRow
            title="Reveal event dates"
            description="When hidden, the public site shows 'To be announced'."
            checked={config?.datesRevealed ?? true}
            onChange={(value) => void patch({ datesRevealed: value }, value ? "Dates revealed." : "Dates hidden.")}
            label="Toggle date reveal"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-dates">Event dates</Label>
              <Input
                id="event-dates"
                value={dates ?? config?.dates ?? ""}
                onChange={(e) => setDates(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="event-deadline">Registration deadline</Label>
              <Input
                id="event-deadline"
                value={deadline ?? config?.deadline ?? ""}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>
          <Button
            size="sm"
            disabled={saving}
            onClick={() =>
              void patch(
                {
                  dates: dates ?? config?.dates ?? "",
                  deadline: deadline ?? config?.deadline ?? "",
                },
                "Dates updated."
              )
            }
          >
            <Save className="size-4" aria-hidden />
            Save dates
          </Button>
        </GlassPanel>

        <GlassPanel
          title="Results publication"
          description="Publish the winners stage once the jury has signed off."
          icon={Trophy}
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
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="results-label">Results date label</Label>
              <Input
                id="results-label"
                value={resultsLabel ?? config?.resultsDateLabel ?? ""}
                onChange={(e) => setResultsLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Live state</Label>
              <div className="glass-chip flex h-10 items-center rounded-xl px-3 font-hud text-[11px] tracking-widest text-cyan-brand uppercase">
                {config?.resultsStatus ?? "pre-event"}
              </div>
            </div>
          </div>
          <Button
            size="sm"
            disabled={saving}
            onClick={() =>
              void patch(
                { resultsDateLabel: resultsLabel ?? config?.resultsDateLabel ?? "" },
                "Results date updated."
              )
            }
          >
            <Save className="size-4" aria-hidden />
            Save label
          </Button>
        </GlassPanel>

        <GlassPanel
          title="Connection status"
          description="How quickly public visitors see admin changes."
          icon={Radio}
        >
          <div className="space-y-2 text-sm text-ivory/70">
            <p className="flex items-center gap-2">
              <span
                className={`size-2 rounded-full ${connected ? "bg-emerald-400" : "bg-amber-400"}`}
                aria-hidden
              />
              {connected
                ? "Server push connected — edits broadcast on save."
                : "Reconnecting to live stream — polling backup active."}
            </p>
            <p>Open the public site in another tab to watch changes appear without reloading.</p>
            <p className="font-hud text-[10px] tracking-widest text-ivory/40 uppercase">
              State version: {state?.version ?? "connecting…"}
            </p>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
