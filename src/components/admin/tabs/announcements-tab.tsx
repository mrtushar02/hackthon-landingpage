"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementRecord,
} from "@/lib/contracts";
import { Megaphone, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "../page-header";
import { useAnnouncementsData, type AnnouncementPayload } from "../hooks";
import {
  CATEGORY_META,
  formatAnnouncementDate,
  PRIORITY_META,
} from "../utils";

const CATEGORY_OPTIONS = Object.keys(CATEGORY_META) as AnnouncementCategory[];
const PRIORITY_OPTIONS = Object.keys(PRIORITY_META) as AnnouncementPriority[];

const GLASS_FIELD =
  "rounded-xl border-white/12 bg-white/[0.04] text-ivory dark:border-white/12 dark:bg-white/[0.04]";

const GLASS_GHOST_BUTTON =
  "rounded-full border-white/12 bg-white/[0.04] text-ivory hover:bg-white/[0.08] hover:text-ivory dark:border-white/12 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] dark:hover:text-ivory";

/* ------------------------------------------------------------------ */
/* Create / edit form dialog                                           */
/* ------------------------------------------------------------------ */

function AnnouncementFormDialog({
  open,
  onOpenChange,
  announcement,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = create mode */
  announcement: AnnouncementRecord | null;
  onSubmit: (payload: AnnouncementPayload) => Promise<boolean>;
}) {
  const [category, setCategory] = useState<AnnouncementCategory>("GENERAL");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [priority, setPriority] = useState<AnnouncementPriority>("NORMAL");
  const [published, setPublished] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (announcement) {
      setCategory(announcement.category);
      setTitle(announcement.title);
      setDescription(announcement.description);
      setDate(announcement.date);
      setPriority(announcement.priority);
      setPublished(announcement.published);
    } else {
      setCategory("GENERAL");
      setTitle("");
      setDescription("");
      setDate(new Date().toISOString().slice(0, 10));
      setPriority("NORMAL");
      setPublished(true);
    }
  }, [open, announcement]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanDate = date.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 140) {
      setError("Title must be between 3 and 140 characters.");
      return;
    }
    if (cleanDesc.length < 8 || cleanDesc.length > 1000) {
      setError("Description must be between 8 and 1,000 characters.");
      return;
    }
    if (!cleanDate) {
      setError("Please select or enter an announcement date.");
      return;
    }
    setError(null);
    setPending(true);
    try {
      const ok = await onSubmit({
        category,
        title: cleanTitle,
        description: cleanDesc,
        date: cleanDate,
        priority,
        published,
      });
      if (ok) onOpenChange(false);
      else setError("Could not save the announcement — try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-deep max-h-[90vh] overflow-y-auto rounded-2xl p-6 text-ivory sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-ivory">
            {announcement ? "Edit announcement" : "New announcement"}
          </DialogTitle>
          <DialogDescription className="text-ivory/60">
            {announcement
              ? "Update the content below — changes apply to the live feed."
              : "Compose a new announcement for INNOVATEX 6.0 participants."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="ann-category"
                className="font-hud text-xs tracking-[0.18em] uppercase text-ivory/60"
              >
                Category
              </Label>
              <Select
                value={category}
                onValueChange={(value) => setCategory(value as AnnouncementCategory)}
              >
                <SelectTrigger
                  id="ann-category"
                  className={`${GLASS_FIELD} dark:hover:bg-white/[0.08] w-full`}
                >
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="glass-deep rounded-xl text-ivory">
                  {CATEGORY_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_META[c].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="ann-priority"
                className="font-hud text-xs tracking-[0.18em] uppercase text-ivory/60"
              >
                Priority
              </Label>
              <Select
                value={priority}
                onValueChange={(value) => setPriority(value as AnnouncementPriority)}
              >
                <SelectTrigger
                  id="ann-priority"
                  className={`${GLASS_FIELD} dark:hover:bg-white/[0.08] w-full`}
                >
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="glass-deep rounded-xl text-ivory">
                  {PRIORITY_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {PRIORITY_META[p].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="ann-title"
              className="font-hud text-xs tracking-[0.18em] uppercase text-ivory/60"
            >
              Title
            </Label>
            <Input
              id="ann-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Registrations are open"
              className={`${GLASS_FIELD} placeholder:text-ivory/35`}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="ann-description"
              className="font-hud text-xs tracking-[0.18em] uppercase text-ivory/60"
            >
              Description
            </Label>
            <Textarea
              id="ann-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should participants know?"
              rows={4}
              className={`${GLASS_FIELD} resize-y placeholder:text-ivory/35`}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="ann-date"
              className="font-hud text-xs tracking-[0.18em] uppercase text-ivory/60"
            >
              Date
            </Label>
            <Input
              id="ann-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${GLASS_FIELD} w-full sm:w-56 [&::-webkit-calendar-picker-indicator]:invert`}
            />
          </div>

          <div className="glass-chip flex items-center justify-between rounded-xl px-4 py-3">
            <div>
              <Label htmlFor="ann-published" className="text-sm text-ivory">
                Published
              </Label>
              <p className="text-xs text-ivory/60">
                Visible on the live announcements feed.
              </p>
            </div>
            <Switch
              id="ann-published"
              checked={published}
              onCheckedChange={setPublished}
              aria-label="Published"
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          ) : null}

          <DialogFooter className="gap-2 border-t border-white/8 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className={GLASS_GHOST_BUTTON}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
            >
              {pending
                ? "Saving..."
                : announcement
                  ? "Save changes"
                  : "Publish announcement"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Announcements tab                                                   */
/* ------------------------------------------------------------------ */

export function AnnouncementsTab() {
  const {
    announcements,
    loading,
    error,
    reload,
    create,
    update,
    togglePublished,
    remove,
  } = useAnnouncementsData();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementRecord | null>(null);

  const list = announcements ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communications"
        title="Announcements"
        description="Manage what participants see on the live announcements feed. Published items appear instantly."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void reload()}
              className={GLASS_GHOST_BUTTON}
            >
              <RefreshCw aria-hidden />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
            >
              <Plus aria-hidden />
              New announcement
            </Button>
          </>
        }
      />

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          {error}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void reload()}
            className="w-fit rounded-full border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200 dark:border-red-400/40 dark:bg-transparent dark:hover:bg-red-400/10"
          >
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl bg-white/[0.06]" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="glass rounded-2xl">
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <span className="glass-chip flex size-12 items-center justify-center rounded-full">
              <Megaphone className="size-6 text-ivory/50" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ivory">
                No announcements yet
              </p>
              <p className="mt-1 text-sm text-ivory/60">
                Create the first announcement to inform participants.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
            >
              <Plus aria-hidden />
              New announcement
            </Button>
          </div>
        </div>
      ) : (
        <div className="scrollbar-cinematic flex max-h-[70vh] flex-col gap-3 overflow-y-auto pr-1">
          {list.map((a) => (
            <div key={a.id} className="glass rounded-2xl p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={CATEGORY_META[a.category].badgeClass}>
                      {CATEGORY_META[a.category].label}
                    </span>
                    <span className={PRIORITY_META[a.priority].badgeClass}>
                      {PRIORITY_META[a.priority].label}
                    </span>
                    <span className="text-xs text-ivory/55">
                      {formatAnnouncementDate(a.date)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-base font-semibold text-ivory">
                    {a.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-ivory/60">
                    {a.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <label className="glass-chip flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5">
                    <Switch
                      checked={a.published}
                      onCheckedChange={(checked) => void togglePublished(a.id, checked)}
                      aria-label={`${a.published ? "Unpublish" : "Publish"} "${a.title}"`}
                    />
                    <span className="text-xs text-ivory/60">
                      {a.published ? "Published" : "Draft"}
                    </span>
                  </label>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditing(a);
                        setFormOpen(true);
                      }}
                      className="text-ivory/60 hover:bg-white/[0.06] hover:text-ivory dark:hover:bg-white/[0.06]"
                      aria-label={`Edit announcement "${a.title}"`}
                    >
                      <Pencil aria-hidden />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-ivory/60 hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/10"
                          aria-label={`Delete announcement "${a.title}"`}
                        >
                          <Trash2 aria-hidden />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="glass-deep rounded-2xl text-ivory">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this announcement?</AlertDialogTitle>
                          <AlertDialogDescription className="text-ivory/60">
                            "{a.title}" will be permanently removed from the feed. This action
                            cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-full border-white/12 bg-transparent text-ivory hover:bg-white/[0.06] hover:text-ivory dark:border-white/12 dark:bg-transparent dark:hover:bg-white/[0.06]">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => void remove(a.id)}
                            className="rounded-full border border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive dark:bg-transparent dark:hover:bg-destructive/10"
                          >
                            Yes, delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="glass rounded-2xl p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-hud text-[11px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
              Summary
            </h2>
            <p className="mt-1 text-xs text-ivory/60">
              {list.length} total announcement{list.length === 1 ? "" : "s"} in the database.
              Toggle the switch to publish or unpublish instantly.
            </p>
          </div>
          <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold tracking-[0.12em] text-emerald-300 uppercase">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
            {list.filter((a) => a.published).length} published
          </span>
        </div>
      </div>

      <AnnouncementFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        announcement={editing}
        onSubmit={(payload) =>
          editing ? update(editing.id, payload) : create(payload)
        }
      />
    </div>
  );
}
