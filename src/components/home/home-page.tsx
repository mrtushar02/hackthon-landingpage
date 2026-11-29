"use client";

import { Announcements } from "./sections/announcements";
import { About, College } from "./sections/about";
import { SiteFooter } from "./sections/footer";
import { Highlights } from "./sections/highlights";
import { Hero } from "./sections/hero";
import { NavBar } from "./sections/nav";
import { Odisha } from "./sections/odisha";
import { Prizes } from "./sections/prizes";
import { Schedule } from "./sections/schedule";
import { Sponsors } from "./sections/sponsors";
import { Team } from "./sections/team";
import { Tracks } from "./sections/tracks";
import { Welcome } from "./sections/welcome";

/**
 * INNOVATEX 6.0 — public homepage.
 * Cinematic long-form landing page: floating glass nav, hero composition,
 * data-driven event sections and a premium dark footer.
 */
export function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-midnight text-ivory">
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Welcome />
        <Highlights />
        <Announcements />
        <About />
        <College />
        <Odisha />
        <Tracks />
        <Schedule />
        <Prizes />
        <Sponsors />
        <Team />
      </main>
      <SiteFooter />
    </div>
  );
}
