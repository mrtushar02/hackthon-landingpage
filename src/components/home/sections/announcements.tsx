"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { demoAnnouncements } from "@/lib/content/event-data";
import { CategoryChip, Reveal, Section, SectionContainer, SectionHeader } from "../shared";

interface AnnouncementItem {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  priority: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  REGISTRATION: "#e15aa8",
  EVENT: "#8d47e8",
  SCHEDULE: "#3d84e8",
  ALERT: "#ff9b58",
  GENERAL: "#7fd4e0",
};

function categoryColor(category: string) {
  return CATEGORY_COLORS[category] ?? "#7fd4e0";
}

function toItems(payload: unknown): AnnouncementItem[] {
  if (!payload || typeof payload !== "object") return [];
  const list = (payload as { announcements?: unknown }).announcements;
  if (!Array.isArray(list)) return [];
  return list
    .filter((a): a is Record<string, unknown> => {
      const item = a as { published?: unknown; title?: unknown };
      return (
        !!item &&
        typeof item === "object" &&
        typeof item.title === "string" &&
        item.published !== false
      );
    })
    .map((a) => {
      const item = a as Record<string, string>;
      return {
        id: String(item.id ?? ""),
        category: String(item.category ?? "GENERAL"),
        title: item.title,
        description: String(item.description ?? ""),
        date: String(item.date ?? ""),
        priority: String(item.priority ?? "NORMAL"),
      };
    })
    .filter((a) => a.id && a.title);
}

/**
 * ANNOUNCEMENTS — live bulletins from the admin panel (GET /api/announcements)
 * with the demo set as fallback. The featured card and every compact row is
 * fully clickable and opens the full text in a dialog.
 */
export function Announcements() {
  const [items, setItems] = useState<AnnouncementItem[] | null>(null);
  const [selected, setSelected] = useState<AnnouncementItem | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/announcements", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("bad status"))))
      .then((payload) => {
        const list = toItems(payload);
        setItems(list.length > 0 ? list : demoAnnouncements);
      })
      .catch(() => setItems(demoAnnouncements));
    return () => controller.abort();
  }, []);

  const [featured, ...rest] = useMemo(() => items ?? [], [items]);
  const compact = rest.slice(0, 3);
  const loading = items === null;

  return (
    <Section id="announcements" labelledBy="announcements-title">
      <SectionContainer>
        <SectionHeader
          id="announcements-title"
          pill="Bulletin"
          title="Announcements"
          description="Live updates from the organizers — registrations, schedule drops and world news."
        />

        <div className="mt-14 space-y-4">
          {loading ? (
            <>
              <div className="glass glass-sheen h-48 animate-pulse rounded-3xl" aria-hidden />
              <div className="glass h-16 animate-pulse rounded-2xl" aria-hidden />
              <div className="glass h-16 animate-pulse rounded-2xl" aria-hidden />
            </>
          ) : (
            <>
              {featured && (
                <Reveal>
                  <button
                    type="button"
                    onClick={() => setSelected(featured)}
                    className="glass glass-sheen group w-full rounded-3xl p-6 text-left transition duration-300 hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60 sm:p-8"
                    aria-haspopup="dialog"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <CategoryChip
                        label={featured.category}
                        color={categoryColor(featured.category)}
                      />
                      <span className="inline-flex items-center gap-1.5 font-hud text-xs uppercase tracking-[0.18em] text-ivory/50">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {featured.date}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-black tracking-tight text-ivory sm:text-3xl">
                      {featured.title}
                    </h3>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ivory/65 sm:text-base">
                      {featured.description}
                    </p>
                  </button>
                </Reveal>
              )}

              {compact.map((item, i) => (
                <Reveal key={item.id} delay={0.06 * (i + 1)}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="glass group flex w-full items-center gap-4 rounded-2xl p-4 text-left transition duration-300 hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60 sm:gap-5 sm:p-5"
                    aria-haspopup="dialog"
                  >
                    <CategoryChip
                      label={item.category}
                      color={categoryColor(item.category)}
                      className="hidden shrink-0 sm:inline-flex"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-base font-bold text-ivory sm:text-lg">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-ivory/60">
                        {item.description}
                      </span>
                    </span>
                    <span className="hidden shrink-0 items-center gap-3 md:flex">
                      <span className="font-hud text-xs uppercase tracking-[0.18em] text-ivory/45">
                        {item.date}
                      </span>
                      <ChevronRight
                        className="size-4 text-ivory/40 transition group-hover:translate-x-0.5 group-hover:text-ivory/80"
                        aria-hidden
                      />
                    </span>
                  </button>
                </Reveal>
              ))}
            </>
          )}
        </div>
      </SectionContainer>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="glass-deep max-w-lg rounded-3xl border-ivory/15 p-0">
          {selected && (
            <div className="p-6 sm:p-8">
              <DialogHeader className="space-y-0 text-left">
                <div className="flex flex-wrap items-center gap-3">
                  <CategoryChip
                    label={selected.category}
                    color={categoryColor(selected.category)}
                  />
                  <span className="inline-flex items-center gap-1.5 font-hud text-xs uppercase tracking-[0.18em] text-ivory/50">
                    <CalendarDays className="size-3.5" aria-hidden />
                    {selected.date}
                  </span>
                </div>
                <DialogTitle className="mt-4 font-display text-2xl font-black tracking-tight text-ivory">
                  {selected.title}
                </DialogTitle>
                <DialogDescription className="mt-3 text-sm leading-relaxed text-ivory/70 sm:text-base">
                  {selected.description}
                </DialogDescription>
              </DialogHeader>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
