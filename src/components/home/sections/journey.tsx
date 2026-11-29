"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Globe,
  Instagram,
  Linkedin,
  MapPin,
  Phone,
  PhoneCall,
  Rocket,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  aboutStats,
  aboutStory,
  contactChannels,
  coreTeam,
  journeyRegions,
  patrons,
  worldCounters,
  zonePins,
  type ContactChannel,
  type JourneyRegion,
  type ZonePin,
} from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { Counter } from "@/components/ui/counter";
import { Eyebrow, PillPrimary } from "@/components/home/shared";
import { cn } from "@/lib/utils";

/** Intro + four chapters + About Us + Contact = seven pinned panels. */
const TOTAL = journeyRegions.length + 3;
/** Crossfade width, expressed as a fraction of total scroll progress. */
const FADE = 0.07;
const INTRO_PIN_LABELS = ["01 · PURI", "02 · EKAMRA", "04 · GIET HQ"];

/** Crossfade opacity curve for one panel of the sticky scroll story. */
function usePanelOpacity(progress: MotionValue<number>, index: number) {
  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  return useTransform(
    progress,
    index === 0
      ? [0, end, Math.min(1, end + FADE)]
      : index === TOTAL - 1
        ? [Math.max(0, start - FADE), start, 1]
        : [Math.max(0, start - FADE), start, end, Math.min(1, end + FADE)],
    index === 0 ? [1, 1, 0] : index === TOTAL - 1 ? [0, 1, 1] : [0, 1, 1, 0]
  );
}

/** Removes a panel from the tab order and hit-testing once its fade reaches zero. */
function usePanelVisibility(opacity: MotionValue<number>) {
  return useTransform(opacity, (v) => (v <= 0.01 ? "hidden" : "visible"));
}

interface IntroPanelProps {
  progress: MotionValue<number>;
  active: boolean;
}

/** Lucide lookup for the Contact panel channel rows. */
const CONTACT_ICONS: Record<string, LucideIcon> = {
  phone: Phone,
  "phone-call": PhoneCall,
  instagram: Instagram,
  linkedin: Linkedin,
  globe: Globe,
  "map-pin": MapPin,
};

/** One compact contact row — an anchor when a href exists, plain tile otherwise. */
function ContactRow({ channel }: { channel: ContactChannel }) {
  const Icon = CONTACT_ICONS[channel.icon] ?? MapPin;
  const body = (
    <>
      <span
        aria-hidden
        className="glass-chip flex size-7 shrink-0 items-center justify-center rounded-lg"
        style={{ color: channel.accent }}
      >
        <Icon className="size-3.5" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block font-hud text-[8.5px] font-semibold uppercase tracking-[0.22em] text-ivory/45">
          {channel.label}
        </span>
        <span className="block truncate text-[11px] font-semibold text-ivory/90 sm:text-xs">
          {channel.value}
        </span>
      </span>
    </>
  );
  const cls =
    "glass flex items-center gap-2 rounded-2xl p-2 transition duration-300 hover:-translate-y-0.5";

  if (!channel.href) {
    return <div className={cls}>{body}</div>;
  }
  const external = channel.href.startsWith("http");
  return (
    <a
      href={channel.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={`${channel.label}: ${channel.value}`}
      className={cn(
        cls,
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50"
      )}
    >
      {body}
    </a>
  );
}

/** Panel 0 — "Odisha is your world" title card over the coastal artwork. */
function IntroPanel({ progress, active }: IntroPanelProps) {
  const opacity = usePanelOpacity(progress, 0);
  const visibility = usePanelVisibility(opacity);

  return (
    <motion.div
      aria-hidden={!active}
      style={{ opacity, visibility, zIndex: 1, pointerEvents: active ? "auto" : "none" }}
      className="absolute inset-0"
    >
      <img
        src="/images/region-coast.webp"
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35"
        draggable={false}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/40 to-midnight/70"
      />

      <div
        aria-hidden
        className="absolute right-10 top-24 hidden flex-col gap-2.5 lg:flex"
      >
        {INTRO_PIN_LABELS.map((pin) => (
          <span
            key={pin}
            className="glass-chip rounded-full px-3.5 py-1.5 font-hud text-[10px] font-semibold tracking-[0.3em] text-ivory/80"
          >
            {pin}
          </span>
        ))}
      </div>

      <div className="relative flex h-full items-center justify-center px-6">
        <div className="max-w-3xl text-center">
          <Eyebrow index="07" label="The Open World" />
          <h2 className="mt-5 font-display text-5xl font-black leading-[1.0] tracking-tight text-ivory sm:text-7xl">
            ODISHA IS YOUR
            <br />
            <span className="text-gradient-brand">WORLD.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-ivory/70">
            Ocean roads to ancient silhouettes — every stop ends at the heart of InnovateX.
          </p>
          <div className="mt-10 flex justify-center gap-10 sm:gap-14">
            {worldCounters.map((stat) => (
              <div key={stat.id}>
                <Counter
                  value={stat.value}
                  fontSize="clamp(2.4rem, 5vw, 3.1rem)"
                  fontWeight={800}
                  textColor="#f4f1ea"
                  duration={1}
                  stagger={0.07}
                  bounce={0.24}
                />
                <p className="mt-2 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/50">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** Second-to-last panel — "About Us": the community behind InnovateX. */
function AboutPanel({ progress, active }: IntroPanelProps) {
  const opacity = usePanelOpacity(progress, journeyRegions.length + 1);
  const visibility = usePanelVisibility(opacity);
  const builderCount = coreTeam.reduce((n, group) => n + group.members.length, 0);

  const pillars = [
    {
      icon: Wrench,
      title: "Build",
      line: "Ship a working prototype in one 30-hour push.",
      accent: "#ff9b58",
    },
    {
      icon: Users,
      title: "Mentor",
      line: "Industry mentors at every table, all weekend.",
      accent: "#7fd4e0",
    },
    {
      icon: Rocket,
      title: "Launch",
      line: "Demo live before judges and the campus crowd.",
      accent: "#e15aa8",
    },
  ];

  return (
    <motion.div
      aria-hidden={!active}
      style={{
        opacity,
        visibility,
        zIndex: journeyRegions.length + 2,
        pointerEvents: active ? "auto" : "none",
      }}
      className="absolute inset-0"
    >
      <img
        src="/images/about-odisha.webp"
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40"
        draggable={false}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/35 to-midnight/65"
      />

      <div className="relative flex h-full items-center justify-center px-4 sm:px-6">
        <div className="glass glass-sheen relative w-full max-w-3xl rounded-[2rem] p-6 pt-7 sm:p-10">
          <span
            aria-hidden
            className="num-outline absolute right-6 top-5 font-display text-5xl font-black opacity-70 sm:right-8 sm:top-6"
          >
            07
          </span>

          <div className="text-center">
            <span className="glass-chip inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
              <span aria-hidden className="size-1.5 rounded-full bg-gta-pink" />
              {aboutStory.chip}
            </span>
            <h3 className="mt-4 font-display text-3xl font-black leading-[1.02] tracking-tight text-ivory sm:text-5xl">
              BUILT BY THE
              <br />
              <span className="text-gradient-brand">COMMUNITY.</span>
            </h3>
            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-ivory/70 sm:mt-4 sm:text-base">
              {aboutStory.body}
            </p>
          </div>

          <div className="mt-6 flex justify-center gap-7 sm:mt-7 sm:gap-14">
            {aboutStats.map((stat) => (
              <div key={stat.id}>
                <Counter
                  value={stat.value}
                  suffix={stat.suffix}
                  fontSize="clamp(1.8rem, 4.5vw, 2.6rem)"
                  fontWeight={800}
                  textColor="#f4f1ea"
                  duration={1}
                  stagger={0.06}
                  bounce={0.22}
                />
                <p className="mt-1 font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/50">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* What the community does — three pillars */}
          <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-7 sm:gap-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="glass rounded-2xl p-3 text-left transition duration-300 hover:-translate-y-0.5 sm:p-4"
                >
                  <span
                    className="glass-chip flex size-8 items-center justify-center rounded-lg"
                    style={{ color: pillar.accent }}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <p className="mt-2.5 font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-ivory">
                    {pillar.title}
                  </p>
                  <p className="mt-1 hidden text-[11px] leading-relaxed text-ivory/55 sm:block">
                    {pillar.line}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-ivory/10 pt-4 text-center font-hud text-[9px] font-semibold uppercase tracking-[0.24em] text-ivory/45 sm:mt-6">
            <span>{builderCount} core organizers</span>
            <span aria-hidden className="text-ivory/25">·</span>
            <span>{patrons.length} faculty patrons</span>
            <span aria-hidden className="text-ivory/25">·</span>
            <span>GIET Baniatangi</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/** Final panel — "Contact": direct lines to the organizing desk. */
function ContactPanel({ progress, active }: IntroPanelProps) {
  const opacity = usePanelOpacity(progress, journeyRegions.length + 2);
  const visibility = usePanelVisibility(opacity);

  return (
    <motion.div
      aria-hidden={!active}
      style={{
        opacity,
        visibility,
        zIndex: journeyRegions.length + 3,
        pointerEvents: active ? "auto" : "none",
      }}
      className="absolute inset-0"
    >
      <img
        src="/images/map-bg.webp"
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35"
        draggable={false}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-midnight/60"
      />

      <div className="relative flex h-full items-center justify-center px-4 sm:px-6">
        <div className="glass glass-sheen w-full max-w-lg rounded-[2rem] p-5 sm:p-8">
          <div className="text-center">
            <span className="glass-chip inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/80">
              <span aria-hidden className="size-1.5 rounded-full bg-sunset-orange" />
              Contact
            </span>
            <h3 className="mt-5 font-display text-3xl font-black leading-[1.02] tracking-tight text-ivory sm:text-4xl">
              TALK TO THE <span className="text-gradient-brand">DESK.</span>
            </h3>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-6">
            {contactChannels.map((channel) => (
              <ContactRow key={channel.id} channel={channel} />
            ))}
          </div>

          <div className="mt-6 text-center">
            <PillPrimary onClick={() => navigate("register")} className="w-full sm:w-auto">
              Register your crew
            </PillPrimary>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface ChapterPanelProps {
  region: JourneyRegion;
  pin: ZonePin;
  index: number;
  progress: MotionValue<number>;
  active: boolean;
}

/** One full-screen chapter — parallax artwork, ken-burns zoom, glass info card. */
function ChapterPanel({ region, pin, index, progress, active }: ChapterPanelProps) {
  const reduce = useReducedMotion();
  const opacity = usePanelOpacity(progress, index);
  const visibility = usePanelVisibility(opacity);

  const start = index / TOTAL;
  const end = (index + 1) / TOTAL;
  const from = Math.max(0, start - FADE);
  const to = Math.min(1, end + FADE);

  const parallaxY = useTransform(
    progress,
    [from, to],
    reduce ? ["0%", "0%"] : ["-6%", "6%"]
  );
  const kenBurns = useTransform(
    progress,
    [from, to],
    reduce ? [1.15, 1.15] : [1.15, 1.22]
  );

  return (
    <motion.div
      aria-hidden={!active}
      style={{ opacity, visibility, zIndex: index + 1, pointerEvents: active ? "auto" : "none" }}
      className="absolute inset-0"
    >
      <motion.div className="absolute inset-0 will-change-transform" style={{ y: parallaxY }}>
        <motion.img
          src={region.image}
          alt={`${region.name} — cinematic view of chapter ${region.chapter} in Odisha`}
          className="h-full w-full object-cover will-change-transform"
          style={{ scale: kenBurns }}
          draggable={false}
        />
      </motion.div>

      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/15 to-midnight/55"
      />

      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto w-full max-w-6xl px-6 pb-16 sm:pb-24">
          <div className="glass glass-sheen max-w-md rounded-3xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="glass-chip rounded-full px-3 py-1 font-hud text-[10px] font-semibold tracking-[0.3em] text-cyan-brand">
                {pin.label}
              </span>
              <span className="font-hud text-[10px] font-semibold tracking-[0.3em] text-ivory/45">
                CHAPTER {region.chapter}
              </span>
            </div>
            <h3 className="mt-4 font-display text-3xl font-black tracking-tight text-ivory sm:text-4xl">
              {region.name}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ivory/70">
              {region.description}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * THE OPEN WORLD (07) — the GTA × Odisha scroll story. A ~700vh section
 * pins a full-screen viewport; scrolling cross-fades from the intro title
 * card through the four chapters (coast → Puri → Bhubaneswar → GIET
 * campus) and closes with About Us and Contact panels, with per-panel
 * parallax and a chapter progress rail.
 */
export function Journey() {
  const wrapRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(TOTAL - 1, Math.max(0, Math.floor(v * TOTAL))));
  });

  const scrollToPanel = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + ((i + 0.5) / TOTAL) * scrollable,
      behavior: "smooth",
    });
  };

  const railItems = [
    { id: "intro", label: "Introduction — Odisha is your world" },
    ...journeyRegions.map((region) => ({
      id: region.id,
      label: `Chapter ${region.chapter} — ${region.name}`,
    })),
    { id: "about", label: "About Us — the community behind InnovateX" },
    { id: "contact", label: "Contact — talk to the desk" },
  ];

  return (
    <section
      id="world"
      ref={wrapRef}
      aria-label="The open world — Odisha in four chapters, about InnovateX and contact"
      className="relative h-[700vh] bg-midnight"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <IntroPanel progress={scrollYProgress} active={active === 0} />
        {journeyRegions.map((region, i) => (
          <ChapterPanel
            key={region.id}
            region={region}
            pin={zonePins[i]}
            index={i + 1}
            progress={scrollYProgress}
            active={active === i + 1}
          />
        ))}
        <AboutPanel
          progress={scrollYProgress}
          active={active === journeyRegions.length + 1}
        />
        <ContactPanel
          progress={scrollYProgress}
          active={active === journeyRegions.length + 2}
        />

        {/* Chapter progress rail */}
        <div className="absolute right-4 top-1/2 z-30 -translate-y-1/2 sm:right-8">
          <div className="relative flex flex-col items-center gap-7">
            <span
              aria-hidden
              className="absolute bottom-1 left-1/2 top-1 w-px -translate-x-1/2 bg-ivory/15"
            />
            {railItems.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToPanel(i)}
                aria-label={item.label}
                aria-current={active === i ? "step" : undefined}
                className="group relative z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/60"
              >
                <span
                  aria-hidden
                  className={cn(
                    "block rounded-full transition-all duration-500",
                    active === i
                      ? "size-3 bg-ivory"
                      : "size-2 bg-ivory/30 group-hover:bg-ivory/70"
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
