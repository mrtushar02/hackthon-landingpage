"use client";

import { useEffect, useRef } from "react";
import { Bell, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { useSiteState } from "@/lib/live/site-state-context";
import type { AnnouncementCategory, AnnouncementPriority } from "@/lib/contracts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const CATEGORY_COLOR: Record<AnnouncementCategory, string> = {
  GENERAL: "#9aa3c0",
  REGISTRATION: "#7ef29d",
  SCHEDULE: "#7fd4e0",
  ALERT: "#ff6b6b",
  EVENT: "#c8a6f9",
};

const PRIORITY_STYLE: Record<AnnouncementPriority, string> = {
  URGENT: "text-red-300 border-red-400/35",
  HIGH: "text-amber-300 border-amber-400/35",
  NORMAL: "text-cyan-300 border-cyan-400/25",
  LOW: "text-ivory/65 border-white/12",
};

/** Compact bell button for the floating navbar; also toasts when a new announcement arrives. */
export function AnnouncementBellButton({ onOpen }: { onOpen: () => void }) {
  const { state } = useSiteState();
  const announcements = state?.announcements ?? [];
  const count = announcements.length;
  const seenIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!state) return;
    if (seenIds.current === null) {
      seenIds.current = new Set(announcements.map((a) => a.id));
      return;
    }
    const fresh = announcements.filter((a) => !seenIds.current!.has(a.id));
    for (const item of fresh) {
      toast.message(item.title, {
        description: item.description,
      });
    }
    seenIds.current = new Set(announcements.map((a) => a.id));
  }, [state, announcements]);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Live notifications (${count})`}
      className="pill-link relative inline-flex size-9 items-center justify-center text-ivory/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/40 sm:size-10"
    >
      <Bell className="size-4" aria-hidden />
      {count > 0 ? (
        <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-neon-pink font-hud text-[9px] font-bold text-white">
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </button>
  );
}

/** Notification center modal displaying all live published announcements. */
export function LiveNotificationsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { state } = useSiteState();
  const announcements = state?.announcements ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-deep max-h-[82vh] overflow-y-auto rounded-2xl p-6 text-ivory sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3 pr-6">
            <DialogTitle className="flex items-center gap-2 font-display text-xl font-bold text-ivory">
              <Megaphone className="size-5 text-sunset-orange" aria-hidden />
              Announcements & Notifications
            </DialogTitle>
            {announcements.length > 0 ? (
              <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                <span className="size-1.5 animate-pulse-soft rounded-full bg-emerald-400" aria-hidden />
                {announcements.length} live
              </span>
            ) : null}
          </div>
          <DialogDescription className="text-ivory/65">
            Official live announcements from the INNOVATEX 6.0 organizing desk.
          </DialogDescription>
        </DialogHeader>
        {announcements.length === 0 ? (
          <div className="glass-chip rounded-xl px-4 py-8 text-center text-sm text-ivory/60">
            No announcements yet — live updates will appear here immediately when posted.
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <article key={a.id} className="glass-chip rounded-xl p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory/80">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLOR[a.category] ?? "#9aa3c0" }}
                      aria-hidden
                    />
                    {a.category}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.16em] ${PRIORITY_STYLE[a.priority] ?? PRIORITY_STYLE.NORMAL}`}
                  >
                    {a.priority}
                  </span>
                  <span className="ml-auto text-[11px] text-ivory/50">{a.date}</span>
                </div>
                <h3 className="mt-2 font-display text-sm font-bold text-ivory">
                  {a.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                  {a.description}
                </p>
              </article>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
