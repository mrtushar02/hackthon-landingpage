"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useRoute } from "@/lib/router";
import { NovaConcierge } from "@/components/shell/nova-concierge";
import { ButterflyMark } from "@/components/shell/butterfly-mark";

function ViewLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-midnight">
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

const AdminView = dynamic(
  () => import("@/components/admin/admin-view").then((m) => m.AdminView),
  { ssr: false, loading: () => <ViewLoader /> }
);

export function Shell() {
  const route = useRoute();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route.view, route.sub]);

  return (
    <>
      {/* the site root is the cinematic opening that lands in the world */}
      {route.view === "opening" && <WorldView />}
      {route.view === "home" && <HomePage />}
      {route.view === "world" && <WorldView />}
      {route.view === "register" && <RegistrationPage />}
      {route.view === "login" && <LoginPage />}
      {route.view === "participant" && <ParticipantPage />}
      {route.view === "admin" && <AdminView />}
      {route.view !== "opening" && route.view !== "world" && route.view !== "admin" && (
        <NovaConcierge />
      )}
    </>
  );
}
