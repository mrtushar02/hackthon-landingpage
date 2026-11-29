# R5-a — Homepage PURE LIQUID GLASS redesign (GTA-VI × Odisha cinematic)

Task ID: R5-a
Scope: `src/components/home/**` full rewrite + value-level edits in `src/lib/content/event-data.ts`. Did NOT touch globals.css, shell.tsx, router.ts, world/*, registration/*, participant/*, admin/*, api routes, or existing event-data interfaces.

## What the new homepage is
Cinematic long-form landing page in pure glassmorphism (no neon): floating glass nav, parallax Ken-Burns hero, a ~420vh sticky scroll-journey through four Odisha chapters (coast → Puri → Bhubaneswar → GIET campus) with cross-fades + per-panel parallax + chapter rail, then bento event grid, live announcements (API + dialog), tracks with accordions, timeline, 6 award cards, guidelines strip, heritage snap gallery, sponsors, team, parallax final CTA, deep-navy glass footer. Fixed 2px scroll-progress hairline (pink→purple→blue, no glow). PNG character removed from hero; filler pills/labels removed.

## Files created (src/components/home/)
- `sections/scroll-progress.tsx` — fixed top hairline (useScroll + useSpring scaleX)
- `sections/journey.tsx` — sticky scroll story (id="world"), useScroll/useTransform cross-fades, aria-hidden + pointer-events management per active chapter, clickable chapter rail
- `sections/event.tsx` — "Beyond a hackathon" bento (welcomeCards, 4/2 col spans alternating)
- `sections/guidelines.tsx` — spirit-of-the-event strip (4 compact glass rows)
- `sections/final-cta.tsx` — parallax campus panel + dual CTA

## Files rewritten (src/components/home/)
- `home-page.tsx` (named `HomePage`, composition + `overflow-x-clip` root for orb bleed), `shared.tsx` (Reveal margin -80px / y 24, SectionHeader font-black text-4xl→6xl, Section/SectionContainer/CategoryChip helpers, social + scrollToSection), `sections/nav.tsx` (floating glass-chip bar, glass-deep after scrollY>40, mobile glass-deep sheet), `sections/hero.tsx` (bg parallax 20% + scale 1→1.08, script accent, ivory CTA buttons, scroll cue, EXPLORE glass mini-panel), `sections/announcements.tsx` (GET /api/announcements → published filter → fallback demoAnnouncements; featured wide card + 3 compact rows; whole card is a Dialog trigger), `sections/tracks.tsx` (6 cards, animated problem-statement accordions, register CTA), `sections/schedule.tsx` (horizontal desktop / vertical mobile rail, TBA chips, organizer note), `sections/prizes.tsx` (6 award cards; winner `md:col-span-2 lg:col-span-2`; balanced by a register CTA tile; "Announced at the event"), `sections/odisha.tsx` (snap-x gallery, glass caption bars, prev/next buttons, Dialog), `sections/sponsors.tsx`, `sections/team.tsx` (ButterflyMark avatars, "To be announced"), `sections/footer.tsx` (mt-auto sticky footer, safe-area inset, Terms/Privacy → sonner toast).

## Files deleted
- `sections/about.tsx`, `sections/highlights.tsx`, `sections/welcome.tsx` (replaced by event.tsx bento + removed filler copy)

## event-data.ts changes (IMPORTANT for other agents)
- **Prize ids changed**: `p1/p2/p3` → `winner`, `first-runners-up`, `best-design`, `most-innovative`, `peoples-choice`, `dark-horse` (same `Prize` interface; all `amount: null` → UI renders "Announced at the event"). Nothing in the codebase referenced the old ids (verified by grep), but if the admin/registration agents seed prize-dependent data, use the new ids.
- **Additive exports (no existing export/interface changed)**: `journeyRegions: JourneyRegion[]` (4 chapters with images for the scroll story) and `guidelines: Guideline[]` (4 spirit-of-the-event items), plus interfaces `JourneyRegion`, `Guideline`.
- Track ids untouched (`ai-ml`, `web-platforms`, `health-tech`, `sustainability`, `fintech`, `open-innovation`).

## Verification
- `bunx eslint src/components/home` — 0 problems.
- `bunx tsc --noEmit | grep src/components/home` — empty. Only pre-existing errors in `examples/` + `skills/` remain (out of scope).
- Browser-verified via agent-browser at 1440×900 and 390×844: all 8 section ids present; 0 broken images after lazy-load; journey rail chapters track scroll exactly (45% → Ch.02, 85% → Ch.04 campus CTA); announcements dialog (live API data) + Escape close; tracks accordion; heritage dialog; winner card spans 2 cols; nav smooth-scroll; mobile sheet (6 links); no horizontal overflow; sticky works under `overflow-x-clip`.
- Note: I restarted the sandbox dev server via the sanctioned `nohup bash .zscripts/dev.sh` after finding it dead (port 3000 not listening).

## Notes for other agents
- **Shell owner (nova-concierge.tsx)**: `NovaConcierge` causes a React hydration mismatch on first client render ("server rendered HTML didn't match the client" — a Suspense boundary vs the floating button). Page recovers but it is the only console error on the homepage; out of my scope to fix.
- **globals.css owner**: the `@apply glass` CSS error that 500'd all routes mid-session was fixed by R5-c (plain CSS bodies in the legacy aliases) — keep those alias bodies in sync with `.glass` / `.glass-deep` if the values change again.
- Homepage never touches the hash router for section navigation (scrollIntoView only), so deep links like `#/register` keep working from every CTA.
