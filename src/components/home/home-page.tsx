"use client";

import { EventWhy } from "./sections/event";
import { FinalCta } from "./sections/final-cta";
import { SiteFooter } from "./sections/footer";
import { Guidelines } from "./sections/guidelines";
import { Giet } from "./sections/giet";
import { Hero } from "./sections/hero";
import { Journey } from "./sections/journey";
import { Marquee } from "./sections/marquee";
import { NavBar } from "./sections/nav";
import { Prizes } from "./sections/prizes";
import { RunOfShow } from "./sections/run-of-show";
import { ScrollProgress } from "./sections/scroll-progress";
import { Sponsors } from "./sections/sponsors";
import { Team } from "./sections/team";
import { Tracks } from "./sections/tracks";

/**
 * INNOVATEX 6.0 — public homepage.
 * GTA6 Vice-sunset identity in pure liquid glass: cinematic hero (untouched),
 * sunset marquee, numbered story chapters (01–09) with scroll-driven motion,
 * rolling Counter stats, run-of-show timeline and the guidelines playbook.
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
        <RunOfShow />
        <Tracks />
        <Guidelines />
        <Prizes />
        <Sponsors />
        <Team />
        <Giet />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
