/**
 * Shared API contracts for INNOVATEX 6.0.
 * Frontend views code against these — backend implements them with Prisma (SQLite).
 * In the future the same contracts can be re-implemented against Supabase.
 */

export type RegistrationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export type AnnouncementCategory =
  | "GENERAL"
  | "REGISTRATION"
  | "SCHEDULE"
  | "ALERT"
  | "EVENT";

export type AnnouncementPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface TeamMemberPayload {
  name: string;
  email: string;
  phone: string;
  isLeader: boolean;
}

export interface CreateRegistrationPayload {
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  course: string;
  year: string;
  teamName: string;
  trackId: string;
  problemStatement?: string;
  members: TeamMemberPayload[];
}

export interface RegistrationRecord {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  course: string;
  year: string;
  teamName: string;
  trackId: string;
  problemStatement: string | null;
  status: RegistrationStatus;
  createdAt: string;
  updatedAt: string;
  members: {
    id: string;
    name: string;
    email: string;
    phone: string;
    isLeader: boolean;
  }[];
}

export interface AnnouncementRecord {
  id: string;
  category: AnnouncementCategory;
  title: string;
  description: string;
  date: string;
  priority: AnnouncementPriority;
  published: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalRegistrations: number;
  totalTeams: number;
  pendingRegistrations: number;
  approvedTeams: number;
  activeAnnouncements: number;
  upcomingActivities: number;
}

/* ------------------------------------------------------------------ */
/* Endpoints                                                           */
/* ------------------------------------------------------------------ */
/*
  POST   /api/registrations            body: CreateRegistrationPayload
                                      → 200 { ok: true, registration: RegistrationRecord }
                                      → 409 { ok: false, error: "duplicate-email" }
                                      → 400 { ok: false, error: string }
  GET    /api/registrations?email=     → participant lookup by email
                                      → { ok: true, registration: RegistrationRecord | null }
  GET    /api/registrations            (admin) → { ok: true, registrations: RegistrationRecord[] }
                                      supports ?search=&status= filters (server-side optional; client may filter too)
  GET    /api/registrations/stats      → { ok: true, stats: AdminStats }
  PATCH  /api/registrations?id=        body: { status: RegistrationStatus }
                                      → { ok: true, registration }
  DELETE /api/registrations?id=        → { ok: true }   (admin demo cleanup)

  GET    /api/announcements            → { ok: true, announcements: AnnouncementRecord[] }
  POST   /api/announcements            body: { category, title, description, date, priority, published }
  PATCH  /api/announcements?id=        body: partial announcement fields
  DELETE /api/announcements?id=        → { ok: true }

  POST   /api/admin/login              body: { code: string }
                                      → { ok: true, token } | { ok: false }
        Demo admin access code: "INNOVATEX6" (mock auth — documented, not real security)

  POST   /api/ai/chat                  body: { messages: {role, content}[] }
                                      → { ok: true, reply: string }
        "Nova" — AI event concierge powered by z-ai-web-dev-sdk (LLM skill).
*/
