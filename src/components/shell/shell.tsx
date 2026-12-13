"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { WelcomeDrive } from "./welcome-drive";
import dynamic from "next/dynamic";
import { useRoute } from "@/lib/router";
import { SiteStateProvider } from "@/lib/live/site-state-context";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { GlobalVideoBackground } from "@/components/shell/global-video-background";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

function ViewLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-midnight/70 backdrop-blur-sm">
      <ButterflyMark size={72} className="animate-pulse-glow" />
      <div className="font-hud tracking-[0.4em] text-cyan-brand/80 text-sm uppercase">
        Loading experience
      </div>
      <div className="w-56 h-1 rounded-full bg-navy-light overflow-hidden">
        <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue animate-sweep" />
      </div>
    </div>
  );
}

const HomePage = dynamic(
  () => import("@/components/home/home-page").then((m) => m.HomePage),
  { ssr: false, loading: () => <ViewLoader /> }
);

const WorldView = dynamic(
  () => import("@/components/world/world-view").then((m) => m.WorldView),
  { ssr: false, loading: () => <ViewLoader /> }
);

const RegistrationPage = dynamic(
  () => import("@/components/registration/registration-page").then((m) => m.RegistrationPage),
  { ssr: false, loading: () => <ViewLoader /> }
);

const LoginPage = dynamic(
  () => import("@/components/participant/login-page").then((m) => m.LoginPage),
  { ssr: false, loading: () => <ViewLoader /> }
);

const ParticipantPage = dynamic(
  () => import("@/components/participant/participant-page").then((m) => m.ParticipantPage),
  { ssr: false, loading: () => <ViewLoader /> }
);

const subscribe = () => () => {};

export function Shell() {
  const route = useRoute();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [seen, setSeen] = useState(() => {
    if (typeof window === "undefined") return true;
    try { return sessionStorage.getItem("ix-welcome") === "seen"; }
    catch { return false; }
  });
  const welcome = mounted && (route.view === "opening" || (route.view === "home" && !seen));
  function enter() {
    try { sessionStorage.setItem("ix-welcome", "seen"); } catch {}
    setSeen(true);
    if (route.view === "opening") window.location.hash = "/home";
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route.view, route.sub]);

  return (
    <SiteStateProvider>
      {!mounted && <div className="fixed inset-0 z-[9999] bg-black" />}
      {!["register", "login", "participant"].includes(route.view) && <GlobalVideoBackground />}
      {welcome && <WelcomeDrive onEnter={enter} />}
      <div inert={welcome} className="relative z-10">
        {/* the site root is the public landing page */}
        {(route.view === "opening" || route.view === "home") && <HomePage />}
        {route.view === "world" && <WorldView />}
        {route.view === "register" && <RegistrationPage />}
        {route.view === "login" && <LoginPage />}
        {route.view === "participant" && <ParticipantPage />}
      </div>
      <SonnerToaster theme="dark" position="bottom-right" />
    </SiteStateProvider>
  );
}
