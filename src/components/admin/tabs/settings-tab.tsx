"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { eventConfig } from "@/lib/content/event-data";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Database,
  Info,
  Lock,
  MapPin,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { PageHeader } from "../page-header";
import { apiFetch, errorMessage } from "../utils";
import { useSiteState, broadcastSiteChange } from "@/lib/live/site-state-context";
import { navigate } from "@/lib/router";

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
        {label}
      </dt>
      <dd className="text-right text-sm text-ivory">{value}</dd>
    </div>
  );
}

function GlassCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="glass rounded-2xl">
      <div className="border-b border-white/8 px-5 py-4">
        <h2 className="font-display text-base font-semibold text-ivory">{title}</h2>
        <p className="mt-0.5 text-xs text-ivory/55">{description}</p>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export function SettingsTab() {
  const { state, refresh } = useSiteState();
  const live = state?.config;
  const [resetting, setResetting] = useState(false);

  async function handleDemoReset() {
    setResetting(true);
    try {
      // Fetch current ids, then delete each record (demo cleanup only).
      const [regsRes, annsRes] = await Promise.all([
        apiFetch<{ ok: boolean; registrations: { id: string }[] }>("/api/registrations"),
        apiFetch<{ ok: boolean; announcements: { id: string }[] }>("/api/announcements"),
      ]);
      const deletionCalls = [
        ...regsRes.registrations.map((r) =>
          apiFetch(`/api/registrations?id=${encodeURIComponent(r.id)}`, { method: "DELETE" })
        ),
        ...annsRes.announcements.map((a) =>
          apiFetch(`/api/announcements?id=${encodeURIComponent(a.id)}`, { method: "DELETE" })
        ),
      ];
      const results = await Promise.allSettled(deletionCalls);
      broadcastSiteChange();
      await refresh();
      const failed = results.filter((r) => r.status === "rejected").length;
      if (failed > 0) {
        toast.warning(
          `Cleared ${deletionCalls.length - failed} records — ${failed} failed. Re-run to retry.`
        );
      } else {
        toast.success(
          `Demo data cleared — ${regsRes.registrations.length} registrations and ${annsRes.announcements.length} announcements deleted.`
        );
      }
    } catch (err) {
      toast.error(errorMessage(err, "Failed to clear demo data."));
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Settings"
        description="Event configuration summary and demo utilities for the INNOVATEX 6.0 management console."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Event configuration */}
        <GlassCard
          title="Event configuration"
          description="Core identity of the current edition"
        >
          <dl className="divide-y divide-white/5">
            <ConfigRow
              label="Event"
              value={`${eventConfig.name} ${eventConfig.edition}`}
            />
            <ConfigRow label="Tagline" value={eventConfig.tagline} />
            <ConfigRow label="Venue" value={eventConfig.venue} />
            <ConfigRow label="Mode" value={eventConfig.mode} />
            <ConfigRow
              label="Dates"
              value={live?.datesRevealed === false ? "Hidden from public site" : live?.dates ?? eventConfig.dates ?? "To be announced"}
            />
            <ConfigRow
              label="Registration deadline"
              value={live?.deadline ?? eventConfig.deadline ?? "To be announced"}
            />
            <ConfigRow label="Results status" value={live?.resultsStatus ?? "pre-event"} />
            <ConfigRow
              label="Problem statements"
              value={live?.problemStatementsUnlocked ? "Unlocked (Live)" : "Locked (Coming soon)"}
            />
            <ConfigRow label="Organizer" value={eventConfig.organizerLine} />
          </dl>
        </GlassCard>

        {/* Registration configuration */}
        <GlassCard
          title="Registration configuration"
          description="Current participant signup state"
        >
          <div className="space-y-4">
            <div className="glass-chip flex items-center justify-between rounded-xl p-4">
              <div className="flex items-center gap-3">
                <span className="glass-chip flex size-10 items-center justify-center rounded-xl p-2.5">
                  <Users className="size-5 text-cyan-brand" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-medium text-ivory">Registration window</p>
                  <p className="text-xs text-ivory/60">
                    {live?.registrationOpen ?? eventConfig.registrationOpen
                      ? "The registration form accepts new teams."
                      : "The registration form is closed to new teams."}
                  </p>
                </div>
              </div>
              {live?.registrationOpen ?? eventConfig.registrationOpen ? (
                <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-emerald-300 uppercase">
                  <CheckCircle2 className="size-3.5" aria-hidden />
                  Open
                </span>
              ) : (
                <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-red-300 uppercase">
                  <XCircle className="size-3.5" aria-hidden />
                  Closed
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-ivory/60">
              <CalendarDays className="size-3.5" aria-hidden />
              Use Live controls in the sidebar to open or close registration. The change is pushed to
              every visitor immediately.
            </div>
          </div>
        </GlassCard>

        {/* Demo data reset */}
        <GlassCard title="Demo data reset" description="Clear preview data from the database">
          <div className="space-y-4">
            <p className="text-sm text-ivory/60">
              Deletes ALL registrations and announcements currently stored. Use this to reset
              the preview environment — it only clears demo data.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={resetting}
                  className="rounded-full border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive dark:border-destructive/40 dark:bg-transparent dark:hover:bg-destructive/10"
                >
                  <Database className="size-4" aria-hidden />
                  {resetting ? "Clearing..." : "Delete all demo data"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="glass-deep rounded-2xl text-ivory">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="size-5 text-amber-300" aria-hidden />
                    Delete ALL registrations and announcements?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-ivory/60">
                    Every registration and announcement in the database will be permanently
                    deleted. This only clears demo data and cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-full border-white/12 bg-transparent text-ivory hover:bg-white/[0.06] hover:text-ivory dark:border-white/12 dark:bg-transparent dark:hover:bg-white/[0.06]">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    disabled={resetting}
                    onClick={(e) => {
                      e.preventDefault();
                      void handleDemoReset();
                    }}
                    className="rounded-full border border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive dark:bg-transparent dark:hover:bg-destructive/10"
                  >
                    {resetting ? "Clearing..." : "Delete everything"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </GlassCard>

        {/* Application information */}
        <GlassCard title="Application information" description="Build and stack summary">
          <dl className="divide-y divide-white/5">
            <ConfigRow label="Version" value="INNOVATEX 6.0 web experience" />
            <ConfigRow label="Framework" value="Next.js 16 (App Router) + TypeScript" />
            <ConfigRow label="UI" value="Tailwind CSS 4 + shadcn/ui" />
            <ConfigRow label="Data" value="Prisma ORM + SQLite" />
            <ConfigRow label="Charts" value="Recharts" />
          </dl>
          <Separator className="my-4 bg-white/8" />
          <div className="glass-chip flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed text-amber-200/90">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <p>
              Frontend-scope demo — real authorization requires backend. Admin access uses a
              mock code (INNOVATEX6) for preview purposes only.
            </p>
          </div>
          <div className="mt-3 flex items-start gap-2 text-xs text-ivory/60">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <p>
              Hosted at {eventConfig.venue}. Config values are read from the event data
              module.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <MapPin className="size-3.5 text-ivory/50" aria-hidden />
            <span className="text-xs text-ivory/60">{eventConfig.venue}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <RefreshCw className="size-3.5 text-ivory/50" aria-hidden />
            <span className="text-xs text-ivory/60">
              Data refreshes on every tab visit — no caching layer in this demo.
            </span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
