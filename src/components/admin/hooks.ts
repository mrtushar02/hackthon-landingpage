"use client";

/**
 * Client data hooks for the admin console.
 * Plain fetch + optimistic mutations with rollback on failure.
 */

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type {
  AdminStats,
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementRecord,
  RegistrationRecord,
  RegistrationStatus,
} from "@/lib/contracts";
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
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; stats: AdminStats }>("/api/admin/stats");
      setStats(res.stats);
      setError(null);
    } catch (err) {
      setError(errorMessage(err, "Failed to load dashboard stats."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { stats, loading, error, reload: load };
}

/* ------------------------------------------------------------------ */
/* Registrations                                                       */
/* ------------------------------------------------------------------ */

type RegistrationsResponse = { ok: boolean; registrations: RegistrationRecord[] };

export function useRegistrationsData() {
  const [registrations, setRegistrations] = useState<RegistrationRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async () => {
    const res = await apiFetch<RegistrationsResponse>("/api/registrations");
    return res.registrations;
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRegistrations(await fetchList());
      setError(null);
    } catch (err) {
      setError(errorMessage(err, "Failed to load registrations."));
    } finally {
      setLoading(false);
    }
  }, [fetchList]);

  useEffect(() => {
    void load();
  }, [load]);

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
        toast.success(`Status updated — ${STATUS_META[status].label}`);
      } catch (err) {
        setRegistrations(snapshot);
        toast.error(errorMessage(err, "Failed to update status."));
      }
    },
    [registrations]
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
        toast.success("Registration deleted.");
        return true;
      } catch (err) {
        setRegistrations(snapshot);
        toast.error(errorMessage(err, "Failed to delete registration."));
        return false;
      }
    },
    [registrations]
  );

  return { registrations, loading, error, reload: load, setStatus, remove };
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
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async () => {
    const res = await apiFetch<AnnouncementsResponse>("/api/announcements");
    return res.announcements;
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setAnnouncements(await fetchList());
      setError(null);
    } catch (err) {
      setError(errorMessage(err, "Failed to load announcements."));
    } finally {
      setLoading(false);
    }
  }, [fetchList]);

  useEffect(() => {
    void load();
  }, [load]);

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
        toast.success("Announcement published.");
        return true;
      } catch (err) {
        toast.error(errorMessage(err, "Failed to create announcement."));
        return false;
      }
    },
    [refresh]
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
        toast.success("Announcement updated.");
        return true;
      } catch (err) {
        setAnnouncements(snapshot);
        toast.error(errorMessage(err, "Failed to update announcement."));
        return false;
      }
    },
    [announcements, refresh]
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
        toast.success(published ? "Announcement published." : "Announcement unpublished.");
      } catch (err) {
        setAnnouncements(snapshot);
        toast.error(errorMessage(err, "Failed to update announcement."));
      }
    },
    [announcements]
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      const snapshot = announcements;
      setAnnouncements((prev) => (prev ? prev.filter((a) => a.id !== id) : prev));
      try {
        await apiFetch<{ ok: boolean }>(`/api/announcements?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        toast.success("Announcement deleted.");
        return true;
      } catch (err) {
        setAnnouncements(snapshot);
        toast.error(errorMessage(err, "Failed to delete announcement."));
        return false;
      }
    },
    [announcements]
  );

  return {
    announcements,
    loading,
    error,
    reload: load,
    create,
    update,
    togglePublished,
    remove,
  };
}
