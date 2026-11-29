"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Github, Instagram, Twitter, Youtube, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

/** Subtle fade + translate reveal on scroll (plays once, respects reduced motion). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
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
      viewport={{ once: true, margin: "-60px 0px -60px 0px" }}
      transition={{ duration: 0.65, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Section heading block: HUD pill label + display heading + optional description. */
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
        className="mt-5 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ivory sm:text-4xl lg:text-5xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-ivory/70 sm:text-lg">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}

/** Append an alpha suffix to a 6-digit hex color (e.g. "#f044a8" + "40"). */
export function withAlpha(hex: string, alpha: string) {
  return hex.startsWith("#") && hex.length === 7 ? `${hex}${alpha}` : hex;
}

/** Gradient text style driven by a card's accent color. */
export function gradientText(accent: string, from = "#ffffff"): CSSProperties {
  return {
    backgroundImage: `linear-gradient(135deg, ${from} 0%, ${accent} 75%)`,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
  };
}

/** Exposes --accent so Tailwind arbitrary values (var(--accent)) can drive per-card glow. */
export function accentVar(accent: string): CSSProperties {
  return { "--accent": accent } as CSSProperties;
}

/** Title-case a tagline such as "THE NEXT FRONTIER" -> "The Next Frontier". */
export function toTitleCase(value: string) {
  return value
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Icon-only social buttons with placeholder handling (no href → hash router safe). */
export function SocialButtons({ className, size = "md" }: { className?: string; size?: "sm" | "md" }) {
  return (
    <ul className={cn("flex items-center gap-2", className)} aria-label="Social channels">
      {SOCIAL_LINKS.map(({ label, icon: Icon }) => (
        <li key={label}>
          <button
            type="button"
            aria-label={`${label} — link coming soon`}
            onClick={() => notifySocial(label)}
            className={cn(
              "inline-flex items-center justify-center rounded-xl border border-ivory/12 bg-ivory/5 text-ivory/70 transition hover:border-neon-pink/50 hover:bg-neon-pink/10 hover:text-neon-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60",
              size === "sm" ? "size-10" : "size-11"
            )}
          >
            <Icon className={size === "sm" ? "size-4" : "size-5"} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
