"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementRecord,
} from "@/lib/contracts";
import { Megaphone, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }
    setPending(true);
    try {
      const ok = await onSubmit({
        category,
        title: title.trim(),
        description: description.trim(),
        date: date.trim() || new Date().toISOString().slice(0, 10),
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
      <DialogContent className="max-h-[90vh] overflow-y-auto border-white/10 bg-navy p-6 text-ivory sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-ivory">
            {announcement ? "Edit announcement" : "New announcement"}
          </DialogTitle>
          <DialogDescription>
            {announcement
              ? "Update the content below — changes apply to the live feed."
              : "Compose a new announcement for INNOVATEX 6.0 participants."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ann-category">Category</Label>
              <Select
                value={category}
                onValueChange={(value) => setCategory(value as AnnouncementCategory)}
              >
                <SelectTrigger id="ann-category" className="w-full border-white/10 bg-navy-light/40 text-ivory">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-navy text-ivory">
                  {CATEGORY_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_META[c].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ann-priority">Priority</Label>
              <Select
                value={priority}
                onValueChange={(value) => setPriority(value as AnnouncementPriority)}
              >
                <SelectTrigger id="ann-priority" className="w-full border-white/10 bg-navy-light/40 text-ivory">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-navy text-ivory">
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
            <Label htmlFor="ann-title">Title</Label>
            <Input
              id="ann-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Registrations are open"
              className="bg-navy-light/40 text-ivory"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ann-description">Description</Label>
            <Textarea
              id="ann-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should participants know?"
              rows={4}
              className="resize-y bg-navy-light/40 text-ivory"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ann-date">Date</Label>
            <Input
              id="ann-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-navy-light/40 text-ivory sm:w-56 [&::-webkit-calendar-picker-indicator]:invert"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-navy-light/40 px-4 py-3">
            <div>
              <Label htmlFor="ann-published" className="text-sm text-ivory">
                Published
              </Label>
              <p className="text-xs text-muted-foreground">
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

          <DialogFooter className="gap-2 border-t border-white/10 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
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
              className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory"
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
          className="flex flex-col gap-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          {error}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void reload()}
            className="w-fit border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200"
          >
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl bg-navy-light" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <Card className="border-white/10 bg-navy">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-navy-light">
              <Megaphone className="size-6 text-muted-foreground" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ivory">
                No announcements yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create the first announcement to inform participants.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus aria-hidden />
              New announcement
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="scrollbar-cinematic flex max-h-[70vh] flex-col gap-3 overflow-y-auto pr-1">
          {list.map((a) => (
            <Card key={a.id} className="gap-0 border-white/10 bg-navy p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`font-hud text-[10px] tracking-[0.15em] uppercase ${CATEGORY_META[a.category].badgeClass}`}
                    >
                      {CATEGORY_META[a.category].label}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`font-hud text-[10px] tracking-[0.15em] uppercase ${PRIORITY_META[a.priority].badgeClass}`}
                    >
                      {PRIORITY_META[a.priority].label}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatAnnouncementDate(a.date)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-base font-semibold text-ivory">
                    {a.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {a.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <label className="flex cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-navy-light/40 px-3 py-1.5">
                    <Switch
                      checked={a.published}
                      onCheckedChange={(checked) => void togglePublished(a.id, checked)}
                      aria-label={`${a.published ? "Unpublish" : "Publish"} "${a.title}"`}
                    />
                    <span className="text-xs text-muted-foreground">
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
                      className="text-muted-foreground hover:bg-white/5 hover:text-ivory"
                      aria-label={`Edit announcement "${a.title}"`}
                    >
                      <Pencil aria-hidden />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:bg-red-400/10 hover:text-red-300"
                          aria-label={`Delete announcement "${a.title}"`}
                        >
                          <Trash2 aria-hidden />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="border-white/10 bg-navy text-ivory">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this announcement?</AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">
                            "{a.title}" will be permanently removed from the feed. This action
                            cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => void remove(a.id)}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            Yes, delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="border-white/10 bg-navy py-4">
        <CardHeader className="border-0 px-4 py-0 [.border-b]:pb-0">
          <CardTitle className="font-hud text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Summary
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className="border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
            >
              {list.filter((a) => a.published).length} published
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="px-4">
          <CardDescription className="text-xs">
            {list.length} total announcement{list.length === 1 ? "" : "s"} in the database.
            Toggle the switch to publish or unpublish instantly.
          </CardDescription>
        </CardContent>
      </Card>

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
