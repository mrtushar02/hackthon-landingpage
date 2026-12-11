"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Globe,
  Home,
  LogIn,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Upload,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { RegistrationRecord } from "@/lib/contracts";
import { schedule as defaultSchedule, tracks } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { useSiteState } from "@/lib/live/site-state-context";
import { cn } from "@/lib/utils";
import { STATUS_META, StatusPipeline } from "@/components/participant/status-pipeline";

interface AnnouncementItem {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  priority?: string;
}

const CATEGORY_DOTS: Record<string, string> = {
  GENERAL: "#9aa2bd",
  REGISTRATION: "#7fd4e0",
  SCHEDULE: "#ff9b58",
  ALERT: "#e5484d",
  EVENT: "#8d47e8",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function DashboardCard({
  title,
  accent,
  children,
  className,
  style,
}: {
  title: string;
  accent?: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Card className={cn("glass rounded-2xl", className)} style={style}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-hud text-[11px] font-semibold tracking-[0.25em] text-ivory/60 uppercase">
          {accent && (
            <span
              aria-hidden="true"
              className="inline-block size-2 rounded-full"
              style={{ background: accent }}
            />
          )}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0 md:p-6 md:pt-0">{children}</CardContent>
    </Card>
  );
}

function ProfileRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="break-words text-right text-ivory">{value || "—"}</span>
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

  useEffect(() => {
    let cancelled = false;
    const stored = localStorage.getItem("ix6_email");
    if (!stored) {
      setNoSession(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    setNoSession(false);
    (async () => {
      try {
        const [regResult, annResult] = await Promise.allSettled([
          fetch(`/api/registrations?email=${encodeURIComponent(stored)}`, { cache: "no-store" }),
          fetch("/api/announcements?published=true", { cache: "no-store" }),
        ]);
        if (cancelled) return;
        if (regResult.status !== "fulfilled" || !regResult.value.ok) {
          throw new Error("Registration lookup failed");
        }
        const regJson = await regResult.value.json();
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

  // Published announcements and status changes are pushed to this view by the
  // shared live channel; registration is refetched by the effect above.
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

  const handleLogout = () => {
    localStorage.removeItem("ix6_email");
    localStorage.removeItem("ix6_reference");
    toast("Logged out of the participant dashboard");
    navigate("home");
  };

  const selectedTrack = registration
    ? tracks.find((track) => track.id === registration.trackId)
    : undefined;
  const liveSchedule = siteState?.config.schedule ?? defaultSchedule;
  const unlockedStatements =
    selectedTrack && siteState?.config.problemStatementsUnlocked
      ? (siteState.config.problemStatements[selectedTrack.id] ?? [])
      : [];

  /* ------------------------------ Bar ------------------------------ */

  const topBar = (
    <header className="glass-deep sticky top-0 z-20 rounded-none border-x-0! border-t-0!">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <ButterflyMark size={36} glow={false} />
          <div>
            <p className="font-hud text-sm font-semibold tracking-[0.3em] text-ivory uppercase">
              Participant Dashboard
            </p>
            <p className="font-hud text-[10px] tracking-[0.25em] text-cyan-brand uppercase">
              INNOVATEX 6.0
            </p>
          </div>
        </div>
        <nav className="flex items-center gap-2" aria-label="Dashboard navigation">
          <Button
            size="sm"
            onClick={() => navigate("world")}
            className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
          >
            <Globe className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Open World</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("home")}
            className="glass-chip rounded-full text-ivory/85 hover:bg-white/10 hover:text-ivory"
          >
            <Home className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Home</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            aria-label="Log out of the participant dashboard"
            className="glass-chip rounded-full text-muted-foreground hover:bg-white/10 hover:text-destructive"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </header>
  );

  /* --------------------------- Empty state ------------------------- */

  if (noSession && !loading) {
    return (
      <div className="flex min-h-screen flex-col bg-midnight/50">
        {topBar}
        <main className="relative flex flex-1 items-center justify-center overflow-hidden p-4 py-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="ambient-orb top-1/4 left-1/2 size-[460px] -translate-x-1/2 bg-electric-purple/35" />
          </div>
          <Card className="glass glass-sheen relative w-full max-w-lg rounded-3xl text-center">
            <CardHeader className="items-center">
              <ButterflyMark size={64} glow={false} className="mx-auto" />
              <CardTitle className="mt-1 font-display text-2xl font-bold text-ivory">
                No Participant Session
              </CardTitle>
              <CardDescription>
                Log in with your registered email — or register your crew to unlock the dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                onClick={() => navigate("register")}
                className="rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white"
              >
                <UserPlus className="size-4" aria-hidden="true" />
                Register Now
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate("login")}
                className="glass-chip rounded-full px-5 text-ivory/85 hover:bg-white/10 hover:text-ivory"
              >
                <LogIn className="size-4" aria-hidden="true" />
                Participant Login
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  /* --------------------------- Error state ------------------------- */

  if (error && !loading) {
    return (
      <div className="flex min-h-screen flex-col bg-midnight/50">
        {topBar}
        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="glass w-full max-w-md rounded-3xl text-center">
            <CardHeader className="items-center">
              <AlertTriangle className="size-10 text-sunset-orange" aria-hidden="true" />
              <CardTitle className="font-display text-xl font-bold text-ivory">
                Signal Lost
              </CardTitle>
              <CardDescription>
                The dashboard could not reach the event database. Check your connection and retry.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setRetryTick((tick) => tick + 1)}
                className="rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  /* ---------------------------- Content ---------------------------- */

  return (
    <div className="flex min-h-screen flex-col bg-midnight/50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="ambient-orb -top-24 right-1/4 size-[420px] bg-electric-purple/35" />
        <div className="ambient-orb bottom-0 left-0 size-[380px] bg-neon-pink/25" />
      </div>
      {topBar}

      <main className="relative mx-auto w-full max-w-7xl flex-1 p-4 md:p-6">
        {loading ? (
          <div
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            role="status"
            aria-label="Loading participant dashboard"
          >
            <Skeleton className="glass h-72 rounded-2xl md:col-span-2 xl:col-span-1" />
            <Skeleton className="glass h-72 rounded-2xl md:col-span-2 xl:col-span-2" />
            <Skeleton className="glass h-56 rounded-2xl" />
            <Skeleton className="glass h-56 rounded-2xl" />
            <Skeleton className="glass h-56 rounded-2xl" />
            <span className="sr-only">Loading participant dashboard…</span>
          </div>
        ) : registration ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* Profile */}
            <DashboardCard title="Profile" accent="#f044a8" className="md:col-span-2 xl:col-span-1">
              <p className="font-display text-xl font-bold text-ivory">{registration.name}</p>
              <p className="text-sm text-muted-foreground">{registration.email}</p>
              <Separator className="my-3 bg-white/10" />
              <div className="divide-y divide-border/40">
                <ProfileRow label="Phone" value={registration.phone} />
                <ProfileRow label="College" value={registration.college} />
                <ProfileRow
                  label="Department"
                  value={`${registration.department} · ${registration.course}`}
                />
                <ProfileRow label="Year / Semester" value={registration.year} />
                <ProfileRow label="Registered" value={formatDate(registration.createdAt)} />
              </div>
              <div className="mt-4">
                <p className="mb-1.5 font-hud text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
                  Reference Code
                </p>
                <p className="glass-chip inline-block rounded-xl px-4 py-2 font-hud text-lg font-semibold tracking-[0.3em] text-ivory">
                  {registration.reference}
                </p>
              </div>
            </DashboardCard>

            {/* Registration status */}
            <DashboardCard
              title="Registration Status"
              accent="#42c9de"
              className="md:col-span-2 xl:col-span-2"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Badge
                  variant="outline"
                  className={cn(
                    "font-hud text-xs tracking-[0.25em]",
                    STATUS_META[registration.status].badgeClassName
                  )}
                >
                  {STATUS_META[registration.status].label}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Last updated {formatDate(registration.updatedAt)}
                </span>
              </div>
              <div className="mt-6">
                <StatusPipeline status={registration.status} />
              </div>
            </DashboardCard>

            {/* Team */}
            <DashboardCard title="Team" accent="#923df2">
              <p className="font-display text-lg font-semibold text-ivory">
                {registration.teamName}
              </p>
              <Separator className="my-3 bg-white/10" />
              <ul className="space-y-2.5">
                {registration.members.map((member) => (
                  <li key={member.id} className="flex items-start gap-2.5">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ivory">
                        {member.name}
                        {member.isLeader && (
                          <span className="glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-medium tracking-[0.2em] text-neon-pink uppercase">
                            <ShieldCheck className="size-3" aria-hidden="true" />
                            Team Leader
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {member.email} · {member.phone}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </DashboardCard>

            {/* Track */}
            <DashboardCard
              title="Track"
              accent={selectedTrack?.accent ?? "#42c9de"}
              style={selectedTrack ? { borderColor: `${selectedTrack.accent}80` } : undefined}
            >
              {selectedTrack ? (
                <>
                  <p className="font-display text-lg font-semibold text-ivory">
                    {selectedTrack.title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedTrack.description}
                  </p>
                  <Separator className="my-3 bg-white/10" />
                  <p className="mb-1 font-hud text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
                    Problem Statement
                  </p>
                  <p className="text-sm leading-relaxed text-ivory">
                    {registration.problemStatement ||
                      "Open — the team will bring its own idea."}
                  </p>
                  {unlockedStatements.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                      <p className="font-hud text-[10px] tracking-[0.25em] text-emerald-300 uppercase">
                        Unlocked Track Statements
                      </p>
                      <ul className="space-y-1.5">
                        {unlockedStatements.map((stmt) => (
                          <li key={stmt.id} className="glass-chip rounded-lg px-3 py-2 text-xs text-ivory/85">
                            <span className="font-semibold text-ivory">{stmt.title}</span>
                            {stmt.description ? (
                              <span className="mt-0.5 block text-ivory/65">{stmt.description}</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Track details unavailable — ID: {registration.trackId}
                </p>
              )}
            </DashboardCard>

            {/* Announcements */}
            <DashboardCard title="Announcements" accent="#ff9b58" className="md:col-span-2 xl:col-span-1">
              <div className="max-h-72 space-y-4 overflow-y-auto pr-1 scrollbar-cinematic">
                {announcements.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No announcements yet — check back soon.
                  </p>
                )}
                {announcements.map((item) => (
                  <article key={item.id} className="glass-chip rounded-xl p-3.5">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-medium tracking-[0.2em] text-ivory/80 uppercase">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full"
                          style={{
                            background: CATEGORY_DOTS[item.category] ?? CATEGORY_DOTS.GENERAL,
                          }}
                        />
                        {item.category}
                      </span>
                      <span className="text-xs text-muted-foreground">{item.date}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-ivory">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>
            </DashboardCard>

            {/* Schedule */}
            <DashboardCard title="Schedule" accent="#7ef29d" className="md:col-span-2 xl:col-span-1">
              <ol className="max-h-72 space-y-3.5 overflow-y-auto pr-1 scrollbar-cinematic">
                {liveSchedule.map((item) => (
                  <li key={item.id} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-electric-purple/60"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-ivory">{item.activity}</p>
                        <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3" aria-hidden="true" />
                        {item.location}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </DashboardCard>

            {/* Submission info */}
            <DashboardCard title="Submission" accent="#2189ff" className="md:col-span-2 xl:col-span-2">
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center">
                <Upload className="size-8 text-electric-blue" aria-hidden="true" />
                <p className="text-sm text-ivory">
                  Submissions open during the event — check back here.
                </p>
                <p className="text-xs text-muted-foreground">
                  Project upload links and demo slots will appear in this panel once the hacking
                  window begins.
                </p>
              </div>
            </DashboardCard>
          </div>
        ) : null}
      </main>
    </div>
  );
}
