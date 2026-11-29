"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Megaphone,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { demoAnnouncements, eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader } from "../shared";

/** Normalized announcement shape (covers both live records and demo data). */
export interface AnnouncementItem {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  priority: string;
  published?: boolean;
}

type Status = "loading" | "error" | "ready";

const PRIORITY_RANK: Record<string, number> = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };

const CATEGORY_STYLES: Record<string, string> = {
  REGISTRATION: "border-neon-pink/45 bg-neon-pink/10 text-neon-pink",
  SCHEDULE: "border-cyan-brand/45 bg-cyan-brand/10 text-cyan-brand",
  EVENT: "border-electric-purple/50 bg-electric-purple/10 text-[#c9a2ff]",
  ALERT: "border-sunset-orange/45 bg-sunset-orange/10 text-sunset-orange",
  GENERAL: "border-ivory/25 bg-ivory/5 text-ivory/80",
};

function categoryStyle(category: string) {
  return CATEGORY_STYLES[category] ?? CATEGORY_STYLES.GENERAL;
}

function isHighPriority(priority: string) {
  return priority === "HIGH" || priority === "URGENT";
}

function sortItems(items: AnnouncementItem[]) {
  return [...items].sort(
    (a, b) => (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9)
  );
}

const DEMO_ITEMS: AnnouncementItem[] = sortItems(demoAnnouncements);

export function Announcements() {
  const [status, setStatus] = useState<Status>("loading");
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [selected, setSelected] = useState<AnnouncementItem | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/announcements", {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      const json = await res.json();
      const list: AnnouncementItem[] = Array.isArray(json?.announcements)
        ? json.announcements.filter(
            (a: AnnouncementItem | null) =>
              !!a &&
              typeof a.title === "string" &&
              a.title.trim().length > 0 &&
              a.published !== false
          )
        : [];
      setItems(list.length > 0 ? sortItems(list) : DEMO_ITEMS);
      setStatus("ready");
    } catch {
      // Offline / API unavailable — fall back to the demo feed with a retry hint.
      setItems(DEMO_ITEMS);
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const featured = items[0] ?? null;
  const rest = items.slice(1);

  return (
    <section
      id="announcements"
      aria-labelledby="announcements-title"
      className="relative scroll-mt-24 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-15%] top-[10%] h-[45vh] w-[45vw] rounded-full bg-cyan-brand/8 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="announcements-title"
          pill="LIVE FEED"
          title={
            <>
              Latest <span className="text-gradient-brand">Announcements</span>
            </>
          }
          description="Official updates from the organizers — registration, schedule and event news."
        />

        {status === "error" && (
          <Reveal className="mt-8">
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-sunset-orange/30 bg-sunset-orange/10 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-sunset-orange" aria-hidden />
                <p className="text-sm leading-relaxed text-ivory/85">
                  Couldn&apos;t reach the live feed. Showing the latest local updates instead.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void load()}
                className="shrink-0 border-sunset-orange/40 bg-transparent font-hud text-[11px] uppercase tracking-[0.2em] text-sunset-orange hover:bg-sunset-orange/10 hover:text-sunset-orange"
              >
                <RefreshCw className="size-4" />
                Retry
              </Button>
            </div>
          </Reveal>
        )}

        {status === "loading" ? (
          <AnnouncementSkeleton />
        ) : (
          <div className="mt-12 grid gap-4 lg:grid-cols-5 lg:gap-6">
            {featured && (
              <Reveal className="lg:col-span-3">
                <FeaturedAnnouncement item={featured} onOpen={() => setSelected(featured)} />
              </Reveal>
            )}
            <div className="lg:col-span-2">
              {rest.length > 0 ? (
                <ul
                  aria-label="More announcements"
                  className="flex max-h-96 flex-col gap-3 overflow-y-auto scrollbar-cinematic pr-1 lg:max-h-[560px]"
                >
                  {rest.map((item, i) => (
                    <li key={item.id}>
                      <Reveal delay={i * 0.06}>
                        <AnnouncementRow item={item} onOpen={() => setSelected(item)} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-2xl border border-dashed border-ivory/15 p-6 text-sm text-ivory/60">
                  More updates will appear here as organizers publish them.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Read-more dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="border-ivory/15 bg-[#0d1226] text-ivory sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn("font-hud text-[11px] uppercase tracking-[0.2em]", categoryStyle(selected.category))}
                  >
                    {selected.category}
                  </Badge>
                  <span className="font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/50">
                    {selected.date}
                  </span>
                </div>
                <DialogTitle className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ivory">
                  {selected.title}
                </DialogTitle>
                <DialogDescription className="font-hud text-[11px] uppercase tracking-[0.25em] text-cyan-brand/80">
                  {eventConfig.name} {eventConfig.edition} — Official update
                </DialogDescription>
              </DialogHeader>
              <p className="text-base leading-relaxed text-ivory/80">{selected.description}</p>
              <div className="flex flex-col gap-2 border-t border-ivory/10 pt-4 sm:flex-row sm:justify-end">
                {selected.category === "REGISTRATION" && (
                  <Button
                    onClick={() => {
                      setSelected(null);
                      navigate("register");
                    }}
                    className="bg-gradient-to-r from-neon-pink to-electric-purple font-hud text-[12px] uppercase tracking-[0.18em] text-white hover:from-neon-pink hover:to-electric-purple"
                  >
                    Register now
                    <ArrowRight className="size-4" />
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setSelected(null)}
                  className="border-ivory/25 bg-transparent font-hud text-[12px] uppercase tracking-[0.18em] text-ivory hover:bg-ivory/10 hover:text-ivory"
                >
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function FeaturedAnnouncement({
  item,
  onOpen,
}: {
  item: AnnouncementItem;
  onOpen: () => void;
}) {
  return (
    <article className="group relative h-full overflow-hidden rounded-2xl border border-ivory/12 bg-gradient-to-br from-navy to-[#0b0f1f] p-6 transition-colors hover:border-neon-pink/40 sm:p-8">
      <div
        aria-hidden
        className="absolute -right-20 -top-20 size-64 rounded-full bg-neon-pink/20 blur-[80px]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-pink/70 to-transparent"
      />
      <div className="relative flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn("font-hud text-[11px] uppercase tracking-[0.2em]", categoryStyle(item.category))}
          >
            {item.category}
          </Badge>
          {isHighPriority(item.priority) && (
            <Badge className="bg-sunset-orange font-hud text-[10px] uppercase tracking-[0.2em] text-midnight">
              Priority
            </Badge>
          )}
          <span className="ml-auto font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/50">
            {item.date}
          </span>
        </div>

        <h3 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-tight text-ivory sm:text-4xl">
          {item.title}
        </h3>
        <p className="mt-4 line-clamp-4 max-w-xl text-base leading-relaxed text-ivory/75">
          {item.description}
        </p>

        <div className="mt-auto pt-8">
          <Button
            variant="ghost"
            onClick={onOpen}
            className="-ml-2 font-hud text-sm font-semibold uppercase tracking-[0.22em] text-neon-pink hover:bg-neon-pink/10 hover:text-neon-pink"
          >
            Read more
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}

function AnnouncementRow({ item, onOpen }: { item: AnnouncementItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Read announcement: ${item.title}`}
      className="group flex w-full items-start gap-4 rounded-xl border border-ivory/10 bg-navy/60 p-4 text-left transition hover:border-ivory/25 hover:bg-navy-light/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
    >
      <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-lg border border-ivory/10 bg-ivory/5 text-ivory/70">
        <Megaphone className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-md border px-2 py-0.5 font-hud text-[10px] uppercase tracking-[0.2em]",
              categoryStyle(item.category)
            )}
          >
            {item.category}
          </span>
          <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/40">
            {item.date}
          </span>
        </span>
        <span className="mt-1.5 block font-display text-lg font-bold text-ivory">
          {item.title}
        </span>
        <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-ivory/65">
          {item.description}
        </span>
      </span>
      <ChevronRight
        className="mt-3 size-4 shrink-0 text-ivory/40 transition group-hover:translate-x-0.5 group-hover:text-neon-pink"
        aria-hidden
      />
    </button>
  );
}

function AnnouncementSkeleton() {
  return (
    <div className="mt-12 grid gap-4 lg:grid-cols-5 lg:gap-6" aria-busy="true" aria-live="polite">
      <div className="lg:col-span-3">
        <Skeleton className="h-72 w-full rounded-2xl bg-ivory/10" />
      </div>
      <div className="flex flex-col gap-3 lg:col-span-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl bg-ivory/10" />
        ))}
      </div>
      <span className="sr-only">Loading announcements</span>
    </div>
  );
}
