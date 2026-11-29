# Task 3-c — Admin Dashboard (INNOVATEX 6.0)

Agent: admin-dashboard
Scope: `src/components/admin/**` only (no other files touched)
Status: COMPLETE — ESLint clean, tsc clean for all admin files.

## Files created

- `src/components/admin/admin-view.tsx` — named `AdminView` (client). Auth gate
  (localStorage `ix6_admin_token`), fixed w-60 sidebar (bg-navy, border-r) with
  ButterflyMark + nav (Overview/Registrations/Teams/Tracks/Schedule/Announcements/
  Sponsors/Settings), Back to site + Logout, mobile sticky top bar with Sheet menu,
  mt-auto sticky footer, Sonner Toaster mounted here (theme="dark").
- `src/components/admin/login-screen.tsx` — centered card, "ADMIN ACCESS",
  password-style code input with show/hide, POST /api/admin/login, inline error,
  demo notice "Demo access code: INNOVATEX6 — mock authentication for preview".
- `src/components/admin/utils.ts` — apiFetch wrapper, errorMessage, date formatting,
  STATUS/PRIORITY/CATEGORY badge class maps (DRAFT slate, SUBMITTED amber,
  UNDER_REVIEW cyan, APPROVED emerald, REJECTED red), track lookups, CSV export.
- `src/components/admin/hooks.ts` — useDebouncedValue, useAdminStats,
  useRegistrationsData (optimistic PATCH/DELETE with rollback + toasts),
  useAnnouncementsData (optimistic toggle/update/delete, create + refresh).
- `src/components/admin/page-header.tsx` — eyebrow/title/description/actions header.
- `src/components/admin/registration-detail-dialog.tsx` — shared detail dialog:
  Tabs (Details/Members), member list with LEADER (Crown) badges, status buttons
  (Under Review/Approve/Reject → PATCH optimistic), delete via AlertDialog.
- `src/components/admin/tabs/overview-tab.tsx` — 6 LIVE stat cards
  (GET /api/admin/stats, skeletons while loading), recharts BarChart of
  registrations per track (track accent colors, custom tooltip), recent
  registrations table (5 rows, click → registrations tab), active announcements
  (3), zero-registration empty state.
- `src/components/admin/tabs/registrations-tab.tsx` — debounced search, status
  filter select (ALL + 5), full table (hidden columns responsive), row click /
  View / dropdown menu → detail dialog, AlertDialog delete, Export CSV from
  filtered rows, loading skeletons, empty + error states.
- `src/components/admin/tabs/teams-tab.tsx` — read-only teams grouped by track,
  team cards (leader + members, track, status), opens same detail dialog.
- `src/components/admin/tabs/tracks-tab.tsx` — tracks config table (problem
  statement count, eligibility, Active badge) with local-only Switch toggle and
  "Full track editing arrives with backend integration" note.
- `src/components/admin/tabs/schedule-tab.tsx` — timeline from schedule config
  with TBA chips + backend note.
- `src/components/admin/tabs/announcements-tab.tsx` — list (category chip,
  priority badge, published Switch → PATCH, edit Dialog → PATCH, delete
  AlertDialog → DELETE), New announcement Dialog form (category/title/
  description/date/priority/published → POST), refresh after mutations.
- `src/components/admin/tabs/sponsors-tab.tsx` — sponsor grid with Placeholder
  badges + note.
- `src/components/admin/tabs/settings-tab.tsx` — eventConfig summary,
  registrationOpen display, Demo data reset AlertDialog (fetch ids → loop DELETE,
  toast counts), application info (version/stack/auth-demo disclaimer).

## Contract usage (matches src/lib/contracts.ts)

- POST /api/admin/login {code} → {ok, token}
- GET /api/admin/stats → {ok, stats}
- GET /api/registrations (full list; admin filters client-side for instant UX —
  server-side ?search=&status= supported but unused)
- PATCH /api/registrations?id= {status}; DELETE /api/registrations?id=
- GET/POST /api/announcements; PATCH (partial) / DELETE /api/announcements?id=

No contract mismatches found. All endpoints existed before this task.

## Verification

- `bunx eslint src/components/admin` → 0 errors, 0 warnings.
- `bunx tsc --noEmit` → no errors in admin files (fixed TS18047 null-narrowing
  in detail dialog closures; fixed react-hooks/set-state-in-effect by using a
  lazy useState initializer for the localStorage token read).
- Note: /agent-ctx at filesystem root is not writable from this sandbox, so this
  record lives at my-project/agent-ctx/3-c-admin-dashboard.md.
- Dev server currently 500s on a missing `@/components/world/world-view` module —
  that belongs to another task's scope; the admin-view module itself resolves.
