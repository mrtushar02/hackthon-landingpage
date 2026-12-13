"use client";

/**
 * Shared helpers for the INNOVATEX 6.0 admin console.
 * Data-focused utilities only — API access, formatting, status styling, CSV export.
 */

import type {
  AnnouncementCategory,
  AnnouncementPriority,
  RegistrationRecord,
  RegistrationStatus,
} from "@/lib/contracts";
import { tracks } from "@/lib/content/event-data";

export const ADMIN_TOKEN_KEY = "ix6_admin_token";

export function navigateAdminTab(tab: string) {
  if (typeof window === "undefined") return;
  const next = `#/${tab}`;
  if (window.location.hash !== next) {
    window.location.hash = next;
  }
}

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
      credentials: "include",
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
/* Hierarchical CSV & Excel exports                                    */
/* ------------------------------------------------------------------ */

function csvEscape(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function orderedMembers(r: RegistrationRecord) {
  const leaders = r.members.filter((m) => m.isLeader);
  const others = r.members.filter((m) => !m.isLeader);
  const combined = [...leaders, ...others];
  if (combined.length === 0) {
    return [
      {
        id: `${r.id}-leader`,
        name: r.name,
        email: r.email,
        phone: r.phone,
        isLeader: true,
      },
    ];
  }
  return combined;
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Build and download a hierarchical CSV containing every team and all nested
 * team members (Team row -> Leader row -> Member #2..#5 rows).
 */
export function exportRegistrationsCsv(rows: RegistrationRecord[]): number {
  const header = [
    "Hierarchy Level",
    "Reference",
    "Team Name",
    "Role / Position",
    "Member Name",
    "Email",
    "Phone",
    "Team Size",
    "Track",
    "Status",
    "College",
    "Department",
    "Course",
    "Year",
    "Problem Statement",
    "Registered At",
  ];
  const lines = [header.map(csvEscape).join(",")];

  for (const r of rows) {
    const members = orderedMembers(r);
    const leader = members[0];
    // 1. Parent Team row
    lines.push(
      [
        "TEAM",
        r.reference,
        r.teamName,
        "Team Record",
        leader?.name ?? r.name,
        r.email,
        r.phone,
        String(members.length),
        trackTitle(r.trackId),
        STATUS_META[r.status].label,
        r.college,
        r.department,
        r.course,
        r.year,
        r.problemStatement ?? "",
        formatDate(r.createdAt),
      ]
        .map(csvEscape)
        .join(",")
    );

    // 2. Indented nested Member rows in exact hierarchy order
    members.forEach((member, idx) => {
      const isLast = idx === members.length - 1;
      const prefix = isLast ? "└──" : "├──";
      lines.push(
        [
          `  ${prefix} ${member.isLeader ? "LEADER" : `MEMBER #${idx + 1}`}`,
          r.reference,
          r.teamName,
          member.isLeader ? "Team Leader" : `Member ${idx + 1}`,
          member.name,
          member.email,
          member.phone || r.phone || "",
          "",
          trackTitle(r.trackId),
          STATUS_META[r.status].label,
          r.college,
          "",
          "",
          "",
          "",
          "",
        ]
          .map(csvEscape)
          .join(",")
      );
    });
  }

  const blob = new Blob(["\ufeff" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  triggerFileDownload(
    blob,
    `innovatex6-registrations-hierarchy-${new Date().toISOString().slice(0, 10)}.csv`
  );
  return rows.length;
}

/**
 * Build and download a multi-sheet Excel Workbook (.xls SpreadsheetML XML)
 * with explicit column widths, styled headers, hierarchical Team -> Member rows
 * ("Team Hierarchy" sheet), and a flat per-team roster ("Team Summary" sheet).
 */
export function exportRegistrationsExcel(rows: RegistrationRecord[]): number {
  const hierarchyHeaders = [
    "Hierarchy",
    "Reference",
    "Team Name",
    "Role",
    "Full Name",
    "Email",
    "Phone",
    "Team Size",
    "Track",
    "Status",
    "College",
    "Department",
    "Course",
    "Year",
    "Problem Statement",
    "Registered At",
  ];
  const hierarchyWidths = [115, 95, 145, 95, 145, 185, 100, 70, 130, 95, 155, 100, 90, 75, 220, 95];

  const makeCell = (val: string, style = "Cell") =>
    `<Cell ss:StyleID="${style}"><Data ss:Type="String">${xmlEscape(val)}</Data></Cell>`;

  const hierarchyRowsXml: string[] = [
    `<Row ss:Height="24">${hierarchyHeaders.map((h) => makeCell(h, "Header")).join("")}</Row>`,
  ];

  for (const r of rows) {
    const members = orderedMembers(r);
    const leader = members[0];
    hierarchyRowsXml.push(
      `<Row ss:Height="21">${[
        makeCell("TEAM", "TeamRow"),
        makeCell(r.reference, "TeamRow"),
        makeCell(r.teamName, "TeamRow"),
        makeCell("Team Header", "TeamRow"),
        makeCell(leader?.name ?? r.name, "TeamRow"),
        makeCell(r.email, "TeamRow"),
        makeCell(r.phone, "TeamRow"),
        makeCell(`${members.length}`, "TeamRow"),
        makeCell(trackTitle(r.trackId), "TeamRow"),
        makeCell(STATUS_META[r.status].label, "TeamRow"),
        makeCell(r.college, "TeamRow"),
        makeCell(r.department, "TeamRow"),
        makeCell(r.course, "TeamRow"),
        makeCell(r.year, "TeamRow"),
        makeCell(r.problemStatement ?? "", "TeamRowWrap"),
        makeCell(formatDate(r.createdAt), "TeamRow"),
      ].join("")}</Row>`
    );

    members.forEach((member, idx) => {
      const isLast = idx === members.length - 1;
      const roleLabel = member.isLeader ? "Team Leader" : `Member ${idx + 1}`;
      const style = member.isLeader ? "LeaderRow" : "MemberRow";
      hierarchyRowsXml.push(
        `<Row ss:Height="19">${[
          makeCell(`   ${isLast ? "└──" : "├──"} ${member.isLeader ? "LEADER" : `M${idx + 1}`}`, style),
          makeCell(r.reference, style),
          makeCell(r.teamName, style),
          makeCell(roleLabel, style),
          makeCell(member.name, style),
          makeCell(member.email, style),
          makeCell(member.phone || "—", style),
          makeCell("", style),
          makeCell(trackTitle(r.trackId), style),
          makeCell(STATUS_META[r.status].label, style),
          makeCell(r.college, style),
          makeCell("", style),
          makeCell("", style),
          makeCell("", style),
          makeCell("", style),
          makeCell("", style),
        ].join("")}</Row>`
      );
    });
  }

  const summaryHeaders = [
    "Reference",
    "Team Name",
    "Status",
    "Track",
    "Members Count",
    "Leader Name",
    "Leader Email",
    "Leader Phone",
    "All Team Members (Hierarchy)",
    "College",
    "Department / Course / Year",
    "Problem Statement",
    "Registered At",
  ];
  const summaryWidths = [95, 145, 95, 130, 85, 145, 185, 100, 260, 155, 160, 220, 95];

  const summaryRowsXml: string[] = [
    `<Row ss:Height="24">${summaryHeaders.map((h) => makeCell(h, "Header")).join("")}</Row>`,
  ];
  for (const r of rows) {
    const members = orderedMembers(r);
    const leader = members[0];
    const memberSummary = members
      .map((m, idx) => `${m.isLeader ? "[Leader]" : `[Member ${idx + 1}]`} ${m.name} (${m.email})`)
      .join(" | ");
    summaryRowsXml.push(
      `<Row ss:Height="22">${[
        makeCell(r.reference),
        makeCell(r.teamName),
        makeCell(STATUS_META[r.status].label),
        makeCell(trackTitle(r.trackId)),
        makeCell(`${members.length}`),
        makeCell(leader?.name ?? r.name),
        makeCell(leader?.email ?? r.email),
        makeCell(leader?.phone ?? r.phone),
        makeCell(memberSummary, "CellWrap"),
        makeCell(r.college),
        makeCell(`${r.department} / ${r.course} / ${r.year}`),
        makeCell(r.problemStatement ?? "", "CellWrap"),
        makeCell(formatDate(r.createdAt)),
      ].join("")}</Row>`
    );
  }

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#18181B"/>
    </Style>
    <Style ss:ID="Header">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#18181B" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#3F3F46"/>
      </Borders>
    </Style>
    <Style ss:ID="TeamRow">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="TeamRowWrap">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="LeaderRow">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F766E"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="MemberRow">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#334155"/>
      <Interior ss:Color="#FFFFFF" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="Cell">
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="CellWrap">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Team Hierarchy">
    <Table>
      ${hierarchyWidths.map((w) => `<Column ss:AutoFitWidth="0" ss:Width="${w}"/>`).join("")}
      ${hierarchyRowsXml.join("")}
    </Table>
  </Worksheet>
  <Worksheet ss:Name="Team Summary">
    <Table>
      ${summaryWidths.map((w) => `<Column ss:AutoFitWidth="0" ss:Width="${w}"/>`).join("")}
      ${summaryRowsXml.join("")}
    </Table>
  </Worksheet>
</Workbook>`;

  const blob = new Blob(["\ufeff" + workbookXml], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  triggerFileDownload(
    blob,
    `innovatex6-registrations-${new Date().toISOString().slice(0, 10)}.xls`
  );
  return rows.length;
}
