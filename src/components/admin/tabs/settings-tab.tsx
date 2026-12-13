"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { eventConfig } from "@/lib/content/event-data";
import { DEFAULT_SITE_CONTENT, type LiveSiteContent } from "@/lib/live/site-content";
import type { LiveEventSettings } from "@/lib/live/site-state";
import {
  AlertTriangle,
  BookOpen,
  Database,
  Download,
  Globe,
  Images,
  LayoutTemplate,
  RotateCcw,
  Save,
  Share2,
  Sliders,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { toast } from "sonner";
import { PageHeader } from "../page-header";
import { apiFetch, errorMessage } from "../utils";
import { useSiteState, broadcastSiteChange } from "@/lib/live/site-state-context";
import {
  FooterStudioEditor,
  GalleryPlacesEditor,
  HeroIntroEditor,
  PartnersChannelsEditor,
  PeopleCrewEditor,
  PlaybookTracksEditor,
} from "./site-studio";

type SettingsSection =
  | "identity"
  | "hero"
  | "playbook"
  | "channels"
  | "gallery"
  | "people"
  | "footer";

const SECTION_TABS: { id: SettingsSection; label: string; icon: typeof Sliders }[] = [
  { id: "identity", label: "Event Identity", icon: Sliders },
  { id: "hero", label: "Hero & Intro", icon: Sparkles },
  { id: "playbook", label: "Playbook & Tracks", icon: BookOpen },
  { id: "channels", label: "Partners & Channels", icon: Share2 },
  { id: "gallery", label: "Gallery & Places", icon: Images },
  { id: "people", label: "People & Crew", icon: Users },
  { id: "footer", label: "Footer & Backup", icon: LayoutTemplate },
];

function GlassCard({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: typeof Sliders;
  children: ReactNode;
}) {
  return (
    <section className="glass rounded-2xl">
      <div className="flex items-start gap-3 border-b border-white/10 px-5 py-4">
        <span className="glass-chip flex size-9 items-center justify-center rounded-xl text-cyan-brand">
          <Icon className="size-4" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-base font-semibold text-ivory">{title}</h2>
          <p className="mt-0.5 text-xs text-ivory/55">{description}</p>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function SettingsTab() {
  const { state, refresh } = useSiteState();
  const liveSettings = state?.config.eventSettings;
  const liveContent = state?.config.siteContent ?? DEFAULT_SITE_CONTENT;

  const [section, setSection] = useState<SettingsSection>("identity");

  // Identity draft
  const [draft, setDraft] = useState<Partial<LiveEventSettings>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Full-site CMS content draft
  const [studioDraft, setStudioDraft] = useState<LiveSiteContent | null>(null);
  const [savingStudio, setSavingStudio] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const activeContent = studioDraft ?? liveContent;
  const hasStudioChanges = studioDraft !== null;

  const val = (key: keyof LiveEventSettings): string =>
    draft[key] ?? liveSettings?.[key] ?? "";

  function setField(key: keyof LiveEventSettings, next: string) {
    setDraft((prev) => ({ ...prev, [key]: next }));
    if (formError) setFormError(null);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const payload: LiveEventSettings = {
      eventName: val("eventName").trim(),
      edition: val("edition").trim(),
      tagline: val("tagline").trim(),
      venue: val("venue").trim(),
      mode: val("mode").trim(),
      fee: val("fee").trim(),
      prizePool: val("prizePool").trim(),
      teamSize: val("teamSize").trim(),
      contactEmail: val("contactEmail").trim(),
      organizerLine: val("organizerLine").trim(),
    };

    if (!payload.eventName || !payload.edition || !payload.venue || !payload.prizePool) {
      setFormError("Event name, edition, venue, and prize pool are required.");
      return;
    }
    if (
      payload.contactEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.contactEmail)
    ) {
      setFormError("Enter a valid contact email address.");
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify({ eventSettings: payload }),
      });
      setDraft({});
      broadcastSiteChange();
      await refresh();
      toast.success("Event profile settings updated.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not save event settings."));
    } finally {
      setSaving(false);
    }
  }

  async function handleResetProfileDefaults() {
    setSaving(true);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify({
          eventSettings: {
            eventName: eventConfig.name,
            edition: eventConfig.edition,
            tagline: eventConfig.tagline,
            venue: eventConfig.venue,
            mode: eventConfig.mode,
            fee: eventConfig.fee,
            prizePool: eventConfig.prizePool,
            teamSize: eventConfig.teamSize,
            contactEmail: "innovatex@giet.edu.in",
            organizerLine: eventConfig.organizerLine,
          },
        }),
      });
      setDraft({});
      broadcastSiteChange();
      await refresh();
      toast.success("Event profile restored to edition defaults.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not reset event profile."));
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishContent(contentToSave = activeContent, message = "All site content changes published live!") {
    setSavingStudio(true);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify({ siteContent: contentToSave }),
      });
      setStudioDraft(null);
      broadcastSiteChange();
      await refresh();
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err, "Could not publish site content changes."));
    } finally {
      setSavingStudio(false);
    }
  }

  function handleResetSection(
    key: keyof LiveSiteContent | Array<keyof LiveSiteContent>,
    label: string
  ) {
    const keys = Array.isArray(key) ? key : [key];
    const next: LiveSiteContent = { ...activeContent };
    const copySlice = <K extends keyof LiveSiteContent>(k: K) => {
      next[k] = DEFAULT_SITE_CONTENT[k];
    };
    for (const k of keys) copySlice(k);
    setStudioDraft(next);
    toast.info(`Reset "${label}" draft to defaults. Click Save & Publish to apply.`);
  }

  async function handleExportBackup() {
    setExporting(true);
    try {
      const [regsRes, annsRes, winnersRes] = await Promise.all([
        apiFetch<{ ok: boolean; registrations: unknown[] }>("/api/registrations"),
        apiFetch<{ ok: boolean; announcements: unknown[] }>("/api/announcements"),
        apiFetch<{ ok: boolean; winners: unknown[] }>("/api/site/winners"),
      ]);
      const backup = {
        exportedAt: new Date().toISOString(),
        config: state?.config ?? null,
        registrations: regsRes.registrations,
        announcements: annsRes.announcements,
        winners: winnersRes.winners,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `innovatex6-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("Full event JSON backup downloaded.");
    } catch (err) {
      toast.error(errorMessage(err, "Backup export failed."));
    } finally {
      setExporting(false);
    }
  }

  async function handleDatabaseCleanup() {
    setResetting(true);
    try {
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
          `Removed ${deletionCalls.length - failed} records — ${failed} failed.`
        );
      } else {
        toast.success(
          `Database cleared — ${regsRes.registrations.length} registrations and ${annsRes.announcements.length} announcements deleted.`
        );
      }
    } catch (err) {
      toast.error(errorMessage(err, "Failed to clear records."));
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Site Content Studio"
        title="Settings & Site Details"
        description="Edit, add, replace images, or remove any text, card, place, QR code, leadership profile, crew member, or footer link live across the site."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasStudioChanges ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={savingStudio}
                onClick={() => setStudioDraft(null)}
                className="rounded-full text-xs"
              >
                Discard edits
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              disabled={savingStudio}
              onClick={() => void handlePublishContent()}
              className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
            >
              <Save className="size-3.5" aria-hidden />
              {savingStudio
                ? "Publishing…"
                : hasStudioChanges
                  ? "Save & Publish Live *"
                  : "Save & Publish Live"}
            </Button>
          </div>
        }
      />

      {/* Sub-navigation pill rail for organized editing */}
      <nav
        aria-label="Settings sections"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5"
      >
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-ivory text-midnight shadow-sm"
                  : "text-ivory/70 hover:bg-white/[0.06] hover:text-ivory"
              }`}
            >
              <Icon className="size-3.5" aria-hidden />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Active Workspace */}
      {section === "identity" ? (
        <GlassCard
          title="Event profile & identity"
          description="Core edition metadata (venue, fee, prize pool, contact email, tagline)"
          icon={Sliders}
        >
          <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-name">Event name</Label>
                <Input
                  id="set-name"
                  value={val("eventName")}
                  onChange={(e) => setField("eventName", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-edition">Edition</Label>
                <Input
                  id="set-edition"
                  value={val("edition")}
                  onChange={(e) => setField("edition", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-venue">Venue</Label>
                <Input
                  id="set-venue"
                  value={val("venue")}
                  onChange={(e) => setField("venue", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-mode">Format / mode</Label>
                <Input
                  id="set-mode"
                  value={val("mode")}
                  onChange={(e) => setField("mode", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-fee">Entry fee</Label>
                <Input
                  id="set-fee"
                  value={val("fee")}
                  onChange={(e) => setField("fee", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-prize">Total prize pool</Label>
                <Input
                  id="set-prize"
                  value={val("prizePool")}
                  onChange={(e) => setField("prizePool", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-teamsize">Team size rule</Label>
                <Input
                  id="set-teamsize"
                  value={val("teamSize")}
                  onChange={(e) => setField("teamSize", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-email">Organizer contact email</Label>
                <Input
                  id="set-email"
                  type="email"
                  value={val("contactEmail")}
                  onChange={(e) => setField("contactEmail", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-org">Organizer line</Label>
                <Input
                  id="set-org"
                  value={val("organizerLine")}
                  onChange={(e) => setField("organizerLine", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="set-tagline">Edition tagline</Label>
              <Input
                id="set-tagline"
                value={val("tagline")}
                onChange={(e) => setField("tagline", e.target.value)}
              />
            </div>

            {formError ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {formError}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
              >
                <Save className="size-4" aria-hidden />
                {saving ? "Saving…" : "Save identity"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => void handleResetProfileDefaults()}
                className="rounded-full"
              >
                <RotateCcw className="size-3.5" aria-hidden />
                Restore defaults
              </Button>
            </div>
          </form>
        </GlassCard>
      ) : null}

      {section === "hero" ? (
        <HeroIntroEditor
          content={activeContent}
          onChange={setStudioDraft}
          onResetSection={handleResetSection}
        />
      ) : null}

      {section === "playbook" ? (
        <PlaybookTracksEditor
          content={activeContent}
          onChange={setStudioDraft}
          onResetSection={handleResetSection}
        />
      ) : null}

      {section === "channels" ? (
        <PartnersChannelsEditor
          content={activeContent}
          onChange={setStudioDraft}
          onResetSection={handleResetSection}
        />
      ) : null}

      {section === "gallery" ? (
        <GalleryPlacesEditor
          content={activeContent}
          onChange={setStudioDraft}
          onResetSection={handleResetSection}
        />
      ) : null}

      {section === "people" ? (
        <PeopleCrewEditor
          content={activeContent}
          onChange={setStudioDraft}
          onResetSection={handleResetSection}
        />
      ) : null}

      {section === "footer" ? (
        <div className="space-y-5">
          <FooterStudioEditor
            content={activeContent}
            onChange={setStudioDraft}
            onResetSection={handleResetSection}
          />

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Restore All Site Copy */}
            <GlassCard
              title="Restore site content defaults"
              description="Reset all texts, cards, places, people & images"
              icon={Globe}
            >
              <p className="text-xs text-ivory/65">
                Restores the built-in InnovateX 6.0 texts, leadership roster, crew directory, gallery photos, and channel links.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={savingStudio}
                onClick={() =>
                  void handlePublishContent(
                    DEFAULT_SITE_CONTENT,
                    "All site content restored to factory defaults."
                  )
                }
                className="mt-4 rounded-full"
              >
                <RotateCcw className="size-3.5" aria-hidden />
                Restore all defaults
              </Button>
            </GlassCard>

            {/* Backup Export */}
            <GlassCard
              title="Full event backup"
              description="Download complete live JSON snapshot"
              icon={Download}
            >
              <p className="text-xs text-ivory/65">
                Exports config, site studio content, registrations, announcements, and winners as a portable JSON file.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={exporting}
                onClick={() => void handleExportBackup()}
                className="mt-4 rounded-full"
              >
                <Download className="size-4" aria-hidden />
                {exporting ? "Preparing backup…" : "Download JSON backup"}
              </Button>
            </GlassCard>

            {/* Database Reset */}
            <GlassCard
              title="Database cleanup"
              description="Clear registrations & notices for a new cycle"
              icon={Database}
            >
              <p className="text-xs text-ivory/65">
                Permanently deletes all registered teams and announcement dispatches from SQLite. Export a backup first.
              </p>
              <div className="mt-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={resetting}
                      className="rounded-full border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10"
                    >
                      <Database className="size-4" aria-hidden />
                      {resetting ? "Clearing..." : "Clear registrations & notices"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="glass-deep rounded-2xl text-ivory">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="size-5 text-amber-300" aria-hidden />
                        Delete ALL registrations and announcements?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-ivory/60">
                        Every team registration and announcement in the database will be permanently
                        deleted. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full border-white/12 bg-transparent text-ivory">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        disabled={resetting}
                        onClick={(e) => {
                          e.preventDefault();
                          void handleDatabaseCleanup();
                        }}
                        className="rounded-full border border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10"
                      >
                        {resetting ? "Clearing..." : "Delete everything"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </GlassCard>
          </div>
        </div>
      ) : null}

      {/* Floating bottom save strip when edits exist inside studio sections */}
      {section !== "identity" ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-brand/25 bg-cyan-brand/[0.06] px-4 py-3">
          <p className="text-xs text-ivory/80">
            {hasStudioChanges
              ? "Unsaved site studio edits ready — click Save & Publish Live to update the public website immediately."
              : "All sections below sync live to the homepage via database & instant SSE push."}
          </p>
          <Button
            type="button"
            size="sm"
            disabled={savingStudio}
            onClick={() => void handlePublishContent()}
            className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
          >
            <Save className="size-3.5" aria-hidden />
            {savingStudio ? "Publishing…" : "Save & Publish Live"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
