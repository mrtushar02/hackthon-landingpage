"use client";

/**
 * Client data hooks for the admin console.
 * Plain fetch + optimistic mutations with rollback on failure.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type {
  AdminStats,
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementRecord,
  RegistrationRecord,
  RegistrationStatus,
} from "@/lib/contracts";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import { apiFetch, errorMessage, STATUS_META } from "./utils";

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

export function useAdminStats() {
  const { state } = useSiteState();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoaded = useRef(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; stats: AdminStats }>("/api/admin/stats");
      setStats(res.stats);
      setError(null);
      hasLoaded.current = true;
    } catch (err) {
      setError(errorMessage(err, "Failed to load dashboard stats."));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(hasLoaded.current);
  }, [load, state?.version]);

  return { stats, loading, error, reload: () => load(false) };
}

/* ------------------------------------------------------------------ */
/* Registrations                                                       */
/* ------------------------------------------------------------------ */

type RegistrationsResponse = { ok: boolean; registrations: RegistrationRecord[] };

export function useRegistrationsData() {
  const { state, refresh: refreshSite } = useSiteState();
  const [registrations, setRegistrations] = useState<RegistrationRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoaded = useRef(false);

  const fetchList = useCallback(async () => {
    const res = await apiFetch<RegistrationsResponse>("/api/registrations");
    return res.registrations;
  }, []);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        setRegistrations(await fetchList());
        setError(null);
        hasLoaded.current = true;
      } catch (err) {
        setError(errorMessage(err, "Failed to load registrations."));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [fetchList]
  );

  useEffect(() => {
    void load(hasLoaded.current);
  }, [load, state?.version]);

  /** Optimistic status update with rollback + toast. */
  const setStatus = useCallback(
    async (id: string, status: RegistrationStatus) => {
      const snapshot = registrations;
      setRegistrations((prev) =>
        prev
          ? prev.map((r) =>
              r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r
            )
          : prev
      );
      try {
        await apiFetch(`/api/registrations?id=${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
        broadcastSiteChange();
        await refreshSite();
        toast.success(`Status updated — ${STATUS_META[status].label}`);
      } catch (err) {
        setRegistrations(snapshot);
        toast.error(errorMessage(err, "Failed to update status."));
      }
    },
    [registrations, refreshSite]
  );

  /** Optimistic delete with rollback + toast. Resolves true on success. */
  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      const snapshot = registrations;
      setRegistrations((prev) => (prev ? prev.filter((r) => r.id !== id) : prev));
      try {
        await apiFetch<{ ok: boolean }>(`/api/registrations?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        broadcastSiteChange();
        await refreshSite();
        toast.success("Registration deleted.");
        return true;
      } catch (err) {
        setRegistrations(snapshot);
        toast.error(errorMessage(err, "Failed to delete registration."));
        return false;
      }
    },
    [registrations, refreshSite]
  );

  return { registrations, loading, error, reload: () => load(false), setStatus, remove };
}

/* ------------------------------------------------------------------ */
/* Announcements                                                       */
/* ------------------------------------------------------------------ */

type AnnouncementsResponse = { ok: boolean; announcements: AnnouncementRecord[] };

export interface AnnouncementPayload {
  category: AnnouncementCategory;
  title: string;
  description: string;
  date: string;
  priority: AnnouncementPriority;
  published: boolean;
}

export function useAnnouncementsData() {
  const { state, refresh: refreshSite } = useSiteState();
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoaded = useRef(false);

  const fetchList = useCallback(async () => {
    const res = await apiFetch<AnnouncementsResponse>("/api/announcements");
    return res.announcements;
  }, []);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        setAnnouncements(await fetchList());
        setError(null);
        hasLoaded.current = true;
      } catch (err) {
        setError(errorMessage(err, "Failed to load announcements."));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [fetchList]
  );

  useEffect(() => {
    void load(hasLoaded.current);
  }, [load, state?.version]);

  /** Silent resync after a mutation (keeps optimistic state on failure). */
  const refresh = useCallback(async () => {
    try {
      setAnnouncements(await fetchList());
    } catch {
      // keep current state — optimistic UI already applied
    }
  }, [fetchList]);

  const create = useCallback(
    async (payload: AnnouncementPayload): Promise<boolean> => {
      try {
        await apiFetch("/api/announcements", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        await refresh();
        broadcastSiteChange();
        await refreshSite();
        toast.success(payload.published ? "Announcement published." : "Announcement saved as draft.");
        return true;
      } catch (err) {
        toast.error(errorMessage(err, "Failed to create announcement."));
        return false;
      }
    },
    [refresh, refreshSite]
  );

  const update = useCallback(
    async (
      id: string,
      patch: Partial<AnnouncementPayload>
    ): Promise<boolean> => {
      const snapshot = announcements;
      setAnnouncements((prev) =>
        prev ? prev.map((a) => (a.id === id ? { ...a, ...patch } : a)) : prev
      );
      try {
        await apiFetch(`/api/announcements?id=${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        await refresh();
        broadcastSiteChange();
        await refreshSite();
        toast.success("Announcement updated.");
        return true;
      } catch (err) {
        setAnnouncements(snapshot);
        toast.error(errorMessage(err, "Failed to update announcement."));
        return false;
      }
    },
    [announcements, refresh, refreshSite]
  );

  const togglePublished = useCallback(
    async (id: string, published: boolean) => {
      const snapshot = announcements;
      setAnnouncements((prev) =>
        prev ? prev.map((a) => (a.id === id ? { ...a, published } : a)) : prev
      );
      try {
        await apiFetch(`/api/announcements?id=${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify({ published }),
        });
        broadcastSiteChange();
        await refreshSite();
        toast.success(published ? "Announcement published." : "Announcement unpublished.");
      } catch (err) {
        setAnnouncements(snapshot);
        toast.error(errorMessage(err, "Failed to update announcement."));
      }
    },
    [announcements, refreshSite]
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      const snapshot = announcements;
      setAnnouncements((prev) => (prev ? prev.filter((a) => a.id !== id) : prev));
      try {
        await apiFetch<{ ok: boolean }>(`/api/announcements?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        broadcastSiteChange();
        await refreshSite();
        toast.success("Announcement deleted.");
        return true;
      } catch (err) {
        setAnnouncements(snapshot);
        toast.error(errorMessage(err, "Failed to delete announcement."));
        return false;
      }
    },
    [announcements, refreshSite]
  );

  return {
    announcements,
    loading,
    error,
    reload: () => load(false),
    create,
    update,
    togglePublished,
    remove,
  };
}
