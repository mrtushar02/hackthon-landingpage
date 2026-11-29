"use client";

import { Announcements } from "./sections/announcements";
import { EventWhy } from "./sections/event";
import { FinalCta } from "./sections/final-cta";
import { SiteFooter } from "./sections/footer";
import { Giet } from "./sections/giet";
import { Hero } from "./sections/hero";
import { Journey } from "./sections/journey";
import { MapSection } from "./sections/map";
import { Marquee } from "./sections/marquee";
import { NavBar } from "./sections/nav";
import { Prizes } from "./sections/prizes";
import { Schedule } from "./sections/schedule";
import { ScrollProgress } from "./sections/scroll-progress";
import { Sponsors } from "./sections/sponsors";
import { Team } from "./sections/team";
import { Tracks } from "./sections/tracks";

/**
 * INNOVATEX 6.0 — public homepage.
 * GTA6 Vice-sunset identity in pure liquid glass: cinematic hero (untouched),
 * sunset marquee, numbered story chapters (01–10) with scroll-driven motion,
 * 3D tilt glass cards, and a minimal reference-style footer.
 */
export function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-midnight text-ivory">
      <ScrollProgress />
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Marquee />
        <EventWhy />
        <Journey />
        <MapSection />
        <Tracks />
        <Announcements />
        <Prizes />
        <Schedule />
        <Sponsors />
        <Team />
        <Giet />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
