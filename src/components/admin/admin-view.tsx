"use client";

import { useState } from "react";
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
  Route,
  Settings,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useRoute, navigate } from "@/lib/router";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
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
  | "settings";

const NAV_ITEMS: { id: AdminTab; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "registrations", label: "Registrations", icon: ClipboardList },
  { id: "teams", label: "Teams", icon: Users },
  { id: "tracks", label: "Tracks", icon: Route },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "sponsors", label: "Sponsors", icon: Handshake },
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
              "flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              active
                ? "border-white/10 bg-navy-light text-ivory"
                : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-ivory"
            )}
          >
            <Icon
              className={cn("size-4 shrink-0", active ? "text-cyan-brand" : "text-muted-foreground")}
              aria-hidden
            />
            <span className="flex-1">{item.label}</span>
            {active ? (
              <span className="size-1.5 rounded-full bg-cyan-brand" aria-hidden />
            ) : null}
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

  function goTab(next: AdminTab) {
    setMenuOpen(false);
    navigate("admin", next);
  }

  function handleLogout() {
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
    <div className="min-h-screen bg-midnight text-ivory">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/10 bg-navy lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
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

        <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 px-3 text-muted-foreground hover:bg-white/5 hover:text-ivory"
            onClick={() => navigate("home")}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to site
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 px-3 text-muted-foreground hover:bg-red-400/10 hover:text-red-300"
            onClick={handleLogout}
          >
            <LogOut className="size-4" aria-hidden />
            Logout
          </Button>
        </div>
      </aside>

      {/* Content column */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-navy/95 px-4 backdrop-blur lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-ivory hover:bg-white/5 hover:text-ivory"
                aria-label="Open admin menu"
              >
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-64 flex-col gap-0 border-r border-white/10 bg-navy p-0 text-ivory"
            >
              <SheetHeader className="border-b border-white/10 px-5 py-4 text-left">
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
              <SheetFooter className="border-t border-white/10">
                <Button
                  variant="outline"
                  className="w-full border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("home");
                  }}
                >
                  <ArrowLeft aria-hidden />
                  Back to site
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200"
                  onClick={handleLogout}
                >
                  <LogOut aria-hidden />
                  Logout
                </Button>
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

        <footer className="mt-auto border-t border-white/10 px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-xs text-muted-foreground">
            INNOVATEX 6.0 admin console — demo preview build. Registration and announcement
            data is live from the database.
          </p>
        </footer>
      </div>

      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}
