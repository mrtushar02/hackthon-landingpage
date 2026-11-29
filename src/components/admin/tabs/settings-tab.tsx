"use client";

import { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="font-hud text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-right text-sm text-ivory">{value}</dd>
    </div>
  );
}

export function SettingsTab() {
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
        <Card className="border-white/10 bg-navy">
          <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
            <CardTitle className="font-display text-base text-ivory">
              Event configuration
            </CardTitle>
            <CardDescription>Core identity of the current edition</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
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
                value={eventConfig.dates ?? "To be announced"}
              />
              <ConfigRow
                label="Registration deadline"
                value={eventConfig.deadline ?? "To be announced"}
              />
              <ConfigRow label="Organizer" value={eventConfig.organizerLine} />
            </dl>
          </CardContent>
        </Card>

        {/* Registration configuration */}
        <Card className="border-white/10 bg-navy">
          <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
            <CardTitle className="font-display text-base text-ivory">
              Registration configuration
            </CardTitle>
            <CardDescription>Current participant signup state</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-navy-light/40 p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md border border-white/10 bg-white/5">
                  <Users className="size-5 text-cyan-brand" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-medium text-ivory">Registration window</p>
                  <p className="text-xs text-muted-foreground">
                    {eventConfig.registrationOpen
                      ? "The registration form accepts new teams."
                      : "The registration form is closed to new teams."}
                  </p>
                </div>
              </div>
              {eventConfig.registrationOpen ? (
                <Badge
                  variant="outline"
                  className="gap-1.5 border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                >
                  <CheckCircle2 className="size-3.5" aria-hidden />
                  Open
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="gap-1.5 border-red-400/40 bg-red-400/10 text-red-300"
                >
                  <XCircle className="size-3.5" aria-hidden />
                  Closed
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" aria-hidden />
              Opening and closing the window is managed in the event configuration until backend
              integration lands.
            </div>
          </CardContent>
        </Card>

        {/* Demo data reset */}
        <Card className="border-white/10 bg-navy">
          <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
            <CardTitle className="font-display text-base text-ivory">
              Demo data reset
            </CardTitle>
            <CardDescription>Clear preview data from the database</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              Deletes ALL registrations and announcements currently stored. Use this to reset
              the preview environment — it only clears demo data.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={resetting}>
                  <Database className="size-4" aria-hidden />
                  {resetting ? "Clearing..." : "Delete all demo data"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-white/10 bg-navy text-ivory">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="size-5 text-amber-300" aria-hidden />
                    Delete ALL registrations and announcements?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    Every registration and announcement in the database will be permanently
                    deleted. This only clears demo data and cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    disabled={resetting}
                    onClick={(e) => {
                      e.preventDefault();
                      void handleDemoReset();
                    }}
                    className="bg-destructive text-white hover:bg-destructive/90"
                  >
                    {resetting ? "Clearing..." : "Delete everything"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        {/* Application information */}
        <Card className="border-white/10 bg-navy">
          <CardHeader className="border-b border-white/10 [.border-b]:pb-4">
            <CardTitle className="font-display text-base text-ivory">
              Application information
            </CardTitle>
            <CardDescription>Build and stack summary</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <dl className="divide-y divide-white/5">
              <ConfigRow label="Version" value="INNOVATEX 6.0 web experience" />
              <ConfigRow label="Framework" value="Next.js 16 (App Router) + TypeScript" />
              <ConfigRow label="UI" value="Tailwind CSS 4 + shadcn/ui" />
              <ConfigRow label="Data" value="Prisma ORM + SQLite" />
              <ConfigRow label="Charts" value="Recharts" />
            </dl>
            <Separator className="my-4 bg-white/10" />
            <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-xs leading-relaxed text-amber-200">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <p>
                Frontend-scope demo — real authorization requires backend. Admin access uses a
                mock code (INNOVATEX6) for preview purposes only.
              </p>
            </div>
            <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <p>
                Hosted at {eventConfig.venue}. Config values are read from the event data
                module.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <MapPin className="size-3.5 text-muted-foreground" aria-hidden />
              <span className="text-xs text-muted-foreground">{eventConfig.venue}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <RefreshCw className="size-3.5 text-muted-foreground" aria-hidden />
              <span className="text-xs text-muted-foreground">
                Data refreshes on every tab visit — no caching layer in this demo.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
