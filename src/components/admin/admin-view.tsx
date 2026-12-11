"use client";

import { useEffect, useState } from "react";
import type { JSX } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Handshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Radio,
  Route,
  Settings,
  Trophy,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useRoute, navigate } from "@/lib/router";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { ADMIN_TOKEN_KEY } from "./utils";
import { LoginScreen } from "./login-screen";
import { OverviewTab } from "./tabs/overview-tab";
import { RegistrationsTab } from "./tabs/registrations-tab";
import { TeamsTab } from "./tabs/teams-tab";
import { TracksTab } from "./tabs/tracks-tab";
import { ScheduleTab } from "./tabs/schedule-tab";
import { AnnouncementsTab } from "./tabs/announcements-tab";
import { SponsorsTab } from "./tabs/sponsors-tab";
import { SettingsTab } from "./tabs/settings-tab";
import { LiveControlsTab } from "./tabs/live-controls-tab";
import { ResultsTab } from "./tabs/results-tab";

/* ------------------------------------------------------------------ */
/* Navigation model                                                    */
/* ------------------------------------------------------------------ */

type AdminTab =
  | "overview"
  | "registrations"
  | "teams"
  | "tracks"
  | "schedule"
  | "announcements"
  | "sponsors"
  | "results"
  | "live"
  | "settings";

const NAV_ITEMS: { id: AdminTab; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "registrations", label: "Registrations", icon: ClipboardList },
  { id: "teams", label: "Teams", icon: Users },
  { id: "tracks", label: "Tracks", icon: Route },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "sponsors", label: "Sponsors", icon: Handshake },
  { id: "results", label: "Results", icon: Trophy },
  { id: "live", label: "Live controls", icon: Radio },
  { id: "settings", label: "Settings", icon: Settings },
];

const TAB_CONTENT: Record<AdminTab, () => JSX.Element> = {
  overview: () => <OverviewTab />,
  registrations: () => <RegistrationsTab />,
  teams: () => <TeamsTab />,
  tracks: () => <TracksTab />,
  schedule: () => <ScheduleTab />,
  announcements: () => <AnnouncementsTab />,
  sponsors: () => <SponsorsTab />,
  results: () => <ResultsTab />,
  live: () => <LiveControlsTab />,
  settings: () => <SettingsTab />,
};

/* ------------------------------------------------------------------ */
/* Shared navigation list (sidebar + mobile sheet)                     */
/* ------------------------------------------------------------------ */

function AdminNav({
  activeTab,
  onNavigate,
}: {
  activeTab: AdminTab;
  onNavigate: (tab: AdminTab) => void;
}) {
  return (
    <nav className="space-y-1" aria-label="Admin sections">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              active
                ? "bg-white/[0.08] text-ivory"
                : "text-ivory/60 hover:bg-white/[0.04] hover:text-ivory"
            )}
          >
            {active ? (
              <span
                className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-electric-purple"
                aria-hidden
              />
            ) : null}
            <Icon
              className={cn(
                "size-4 shrink-0",
                active ? "text-cyan-brand" : "text-ivory/50"
              )}
              aria-hidden
            />
            <span className="flex-1">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Admin view                                                          */
/* ------------------------------------------------------------------ */

export function AdminView() {
  const route = useRoute();
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);

  const tab: AdminTab = NAV_ITEMS.some((n) => n.id === route.sub)
    ? (route.sub as AdminTab)
    : "overview";

  useEffect(() => {
    const onUnauthorized = () => {
      try {
        window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      } catch {
        // ignore storage failure
      }
      setToken(null);
      toast.error("Admin session expired — please sign in again.");
    };
    window.addEventListener("ix6-admin-unauthorized", onUnauthorized);
    return () => window.removeEventListener("ix6-admin-unauthorized", onUnauthorized);
  }, []);

  function goTab(next: AdminTab) {
    setMenuOpen(false);
    navigate("admin", next);
  }

  function handleLogout() {
    if (token) {
      void fetch("/api/admin/login", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    try {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // storage unavailable — nothing to clear
    }
    setToken(null);
    toast.message("Signed out of the admin console.");
  }

  /* Auth gate */
  if (!token) {
    return (
      <>
        <LoginScreen
          onSuccess={(newToken) => {
            try {
              window.localStorage.setItem(ADMIN_TOKEN_KEY, newToken);
            } catch {
              // storage unavailable — keep in memory for the session
            }
            setToken(newToken);
            toast.success("Welcome back — admin console unlocked.");
          }}
        />
        <Toaster theme="dark" position="bottom-right" />
      </>
    );
  }

  const TabContent = TAB_CONTENT[tab];

  return (
    <div className="min-h-screen bg-midnight/50 text-ivory">
      {/* Desktop sidebar */}
      <aside className="glass-deep fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/8 lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/8 px-5">
          <ButterflyMark size={30} />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-wide text-ivory">
              INNOVATEX ADMIN
            </p>
            <p className="font-hud text-[10px] tracking-[0.3em] text-cyan-brand/90 uppercase">
              6.0 Console
            </p>
          </div>
        </div>

        <div className="scrollbar-cinematic flex-1 overflow-y-auto p-3">
          <AdminNav activeTab={tab} onNavigate={goTab} />
        </div>

        <div className="shrink-0 space-y-2 border-t border-white/8 p-3">
          <button
            type="button"
            onClick={() => navigate("home")}
            className="glass-chip flex w-full items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ivory/60 transition-colors hover:bg-white/[0.08] hover:text-ivory focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to site
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="glass-chip flex w-full items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ivory/60 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <LogOut className="size-4" aria-hidden />
            Logout
          </button>
        </div>
      </aside>

      {/* Content column */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Mobile top bar */}
        <header className="glass-deep sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 px-4 lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="glass-chip flex size-10 items-center justify-center rounded-xl text-ivory transition-colors hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                aria-label="Open admin menu"
              >
                <Menu className="size-4" aria-hidden />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="glass-deep flex w-64 flex-col gap-0 border-r border-white/8 p-0 text-ivory"
            >
              <SheetHeader className="border-b border-white/8 px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-3 font-display text-sm font-bold text-ivory">
                  <ButterflyMark size={28} />
                  INNOVATEX ADMIN
                </SheetTitle>
                <SheetDescription className="font-hud text-[10px] tracking-[0.3em] text-cyan-brand/90 uppercase">
                  6.0 Console
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-3">
                <AdminNav activeTab={tab} onNavigate={goTab} />
              </div>
              <SheetFooter className="border-t border-white/8">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("home");
                  }}
                  className="glass-chip flex w-full items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ivory/60 transition-colors hover:bg-white/[0.08] hover:text-ivory focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                  Back to site
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="glass-chip flex w-full items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ivory/60 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <LogOut className="size-4" aria-hidden />
                  Logout
                </button>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <ButterflyMark size={26} />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-ivory">INNOVATEX ADMIN</p>
            <p className="truncate font-hud text-[10px] tracking-[0.25em] text-cyan-brand/90 uppercase">
              {NAV_ITEMS.find((n) => n.id === tab)?.label ?? "Overview"}
            </p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8" id="admin-main">
          <TabContent />
        </main>

        <footer className="mt-auto border-t border-white/8 px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-xs text-ivory/50">
            INNOVATEX 6.0 admin console — demo preview build. Registration and announcement
            data is live from the database.
          </p>
        </footer>
      </div>

      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}
