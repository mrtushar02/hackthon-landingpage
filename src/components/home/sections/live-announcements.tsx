"use client";

import { useEffect, useRef } from "react";
import { Bell, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { useSiteState } from "@/lib/live/site-state-context";
import type { AnnouncementCategory, AnnouncementPriority } from "@/lib/contracts";
import { SectionContainer } from "../shared";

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

/**
 * Live announcements feed on the public homepage.
 * Syncs immediately via SSE / BroadcastChannel when the admin creates, edits,
 * publishes, unpublishes, or deletes an announcement.
 */
export function LiveAnnouncements() {
  const { state } = useSiteState();
  const announcements = state?.announcements ?? [];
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

  if (announcements.length === 0) return null;

  return (
    <section
      id="announcements"
      aria-label="Live announcements and notifications"
      className="relative z-10 pt-10"
    >
      <SectionContainer>
        <div className="glass-lg glass-sheen rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="glass-chip flex size-9 items-center justify-center rounded-xl text-sunset-orange">
                <Megaphone className="size-4" aria-hidden />
              </span>
              <div>
                <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.28em] text-cyan-brand">
                  Live Dispatch
                </p>
                <h2 className="font-display text-lg font-bold text-ivory">
                  Announcements & Notifications
                </h2>
              </div>
            </div>
            <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
              <span className="size-1.5 animate-pulse-soft rounded-full bg-emerald-400" aria-hidden />
              {announcements.length} live
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {announcements.slice(0, 6).map((a) => (
              <article
                key={a.id}
                className="glass-chip flex flex-col justify-between rounded-2xl p-4"
              >
                <div>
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
                  <p className="mt-1 text-xs leading-relaxed text-ivory/70">
                    {a.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </SectionContainer>
    </section>
  );
}

/** Compact bell button for the floating navbar that opens the live feed modal/scroll. */
export function AnnouncementBellButton({ onOpen }: { onOpen: () => void }) {
  const { state } = useSiteState();
  const count = state?.announcements.length ?? 0;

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
