"use client";

import type { ReactNode } from "react";
import { CalendarDays, Gamepad2, Lightbulb, MapPin, Users, type LucideIcon } from "lucide-react";
import { eventConfig } from "@/lib/content/event-data";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader, SocialButtons } from "../shared";

const EXPERIENCE_TAGS = [
  "Playable Odisha map",
  "Coastal GT drive",
  "Mentor office hours",
  "Live demo stage",
];

const CAMPUS_FEATURES: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Innovation culture",
    description: "Student clubs, faculty mentors and a campus that treats building as a habit.",
    icon: Lightbulb,
  },
  {
    title: "Campus activities",
    description: "Workshops, games and showcase moments between the hacking blocks.",
    icon: CalendarDays,
  },
  {
    title: "Student community",
    description: "Teams from across departments and colleges, gathered in one arena.",
    icon: Users,
  },
];

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-24 py-20 sm:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-[-12%] top-[8%] h-[50vh] w-[50vw] rounded-full bg-electric-purple/15 blur-[160px]" />
        <div className="absolute bottom-[4%] left-[-12%] h-[40vh] w-[40vw] rounded-full bg-neon-pink/10 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          align="left"
          id="about-title"
          pill="ABOUT THE EVENT"
          title={
            <>
              The Story Behind <span className="text-gradient-brand">{eventConfig.name}</span>
            </>
          }
          description="Why we build a world before we build a hackathon."
        />

        {/* Row 1 — #1 Information */}
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <ImageFrame
              src="/images/about-tech.png"
              alt="Builders collaborating on a prototype at an INNOVATEX build table"
              tone="purple"
              caption="Build Halls · Hack Mode"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <NumberedBlock number="#1" label="Information" heading={`About ${eventConfig.name}`}>
              <p>{eventConfig.longDescription}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <InfoTile icon={Gamepad2} label="Format" value={eventConfig.mode} />
                <InfoTile icon={MapPin} label="Venue" value={eventConfig.venue} />
              </div>
            </NumberedBlock>
          </Reveal>
        </div>

        {/* Row 2 — #2 The Experience (reversed) */}
        <div className="mt-20 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal delay={0.1} className="order-2 lg:order-1">
            <NumberedBlock number="#2" label="The Experience" heading="Step Into the Open World">
              <p>
                INNOVATEX 6.0 turns the event into a place you can explore. Cruise the Coastal
                Highway, discover Odisha&apos;s landmarks and arrive at the GIET campus — then step
                out of the browser and into the arena to build.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Experience highlights">
                {EXPERIENCE_TAGS.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-ivory/15 bg-ivory/5 px-3 py-1.5 font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/75"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
              <SupportBlock />
            </NumberedBlock>
          </Reveal>
          <Reveal className="order-1 lg:order-2">
            <ImageFrame
              src="/images/about-odisha.png"
              alt="The Odisha coastline at sunset — the inspiration for the open-world map"
              tone="pink"
              caption="Odisha · The Next Frontier"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ GIET ------------------------------ */

export function College() {
  return (
    <section
      id="college"
      aria-labelledby="college-title"
      className="relative scroll-mt-24 border-y border-ivory/5 bg-navy/25 py-20 sm:py-28"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-ivory/10 vignette">
            <img
              src="/images/giet-campus.png"
              alt="GIET campus in Odisha, host of INNOVATEX 6.0"
              loading="lazy"
              className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/45 to-midnight/10" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
              <span className="section-pill">Host Campus</span>
              <h2
                id="college-title"
                className="mt-4 font-display text-4xl font-black tracking-tight text-ivory sm:text-5xl lg:text-6xl"
              >
                Hosted at <span className="text-gradient-brand">GIET</span>
              </h2>
              <p className="mt-3 max-w-2xl text-base text-ivory/80 sm:text-lg">
                {eventConfig.venue} — {eventConfig.organizerLine}.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-5 lg:gap-12">
          <Reveal className="lg:col-span-2">
            <p className="text-lg leading-relaxed text-ivory/75">
              INNOVATEX 6.0 takes over the GIET campus for a weekend of building. Lecture halls
              become build halls, the quad turns into the demo arena and the whole campus becomes
              home base for teams, mentors and judges.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ivory/60">
              Bring your laptop, your crew and your idea — everything else is on campus.
            </p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3">
            {CAMPUS_FEATURES.map((feature, i) => (
              <Reveal key={feature.title} delay={i * 0.08}>
                <FeatureCard {...feature} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------- Sub-components --------------------------- */

function NumberedBlock({
  number,
  label,
  heading,
  children,
}: {
  number: string;
  label: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="text-gradient-brand font-display text-5xl font-black italic sm:text-6xl">
          {number}
        </span>
        <span className="font-hud text-sm uppercase tracking-[0.3em] text-ivory/55">{label}</span>
      </div>
      <h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ivory sm:text-4xl">
        {heading}
      </h3>
      <div className="mt-5 space-y-4 text-base leading-relaxed text-ivory/75">{children}</div>
    </div>
  );
}

function InfoTile({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-ivory/10 bg-navy/60 p-4">
      <div className="flex items-center gap-2 font-hud text-[10px] uppercase tracking-[0.3em] text-cyan-brand">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </div>
      <p className="mt-2 text-sm font-medium text-ivory">{value}</p>
    </div>
  );
}

function ImageFrame({
  src,
  alt,
  tone,
  caption,
}: {
  src: string;
  alt: string;
  tone: "purple" | "pink";
  caption: string;
}) {
  return (
    <figure className="relative">
      <div
        aria-hidden
        className={cn(
          "absolute -inset-3 rounded-[2rem] blur-2xl",
          tone === "purple" ? "bg-electric-purple/35" : "bg-neon-pink/30"
        )}
      />
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border",
          tone === "purple"
            ? "border-electric-purple/40 shadow-[0_0_60px_-15px_rgba(146,61,242,0.7)]"
            : "border-neon-pink/40 shadow-[0_0_60px_-15px_rgba(240,68,168,0.6)]"
        )}
      >
        <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight/70 via-transparent to-transparent" />
        <figcaption className="glass-chip absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-hud text-[11px] uppercase tracking-[0.25em] text-cyan-brand">
          <span className="size-1.5 animate-pulse rounded-full bg-cyan-brand" aria-hidden />
          {caption}
        </figcaption>
      </div>
      <span
        aria-hidden
        className="absolute -left-2 -top-2 size-6 rounded-tl-lg border-l-2 border-t-2 border-ivory/40"
      />
      <span
        aria-hidden
        className="absolute -bottom-2 -right-2 size-6 rounded-br-lg border-b-2 border-r-2 border-ivory/40"
      />
    </figure>
  );
}

function SupportBlock() {
  return (
    <div className="rounded-2xl border border-ivory/10 bg-navy/60 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-hud text-[11px] uppercase tracking-[0.3em] text-cyan-brand">
            Support / Contact
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ivory/70">
            Questions about the event? Reach the organizing desk at {eventConfig.venue} or chat
            with Nova, our AI concierge.
          </p>
        </div>
        <SocialButtons />
      </div>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <article className="group h-full rounded-2xl border border-ivory/10 bg-navy/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-electric-purple/50 hover:shadow-[0_0_50px_-15px_rgba(146,61,242,0.6)]">
      <span className="flex size-11 items-center justify-center rounded-xl border border-electric-purple/40 bg-electric-purple/10 text-[#c9a2ff] shadow-[0_0_0_rgba(146,61,242,0)] transition group-hover:shadow-[0_0_28px_rgba(146,61,242,0.45)]">
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight text-ivory">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ivory/65">{description}</p>
    </article>
  );
}
