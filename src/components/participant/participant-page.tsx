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
import { demoAnnouncements, schedule, tracks } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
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

const CATEGORY_STYLES: Record<string, string> = {
  GENERAL: "border-border bg-muted text-muted-foreground",
  REGISTRATION: "border-cyan-brand/40 bg-cyan-brand/10 text-cyan-brand",
  SCHEDULE: "border-sunset-orange/40 bg-sunset-orange/10 text-sunset-orange",
  ALERT: "border-destructive/40 bg-destructive/10 text-destructive",
  EVENT: "border-electric-purple/40 bg-electric-purple/10 text-electric-purple",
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
    <Card className={cn("rounded-2xl border-border/60 bg-card/80", className)} style={style}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-hud text-xs font-semibold tracking-[0.3em] text-ivory uppercase">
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
          fetch(`/api/registrations?email=${encodeURIComponent(stored)}`),
          fetch("/api/announcements"),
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
        if (annResult.status === "fulfilled" && annResult.value.ok) {
          const annJson = await annResult.value.json();
          const list: AnnouncementItem[] = Array.isArray(annJson?.announcements)
            ? annJson.announcements
            : [];
          setAnnouncements(list.length > 0 ? list : demoAnnouncements);
        } else {
          setAnnouncements(demoAnnouncements);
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
  }, [retryTick]);

  const handleLogout = () => {
    localStorage.removeItem("ix6_email");
    localStorage.removeItem("ix6_reference");
    toast("Logged out of the participant dashboard");
    navigate("home");
  };

  const selectedTrack = registration
    ? tracks.find((track) => track.id === registration.trackId)
    : undefined;

  /* ------------------------------ Bar ------------------------------ */

  const topBar = (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-midnight/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <ButterflyMark size={36} glow />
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
          <Button variant="outline" size="sm" onClick={() => navigate("world")}>
            <Globe className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Open World</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate("home")}>
            <Home className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Home</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            aria-label="Log out of the participant dashboard"
            className="text-muted-foreground hover:text-destructive"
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
      <div className="flex min-h-screen flex-col bg-midnight">
        {topBar}
        <main className="relative flex flex-1 items-center justify-center overflow-hidden p-4 py-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute top-1/4 left-1/2 size-[460px] -translate-x-1/2 rounded-full bg-electric-purple/15 blur-[160px]" />
          </div>
          <Card className="glass-panel relative w-full max-w-lg rounded-2xl border-border/60 text-center">
            <CardHeader className="items-center">
              <ButterflyMark size={64} glow className="mx-auto" />
              <CardTitle className="mt-1 font-display text-2xl font-bold text-ivory">
                No Participant Session
              </CardTitle>
              <CardDescription>
                Log in with your registered email — or register your crew to unlock the dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={() => navigate("register")} className="glow-purple">
                <UserPlus className="size-4" aria-hidden="true" />
                Register Now
              </Button>
              <Button variant="outline" onClick={() => navigate("login")}>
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
      <div className="flex min-h-screen flex-col bg-midnight">
        {topBar}
        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="glass-panel w-full max-w-md rounded-2xl border-border/60 text-center">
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
              <Button onClick={() => setRetryTick((tick) => tick + 1)}>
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
    <div className="flex min-h-screen flex-col bg-midnight">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 right-1/4 size-[420px] rounded-full bg-electric-purple/10 blur-[160px]" />
        <div className="absolute bottom-0 left-0 size-[380px] rounded-full bg-neon-pink/10 blur-[170px]" />
      </div>
      {topBar}

      <main className="relative mx-auto w-full max-w-7xl flex-1 p-4 md:p-6">
        {loading ? (
          <div
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            role="status"
            aria-label="Loading participant dashboard"
          >
            <Skeleton className="h-72 rounded-2xl bg-navy-light/60 md:col-span-2 xl:col-span-1" />
            <Skeleton className="h-72 rounded-2xl bg-navy-light/60 md:col-span-2 xl:col-span-2" />
            <Skeleton className="h-56 rounded-2xl bg-navy-light/60" />
            <Skeleton className="h-56 rounded-2xl bg-navy-light/60" />
            <Skeleton className="h-56 rounded-2xl bg-navy-light/60" />
            <span className="sr-only">Loading participant dashboard…</span>
          </div>
        ) : registration ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* Profile */}
            <DashboardCard title="Profile" accent="#f044a8" className="md:col-span-2 xl:col-span-1">
              <p className="font-display text-xl font-bold text-ivory">{registration.name}</p>
              <p className="text-sm text-muted-foreground">{registration.email}</p>
              <Separator className="my-3 bg-border/60" />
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
                <p className="glass-chip inline-block rounded-lg px-4 py-2 font-hud text-lg font-semibold tracking-[0.25em] text-ivory">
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
              <Separator className="my-3 bg-border/60" />
              <ul className="space-y-2.5">
                {registration.members.map((member) => (
                  <li key={member.id} className="flex items-start gap-2.5">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ivory">
                        {member.name}
                        {member.isLeader && (
                          <Badge
                            variant="outline"
                            className="border-neon-pink/40 bg-neon-pink/10 font-hud text-[10px] tracking-[0.2em] text-neon-pink"
                          >
                            <ShieldCheck className="size-3" aria-hidden="true" />
                            Team Leader
                          </Badge>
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
              className={cn(selectedTrack && "border-2")}
              style={selectedTrack ? { borderColor: selectedTrack.accent } : undefined}
            >
              {selectedTrack ? (
                <>
                  <p className="font-display text-lg font-semibold text-ivory">
                    {selectedTrack.title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedTrack.description}
                  </p>
                  <Separator className="my-3 bg-border/60" />
                  <p className="mb-1 font-hud text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
                    Problem Statement
                  </p>
                  <p className="text-sm leading-relaxed text-ivory">
                    {registration.problemStatement ||
                      "Open — the team will bring its own idea."}
                  </p>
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
                  <article key={item.id} className="rounded-xl border border-border/60 bg-navy/40 p-3.5">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-hud text-[10px] tracking-[0.2em] uppercase",
                          CATEGORY_STYLES[item.category] ?? CATEGORY_STYLES.GENERAL
                        )}
                      >
                        {item.category}
                      </Badge>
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
              <ol className="space-y-3.5">
                {schedule.map((item) => (
                  <li key={item.id} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-gradient-to-br from-neon-pink via-electric-purple to-electric-blue"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-ivory">{item.activity}</p>
                        <Badge
                          variant="outline"
                          className="border-border bg-muted font-hud text-[10px] tracking-[0.2em] text-muted-foreground"
                        >
                          TBA
                        </Badge>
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
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border/80 bg-navy/30 p-6 text-center">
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
