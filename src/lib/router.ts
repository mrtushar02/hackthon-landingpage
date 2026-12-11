"use client";

import { create } from "zustand";
import { useSyncExternalStore } from "react";

export type AppView =
  | "opening"
  | "home"
  | "world"
  | "register"
  | "login"
  | "participant"
  | "admin";

export interface RouteState {
  view: AppView;
  /** sub-path after the view, e.g. admin tab: "registrations" */
  sub: string;
  params: Record<string, string>;
  path: string;
}

function parseHash(hash: string): RouteState {
  const raw = hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const segments = pathPart.split("/").filter(Boolean);
  // the root of the site is the cinematic opening → playable world
  // The public entry point is the landing page. The playable experience is
  // still available explicitly at /#/world.
  const view = (segments[0] ?? "home") as AppView;
  const sub = segments.slice(1).join("/");
  const params: Record<string, string> = {};
  if (queryPart) {
    for (const pair of queryPart.split("&")) {
      const [k, v] = pair.split("=");
      if (k) params[decodeURIComponent(k)] = decodeURIComponent(v ?? "");
    }
  }
  return { view, sub, params, path: raw };
}

let currentRoute: RouteState = parseHash(
  typeof window !== "undefined" ? window.location.hash : ""
);

/**
 * What the server rendered (root = landing page). React hydrates with
 * this snapshot, then switches to the live hash route after mount — without
 * it, loading a deep link like /#/home throws a hydration mismatch.
 */
const SERVER_ROUTE: RouteState = parseHash("#/home");

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onHash = () => {
    currentRoute = parseHash(window.location.hash);
    cb();
  };
  window.addEventListener("hashchange", onHash);
  // Sync the hydrated client snapshot when loading a deep hash route such as
  // /#/home. Without this initial notification, React can remain on the
  // server-rendered opening/world view until a second hash change occurs.
  currentRoute = parseHash(window.location.hash);
  cb();
  return () => {
    listeners.delete(cb);
    window.removeEventListener("hashchange", onHash);
  };
}

export function useRoute(): RouteState {
  return useSyncExternalStore(subscribe, () => currentRoute, () => SERVER_ROUTE);
}

/**
 * Navigate within the single-page application.
 * @param view target view, e.g. "world", "register", "admin"
 * @param sub optional sub path (e.g. admin tab "registrations")
 * @param params optional query params
 */
export function navigate(
  view: AppView | "home",
  sub?: string,
  params?: Record<string, string>
) {
  let hash = `#/${view === "opening" ? "" : view}`;
  if (sub) hash += `/${sub}`;
  if (params && Object.keys(params).length > 0) {
    const q = new URLSearchParams(params).toString();
    if (q) hash += `?${q}`;
  }
  if (typeof window !== "undefined") {
    if (window.location.hash === hash) return;
    window.location.hash = hash;
  }
}

export function goHome() {
  navigate("home");
}
