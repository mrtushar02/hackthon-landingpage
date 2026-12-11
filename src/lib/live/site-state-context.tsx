"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { LiveSiteState } from "@/lib/live/site-state";

interface SiteStateContextValue {
  state: LiveSiteState | null;
  connected: boolean;
  refresh: () => Promise<void>;
}

const SiteStateContext = createContext<SiteStateContextValue>({
  state: null,
  connected: false,
  refresh: async () => {},
});

const CHANNEL = "ix6-live-site-state";

/**
 * One shared subscription for the whole SPA: an admin edit publishes an SSE
 * event which triggers an immediate refetch. BroadcastChannel makes changes
 * instant across tabs in the same browser; polling is a safety net if SSE is
 * unavailable behind a proxy.
 */
export function SiteStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LiveSiteState | null>(null);
  const [connected, setConnected] = useState(false);
  const inFlight = useRef(false);
  const queued = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) {
      queued.current = true;
      return;
    }
    inFlight.current = true;
    try {
      do {
        queued.current = false;
        const res = await fetch("/api/site", { cache: "no-store" });
        if (!res.ok) break;
        const json = (await res.json()) as { ok: boolean } & LiveSiteState;
        if (json.ok) setState(json);
      } while (queued.current);
    } catch {
      // keep the last good state — the next event/focus/poll will retry
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();

    const source = new EventSource("/api/site/stream");
    source.onopen = () => setConnected(true);
    source.onmessage = () => {
      setConnected(true);
      void refresh();
    };
    source.onerror = () => {
      setConnected(false);
      // EventSource reconnects on its own; polling below covers the gap.
    };

    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL) : null;
    const onMessage = () => void refresh();
    channel?.addEventListener("message", onMessage);

    const onFocus = () => void refresh();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    const poll = setInterval(() => void refresh(), 15000);

    return () => {
      source.close();
      channel?.removeEventListener("message", onMessage);
      channel?.close();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(poll);
    };
  }, [refresh]);

  return (
    <SiteStateContext.Provider value={{ state, connected, refresh }}>
      {children}
    </SiteStateContext.Provider>
  );
}

export function useSiteState(): SiteStateContextValue {
  return useContext(SiteStateContext);
}

/** Call after a local admin mutation for same-browser instant updates. */
export function broadcastSiteChange(): void {
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage("changed");
    channel.close();
  }
}
