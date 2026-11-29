"use client";

import { Announcements } from "./sections/announcements";
import { EventWhy } from "./sections/event";
import { FinalCta } from "./sections/final-cta";
import { SiteFooter } from "./sections/footer";
import { Guidelines } from "./sections/guidelines";
import { Heritage } from "./sections/odisha";
import { Hero } from "./sections/hero";
import { Journey } from "./sections/journey";
import { NavBar } from "./sections/nav";
import { Prizes } from "./sections/prizes";
import { Schedule } from "./sections/schedule";
import { ScrollProgress } from "./sections/scroll-progress";
import { Sponsors } from "./sections/sponsors";
import { Team } from "./sections/team";
import { Tracks } from "./sections/tracks";

/**
 * INNOVATEX 6.0 — public homepage.
 * A GTA-VI × Odisha cinematic identity rendered in pure liquid glass:
 * floating glass nav, parallax hero, sticky scroll-journey across four
 * chapters of Odisha, and data-driven event chapters ending in a
 * cinematic final CTA above a deep navy glass footer.
 */
export function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-midnight text-ivory">
      <ScrollProgress />
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Journey />
        <EventWhy />
        <Announcements />
        <Tracks />
        <Schedule />
        <Prizes />
        <Guidelines />
        <Heritage />
        <Sponsors />
        <Team />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
