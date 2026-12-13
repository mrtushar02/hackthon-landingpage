"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { LazySection } from "./shared";
import { Hero } from "./sections/hero";
import { Marquee } from "./sections/marquee";
import { NavBar } from "./sections/nav";
import { ScrollProgress } from "./sections/scroll-progress";

function SectionFallback({ id, height }: { id?: string; height: number }) {
  return <div id={id} aria-hidden="true" className="scroll-mt-24" style={{ minHeight: height }} />;
}

const EventWhy = dynamic(
  () => import("./sections/event").then((m) => m.EventWhy),
  { ssr: false, loading: () => <SectionFallback id="event" height={740} /> }
);
const About = dynamic(
  () => import("./sections/about").then((m) => m.About),
  { ssr: false, loading: () => <SectionFallback id="about" height={720} /> }
);
const RunOfShow = dynamic(
  () => import("./sections/run-of-show").then((m) => m.RunOfShow),
  { ssr: false, loading: () => <SectionFallback id="schedule" height={2350} /> }
);
const Tracks = dynamic(
  () => import("./sections/tracks").then((m) => m.Tracks),
  { ssr: false, loading: () => <SectionFallback id="tracks" height={960} /> }
);
const Guidelines = dynamic(
  () => import("./sections/guidelines").then((m) => m.Guidelines),
  { ssr: false, loading: () => <SectionFallback id="guidelines" height={1120} /> }
);
const Prizes = dynamic(
  () => import("./sections/prizes").then((m) => m.Prizes),
  { ssr: false, loading: () => <SectionFallback id="prizes" height={1980} /> }
);
const Sponsors = dynamic(
  () => import("./sections/sponsors").then((m) => m.Sponsors),
  { ssr: false, loading: () => <SectionFallback id="sponsors" height={640} /> }
);
const Journey = dynamic(
  () => import("./sections/journey").then((m) => m.Journey),
  { ssr: false, loading: () => <SectionFallback id="world" height={660} /> }
);
const EndlessGallery = dynamic(
  () => import("./sections/endless-gallery").then((m) => m.EndlessGallery),
  { ssr: false, loading: () => <SectionFallback id="gallery" height={720} /> }
);
const Leadership = dynamic(
  () => import("./sections/leadership").then((m) => m.Leadership),
  { ssr: false, loading: () => <SectionFallback id="leadership" height={1150} /> }
);
const Team = dynamic(
  () => import("./sections/team").then((m) => m.Team),
  { ssr: false }
);
const Crews = dynamic(
  () => import("./sections/crew/crews").then((m) => m.Crews),
  { ssr: false, loading: () => <SectionFallback id="crews" height={960} /> }
);
const Giet = dynamic(
  () => import("./sections/giet").then((m) => m.Giet),
  { ssr: false, loading: () => <SectionFallback id="giet" height={640} /> }
);
const FinalCta = dynamic(
  () => import("./sections/final-cta").then((m) => m.FinalCta),
  { ssr: false, loading: () => <SectionFallback height={460} /> }
);
const SiteFooter = dynamic(
  () => import("./sections/footer").then((m) => m.SiteFooter),
  { ssr: false, loading: () => <SectionFallback height={760} /> }
);

/**
 * INNOVATEX 6.0 — public homepage.
 * Only above-the-fold Hero & Marquee hydrate on launch; all lower sections
 * load progressively via LazySection as the visitor scrolls down (or picks a
 * section in the nav bar), eliminating startup frame drops and scroll jitter.
 */
export function HomePage() {
  const [crewOpen, setCrewOpen] = useState(false);

  const handleMeetCrew = () => {
    if (!crewOpen) {
      setCrewOpen(true);
      return;
    }
    const target = document.getElementById("team");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip text-ivory">
      <ScrollProgress />
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Marquee />
        <LazySection id="event" minHeight={740}>
          <EventWhy />
        </LazySection>
        <LazySection id="about" minHeight={720}>
          <About />
        </LazySection>
        <LazySection id="schedule" minHeight={2350}>
          <RunOfShow />
        </LazySection>
        <LazySection id="tracks" minHeight={960}>
          <Tracks />
        </LazySection>
        <LazySection id="guidelines" minHeight={1120}>
          <Guidelines />
        </LazySection>
        <LazySection id="prizes" minHeight={1980}>
          <Prizes />
        </LazySection>
        <LazySection id="sponsors" minHeight={640}>
          <Sponsors />
        </LazySection>
        <LazySection id="world" minHeight={660}>
          <Journey />
        </LazySection>
        <LazySection id="gallery" minHeight={720}>
          <EndlessGallery />
        </LazySection>
        <LazySection id="leadership" minHeight={1150}>
          <Leadership />
        </LazySection>
        {crewOpen && <Team />}
        <LazySection id="crews" minHeight={760}>
          <Crews onMeetCrew={handleMeetCrew} />
        </LazySection>
        <LazySection id="giet" minHeight={580}>
          <Giet />
        </LazySection>
        <LazySection minHeight={400}>
          <FinalCta />
        </LazySection>
      </main>
      <LazySection id="contact" minHeight={600} rootMargin="650px 0px">
        <SiteFooter />
      </LazySection>
    </div>
  );
}
