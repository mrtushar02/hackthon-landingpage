"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { demoAnnouncements } from "@/lib/content/event-data";
import { CategoryChip, Eyebrow, Reveal, Section, SectionContainer } from "../shared";

interface AnnouncementItem {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  priority: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  REGISTRATION: "#ff9b58",
  "EVENT UPDATE": "#e15aa8",
  "OPEN WORLD": "#8d47e8",
  "BUILD TOGETHER": "#ff9b58",
  EVENT: "#e15aa8",
  SCHEDULE: "#7fd4e0",
  ALERT: "#ff4d9d",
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
 * TRANSMISSIONS — live bulletins from the admin panel (GET /api/announcements)
 * with the demo set as fallback, presented as a three-card glass grid.
 * Every card opens the full transmission in a dialog.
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

  const list = useMemo(() => items ?? [], [items]);
  const loading = items === null;

  return (
    <Section id="announcements" labelledBy="announcements-title">
      <SectionContainer>
        {/* Header row — title left, live-feed status right */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <Eyebrow index="05" label="Transmissions" />
            <h2
              id="announcements-title"
              className="mt-5 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
            >
              THE LATEST
              <br />
              <span className="text-gradient-pink-blue">INTEL.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <span className="glass-chip inline-flex items-center gap-2.5 rounded-full px-4 py-2 font-hud text-[10px] font-semibold tracking-[0.26em] text-ivory/60">
              <span className="size-2 animate-pulse-soft rounded-full bg-[#7ef29d]" aria-hidden />
              LIVE FEED / DEMO CONTENT
            </span>
          </Reveal>
        </div>

        {/* Transmission cards */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {loading ? (
            <>
              <div className="glass-lg h-72 animate-pulse rounded-3xl" aria-hidden />
              <div className="glass-lg h-72 animate-pulse rounded-3xl" aria-hidden />
              <div className="glass-lg h-72 animate-pulse rounded-3xl" aria-hidden />
            </>
          ) : (
            list.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.06} className="h-full">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  aria-haspopup="dialog"
                  className="glass-lg glass-sheen group flex h-full w-full flex-col rounded-3xl p-6 text-left transition duration-300 hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset-orange/50"
                >
                  <span
                    className="font-hud text-[10px] font-semibold uppercase tracking-[0.28em]"
                    style={{ color: categoryColor(item.category) }}
                  >
                    {item.category} / {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 font-display text-lg font-black uppercase leading-snug tracking-tight text-ivory">
                    {item.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ivory/60">
                    {item.description}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="border-t border-ivory/10 pt-4 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/35">
                      OFFICIAL DETAILS · TO BE ANNOUNCED
                    </div>
                  </div>
                </button>
              </Reveal>
            ))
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
