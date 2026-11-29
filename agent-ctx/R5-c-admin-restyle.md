# R5-c — Admin console PURE LIQUID GLASS restyle

Task ID: R5-c
Scope: `src/components/admin/**` visual restyle only. No logic, hooks, API calls, dialogs behavior, or state changes. No renames of exports/props.

## Design language applied
- `.glass` primary panels, `.glass-chip` pills/badges/buttons, `.glass-deep` sidebar/dialogs, `.glass-sheen` login + overview header panel, `.ambient-orb` login lights, `.scrollbar-cinematic` kept.
- Page bg `bg-midnight`, surfaces glass, `text-ivory`, brand accents (electric-purple / neon-pink / electric-blue / cyan-brand / sunset-orange).
- No neon glows (ButterflyMark glow removed on login). Primary buttons: `bg-ivory text-midnight hover:bg-white rounded-full font-semibold`. Danger: `border-destructive/40 text-destructive hover:bg-destructive/10`. Accent: `bg-electric-purple/90 text-white`.
- Status badges semantic (DRAFT slate / SUBMITTED amber / UNDER_REVIEW cyan / APPROVED emerald / REJECTED red) rendered as `glass-chip` + colored dot spans (not solid Badge components).

## Per-file changes (summary)
- utils.ts: STATUS_META / PRIORITY_META / CATEGORY_META badgeClass values now full `glass-chip` pill class strings (semantic text colors). No export/shape changes; apiFetch untouched.
- page-header.tsx: eyebrow `font-hud text-[11px] tracking-[0.3em] uppercase text-cyan-brand/80`, title `font-display font-bold text-2xl sm:text-3xl`, description `text-ivory/60`; new optional `framed?: boolean` prop wraps header in `.glass glass-sheen rounded-2xl` (used by overview only).
- login-screen.tsx: centered `.glass glass-sheen rounded-3xl p-8 max-w-md`, 2 ambient orbs + /images/region-campus.png at 20% opacity behind, no ButterflyMark glow, input `bg-white/[0.04] border-white/12 rounded-xl`, unlock button ivory rounded-full, demo notice `glass-chip`.
- admin-view.tsx: sidebar `.glass-deep` w-60 border-r white/8; nav items rounded-xl with electric-purple left accent bar on active (`bg-white/[0.08] text-ivory`), inactive `text-ivory/60 hover:bg-white/[0.04]`; bottom actions glass chips; mobile top bar + Sheet `glass-deep`, trigger glass-chip; footer softened.
- registration-detail-dialog.tsx: DialogContent `glass-deep rounded-2xl`; member rows glass chips; status/leader glass chips; review buttons per button rules (cyan/emerald outline, reject + delete danger rule); AlertDialog glass-deep.
- overview-tab.tsx: framed glass header; stat cards `.glass rounded-2xl p-5` with `glass-chip rounded-xl p-2.5` icon square, value font-display text-3xl, label font-hud text-[11px] tracking-widest text-ivory/55; LiveBadge softened (emerald dot, pulse-soft, no glow shadow); chart grid white/8, tooltip dark glass `#0c1020ee` border white/12 radius 12; announcements rows glass chips; recent table glass container + glass status chips; empty states glass.
- registrations-tab.tsx: glass table container, thead `bg-white/[0.03] text-ivory/60 font-hud uppercase text-[11px] tracking-wider`, rows `border-white/5 hover:bg-white/[0.03]`, cursor-pointer kept; filters glass inputs/select; Export CSV primary ivory; dropdown + AlertDialog glass-deep; empty states glass.
- teams-tab.tsx: team cards `.glass rounded-2xl p-4`; group count + status glass chips; empty state glass.
- tracks-tab.tsx: glass table, glass status chips with dots, glass-chip track marks, glass info note.
- schedule-tab.tsx: glass container, timeline items glass-chip rounded-xl, phase/status/TBA glass chips, glass info note.
- announcements-tab.tsx: form dialog glass-deep rounded-2xl, form controls `bg-white/[0.04] border-white/12 rounded-xl`, labels font-hud uppercase text-xs; list cards glass; category/priority glass chips; summary card glass; AlertDialog glass-deep; primary New announcement ivory.
- sponsors-tab.tsx: sponsor cards glass rounded-2xl p-5, glass-chip icon squares, glass chips for slots/placeholder/confirmed, glass info note.
- settings-tab.tsx: cards glass rounded-2xl, registration window box glass-chip, Open/Closed glass chips, danger button per rule, amber notice glass-chip, AlertDialog glass-deep.
- hooks.ts: untouched (logic + apiFetch unchanged, no styling).

## Verification
- `bunx eslint src/components/admin` — clean (exit 0, zero warnings/errors).
- `bunx tsc --noEmit` — zero errors under src/components/admin (only pre-existing errors in examples/ and skills/, out of scope).
- Dev server compiles; `GET /` returns 200 after a one-line fix below.

## Out-of-scope blocker fixed (flag to globals.css owner)
- `src/app/globals.css` (owned by the design-language agent) shipped with `.glass-panel { @apply glass; }` and `.hud-frame { @apply glass-deep; }`. Tailwind v4 cannot `@apply` custom plain-CSS classes, which threw `CssSyntaxError: Cannot apply unknown utility class 'glass'` and 500'd every route including the admin console. Minimal behavior-preserving fix applied: the two legacy aliases now carry the plain CSS bodies of `.glass` / `.glass-deep`. No other globals.css content touched.
