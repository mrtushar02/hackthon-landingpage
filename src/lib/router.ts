"use client";

import { useSyncExternalStore } from "react";

export type AppView =
  | "opening"
  | "home"
  | "world"
  | "register"
  | "login"
  | "participant";

const PUBLIC_VIEWS: ReadonlySet<string> = new Set<AppView>([
  "opening",
  "home",
  "world",
  "register",
  "login",
  "participant",
]);

export interface RouteState {
  view: AppView;
  sub: string;
  params: Record<string, string>;
  path: string;
}

function parseHash(hash: string): RouteState {
  const raw = hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const segments = pathPart.split("/").filter(Boolean);
  const candidate = segments[0] ?? "home";
  const view: AppView = PUBLIC_VIEWS.has(candidate)
    ? (candidate as AppView)
    : "home";
  const sub = view === candidate ? segments.slice(1).join("/") : "";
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
 * Navigate within the public single-page application.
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
