"use client";

import { useRef, useState, type ChangeEvent } from "react";
import type { EventTrack } from "@/lib/content/event-data";
import { tracks } from "@/lib/content/event-data";
import type { ProblemStatementItem } from "@/lib/live/site-state";
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Download,
  FileUp,
  Info,
  Lock,
  Pencil,
  Plus,
  Search,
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

const MAX_UPLOAD_BYTES = 1024 * 1024; // 1 MB max text/json upload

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
        <div className="flex items-start gap-2.5">
          <span
            className="mt-1.5 inline-block size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: track.accent }}
            aria-hidden
          />
          <div>
            <p className="font-medium text-ivory">{track.title}</p>
            <p className="mt-0.5 max-w-md text-xs text-ivory/55">{track.description}</p>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden font-mono text-xs text-ivory/65 sm:table-cell">
        {statementCount} uploaded
      </TableCell>
      <TableCell className="hidden text-xs text-ivory/55 lg:table-cell">
        {track.eligibility}
      </TableCell>
      <TableCell>
        {active ? (
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-emerald-300 uppercase">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
            Active
          </span>
        ) : (
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-ivory/55 uppercase">
            <span className="size-1.5 rounded-full bg-slate-400" aria-hidden />
            Paused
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

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseUploadedContent(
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
            return t ? { id: `${selectedTrackId}-${Date.now()}-${i}`, title: t.slice(0, 140), description: "" } : null;
          }
          if (entry && typeof entry === "object") {
            const obj = entry as Record<string, unknown>;
            const title = String(obj.title ?? "").trim().slice(0, 140);
            const description = String(obj.description ?? "").trim().slice(0, 1200);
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
              return t ? { id: `${k}-${Date.now()}-${i}`, title: t.slice(0, 140), description: "" } : null;
            }
            if (entry && typeof entry === "object") {
              const obj = entry as Record<string, unknown>;
              const title = String(obj.title ?? "").trim().slice(0, 140);
              const description = String(obj.description ?? "").trim().slice(0, 1200);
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

  if (fileName.toLowerCase().endsWith(".csv")) {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const items: ProblemStatementItem[] = [];
    lines.forEach((line, idx) => {
      const cols = parseCsvLine(line);
      if (idx === 0 && /title/i.test(cols[0] ?? "")) return;
      const title = (cols[0] ?? "").trim().slice(0, 140);
      const description = (cols[1] ?? "").trim().slice(0, 1200);
      if (title) {
        items.push({
          id: `${selectedTrackId}-${Date.now()}-${idx}`,
          title,
          description,
        });
      }
    });
    return items;
  }

  // Plain text / Markdown: support blocks separated by blank lines or `---`
  const blocks = trimmed
    .split(/\r?\n\s*(?:---+\s*\r?\n|\r?\n)+/)
    .filter((b) => b.trim().length > 0);
  const items: ProblemStatementItem[] = [];
  blocks.forEach((block, i) => {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    if (lines.length === 1 && !lines[0].startsWith("#")) {
      const parts = lines[0].split(/\s+[—–-]\s+|\s*\|\s*/);
      const t = parts[0].replace(/^[-*\d.)\s#]+/, "").trim().slice(0, 140);
      if (t) {
        items.push({
          id: `${selectedTrackId}-${Date.now()}-${i}`,
          title: t,
          description: parts.slice(1).join(" — ").trim().slice(0, 1200),
        });
      }
    } else {
      const t = lines[0].replace(/^#+\s*/, "").replace(/^[-*\d.)\s]+/, "").trim().slice(0, 140);
      const description = lines.slice(1).join(" ").trim().slice(0, 1200);
      if (t) {
        items.push({
          id: `${selectedTrackId}-${Date.now()}-${i}`,
          title: t,
          description,
        });
      }
    }
  });
  return items;
}

function downloadTemplateJson() {
  const sample = Object.fromEntries(
    tracks.map((t, idx) => [
      t.id,
      [
        {
          title: `Sample Challenge ${idx + 1} for ${t.title}`,
          description: "Describe challenge problem scope, constraints, and judging deliverables.",
        },
      ],
    ])
  );
  const blob = new Blob([JSON.stringify(sample, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "innovatex6-statements-template.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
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
  const [formError, setFormError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const currentList = statementsMap[selectedTrackId] ?? [];
  const filteredList = currentList.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return `${item.title} ${item.description}`.toLowerCase().includes(q);
  });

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
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 140) {
      setFormError("Statement title must be between 3 and 140 characters.");
      return;
    }
    if (cleanDesc.length > 1200) {
      setFormError("Challenge brief cannot exceed 1,200 characters.");
      return;
    }
    const existing = statementsMap[selectedTrackId] ?? [];
    const duplicate = existing.some(
      (item) =>
        item.id !== editingId && item.title.trim().toLowerCase() === cleanTitle.toLowerCase()
    );
    if (duplicate) {
      setFormError("This track already has a statement with that title.");
      return;
    }

    setFormError(null);
    const updatedList = editingId
      ? existing.map((item) =>
          item.id === editingId ? { ...item, title: cleanTitle, description: cleanDesc } : item
        )
      : [
          ...existing,
          {
            id: `${selectedTrackId}-${Date.now()}`,
            title: cleanTitle,
            description: cleanDesc,
          },
        ];

    const nextMap = { ...statementsMap, [selectedTrackId]: updatedList };
    await saveConfig(
      { problemStatements: nextMap },
      editingId ? "Problem statement updated." : "Problem statement added."
    );
    setTitle("");
    setDescription("");
    setEditingId(null);
  }

  async function handleMoveStatement(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= currentList.length) return;
    const reordered = [...currentList];
    const [item] = reordered.splice(index, 1);
    reordered.splice(target, 0, item);
    await saveConfig(
      { problemStatements: { ...statementsMap, [selectedTrackId]: reordered } },
      "Statement order updated."
    );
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
    setFormError(null);
    await saveConfig({ problemStatements: emptyMap }, "All problem statements cleared.");
  }

  async function importParsedResult(
    parsed: Record<string, ProblemStatementItem[]> | ProblemStatementItem[]
  ) {
    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        toast.error("No valid problem statements found.");
        return;
      }
      const existing = statementsMap[selectedTrackId] ?? [];
      const seen = new Set(existing.map((e) => e.title.trim().toLowerCase()));
      const unique = parsed.filter((item) => !seen.has(item.title.trim().toLowerCase()));
      if (unique.length === 0) {
        toast.info("All imported statements already exist in this track.");
        return;
      }
      await saveConfig(
        { problemStatements: { ...statementsMap, [selectedTrackId]: [...existing, ...unique] } },
        `Imported ${unique.length} statement${unique.length === 1 ? "" : "s"} to ${
          tracks.find((t) => t.id === selectedTrackId)?.title
        }.`
      );
      return;
    }

    const merged = { ...statementsMap };
    let count = 0;
    for (const [trackId, list] of Object.entries(parsed)) {
      if (tracks.some((t) => t.id === trackId)) {
        const existing = merged[trackId] ?? [];
        const seen = new Set(existing.map((e) => e.title.trim().toLowerCase()));
        const unique = list.filter((item) => !seen.has(item.title.trim().toLowerCase()));
        merged[trackId] = [...existing, ...unique];
        count += unique.length;
      }
    }
    if (count === 0) {
      toast.error("No new unique statements found (JSON keys must match track IDs).");
      return;
    }
    await saveConfig(
      { problemStatements: merged },
      `Imported ${count} statement${count === 1 ? "" : "s"} across tracks.`
    );
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Upload file must be under 1 MB.");
      event.target.value = "";
      return;
    }
    if (!/\.(txt|md|json|csv)$/i.test(file.name)) {
      toast.error("Supported upload formats: .txt, .md, .json, .csv");
      event.target.value = "";
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseUploadedContent(text, file.name, selectedTrackId);
      await importParsedResult(parsed);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to parse the uploaded file."));
    } finally {
      event.target.value = "";
    }
  }

  async function handleBulkPaste() {
    if (!pasteText.trim()) {
      toast.error("Paste statements separated by blank lines before importing.");
      return;
    }
    try {
      const parsed = parseUploadedContent(pasteText, "bulk.md", selectedTrackId);
      await importParsedResult(parsed);
      setPasteText("");
      setPasteOpen(false);
    } catch (err) {
      toast.error(errorMessage(err, "Could not parse pasted text."));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event configuration"
        title="Tracks & Problem Statements"
        description="Control track availability, bulk-import challenge briefs, and unlock statements live across the site."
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
                {tracks.length} tracks. Flip the switch to release them on the public site,
                downloads, registration form, and participant dashboard.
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
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ivory">
              Upload &amp; Manage Statements
            </h2>
            <p className="text-xs text-ivory/55">
              Add manually, paste blocks, or import .txt / .md / .csv / .json templates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.json,.csv,text/plain,application/json,text/csv"
              onChange={(e) => void handleFileUpload(e)}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadTemplateJson}
              className="rounded-full border-white/15 bg-white/[0.04] text-ivory hover:bg-white/[0.08]"
            >
              <Download className="size-3.5" aria-hidden />
              Sample JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => setPasteOpen((v) => !v)}
              className="rounded-full border-white/15 bg-white/[0.04] text-ivory hover:bg-white/[0.08]"
            >
              <ClipboardPaste className="size-3.5" aria-hidden />
              Bulk Paste
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => fileRef.current?.click()}
              className="rounded-full border-white/15 bg-white/[0.04] text-ivory hover:bg-white/[0.08]"
            >
              <FileUp className="size-3.5" aria-hidden />
              Upload File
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
                <Trash2 className="size-3.5" aria-hidden />
                Clear all
              </Button>
            ) : null}
          </div>
        </div>

        {pasteOpen ? (
          <div className="space-y-3 rounded-xl border border-white/12 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="bulk-paste-area" className="text-xs font-semibold">
                Bulk paste into {tracks.find((t) => t.id === selectedTrackId)?.title} (separate statements with blank lines)
              </Label>
            </div>
            <Textarea
              id="bulk-paste-area"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"Title One\nDescription for challenge one.\n\nTitle Two\nDescription for challenge two."}
              className="rounded-xl text-xs"
            />
            <div className="flex items-center gap-2">
              <Button size="sm" disabled={saving} onClick={() => void handleBulkPaste()}>
                Import pasted statements
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPasteOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {/* Track selector pills + Search */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
                    setFormError(null);
                  }}
                  className={`glass-chip inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border-cyan-brand/50 bg-white/[0.12] text-ivory font-semibold"
                      : "text-ivory/65 hover:bg-white/[0.06] hover:text-ivory"
                  }`}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: track.accent }}
                    aria-hidden
                  />
                  {track.title}
                  <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-60">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ivory/45"
              aria-hidden
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter statements…"
              aria-label="Filter statements"
              className="h-9 rounded-xl pl-8 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Add / Edit form with inline validation */}
          <form
            onSubmit={(e) => void handleSaveStatement(e)}
            className="space-y-3 rounded-xl border border-white/12 bg-white/[0.03] p-4 lg:col-span-2"
            noValidate
          >
            <p className="font-hud text-[11px] font-semibold tracking-[0.2em] text-cyan-brand uppercase">
              {editingId ? "Edit statement" : "Add problem statement"}
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="ps-title">Statement title</Label>
                <span className="font-mono text-[10px] text-ivory/50">{title.length}/140</span>
              </div>
              <Input
                id="ps-title"
                value={title}
                maxLength={140}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. AI Flood Early Warning Mesh"
                className="rounded-xl text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="ps-desc">Challenge brief / requirements</Label>
                <span className="font-mono text-[10px] text-ivory/50">
                  {description.length}/1200
                </span>
              </div>
              <Textarea
                id="ps-desc"
                rows={4}
                maxLength={1200}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Describe constraints, dataset requirements, and expected deliverables…"
                className="rounded-xl text-sm"
              />
            </div>
            {formError ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {formError}
              </p>
            ) : null}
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
                    setFormError(null);
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          {/* Uploaded list for selected track */}
          <div className="space-y-2.5 lg:col-span-3">
            {filteredList.length === 0 ? (
              <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/14 bg-white/[0.02] p-6 text-center text-sm text-ivory/55">
                <Lock className="size-6 text-ivory/40" aria-hidden />
                {currentList.length === 0 ? (
                  <>
                    No problem statements uploaded for{" "}
                    <span className="font-medium text-ivory">
                      {tracks.find((t) => t.id === selectedTrackId)?.title}
                    </span>{" "}
                    yet.
                  </>
                ) : (
                  "No statements match your search filter."
                )}
              </div>
            ) : (
              filteredList.map((stmt) => {
                const idx = currentList.findIndex((x) => x.id === stmt.id);
                return (
                  <div
                    key={stmt.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.03] p-4"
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
                    <div className="flex shrink-0 items-center gap-0.5">
                      {!searchQuery.trim() && currentList.length > 1 ? (
                        <>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={saving || idx === 0}
                            aria-label={`Move ${stmt.title} up`}
                            onClick={() => void handleMoveStatement(idx, -1)}
                            className="size-8 text-ivory/60"
                          >
                            <ArrowUp className="size-3.5" aria-hidden />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={saving || idx === currentList.length - 1}
                            aria-label={`Move ${stmt.title} down`}
                            onClick={() => void handleMoveStatement(idx, 1)}
                            className="size-8 text-ivory/60"
                          >
                            <ArrowDown className="size-3.5" aria-hidden />
                          </Button>
                        </>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${stmt.title}`}
                        onClick={() => {
                          setEditingId(stmt.id);
                          setTitle(stmt.title);
                          setDescription(stmt.description);
                          setFormError(null);
                        }}
                        className="size-8 text-ivory/60 hover:text-ivory"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${stmt.title}`}
                        onClick={() => void handleDeleteStatement(stmt.id)}
                        className="size-8 text-ivory/60 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </Button>
                    </div>
                  </div>
                );
              })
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
                active={activeMap[track.id] !== false}
                statementCount={statementsMap[track.id]?.length ?? 0}
                onToggle={(v) => void toggleTrack(track.id, v)}
              />
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="glass-chip flex items-start gap-2 rounded-xl px-4 py-3 text-xs text-ivory/60">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Active tracks stay aligned across the homepage, registration form, and dashboard (`
          {tracks.map((t) => trackShortLabel(t.id)).join(", ")}`).
        </p>
      </div>
    </div>
  );
}
