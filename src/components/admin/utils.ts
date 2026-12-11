"use client";

/**
 * Shared helpers for the INNOVATEX 6.0 admin console.
 * Data-focused utilities only — API access, formatting, status styling, CSV export.
 */

import type {
  AnnouncementCategory,
  AnnouncementPriority,
  RegistrationStatus,
} from "@/lib/contracts";
import { tracks } from "@/lib/content/event-data";

export const ADMIN_TOKEN_KEY = "ix6_admin_token";

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

export async function apiFetch<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  let res: Response;
  try {
    // Every admin request carries the demo session token so server routes can
    // reject anonymous writes. Login itself has no token yet, which is fine —
    // that endpoint deliberately remains public.
    let token: string | null = null;
    try {
      token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      token = null;
    }
    res = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new Error("Network error — check your connection and retry.");
  }

  let data: (T & { ok?: boolean; error?: string }) | null = null;
  try {
    data = (await res.json()) as T & { ok?: boolean; error?: string };
  } catch {
    data = null;
  }

  if (!res.ok || (data && data.ok === false)) {
    if (res.status === 401 && !url.includes("/api/admin/login") && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ix6-admin-unauthorized"));
    }
    throw new Error(
      (data && data.error) || `Request failed (${res.status}) — try again.`
    );
  }
  return data as T;
}

export function errorMessage(err: unknown, fallback = "Something went wrong."): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Announcement dates may be free-form ("Recently announced") or ISO dates. */
export function formatAnnouncementDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return formatDate(value);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/* ------------------------------------------------------------------ */
/* Tracks                                                              */
/* ------------------------------------------------------------------ */

export function trackTitle(id: string): string {
  return tracks.find((t) => t.id === id)?.title ?? id;
}

export function trackAccent(id: string): string {
  return tracks.find((t) => t.id === id)?.accent ?? "#923df2";
}

/** Compact labels for chart axes. */
export function trackShortLabel(id: string): string {
  const map: Record<string, string> = {
    "ai-ml": "AI & ML",
    "web-platforms": "Web",
    "health-tech": "Health",
    sustainability: "Sustain",
    fintech: "FinTech",
    "open-innovation": "Open",
  };
  return map[id] ?? trackTitle(id);
}

/* ------------------------------------------------------------------ */
/* Status / badge styling                                              */
/*                                                                     */
/* PURE LIQUID GLASS: badges render as frosted glass chips (           */
/* `.glass-chip` + semantic colored dot + text) instead of solid       */
/* filled badges. `badgeClass` carries the full chip styling; `dotClass`*/
/* the semantic status dot.                                            */
/* ------------------------------------------------------------------ */

const CHIP =
  "glass-chip inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-hud text-[11px] font-semibold uppercase tracking-[0.12em]";

export const STATUS_ORDER: RegistrationStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
];

export const STATUS_META: Record<
  RegistrationStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  DRAFT: {
    label: "Draft",
    badgeClass: `${CHIP} text-slate-300`,
    dotClass: "bg-slate-400",
  },
  SUBMITTED: {
    label: "Submitted",
    badgeClass: `${CHIP} text-amber-300`,
    dotClass: "bg-amber-400",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    badgeClass: `${CHIP} text-cyan-300`,
    dotClass: "bg-cyan-400",
  },
  APPROVED: {
    label: "Approved",
    badgeClass: `${CHIP} text-emerald-300`,
    dotClass: "bg-emerald-400",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: `${CHIP} text-red-300`,
    dotClass: "bg-red-400",
  },
};

const TAG_CHIP =
  "glass-chip inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold uppercase tracking-[0.15em]";

export const PRIORITY_META: Record<
  AnnouncementPriority,
  { label: string; badgeClass: string }
> = {
  LOW: { label: "Low", badgeClass: `${TAG_CHIP} text-slate-300` },
  NORMAL: { label: "Normal", badgeClass: `${TAG_CHIP} text-cyan-300` },
  HIGH: { label: "High", badgeClass: `${TAG_CHIP} text-amber-300` },
  URGENT: { label: "Urgent", badgeClass: `${TAG_CHIP} text-red-300` },
};

export const CATEGORY_META: Record<
  AnnouncementCategory,
  { label: string; badgeClass: string }
> = {
  GENERAL: { label: "General", badgeClass: `${TAG_CHIP} text-slate-300` },
  REGISTRATION: { label: "Registration", badgeClass: `${TAG_CHIP} text-emerald-300` },
  SCHEDULE: { label: "Schedule", badgeClass: `${TAG_CHIP} text-cyan-300` },
  ALERT: { label: "Alert", badgeClass: `${TAG_CHIP} text-red-300` },
  EVENT: { label: "Event", badgeClass: `${TAG_CHIP} text-[#c8a6f9]` },
};

/* ------------------------------------------------------------------ */
/* CSV export                                                          */
/* ------------------------------------------------------------------ */

function csvEscape(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/** Build and download a CSV of the given registrations (client-side). */
export function exportRegistrationsCsv(
  rows: { reference: string; name: string; email: string; phone: string; college: string; department: string; course: string; year: string; teamName: string; trackId: string; status: RegistrationStatus; problemStatement: string | null; createdAt: string }[]
): number {
  const header = [
    "Reference",
    "Name",
    "Email",
    "Phone",
    "College",
    "Department",
    "Course",
    "Year",
    "Team",
    "Track",
    "Status",
    "Problem Statement",
    "Registered At",
  ];
  const lines = [header.map(csvEscape).join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.reference,
        r.name,
        r.email,
        r.phone,
        r.college,
        r.department,
        r.course,
        r.year,
        r.teamName,
        trackTitle(r.trackId),
        STATUS_META[r.status].label,
        r.problemStatement ?? "",
        formatDate(r.createdAt),
      ]
        .map(csvEscape)
        .join(",")
    );
  }
  const blob = new Blob(["\ufeff" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `innovatex6-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  return rows.length;
}
