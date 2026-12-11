"use client";

import { useRef, useState, type ChangeEvent } from "react";
import type { EventTrack } from "@/lib/content/event-data";
import { tracks } from "@/lib/content/event-data";
import type { ProblemStatementItem } from "@/lib/live/site-state";
import {
  FileUp,
  Info,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, errorMessage, trackShortLabel } from "../utils";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "../page-header";

function TrackRow({
  track,
  active,
  statementCount,
  onToggle,
}: {
  track: EventTrack;
  active: boolean;
  statementCount: number;
  onToggle: (value: boolean) => void;
}) {
  return (
    <TableRow className="border-white/5 transition-colors hover:bg-white/[0.03]">
      <TableCell className="pl-4">
        <div className="flex items-center gap-3">
          <span
            className="glass-chip flex size-8 shrink-0 items-center justify-center rounded-lg font-hud text-[10px] font-semibold tracking-wider uppercase"
            style={{ color: track.accent }}
            aria-hidden
          >
            {trackShortLabel(track.id).slice(0, 2)}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-ivory">{track.title}</p>
            <p className="max-w-md truncate text-xs text-ivory/60">
              {track.description}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden text-ivory/60 sm:table-cell">
        {statementCount} uploaded
      </TableCell>
      <TableCell className="hidden text-ivory/60 lg:table-cell">
        {track.eligibility}
      </TableCell>
      <TableCell>
        {active ? (
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-emerald-300 uppercase">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
            Active
          </span>
        ) : (
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-slate-300 uppercase">
            <span className="size-1.5 rounded-full bg-slate-400" aria-hidden />
            Inactive
          </span>
        )}
      </TableCell>
      <TableCell className="pr-4 text-right">
        <Switch
          checked={active}
          onCheckedChange={onToggle}
          aria-label={`${active ? "Deactivate" : "Activate"} track ${track.title}`}
        />
      </TableCell>
    </TableRow>
  );
}

function parseUploadedFile(
  rawText: string,
  fileName: string,
  selectedTrackId: string
): Record<string, ProblemStatementItem[]> | ProblemStatementItem[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  if (fileName.toLowerCase().endsWith(".json") || trimmed.startsWith("{") || trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed) as unknown;
    if (Array.isArray(parsed)) {
      return parsed
        .map((entry, i): ProblemStatementItem | null => {
          if (typeof entry === "string") {
            const t = entry.trim();
            return t ? { id: `${selectedTrackId}-${Date.now()}-${i}`, title: t, description: "" } : null;
          }
          if (entry && typeof entry === "object") {
            const obj = entry as Record<string, unknown>;
            const title = String(obj.title ?? "").trim();
            const description = String(obj.description ?? "").trim();
            if (!title && !description) return null;
            return {
              id: String(obj.id ?? `${selectedTrackId}-${Date.now()}-${i}`),
              title: title || description.slice(0, 80),
              description,
            };
          }
          return null;
        })
        .filter((x): x is ProblemStatementItem => x !== null);
    }
    if (parsed && typeof parsed === "object") {
      const map: Record<string, ProblemStatementItem[]> = {};
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        if (!Array.isArray(v)) continue;
        map[k] = v
          .map((entry, i): ProblemStatementItem | null => {
            if (typeof entry === "string") {
              const t = entry.trim();
              return t ? { id: `${k}-${Date.now()}-${i}`, title: t, description: "" } : null;
            }
            if (entry && typeof entry === "object") {
              const obj = entry as Record<string, unknown>;
              const title = String(obj.title ?? "").trim();
              const description = String(obj.description ?? "").trim();
              if (!title && !description) return null;
              return {
                id: String(obj.id ?? `${k}-${Date.now()}-${i}`),
                title: title || description.slice(0, 80),
                description,
              };
            }
            return null;
          })
          .filter((x): x is ProblemStatementItem => x !== null);
      }
      return map;
    }
  }

  // Plain text or Markdown: support blocks separated by blank lines or `## Title`
  const blocks = trimmed.split(/\r?\n\s*\r?\n/).filter(Boolean);
  const items: ProblemStatementItem[] = [];
  blocks.forEach((block, i) => {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    if (lines.length === 1 && !lines[0].startsWith("#")) {
      // Single-line list item or plain line
      const parts = lines[0].split(/\s+[—–-]\s+|\s*\|\s*/);
      items.push({
        id: `${selectedTrackId}-${Date.now()}-${i}`,
        title: parts[0].replace(/^[-*\d.)\s#]+/, "").trim(),
        description: parts.slice(1).join(" — ").trim(),
      });
    } else {
      const title = lines[0].replace(/^#+\s*/, "").replace(/^[-*\d.)\s]+/, "").trim();
      const description = lines.slice(1).join(" ").trim();
      if (title) {
        items.push({
          id: `${selectedTrackId}-${Date.now()}-${i}`,
          title,
          description,
        });
      }
    }
  });
  return items;
}

export function TracksTab() {
  const { state, refresh } = useSiteState();
  const activeMap =
    state?.config.trackAvailability ??
    Object.fromEntries(tracks.map((t) => [t.id, t.active]));
  const unlocked = state?.config.problemStatementsUnlocked ?? false;
  const statementsMap =
    state?.config.problemStatements ??
    Object.fromEntries(tracks.map((t) => [t.id, [] as ProblemStatementItem[]]));

  const [selectedTrackId, setSelectedTrackId] = useState(tracks[0].id);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const currentList = statementsMap[selectedTrackId] ?? [];
  const totalUploaded = tracks.reduce(
    (sum, t) => sum + (statementsMap[t.id]?.length ?? 0),
    0
  );

  async function saveConfig(payload: Record<string, unknown>, message: string) {
    setSaving(true);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      broadcastSiteChange();
      await refresh();
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err, "Could not update track settings."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleTrack(id: string, value: boolean) {
    const next = { ...activeMap, [id]: value };
    await saveConfig(
      { trackAvailability: next },
      value ? "Track activated." : "Track deactivated."
    );
  }

  async function toggleUnlock(value: boolean) {
    await saveConfig(
      { problemStatementsUnlocked: value },
      value
        ? "Problem statements unlocked — visible live on the site!"
        : "Problem statements locked — coming soon vault restored."
    );
  }

  async function handleSaveStatement(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Enter a problem statement title.");
      return;
    }
    const existing = statementsMap[selectedTrackId] ?? [];
    let updatedList: ProblemStatementItem[];
    if (editingId) {
      updatedList = existing.map((item) =>
        item.id === editingId
          ? { ...item, title: title.trim(), description: description.trim() }
          : item
      );
    } else {
      updatedList = [
        ...existing,
        {
          id: `${selectedTrackId}-${Date.now()}`,
          title: title.trim(),
          description: description.trim(),
        },
      ];
    }
    const nextMap = { ...statementsMap, [selectedTrackId]: updatedList };
    await saveConfig(
      { problemStatements: nextMap },
      editingId ? "Problem statement updated." : "Problem statement uploaded."
    );
    setTitle("");
    setDescription("");
    setEditingId(null);
  }

  async function handleDeleteStatement(id: string) {
    const existing = statementsMap[selectedTrackId] ?? [];
    const nextMap = {
      ...statementsMap,
      [selectedTrackId]: existing.filter((item) => item.id !== id),
    };
    if (editingId === id) {
      setEditingId(null);
      setTitle("");
      setDescription("");
    }
    await saveConfig({ problemStatements: nextMap }, "Problem statement deleted.");
  }

  async function handleClearAllStatements() {
    const emptyMap = Object.fromEntries(
      tracks.map((t) => [t.id, [] as ProblemStatementItem[]])
    );
    setEditingId(null);
    setTitle("");
    setDescription("");
    await saveConfig({ problemStatements: emptyMap }, "All problem statements cleared.");
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseUploadedFile(text, file.name, selectedTrackId);
      if (Array.isArray(parsed)) {
        if (parsed.length === 0) {
          toast.error("No valid problem statements found in that file.");
          return;
        }
        const nextMap = {
          ...statementsMap,
          [selectedTrackId]: [...(statementsMap[selectedTrackId] ?? []), ...parsed],
        };
        await saveConfig(
          { problemStatements: nextMap },
          `Uploaded ${parsed.length} statement${parsed.length === 1 ? "" : "s"} to ${tracks.find((t) => t.id === selectedTrackId)?.title}.`
        );
      } else {
        const merged = { ...statementsMap };
        let count = 0;
        for (const [trackId, list] of Object.entries(parsed)) {
          if (tracks.some((t) => t.id === trackId)) {
            merged[trackId] = [...(merged[trackId] ?? []), ...list];
            count += list.length;
          }
        }
        if (count === 0) {
          toast.error("JSON object keys must match valid track IDs.");
          return;
        }
        await saveConfig(
          { problemStatements: merged },
          `Uploaded ${count} statement${count === 1 ? "" : "s"} across tracks.`
        );
      }
    } catch (err) {
      toast.error(errorMessage(err, "Failed to parse the uploaded file."));
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Tracks & Problem Statements"
        description="Control track availability, upload official challenge statements, and unlock them live across the site."
      />

      {/* Problem Statements Unlock Vault */}
      <section className="glass rounded-2xl p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-xl">
              {unlocked ? (
                <Unlock className="size-5 text-emerald-300" aria-hidden />
              ) : (
                <Lock className="size-5 text-neon-pink" aria-hidden />
              )}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-semibold text-ivory">
                  Problem Statements Vault
                </h2>
                <span
                  className={`glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.15em] uppercase ${
                    unlocked ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${unlocked ? "bg-emerald-400" : "bg-amber-400"}`}
                    aria-hidden
                  />
                  {unlocked ? "Unlocked & Live" : "Locked (Coming Soon)"}
                </span>
              </div>
              <p className="mt-1 text-xs text-ivory/60">
                {totalUploaded} statement{totalUploaded === 1 ? "" : "s"} uploaded across{" "}
                {tracks.length} tracks. Flip the switch to reveal them on the public homepage,
                registration form, and participant dashboard instantly.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <Switch
              checked={unlocked}
              disabled={saving}
              onCheckedChange={(v) => void toggleUnlock(v)}
              aria-label="Unlock problem statements on public site"
            />
            <Button
              size="sm"
              disabled={saving}
              variant={unlocked ? "outline" : "default"}
              onClick={() => void toggleUnlock(!unlocked)}
              className={
                unlocked
                  ? "rounded-full border-amber-400/40 bg-transparent text-amber-300 hover:bg-amber-400/10"
                  : "rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
              }
            >
              {unlocked ? (
                <>
                  <Lock className="size-3.5" aria-hidden />
                  Lock Vault
                </>
              ) : (
                <>
                  <Unlock className="size-3.5" aria-hidden />
                  Unlock Now
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Problem Statement Uploader & Editor */}
      <section className="glass space-y-5 rounded-2xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ivory">
              Upload & Manage Statements
            </h2>
            <p className="text-xs text-ivory/55">
              Add statements manually or upload a .txt, .md, or .json file for any track.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.json,text/plain,application/json"
              onChange={(e) => void handleFileUpload(e)}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => fileRef.current?.click()}
              className="rounded-full border-white/15 bg-white/[0.04] text-ivory hover:bg-white/[0.08]"
            >
              <FileUp className="size-4" aria-hidden />
              Upload File (.txt / .md / .json)
            </Button>
            {totalUploaded > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => void handleClearAllStatements()}
                className="rounded-full border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="size-4" aria-hidden />
                Clear all
              </Button>
            ) : null}
          </div>
        </div>

        {/* Track selector pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select track">
          {tracks.map((track) => {
            const active = selectedTrackId === track.id;
            const count = statementsMap[track.id]?.length ?? 0;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedTrackId(track.id);
                  setEditingId(null);
                  setTitle("");
                  setDescription("");
                }}
                className={`glass-chip inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? "border-cyan-brand/50 bg-white/[0.12] text-ivory"
                    : "text-ivory/65 hover:bg-white/[0.06] hover:text-ivory"
                }`}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: track.accent }}
                  aria-hidden
                />
                {track.title}
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-ivory/80">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Add / Edit form */}
          <form
            onSubmit={(e) => void handleSaveStatement(e)}
            className="glass-chip space-y-3 rounded-xl p-4 lg:col-span-2"
          >
            <p className="font-hud text-[11px] font-semibold tracking-[0.2em] text-cyan-brand uppercase">
              {editingId ? "Edit statement" : "Add problem statement"}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="ps-title">Statement title</Label>
              <Input
                id="ps-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. AI Flood Early Warning Mesh"
                className="rounded-xl border-white/12 bg-white/[0.04] text-ivory placeholder:text-ivory/35"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ps-desc">Challenge brief / requirements</Label>
              <Textarea
                id="ps-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the constraints, target impact, and expected deliverables…"
                className="rounded-xl border-white/12 bg-white/[0.04] text-ivory placeholder:text-ivory/35"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
              >
                <Plus className="size-4" aria-hidden />
                {editingId ? "Save statement" : "Add to track"}
              </Button>
              {editingId ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingId(null);
                    setTitle("");
                    setDescription("");
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          {/* Uploaded list for selected track */}
          <div className="space-y-2.5 lg:col-span-3">
            {currentList.length === 0 ? (
              <div className="glass-chip flex h-full min-h-44 flex-col items-center justify-center gap-2 rounded-xl p-6 text-center text-sm text-ivory/55">
                <Lock className="size-6 text-ivory/40" aria-hidden />
                No problem statements uploaded for{" "}
                <span className="font-medium text-ivory">
                  {tracks.find((t) => t.id === selectedTrackId)?.title}
                </span>{" "}
                yet.
              </div>
            ) : (
              currentList.map((stmt, idx) => (
                <div
                  key={stmt.id}
                  className="glass-chip flex items-start justify-between gap-3 rounded-xl p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-hud text-[10px] tracking-[0.2em] text-ivory/50 uppercase">
                      Statement {String(idx + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-semibold text-ivory">
                      {stmt.title}
                    </p>
                    {stmt.description ? (
                      <p className="mt-1 text-xs leading-relaxed text-ivory/65">
                        {stmt.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${stmt.title}`}
                      onClick={() => {
                        setEditingId(stmt.id);
                        setTitle(stmt.title);
                        setDescription(stmt.description);
                      }}
                      className="text-ivory/60 hover:bg-white/[0.06] hover:text-ivory"
                    >
                      <Pencil className="size-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${stmt.title}`}
                      onClick={() => void handleDeleteStatement(stmt.id)}
                      className="text-ivory/60 hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Track availability table */}
      <div className="glass overflow-hidden rounded-2xl">
        <Table>
          <TableHeader className="bg-white/[0.03]">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="pl-4 font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                Track
              </TableHead>
              <TableHead className="hidden font-hud text-[11px] tracking-wider text-ivory/60 uppercase sm:table-cell">
                Problem statements
              </TableHead>
              <TableHead className="hidden font-hud text-[11px] tracking-wider text-ivory/60 uppercase lg:table-cell">
                Eligibility
              </TableHead>
              <TableHead className="font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                Status
              </TableHead>
              <TableHead className="pr-4 text-right font-hud text-[11px] tracking-wider text-ivory/60 uppercase">
                Active
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                active={activeMap[track.id] ?? track.active}
                statementCount={statementsMap[track.id]?.length ?? 0}
                onToggle={(value) => void toggleTrack(track.id, value)}
              />
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="glass-chip flex items-start gap-2 rounded-xl px-4 py-3 text-sm text-ivory/60">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Track availability, uploaded problem statements, and unlock status are pushed live
          across the homepage, registration form, and participant dashboard immediately.
        </p>
      </div>
    </div>
  );
}
