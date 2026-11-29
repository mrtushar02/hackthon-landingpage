# Task 3-b — Registration + Participant Experience (INNOVATEX 6.0)

Agent: 3-b (registration + participant experience)
Status: COMPLETE — ESLint clean, tsc clean for owned files.

## Files created (owned by 3-b)

1. `src/components/registration/registration-page.tsx` — `RegistrationPage`
   - 6-step wizard (Account, College, Team, Hackathon, Review, Confirmation).
   - Per-step zod v4 validation with inline field errors (`text-destructive text-xs`,
     `aria-live`, `aria-invalid`, `aria-describedby`). Continue button is gated by
     step validity (`aria-disabled` + dimmed) and reveals all errors on click attempt.
   - Step 1: name/email/phone (8-16 digits)/password (min 6 + match). Mock-account notice shown.
   - Step 3: leader row auto-prefilled from step-1 account values on entering the step,
     "TEAM LEADER" badge, add/remove member rows (min 1, no max), per-member format validation.
   - Step 4: track card radio grid (accent border + glow when selected), problem-statement
     Select with "Open — I'll bring my own idea" free-text option (min 10 chars when chosen).
   - Step 5: grouped review with Edit buttons jumping to steps, validation summary,
     consent checkbox required.
   - Step 6: confirm panel -> POST /api/registrations (CreateRegistrationPayload,
     members carry isLeader flag). Spinner + "Submitting…", 409 -> inline
     "already registered" alert linking to Participant Login, other errors -> alert + toast.
   - Success screen: ButterflyMark glow, REGISTRATION SUBMITTED, reference code in hud chip,
     SUBMITTED status badge, "Open Participant Dashboard" / "Back to Home".
     Stores localStorage `ix6_email` + `ix6_reference`. Demo notice line included.
2. `src/components/registration/registration-sidebar.tsx` — helpers
   - `StepRail` (6 numbered nodes, gradient line for completed/current, clickable completed steps),
     `RegistrationSidebar` (desktop-only brand panel: ButterflyMark, THE NEXT FRONTIER,
     EXPLORE. REGISTER. INNOVATE., decorative panel using /images/about-odisha.png as dimmed
     CSS background over a gradient fallback, step progress, venue + "Registration open" badge,
     Back to home), `WizardMobileBanner` (compact mobile top banner with StepRail).
3. `src/components/participant/login-page.tsx` — `LoginPage`
   - Centered glass card, purple radial glows, ButterflyMark, MOCK LOGIN badge,
     email lookup via GET /api/registrations?email=…, loading spinner,
     not-found error + "Register now" CTA, success -> localStorage + navigate("participant") + toast.
4. `src/components/participant/participant-page.tsx` — `ParticipantPage`
   - Top bar (ButterflyMark, PARTICIPANT DASHBOARD, Open World / Home / logout clearing localStorage).
   - Loads registration (GET /api/registrations?email=<ix6_email>) + announcements
     (GET /api/announcements, fallback demoAnnouncements) in parallel; skeletons, error state
     with retry, empty state (no session) with register/login CTAs.
   - Cards: Profile, Registration Status (color-coded badge + pipeline), Team (leader badge),
     Track (matched by trackId, accent border, problem statement), Announcements
     (max-h-72 overflow-y-auto scrollbar-cinematic, category chips), Schedule (compact TBA
     timeline from `schedule`), Submission placeholder panel.
5. `src/components/participant/status-pipeline.tsx` — `StatusPipeline` + `STATUS_META`
   - Draft -> Submitted -> Under Review -> Approved horizontal pipeline, gradient progress,
     REJECTED renders halted red line; status badge color map
     (SUBMITTED amber, UNDER_REVIEW cyan, APPROVED green, REJECTED red, DRAFT muted).

## Verification

- `bunx eslint src/components/registration src/components/participant` -> 0 errors/warnings.
- `bunx tsc --noEmit` filtered to owned paths -> 0 errors.
- Dev server auto-reloads; shell.tsx already dynamic-imports the three pages.

## Contract notes / observations

- Endpoints matched `src/lib/contracts.ts` exactly (POST/GET /api/registrations,
  GET /api/announcements). POST 409 returns `{ ok:false, error:"duplicate-email" }` — handled.
- `demoAnnouncements` in event-data lacks `published`/`createdAt` required by
  `AnnouncementRecord`, so the dashboard uses a local `AnnouncementItem` shape that accepts both
  API records and demo data (no contract change needed).
- `/images/about-odisha.png` was not present in /public at build time; the sidebar references it
  as a CSS background layered over a brand gradient, so it degrades gracefully if missing.
- Phone validation mirrors the server regex (`/^[+]?[\d\s-]{8,16}$/`) plus an 8-16 digit-count refine.
- No test files, no new dependencies, no files outside the owned set were modified.
