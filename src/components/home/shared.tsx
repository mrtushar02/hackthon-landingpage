"use client";

import {
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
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

/**
 * Numbered eyebrow — "01 / THE EXPERIENCE" — reference-site style:
 * index in sunset pink, label in tracked-out HUD caps.
 */
export function Eyebrow({
  index,
  label,
  className,
}: {
  index?: string;
  label: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "font-hud text-[11px] font-semibold uppercase tracking-[0.42em] text-ivory/50",
        className
      )}
    >
      {index ? (
        <>
          <span className="text-gta-pink">{index}</span>
          <span className="mx-2 text-ivory/30">/</span>
        </>
      ) : null}
      {label}
    </p>
  );
}

/** Scroll-linked vertical parallax wrapper (±amp px across the viewport). */
export function Parallax({
  children,
  amp = 60,
  className,
}: {
  children: ReactNode;
  amp?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-amp, amp]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

/**
 * Liquid-glass 3D tilt card — pointer-driven rotateX/rotateY with a soft
 * spring reset. Disabled for touch and reduced-motion users.
 */
export function TiltCard({
  children,
  className,
  max = 7,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });

  const onMove = (e: ReactPointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * max * 2);
    rx.set(-py * max * 2);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div className="card-3d h-full" onPointerMove={onMove} onPointerLeave={reset}>
      <motion.div
        ref={ref}
        className={cn("card-3d-inner h-full", className)}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll choreography (v3 — cinematic directional motion)             */
/* ------------------------------------------------------------------ */

/**
 * Directional scroll entrance — cards glide in from the left or right
 * with a cinematic drift, soft scale and settle. Compositor-only
 * properties (transform + opacity) so it never blocks the main thread.
 */
export function SlideIn({
  children,
  direction = "left",
  delay = 0,
  distance = 84,
  tilt = 0,
  className,
  once = true,
}: {
  children: ReactNode;
  direction?: "left" | "right" | "up";
  delay?: number;
  distance?: number;
  tilt?: number;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  const initial =
    direction === "up"
      ? { opacity: 0, y: distance, scale: 0.965, rotateX: 16 }
      : {
          opacity: 0,
          x: direction === "left" ? -distance : distance,
          rotate: tilt,
          scale: 0.96,
        };

  const target =
    direction === "up"
      ? { opacity: 1, y: 0, scale: 1, rotateX: 0 }
      : { opacity: 1, x: 0, rotate: 0, scale: 1 };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={target}
      viewport={{ once, margin: "-60px 0px -60px 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      style={{ transformPerspective: 1100 }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reveal3D — perspective flip-up reveal for hero cards. Content settles
 * out of a tilted plane (rotateX + scale + rise) as it enters the
 * viewport — the GTA6 menu-card feel. Plays once, respects reduced motion.
 */
export function Reveal3D({
  children,
  className,
  delay = 0,
  tilt = 22,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  tilt?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 56, rotateX: -tilt, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, margin: "-70px 0px -70px 0px" }}
      transition={{ duration: 0.95, delay, ease: EASE }}
      style={{ transformPerspective: 1100, transformOrigin: "50% 100%" }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Full-bleed parallax section backdrop — a suitable photograph drifts
 * behind the content under layered midnight scrims. Pure transform motion.
 */
export function SectionBackdrop({
  src,
  opacity = 0.3,
  amp = 70,
  tint = "from-midnight via-midnight/55 to-midnight",
}: {
  src: string;
  opacity?: number;
  amp?: number;
  tint?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-9%", "9%"]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="absolute -inset-y-[12%] inset-x-0 will-change-transform" style={{ y }}>
        { }
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          className="h-full w-full scale-110 object-cover"
          style={{ opacity }}
        />
      </motion.div>
      <div className={cn("absolute inset-0 bg-gradient-to-b", tint)} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(120% 90% at 50% 25%, transparent 45%, rgba(7,8,17,0.72) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Scroll-drawn vertical line for the run-of-show timeline — height grows
 * with scroll progress through the section.
 */
export function useScrollDrawn(ref: RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0, 1]);
  return scaleY;
}

/** Primary pill CTA — solid ivory. */
export function PillPrimary({
  children,
  onClick,
  href,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-midnight transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory",
    className
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/** Glass pill CTA — frosted, liquid sheen on hover. */
export function PillGlass({
  children,
  onClick,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "glass-chip inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50",
        className
      )}
    >
      {children}
    </button>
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
