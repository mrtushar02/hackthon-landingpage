"use client";

import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Handshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Radio,
  Route,
  Search,
  Settings,
  Sun,
  Trophy,
  Users,
} from "lucide-react";
import { gsap } from "gsap";
import { toast } from "sonner";
import { useSiteState } from "@/lib/live/site-state-context";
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
import { ADMIN_TOKEN_KEY, navigateAdminTab } from "./utils";
import { useRegistrationsData } from "./hooks";
import { LoginScreen } from "./login-screen";
import { GdDialog } from "./glass-primitives";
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
import "./glass-dashboard.css";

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

interface NavItem {
  id: AdminTab;
  label: string;
  short: string;
  icon: LucideIcon;
  description: string;
  prompt: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    short: "Overview",
    icon: LayoutDashboard,
    description: "Live registrations, track distribution, and pending approvals.",
    prompt: "Show me what needs attention.",
  },
  {
    id: "registrations",
    label: "Registrations",
    short: "Signups",
    icon: ClipboardList,
    description: "Review, approve, reject, search, and export team registrations.",
    prompt: "Search teams or approve pending entries.",
  },
  {
    id: "teams",
    label: "Teams",
    short: "Teams",
    icon: Users,
    description: "Browse registered squads grouped by competition track.",
    prompt: "Inspect registered crews by track.",
  },
  {
    id: "tracks",
    label: "Tracks",
    short: "Tracks",
    icon: Route,
    description: "Upload problem statements, toggle tracks, and unlock the vault.",
    prompt: "Upload or unlock challenge statements.",
  },
  {
    id: "schedule",
    label: "Schedule",
    short: "Schedule",
    icon: CalendarDays,
    description: "Manage run-of-show statuses, times, and venue locations.",
    prompt: "Update phase timing or mark a phase live.",
  },
  {
    id: "announcements",
    label: "Announcements",
    short: "Notices",
    icon: Megaphone,
    description: "Publish, edit, or toggle live participant notifications.",
    prompt: "Broadcast a live notification to visitors.",
  },
  {
    id: "sponsors",
    label: "Sponsors",
    short: "Partners",
    icon: Handshake,
    description: "View partner and accreditation inventory.",
    prompt: "Inspect event partner slots.",
  },
  {
    id: "results",
    label: "Results",
    short: "Winners",
    icon: Trophy,
    description: "Declare winning teams, scores, prizes, and team galleries.",
    prompt: "Declare podium winners and publish results.",
  },
  {
    id: "live",
    label: "Live controls",
    short: "Live",
    icon: Radio,
    description: "Open/close registration, reveal dates, and unlock problem statements.",
    prompt: "Toggle live event switches across the site.",
  },
  {
    id: "settings",
    label: "Settings",
    short: "Settings",
    icon: Settings,
    description: "Edit all site texts, images, cards, places, people, QR, footer & backups.",
    prompt: "Edit site content, images, cards, people, or places.",
  },
];

const MOBILE_DOCK_IDS: AdminTab[] = ["overview", "registrations", "tracks", "results"];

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

const ADMIN_THEME_KEY = "ix6_admin_theme";

/* ------------------------------------------------------------------ */
/* Floating spatial dock (desktop side rail)                           */
/* ------------------------------------------------------------------ */

function SpatialDock({
  activeTab,
  onNavigate,
}: {
  activeTab: AdminTab;
  onNavigate: (tab: AdminTab) => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = navRef.current;
    const indicator = markerRef.current;
    if (!container || !indicator) return;
    const adjust = () => {
      const current = container.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) return;
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.height = `${current.offsetHeight}px`;
      indicator.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
      indicator.dataset.ready = "true";
    };
    const observer = new ResizeObserver(adjust);
    observer.observe(container);
    container.querySelectorAll("button").forEach((btn) => observer.observe(btn));
    adjust();
    return () => observer.disconnect();
  }, [activeTab]);

  return (
    <nav
      ref={navRef}
      className="gd-dock gd-dock-side"
      aria-label="Admin workspace views"
    >
      <span ref={markerRef} className="gd-dock-indicator" aria-hidden="true" />
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <Icon aria-hidden="true" />
            <span className="gd-dock-tip" aria-hidden="true">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Quick actions search dialog                                         */
/* ------------------------------------------------------------------ */

function QuickActionsDialog({
  onSelect,
  onClose,
}: {
  onSelect: (tab: AdminTab) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = NAV_ITEMS.filter((item) =>
    terms.every((term) =>
      `${item.label} ${item.description} ${item.prompt}`.toLowerCase().includes(term)
    )
  );

  return (
    <GdDialog title="Search INNOVATEX Admin" close={onClose}>
      <label className="gd-search gd-command-input">
        <Search aria-hidden="true" />
        <input
          type="search"
          aria-label="Find an admin workspace section"
          placeholder="Find a section, control, or report..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="gd-quick-list">
        {results.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onClose();
                onSelect(item.id);
              }}
            >
              <Icon aria-hidden="true" />
              <div>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </div>
              <ChevronRight aria-hidden="true" />
            </button>
          );
        })}
        {results.length === 0 ? (
          <p className="gd-empty" role="status">
            No matching workspace sections.
          </p>
        ) : null}
      </div>
    </GdDialog>
  );
}

/* ------------------------------------------------------------------ */
/* Pending review notifications dialog                                 */
/* ------------------------------------------------------------------ */

function PendingNotificationsDialog({
  onGoRegistrations,
  onClose,
}: {
  onGoRegistrations: () => void;
  onClose: () => void;
}) {
  const { registrations } = useRegistrationsData();
  const pending = (registrations ?? []).filter(
    (r) => r.status === "SUBMITTED" || r.status === "UNDER_REVIEW"
  );

  return (
    <GdDialog title="Notifications" close={onClose}>
      <div className="gd-quick-list">
        {pending.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onClose();
              onGoRegistrations();
            }}
          >
            <Bell aria-hidden="true" />
            <div>
              <strong>
                {item.teamName} ({item.reference})
              </strong>
              <small>
                {item.name} · {item.status.replace("_", " ")} — waiting for review
              </small>
            </div>
            <ArrowRight aria-hidden="true" />
          </button>
        ))}
        {pending.length === 0 ? (
          <p className="gd-empty">You’re all caught up — no pending registrations.</p>
        ) : null}
      </div>
    </GdDialog>
  );
}

/* ------------------------------------------------------------------ */
/* Admin view                                                          */
/* ------------------------------------------------------------------ */

function readAdminTabFromHash(): AdminTab {
  if (typeof window === "undefined") return "overview";
  const seg = window.location.hash.replace(/^#\/?/, "").split("/")[0]?.split("?")[0] ?? "";
  return NAV_ITEMS.some((n) => n.id === seg) ? (seg as AdminTab) : "overview";
}

export function AdminView() {
  const { state, connected } = useSiteState();
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [authStatus, setAuthStatus] = useState<"checking" | "authenticated" | "unauthenticated">(
    "checking"
  );
  const [tab, setTab] = useState<AdminTab>(readAdminTabFromHash);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "dark";
    try {
      const saved = window.localStorage.getItem(ADMIN_THEME_KEY);
      return saved === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState<"search" | "notifications" | null>(null);
  const [readNotices, setReadNotices] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const currentItem = NAV_ITEMS.find((n) => n.id === tab) ?? NAV_ITEMS[0];

  useEffect(() => {
    const syncTab = () => setTab(readAdminTabFromHash());
    syncTab();
    window.addEventListener("hashchange", syncTab);
    return () => window.removeEventListener("hashchange", syncTab);
  }, []);

  // Verify admin session strictly with the server on mount — prevents URL or forged localStorage bypass
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let storedToken: string | null = null;
        try {
          storedToken = window.localStorage.getItem(ADMIN_TOKEN_KEY);
        } catch {
          storedToken = null;
        }
        const res = await fetch("/api/admin/login", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : {},
        });
        const json = (await res.json().catch(() => null)) as { ok?: boolean } | null;
        if (cancelled) return;
        if (res.ok && json?.ok) {
          setAuthStatus("authenticated");
          return;
        }
      } catch {
        // fail closed below
      }
      if (!cancelled) {
        try {
          window.localStorage.removeItem(ADMIN_TOKEN_KEY);
        } catch {
          // ignore
        }
        setToken(null);
        setAuthStatus("unauthenticated");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(ADMIN_THEME_KEY, next);
      } catch {
        // ignore storage failure
      }
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
    return () => {
      delete document.documentElement.dataset.adminTheme;
    };
  }, [theme]);

  useEffect(() => {
    const onUnauthorized = () => {
      try {
        window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      } catch {
        // ignore storage failure
      }
      setToken(null);
      setAuthStatus("unauthenticated");
      toast.error("Admin session expired — please sign in again.");
    };
    window.addEventListener("ix6-admin-unauthorized", onUnauthorized);
    return () => window.removeEventListener("ix6-admin-unauthorized", onUnauthorized);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setModal((m) => (m === "search" ? null : "search"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    scrollAreaRef.current?.scrollTo({ top: 0 });
  }, [tab]);

  // Subtle GSAP spatial entrance on tab switch (respects reduced motion)
  useEffect(() => {
    const layer = contentRef.current;
    if (!layer || authStatus !== "authenticated") return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        layer,
        { opacity: 0.72 },
        { opacity: 1, clearProps: "opacity", duration: 0.22 },
        0
      );
      const enterItems = layer.querySelectorAll("[data-gd-enter]");
      if (enterItems.length) {
        tl.from(
          enterItems,
          { y: 12, opacity: 0, stagger: 0.035, duration: 0.36, clearProps: "transform,opacity" },
          0.02
        );
      }
      const bars = layer.querySelectorAll(".gd-stack-bar");
      if (bars.length) {
        tl.from(bars, { scaleY: 0, stagger: 0.03, duration: 0.4, clearProps: "transform" }, 0.12);
      }
      const meters = layer.querySelectorAll(".gd-fill");
      if (meters.length) {
        tl.from(meters, { scaleX: 0, stagger: 0.04, duration: 0.45, clearProps: "transform" }, 0.12);
      }
    }, layer);
    return () => ctx.revert();
  }, [tab, authStatus]);

  function goTab(next: AdminTab) {
    setMenuOpen(false);
    setTab(next);
    navigateAdminTab(next);
  }

  function handleLogout() {
    void fetch("/api/admin/login", {
      method: "DELETE",
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).catch(() => {});
    try {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // storage unavailable — nothing to clear
    }
    setToken(null);
    setAuthStatus("unauthenticated");
    toast.message("Signed out of the admin console.");
  }

  /* Verifying server session (fail-closed) */
  if (authStatus === "checking") {
    return (
      <div
        className="gd-app flex min-h-screen items-center justify-center p-4"
        data-theme={theme}
      >
        <div className="gd-stage px-8 py-6 text-center">
          <p className="font-hud text-xs font-semibold tracking-[0.3em] uppercase opacity-75">
            INNOVATEX 6.0 · Organizer Auth
          </p>
          <p className="mt-2 text-sm opacity-80">Verifying server session...</p>
        </div>
      </div>
    );
  }

  /* Auth gate */
  if (authStatus !== "authenticated") {
    return (
      <>
        <LoginScreen
          theme={theme}
          onToggleTheme={toggleTheme}
          onSuccess={(newToken) => {
            try {
              window.localStorage.setItem(ADMIN_TOKEN_KEY, newToken);
            } catch {
              // storage unavailable — keep in memory for the session
            }
            setToken(newToken);
            setAuthStatus("authenticated");
            toast.success("Welcome back — admin console unlocked.");
          }}
        />
        <Toaster theme={theme} position="bottom-right" />
      </>
    );
  }

  const TabContent = TAB_CONTENT[tab];

  return (
    <div
      className="gd-app"
      data-theme={theme}
      style={{ "--gd-panel-frost": "14px" } as CSSProperties}
    >
      <div className="gd-surround">
        {/* Top floating pill bar */}
        <header className="gd-top">
          <div className="gd-brand">
            <span className="gd-logo" aria-hidden="true">
              <ButterflyMark size={20} glow={false} />
            </span>
            <div className="min-w-0">
              <strong className="truncate">INNOVATEX 6.0</strong>
              <small className="truncate">Admin Console · {currentItem.label}</small>
            </div>
          </div>

          <button
            type="button"
            className="gd-ask"
            aria-label="Search admin workspace"
            onClick={() => setModal("search")}
          >
            <span className="gd-orb" aria-hidden="true" />
            <span className="gd-prompt" key={tab}>
              {currentItem.prompt}
            </span>
            <Search aria-hidden="true" className="gd-ask-search" />
          </button>

          <div className="gd-top-actions">
            <button
              type="button"
              className="gd-icon-button"
              title={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
              aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
              onClick={toggleTheme}
            >
              {theme === "light" ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="gd-icon-button gd-notices"
              aria-label="Notifications"
              onClick={() => {
                setReadNotices(true);
                setModal("notifications");
              }}
            >
              <Bell aria-hidden="true" />
              {!readNotices ? <i aria-hidden="true" /> : null}
            </button>
            <button
              type="button"
              className="gd-pill-action"
              onClick={() => window.location.assign("/")}
              aria-label="Back to site"
            >
              <ArrowLeft aria-hidden="true" />
              <span>Site</span>
            </button>
            <button
              type="button"
              className="gd-pill-action"
              onClick={handleLogout}
              aria-label="Logout"
            >
              <LogOut aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Main glass stage + floating side dock */}
        <div className="gd-stage-wrap">
          <SpatialDock activeTab={tab} onNavigate={goTab} />

          <main className="gd-stage" id="admin-main">
            <div className="gd-stage-scroll" ref={scrollAreaRef}>
              <div className="gd-content" ref={contentRef} key={tab} data-view={tab}>
                <TabContent />
              </div>
            </div>
          </main>

          {/* Mobile floating bottom dock + drawer trigger */}
          <nav
            className={`gd-dock gd-dock-bottom ${menuOpen ? "!hidden" : ""}`}
            aria-label="Mobile admin navigation"
          >
            {MOBILE_DOCK_IDS.map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id)!;
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => goTab(item.id)}
                >
                  <Icon aria-hidden="true" />
                  <span>{item.short}</span>
                </button>
              );
            })}
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button type="button" aria-label="Open admin menu">
                  <Menu aria-hidden="true" />
                  <span>Menu</span>
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="gd-mobile-sheet z-[70] flex w-68 flex-col gap-0 border-r p-0"
              >
                <SheetHeader className="border-b border-white/10 px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-3 font-display text-sm font-bold text-ivory">
                    <ButterflyMark size={26} glow={false} />
                    INNOVATEX ADMIN
                  </SheetTitle>
                  <SheetDescription className="font-hud text-[10px] tracking-[0.25em] text-cyan-brand/90 uppercase">
                    6.0 Console
                  </SheetDescription>
                </SheetHeader>
                <div className="flex-1 space-y-1 overflow-y-auto p-3">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goTab(item.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                          active
                            ? "bg-white/10 text-ivory"
                            : "text-ivory/65 hover:bg-white/[0.05] hover:text-ivory"
                        }`}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <SheetFooter className="border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      window.location.assign("/");
                    }}
                    className="glass-chip flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ivory/75"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back to site
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="glass-chip flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-destructive"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Logout
                  </button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </nav>
        </div>

        <footer className="gd-footer">
          <span>
            INNOVATEX 6.0 · Live Admin Console (v{state?.version ?? "—"})
          </span>
          <span>
            <span
              className={`inline-block size-2 rounded-full ${
                connected ? "bg-emerald-400" : "bg-amber-400"
              }`}
              aria-hidden="true"
            />
            {connected ? "SSE Connected" : "Polling Active"}
          </span>
        </footer>
      </div>

      {modal === "search" ? (
        <QuickActionsDialog onSelect={goTab} onClose={() => setModal(null)} />
      ) : null}
      {modal === "notifications" ? (
        <PendingNotificationsDialog
          onGoRegistrations={() => goTab("registrations")}
          onClose={() => setModal(null)}
        />
      ) : null}

      <Toaster theme={theme} position="bottom-right" />
    </div>
  );
}
