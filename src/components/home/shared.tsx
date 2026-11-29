"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Github, Instagram, Twitter, Youtube, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/** Shared cinematic easing for all homepage motion. */
export const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

/* ------------------------------------------------------------------ */
/* Social                                                              */
/* ------------------------------------------------------------------ */

export interface SocialLink {
  label: string;
  icon: LucideIcon;
}

/** Official social channels — URLs are published by the organizers later. */
export const SOCIAL_LINKS: SocialLink[] = [
  { label: "Instagram", icon: Instagram },
  { label: "X / Twitter", icon: Twitter },
  { label: "YouTube", icon: Youtube },
  { label: "GitHub", icon: Github },
];

export function notifySocial(label: string) {
  toast(`${label} links go live soon.`, {
    description: "Follow the event desk for the official handles.",
  });
}

/** Icon-only social buttons with placeholder handling (no href → hash router safe). */
export function SocialButtons({ className }: { className?: string }) {
  return (
    <ul className={cn("flex items-center gap-2.5", className)} aria-label="Social channels">
      {SOCIAL_LINKS.map(({ label, icon: Icon }) => (
        <li key={label}>
          <button
            type="button"
            aria-label={`${label} — link coming soon`}
            onClick={() => notifySocial(label)}
            className="inline-flex size-11 items-center justify-center rounded-full text-ivory/65 transition duration-300 hover:border-neon-pink/45 hover:bg-neon-pink/10 hover:text-neon-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
          >
            <Icon className="size-[18px]" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation helper                                                   */
/* ------------------------------------------------------------------ */

/**
 * Smoothly scroll to an in-page section by id.
 * Uses scrollIntoView (never the location hash) so the hash router is untouched.
 * Sections carry `scroll-mt-24` to offset the fixed navigation bar.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ------------------------------------------------------------------ */
/* Motion primitives                                                   */
/* ------------------------------------------------------------------ */

/** Subtle fade + translate reveal on scroll (plays once, respects reduced motion). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px 0px -80px 0px" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Section heading block: HUD eyebrow pill + display heading + one muted sentence. */
export function SectionHeader({
  id,
  pill,
  title,
  description,
  align = "center",
  className,
}: {
  id?: string;
  pill: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      <span className="section-pill">{pill}</span>
      <h2
        id={id}
        className="mt-6 font-display text-4xl font-black leading-[1.04] tracking-tight text-ivory sm:text-5xl lg:text-6xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ivory/65 sm:text-lg">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}

/** Full-width section wrapper with the shared container rhythm. */
export function Section({
  id,
  className,
  children,
  labelledBy,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("relative scroll-mt-24 px-6 py-24 sm:py-32", className)}
    >
      {children}
    </section>
  );
}

/** Standard max-width container used by every section. */
export function SectionContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("relative mx-auto w-full max-w-6xl", className)}>{children}</div>;
}

/** Category chip with a small colored dot — used by announcements / prizes / sponsors. */
export function CategoryChip({
  label,
  color,
  className,
}: {
  label: string;
  color: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "glass-chip inline-flex items-center gap-2 rounded-full px-3 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/75",
        className
      )}
    >
      <span
        aria-hidden
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}
