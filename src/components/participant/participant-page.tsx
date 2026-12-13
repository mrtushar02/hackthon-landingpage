"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileCode2,
  FolderGit2,
  Globe,
  GraduationCap,
  Home,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Unlock,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Badge as TeamEmblem } from "@/components/registration/check-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_META, StatusPipeline } from "@/components/participant/status-pipeline";
import type { RegistrationRecord } from "@/lib/contracts";
import type { ProblemStatementItem } from "@/lib/live/site-state";
import { schedule as defaultSchedule, tracks } from "@/lib/content/event-data";
import { useSiteState } from "@/lib/live/site-state-context";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import { CrewLounge } from "./crew-lounge";
import s from "./portal.module.css";

interface AnnouncementItem {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  priority?: string;
}

type PortalTab = "overview" | "squad" | "track" | "schedule";

const PORTAL_TABS: Array<{
  id: PortalTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Command Overview", shortLabel: "Overview", icon: LayoutDashboard },
  { id: "squad", label: "Squad Studio", shortLabel: "Squad", icon: Users },
  { id: "track", label: "Track & Vault", shortLabel: "Track", icon: FileCode2 },
  { id: "schedule", label: "Schedule & Dispatches", shortLabel: "Updates", icon: CalendarDays },
];

const CATEGORY_DOTS: Record<string, string> = {
  GENERAL: "#9aa2bd",
  REGISTRATION: "#7fd4e0",
  SCHEDULE: "#ff9b58",
  ALERT: "#e5484d",
  EVENT: "#8d47e8",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function downloadStatementFile(trackTitle: string, stmt: ProblemStatementItem) {
  const lines = [
    `INNOVATEX 6.0 · GIET BHUBANESWAR`,
    `Track: ${trackTitle}`,
    `Statement: ${stmt.title}`,
    "",
    stmt.description || "Build an impactful solution aligned with this official track challenge.",
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${stmt.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "problem-statement"}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success(`Downloaded "${stmt.title}"`);
}

function SectionCard({
  title,
  subtitle,
  accent,
  action,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(s.glassSurface, "rounded-2xl p-5 sm:p-6", className)}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-hud text-[11px] font-bold uppercase tracking-[0.24em] text-ivory/85">
            {accent ? (
              <span
                aria-hidden="true"
                className="inline-block size-2 rounded-full"
                style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
              />
            ) : null}
            <span>{title}</span>
          </h2>
          {subtitle ? <p className="mt-1 text-xs text-ivory/55">{subtitle}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-xs sm:text-sm">
      <span className="shrink-0 text-ivory/55">{label}</span>
      <span className="break-words text-right font-medium text-ivory">{value || "—"}</span>
    </div>
  );
}

export function ParticipantPage() {
  const { state: siteState } = useSiteState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [noSession, setNoSession] = useState(false);
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [retryTick, setRetryTick] = useState(0);
  const [activeTab, setActiveTab] = useState<PortalTab>("overview");
  const [copiedRef, setCopiedRef] = useState(false);
  const [catFilter, setCatFilter] = useState<string>("ALL");

  useEffect(() => {
    let cancelled = false;
    setError(false);
    setNoSession(false);
    (async () => {
      try {
        const [sessionResult, annResult] = await Promise.allSettled([
          fetch("/api/participant/session", {
            credentials: "include",
            cache: "no-store",
          }),
          fetch("/api/announcements?published=true", { cache: "no-store" }),
        ]);
        if (cancelled) return;
        if (sessionResult.status !== "fulfilled") {
          throw new Error("Session check failed");
        }
        if (sessionResult.value.status === 401) {
          try {
            localStorage.removeItem("ix6_email");
            localStorage.removeItem("ix6_reference");
          } catch {
            // ignore
          }
          setRegistration(null);
          setNoSession(true);
          setLoading(false);
          return;
        }
        if (!sessionResult.value.ok) {
          throw new Error("Registration lookup failed");
        }
        const regJson = await sessionResult.value.json();
        const record = (regJson?.registration ?? null) as RegistrationRecord | null;
        if (!record) {
          setNoSession(true);
          setRegistration(null);
          setLoading(false);
          return;
        }
        setRegistration(record);
        if (siteState?.announcements) {
          setAnnouncements(
            siteState.announcements.map((item) => ({
              id: item.id,
              category: item.category,
              title: item.title,
              description: item.description,
              date: item.date,
              priority: item.priority,
            }))
          );
        } else if (annResult.status === "fulfilled" && annResult.value.ok) {
          const annJson = await annResult.value.json();
          const list: AnnouncementItem[] = Array.isArray(annJson?.announcements)
            ? annJson.announcements
            : [];
          setAnnouncements(list);
        } else {
          setAnnouncements([]);
        }
        setLoading(false);
      } catch {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [retryTick, siteState?.version]);

  useEffect(() => {
    if (!siteState?.announcements) return;
    setAnnouncements(
      siteState.announcements.map((item) => ({
        id: item.id,
        category: item.category,
        title: item.title,
        description: item.description,
        date: item.date,
        priority: item.priority,
      }))
    );
  }, [siteState]);

  const handleLogout = async () => {
    await fetch("/api/participant/session", {
      method: "DELETE",
      credentials: "include",
    }).catch(() => {});
    try {
      localStorage.removeItem("ix6_email");
      localStorage.removeItem("ix6_reference");
    } catch {
      // ignore
    }
    toast("Signed out of your team dashboard");
    navigate("home");
  };

  const handleCopyRef = async (refCode: string) => {
    try {
      await navigator.clipboard?.writeText(refCode);
      setCopiedRef(true);
      toast.success(`Copied reference ID: ${refCode}`);
      window.setTimeout(() => setCopiedRef(false), 1800);
    } catch {
      toast.message(refCode);
    }
  };

  const selectedTrack = registration
    ? tracks.find((track) => track.id === registration.trackId)
    : undefined;
  const liveSchedule = siteState?.config.schedule ?? defaultSchedule;
  const statementsUnlocked = Boolean(siteState?.config.problemStatementsUnlocked);
  const unlockedStatements = useMemo(() => {
    if (!selectedTrack || !statementsUnlocked) return [];
    return siteState?.config.problemStatements[selectedTrack.id] ?? [];
  }, [selectedTrack, statementsUnlocked, siteState?.config.problemStatements]);

  const filteredAnnouncements = useMemo(() => {
    if (catFilter === "ALL") return announcements;
    return announcements.filter((a) => a.category === catFilter);
  }, [announcements, catFilter]);

  const datesDisplay = siteState?.config.datesRevealed
    ? siteState.config.dates
    : "Dates TBA";
  const regWindowOpen = siteState?.config.registrationOpen ?? true;

  /* ------------------------------ Header ------------------------------ */

  const topBar = (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080a16]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <ButterflyMark size={34} glow={false} />
          <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:inline-block" />
          <img
            src="/images/giet-logo.png"
            alt="GIET Bhubaneswar"
            className="hidden size-7 shrink-0 rounded-full bg-white/95 object-contain p-[1.5px] sm:inline-block"
          />
          <div className="min-w-0">
            <p className="truncate font-hud text-xs font-bold tracking-[0.26em] text-ivory uppercase sm:text-sm">
              Team Cockpit
            </p>
            <p className="font-hud text-[10px] tracking-[0.22em] text-cyan-brand uppercase">
              INNOVATEX 6.0 · GIET
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2" aria-label="Dashboard navigation">
          {registration ? (
            <button
              type="button"
              onClick={() => void handleCopyRef(registration.reference)}
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 font-mono text-xs font-semibold text-ivory/90 transition hover:bg-white/[0.12] md:inline-flex"
              title="Copy Team Reference ID"
            >
              {copiedRef ? (
                <Check className="size-3.5 text-emerald-300" aria-hidden />
              ) : (
                <Copy className="size-3.5 text-ivory/60" aria-hidden />
              )}
              <span>{registration.reference}</span>
            </button>
          ) : null}

          <Button
            size="sm"
            onClick={() => navigate("world")}
            className="rounded-full bg-ivory px-3.5 font-semibold text-midnight hover:bg-white"
          >
            <Globe className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Open World</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("home")}
            className="rounded-full border border-white/15 bg-white/[0.05] text-ivory/85 hover:bg-white/10 hover:text-ivory"
          >
            <Home className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Site</span>
          </Button>
          {registration ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              aria-label="Log out of the participant dashboard"
              className="rounded-full border border-white/15 bg-white/[0.05] text-ivory/75 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden md:inline">Sign out</span>
            </Button>
          ) : null}
        </nav>
      </div>
    </header>
  );

  /* --------------------------- Empty state ------------------------- */

  if (noSession && !loading) {
    return (
      <div className={s.dashboard}>
        {topBar}
        <main className="relative flex flex-1 items-center justify-center p-4 py-12">
          <div className={cn(s.glassSurface, "w-full max-w-lg rounded-3xl p-8 text-center sm:p-10")}>
            <div className="mx-auto flex w-fit items-center gap-3 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2">
              <ButterflyMark size={28} glow={false} />
              <span className="h-4 w-px bg-white/20" aria-hidden />
              <img
                src="/images/giet-logo.png"
                alt="GIET Bhubaneswar"
                className="size-6 rounded-full bg-white/95 object-contain p-[1.5px]"
              />
            </div>

            <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-sunset-orange/35 bg-sunset-orange/10 px-3 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.22em] text-sunset-orange">
              <Lock className="size-3" aria-hidden />
              Verified Session Required
            </div>

            <h1 className="mt-3 font-display text-2xl font-black tracking-tight text-ivory sm:text-3xl">
              No Participant Session
            </h1>
            <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-ivory/70">
              Sign in with your team leader email and password — or register your squad to unlock
              your cockpit.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                onClick={() => navigate("login")}
                className="rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white"
              >
                <LogIn className="size-4" aria-hidden="true" />
                Participant Sign In
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate("register")}
                className="rounded-full border border-white/15 bg-white/[0.06] px-6 text-ivory hover:bg-white/[0.12]"
              >
                <UserPlus className="size-4" aria-hidden="true" />
                Register Crew
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* --------------------------- Error state ------------------------- */

  if (error && !loading) {
    return (
      <div className={s.dashboard}>
        {topBar}
        <main className="flex flex-1 items-center justify-center p-4">
          <div className={cn(s.glassSurface, "w-full max-w-md rounded-3xl p-8 text-center")}>
            <AlertTriangle className="mx-auto size-10 text-sunset-orange" aria-hidden="true" />
            <h1 className="mt-3 font-display text-xl font-bold text-ivory">Signal Lost</h1>
            <p className="mt-2 text-sm text-ivory/70">
              Could not reach the participant portal database. Check your connection and retry.
            </p>
            <Button
              onClick={() => {
                setLoading(true);
                setRetryTick((tick) => tick + 1);
              }}
              className="mt-6 rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Retry Connection
            </Button>
          </div>
        </main>
      </div>
    );
  }

  /* ---------------------------- Content ---------------------------- */

  return (
    <div className={s.dashboard}>
      {topBar}

      <main className="relative mx-auto w-full max-w-7xl flex-1 space-y-5 p-4 pb-12 sm:p-6">
        {loading ? (
          <div className="space-y-5" role="status" aria-label="Loading participant dashboard">
            <Skeleton className="h-56 w-full rounded-3xl bg-white/[0.06]" />
            <Skeleton className="h-12 w-full max-w-xl rounded-full bg-white/[0.06]" />
            <div className="grid gap-5 lg:grid-cols-12">
              <Skeleton className="h-80 rounded-2xl bg-white/[0.06] lg:col-span-7" />
              <Skeleton className="h-80 rounded-2xl bg-white/[0.06] lg:col-span-5" />
            </div>
            <span className="sr-only">Loading participant cockpit…</span>
          </div>
        ) : registration ? (
          <>
            {/* 1. HERO COMMAND BANNER + KPI STRIP + LIVE STATUS PIPELINE */}
            <section
              aria-label="Team command header"
              className={cn(s.glassSurface, "relative overflow-hidden rounded-3xl p-5 sm:p-7")}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full blur-3xl opacity-25"
                style={{ backgroundColor: selectedTrack?.accent ?? "#8d47e8" }}
              />

              <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                {/* Team Identity */}
                <div className="flex min-w-0 items-center gap-4">
                  <div className="shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white/[0.06] p-1 shadow-xl">
                    <TeamEmblem value={registration.teamBadge ?? "avatar-0"} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-hud text-[10px] tracking-[0.22em]",
                          STATUS_META[registration.status].badgeClassName
                        )}
                      >
                        {STATUS_META[registration.status].label}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => void handleCopyRef(registration.reference)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ivory/90 transition hover:bg-white/[0.14]"
                      >
                        {registration.reference}
                        {copiedRef ? (
                          <Check className="size-3 text-emerald-300" aria-hidden />
                        ) : (
                          <Copy className="size-3 text-ivory/60" aria-hidden />
                        )}
                      </button>
                    </div>

                    <h1 className="mt-1.5 truncate font-display text-2xl font-black tracking-tight text-ivory sm:text-4xl">
                      {registration.teamName}
                    </h1>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ivory/70">
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="size-3.5 text-sunset-orange" aria-hidden />
                        {registration.college}
                      </span>
                      <span className="text-ivory/35">·</span>
                      <span>
                        {registration.department} · {registration.course} ({registration.year})
                      </span>
                    </p>
                  </div>
                </div>

                {/* 4 Quick KPI Metric Pills */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-auto lg:min-w-[440px]">
                  <div className={cn(s.glassSubcard, "rounded-2xl px-3.5 py-2.5")}>
                    <p className="font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory/50">
                      Squad Size
                    </p>
                    <p className="mt-1 font-display text-base font-black text-ivory">
                      {registration.members.length}{" "}
                      <span className="text-xs font-medium text-ivory/60">
                        {registration.members.length === 1 ? "Member" : "Members"}
                      </span>
                    </p>
                  </div>

                  <div className={cn(s.glassSubcard, "rounded-2xl px-3.5 py-2.5")}>
                    <p className="font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory/50">
                      Track
                    </p>
                    <p
                      className="mt-1 truncate font-display text-sm font-black"
                      style={{ color: selectedTrack?.accent ?? "#7fd4e0" }}
                    >
                      {selectedTrack?.title ?? registration.trackId}
                    </p>
                  </div>

                  <div className={cn(s.glassSubcard, "rounded-2xl px-3.5 py-2.5")}>
                    <p className="font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory/50">
                      Event Dates
                    </p>
                    <p className="mt-1 truncate font-display text-sm font-bold text-ivory">
                      {datesDisplay}
                    </p>
                  </div>

                  <div className={cn(s.glassSubcard, "rounded-2xl px-3.5 py-2.5")}>
                    <p className="font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory/50">
                      Challenges
                    </p>
                    <p
                      className={cn(
                        "mt-1 inline-flex items-center gap-1 font-display text-sm font-bold",
                        statementsUnlocked ? "text-emerald-300" : "text-sunset-orange"
                      )}
                    >
                      {statementsUnlocked ? (
                        <Unlock className="size-3.5" aria-hidden />
                      ) : (
                        <Lock className="size-3.5" aria-hidden />
                      )}
                      {statementsUnlocked ? "Unlocked" : "Vault Locked"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Integrated Status Pipeline Bar */}
              <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-4 sm:px-6 sm:py-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-hud text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-brand">
                    Application Verification Pipeline
                  </span>
                  <span className="text-[11px] text-ivory/55">
                    Last updated {formatDate(registration.updatedAt)}
                  </span>
                </div>
                <StatusPipeline status={registration.status} />
              </div>
            </section>

            {/* 2. SEGMENTED NAVIGATION BAR */}
            <nav
              aria-label="Participant cockpit segments"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div
                role="tablist"
                aria-label="Dashboard sections"
                className={cn(
                  s.glassSurface,
                  "inline-flex flex-wrap items-center gap-1.5 rounded-full p-1.5"
                )}
              >
                {PORTAL_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full px-4 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.16em] transition",
                        active
                          ? "bg-ivory text-midnight shadow-sm"
                          : "text-ivory/70 hover:bg-white/[0.08] hover:text-ivory"
                      )}
                    >
                      <Icon className="size-3.5" aria-hidden />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      {tab.id === "schedule" && announcements.length > 0 ? (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[9px] font-extrabold",
                            active
                              ? "bg-midnight/15 text-midnight"
                              : "bg-sunset-orange/20 text-sunset-orange"
                          )}
                        >
                          {announcements.length}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/60 md:inline-flex">
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full",
                    regWindowOpen ? "bg-emerald-400" : "bg-amber-400"
                  )}
                />
                Portal {regWindowOpen ? "Registrations Open" : "Registrations Closed"}
              </span>
            </nav>

            {/* 3. ACTIVE SEGMENT VIEW */}
            {activeTab === "overview" ? (
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Left Column — Team Roster Preview + Leader Profile */}
                <div className="space-y-5 lg:col-span-7">
                  <SectionCard
                    title="Squad Lineup"
                    subtitle={`${registration.members.length} registered participants under ${registration.teamName}`}
                    accent="#ff4d9d"
                    action={
                      <button
                        type="button"
                        onClick={() => setActiveTab("squad")}
                        className="rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-white/[0.15]"
                      >
                        Customize Squad
                      </button>
                    }
                  >
                    <ul className="grid gap-2.5 sm:grid-cols-2">
                      {registration.members.map((member, index) => (
                        <li
                          key={member.id}
                          className={cn(
                            s.glassSubcard,
                            "flex items-center gap-3 rounded-xl p-3 transition hover:border-white/20"
                          )}
                        >
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-electric-purple/30 to-gta-pink/25 font-display text-sm font-black text-ivory">
                            {member.name
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((p) => p[0]?.toUpperCase() ?? "")
                              .join("")}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-sm font-bold text-ivory">{member.name}</p>
                              {member.isLeader ? (
                                <ShieldCheck
                                  className="size-3.5 shrink-0 text-sunset-orange"
                                  aria-label="Team Leader"
                                />
                              ) : null}
                            </div>
                            <p className="truncate text-[11px] text-ivory/60">{member.email}</p>
                            <p className="mt-0.5 font-mono text-[10px] text-cyan-brand/85">
                              {member.isLeader ? "Leader" : `Member ${index + 1}`}
                              {member.phone ? ` · ${member.phone}` : ""}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </SectionCard>

                  <SectionCard
                    title="Leader & Academic Credentials"
                    subtitle="Verified organizer desk registration summary"
                    accent="#7fd4e0"
                  >
                    <div className="grid gap-x-8 gap-y-1 divide-y divide-white/8 sm:grid-cols-2 sm:divide-y-0">
                      <div className="divide-y divide-white/8">
                        <DetailRow label="Team Leader" value={registration.name} />
                        <DetailRow label="Email Address" value={registration.email} />
                        <DetailRow label="Contact Phone" value={registration.phone} />
                      </div>
                      <div className="divide-y divide-white/8">
                        <DetailRow label="Institution" value={registration.college} />
                        <DetailRow
                          label="Branch / Program"
                          value={`${registration.department} · ${registration.course}`}
                        />
                        <DetailRow label="Academic Year" value={registration.year} />
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3.5 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-ivory/70">
                        <Mail className="size-3.5 text-cyan-brand" aria-hidden />
                        Registered on {formatDate(registration.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <CheckCircle2 className="size-3.5" aria-hidden />
                        Portal Password Active
                      </span>
                    </div>
                  </SectionCard>
                </div>

                {/* Right Column — Track Summary & Live Dispatches */}
                <div className="space-y-5 lg:col-span-5">
                  <SectionCard
                    title="Assigned Challenge Track"
                    subtitle={selectedTrack?.title ?? registration.trackId}
                    accent={selectedTrack?.accent ?? "#8d47e8"}
                    action={
                      <button
                        type="button"
                        onClick={() => setActiveTab("track")}
                        className="rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-white/[0.15]"
                      >
                        Open Vault
                      </button>
                    }
                  >
                    {selectedTrack ? (
                      <div className="space-y-3.5">
                        <p className="text-sm leading-relaxed text-ivory/75">
                          {selectedTrack.description}
                        </p>
                        <div className={cn(s.glassSubcard, "rounded-xl p-3.5")}>
                          <p className="font-hud text-[9.5px] font-bold uppercase tracking-[0.22em] text-ivory/50">
                            Submitted Statement / Focus
                          </p>
                          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ivory">
                            {registration.problemStatement ||
                              "Open Innovation — your team will present an original concept."}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs text-ivory/65">
                          <span>
                            {statementsUnlocked
                              ? `${unlockedStatements.length} official statements released`
                              : "Official statements drop at kickoff"}
                          </span>
                          <span className="font-semibold text-cyan-brand">
                            {statementsUnlocked ? "Download ready →" : "Locked"}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-ivory/65">Track ID: {registration.trackId}</p>
                    )}
                  </SectionCard>

                  <SectionCard
                    title="Latest Briefings"
                    subtitle="Live alerts from the InnovateX desk"
                    accent="#ff9b58"
                    action={
                      <button
                        type="button"
                        onClick={() => setActiveTab("schedule")}
                        className="rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-white/[0.15]"
                      >
                        View All
                      </button>
                    }
                  >
                    <div className="space-y-2.5">
                      {announcements.slice(0, 2).map((item) => (
                        <article key={item.id} className={cn(s.glassSubcard, "rounded-xl p-3.5")}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-hud text-[9.5px] font-bold uppercase tracking-[0.2em] text-ivory/80">
                              <span
                                aria-hidden
                                className="size-1.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    CATEGORY_DOTS[item.category] ?? CATEGORY_DOTS.GENERAL,
                                }}
                              />
                              {item.category}
                            </span>
                            <span className="text-[11px] text-ivory/50">{item.date}</span>
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-ivory">{item.title}</h3>
                          <p className="mt-0.5 line-clamp-2 text-xs text-ivory/65">
                            {item.description}
                          </p>
                        </article>
                      ))}
                      {announcements.length === 0 ? (
                        <p className="text-xs text-ivory/60">
                          No announcements yet — watch this space.
                        </p>
                      ) : null}
                    </div>
                  </SectionCard>
                </div>
              </div>
            ) : null}

            {activeTab === "squad" ? (
              <CrewLounge record={registration} onSaved={setRegistration} />
            ) : null}

            {activeTab === "track" ? (
              <div className="grid gap-5 lg:grid-cols-12">
                <SectionCard
                  title="Track Dossier & Challenge Vault"
                  subtitle={selectedTrack?.title ?? registration.trackId}
                  accent={selectedTrack?.accent ?? "#7fd4e0"}
                  className="lg:col-span-6"
                >
                  {selectedTrack ? (
                    <div className="space-y-4">
                      <div className={cn(s.glassSubcard, "rounded-xl p-4")}>
                        <p className="font-hud text-[9.5px] font-bold uppercase tracking-[0.22em] text-sunset-orange">
                          Selected Problem Statement
                        </p>
                        <p className="mt-1.5 text-base font-bold text-ivory">
                          {registration.problemStatement ||
                            "Open Innovation — bring your own problem & prototype"}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-ivory/70">
                          {selectedTrack.description}
                        </p>
                      </div>

                      {statementsUnlocked ? (
                        <div className="space-y-2.5">
                          <p className="font-hud text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                            Official Track Statements ({unlockedStatements.length})
                          </p>
                          {unlockedStatements.length > 0 ? (
                            <ul className="space-y-2">
                              {unlockedStatements.map((stmt, idx) => (
                                <li
                                  key={stmt.id}
                                  className={cn(
                                    s.glassSubcard,
                                    "flex items-start justify-between gap-3 rounded-xl p-3.5"
                                  )}
                                >
                                  <div className="min-w-0">
                                    <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-brand">
                                      PS-{String(idx + 1).padStart(2, "0")}
                                    </p>
                                    <p className="mt-0.5 text-sm font-bold text-ivory">
                                      {stmt.title}
                                    </p>
                                    {stmt.description ? (
                                      <p className="mt-1 text-xs leading-relaxed text-ivory/65">
                                        {stmt.description}
                                      </p>
                                    ) : null}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      downloadStatementFile(selectedTrack.title, stmt)
                                    }
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-ivory transition hover:bg-white/[0.18]"
                                  >
                                    <Download className="size-3.5" aria-hidden />
                                    Save
                                  </button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="rounded-xl border border-white/10 bg-black/25 p-4 text-xs text-ivory/65">
                              Organizers unlocked the vault — track-specific PDFs/briefs will populate
                              shortly.
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/10 p-4 text-xs text-amber-200">
                          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
                          <div>
                            <p className="font-semibold">Official Vault Sealed</p>
                            <p className="mt-0.5 text-amber-100/80">
                              Problem statement downloads unlock directly in this panel when the
                              opening ceremony begins.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </SectionCard>

                <SectionCard
                  title="Submission & Demo Readiness"
                  subtitle="30-hour build checkpoint & deliverable tracker"
                  accent="#8d47e8"
                  className="lg:col-span-6"
                >
                  <div className="space-y-3">
                    {[
                      {
                        done: true,
                        icon: CheckCircle2,
                        title: "Crew Identity Registered",
                        desc: `${registration.members.length} members enrolled under reference ${registration.reference}.`,
                      },
                      {
                        done: registration.status === "APPROVED",
                        icon: Award,
                        title: "Organizer Check-In Approval",
                        desc: STATUS_META[registration.status].caption,
                      },
                      {
                        done: false,
                        icon: FolderGit2,
                        title: "GitHub Repository & Live Build URL",
                        desc: "Upload links unlock here during the final 3 hours before judging.",
                      },
                      {
                        done: false,
                        icon: Rocket,
                        title: "Pitch Deck & Main Stage Demo Slot",
                        desc: "Assigned automatically based on track verification order at GIET Baniatangi.",
                      },
                    ].map((step) => {
                      const StepIcon = step.icon;
                      return (
                        <div
                          key={step.title}
                          className={cn(
                            s.glassSubcard,
                            "flex items-start gap-3.5 rounded-xl p-3.5"
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-xl border",
                              step.done
                                ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                                : "border-white/15 bg-white/[0.06] text-ivory/60"
                            )}
                          >
                            <StepIcon className="size-4" aria-hidden />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-bold text-ivory">{step.title}</p>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.16em]",
                                  step.done
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-white/[0.06] text-ivory/55"
                                )}
                              >
                                {step.done ? "Ready" : "Pending"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-ivory/65">
                              {step.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              </div>
            ) : null}

            {activeTab === "schedule" ? (
              <div className="grid gap-5 lg:grid-cols-12">
                <SectionCard
                  title="Run of Show Timeline"
                  subtitle="Live synced schedule for InnovateX 6.0"
                  accent="#7ef29d"
                  className="lg:col-span-6"
                >
                  <ol className="max-h-[460px] space-y-3 overflow-y-auto pr-1 scrollbar-cinematic">
                    {liveSchedule.map((item) => {
                      const isLive = item.status === "LIVE";
                      return (
                        <li
                          key={item.id}
                          className={cn(
                            s.glassSubcard,
                            "rounded-xl p-3.5",
                            isLive && "border-emerald-400/45 bg-emerald-400/10"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-ivory">{item.activity}</p>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 font-hud text-[9.5px] font-bold uppercase tracking-[0.18em]",
                                isLive
                                  ? "bg-emerald-400/20 text-emerald-300"
                                  : item.status === "DONE"
                                    ? "bg-white/10 text-ivory/50"
                                    : "bg-electric-purple/20 text-ivory/80"
                              )}
                            >
                              {item.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-ivory/70">
                            {item.description}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-ivory/55">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3 text-cyan-brand" aria-hidden />
                              {item.day} · {item.startTime}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3 text-sunset-orange" aria-hidden />
                              {item.location}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </SectionCard>

                <SectionCard
                  title="Announcements & Alerts"
                  subtitle="Official dispatches pushed to your team portal"
                  accent="#ff9b58"
                  className="lg:col-span-6"
                  action={
                    <Bell className="size-4 text-sunset-orange" aria-hidden />
                  }
                >
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {["ALL", "ALERT", "EVENT", "SCHEDULE", "REGISTRATION"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCatFilter(cat)}
                        className={cn(
                          "rounded-full px-3 py-1 font-hud text-[9.5px] font-bold uppercase tracking-[0.16em] transition",
                          catFilter === cat
                            ? "bg-ivory text-midnight"
                            : "border border-white/12 bg-white/[0.05] text-ivory/70 hover:text-ivory"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-[410px] space-y-2.5 overflow-y-auto pr-1 scrollbar-cinematic">
                    {filteredAnnouncements.length === 0 ? (
                      <p className="rounded-xl border border-white/10 bg-black/25 p-5 text-center text-xs text-ivory/60">
                        No announcements in this category yet.
                      </p>
                    ) : (
                      filteredAnnouncements.map((item) => (
                        <article key={item.id} className={cn(s.glassSubcard, "rounded-xl p-4")}>
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 font-hud text-[9.5px] font-bold uppercase tracking-[0.2em] text-ivory/85">
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    CATEGORY_DOTS[item.category] ?? CATEGORY_DOTS.GENERAL,
                                }}
                              />
                              {item.category}
                            </span>
                            <span className="text-[11px] text-ivory/55">{item.date}</span>
                          </div>
                          <h3 className="text-sm font-bold text-ivory">{item.title}</h3>
                          <p className="mt-1 text-xs leading-relaxed text-ivory/70">
                            {item.description}
                          </p>
                        </article>
                      ))
                    )}
                  </div>
                </SectionCard>
              </div>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
}
