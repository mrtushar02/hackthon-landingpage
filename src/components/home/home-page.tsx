"use client";
import { useEffect, useState } from 'react';

import { About } from "./sections/about";
import { EventWhy } from "./sections/event";
import { EndlessGallery } from "./sections/endless-gallery";
import { FinalCta } from "./sections/final-cta";
import { SiteFooter } from "./sections/footer";
import { Guidelines } from "./sections/guidelines";
import { Giet } from "./sections/giet";
import { Hero } from "./sections/hero";
import { Journey } from "./sections/journey";
import { LiveAnnouncements } from "./sections/live-announcements";
import { Marquee } from "./sections/marquee";
import { NavBar } from "./sections/nav";
import { Prizes } from "./sections/prizes";
import { RunOfShow } from "./sections/run-of-show";
import { ScrollProgress } from "./sections/scroll-progress";
import { Sponsors } from "./sections/sponsors";
import { Team } from "./sections/team";
import { Crews } from "./sections/crew/crews";
import { Tracks } from "./sections/tracks";

/**
 * INNOVATEX 6.0 — public homepage.
 * GTA6 Vice-sunset identity in pure liquid glass: cinematic hero with the
 * shatter-glass INNOVATEX 6.0 headline, sunset marquee, numbered story
 * chapters (01–10) with 3D scroll-driven motion, the open world (with
 * About Us + Contact panels) and the endless gallery landing after the
 * partners, followed by crew, home base and final CTA.
 */
export function HomePage() {
  const [crewOpen,setCrewOpen]=useState(false);
  const [crewVisit,setCrewVisit]=useState(0);
  useEffect(()=>{
    if(!crewOpen)return;
    const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const section=document.getElementById('team');
      section?.scrollIntoView({behavior:'instant',block:'start'});
      section?.focus({preventScroll:true});
    }));
    return ()=>cancelAnimationFrame(frame);
  },[crewOpen,crewVisit]);
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip text-ivory">
      <ScrollProgress />
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Marquee />
        <LiveAnnouncements />
        <EventWhy />
        <About />
        <RunOfShow />
        <Tracks />
        <Guidelines />
        <Prizes />
        <Sponsors />
        <Journey />
        <EndlessGallery />
        {crewOpen && <Team />}
        <Crews onMeetCrew={()=>{setCrewOpen(true);setCrewVisit(value=>value+1);}} />
        <Giet />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
