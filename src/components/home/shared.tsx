"use client";

import {
  useEffect,
  useRef,
  useState,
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
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ix-prepare-section", { detail: { id } }));
  }
  window.requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* ------------------------------------------------------------------ */
/* Motion primitives                                                   */
/* ------------------------------------------------------------------ */

/** Subtle fade + translate reveal on scroll (plays once, respects reduced motion). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 10,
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
      viewport={{ once: true, margin: "320px 0px 320px 0px" }}
      transition={{ duration: 0.24, delay: Math.min(delay, 0.04), ease: EASE }}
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
      className={cn("relative scroll-mt-24 px-6 py-16 sm:py-20 lg:py-24", className)}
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
        style={{ rotateX: rx, rotateY: ry }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll choreography (v3 — instant-glass 2D motion)                  */
/* ------------------------------------------------------------------ */

/**
 * Directional & depth scroll-triggered entrance container.
 * Uses pure GPU transform choreography (left / right / back / up) without
 * hiding cards at `opacity: 0`, so `backdrop-filter` liquid glass remains
 * composited from the very first visible frame with zero late pop-in.
 */
export function SlideIn({
  children,
  direction = "up",
  delay = 0,
  distance = 68,
  tilt = 0,
  className,
  once = true,
}: {
  children: ReactNode;
  direction?: "left" | "right" | "up" | "back";
  delay?: number;
  distance?: number;
  tilt?: number;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  const d = Math.min(Math.max(distance, 24), 92);

  const initial =
    direction === "left"
      ? {
          x: -d,
          y: 12,
          scale: 0.92,
          rotateZ: tilt || -1.4,
          rotateY: 6,
          transformPerspective: 1100,
        }
      : direction === "right"
        ? {
            x: d,
            y: 12,
            scale: 0.92,
            rotateZ: tilt || 1.4,
            rotateY: -6,
            transformPerspective: 1100,
          }
        : direction === "back"
          ? {
              x: 0,
              y: 28,
              scale: 0.82,
              rotateZ: 0,
              rotateX: 10,
              rotateY: 0,
              transformPerspective: 1000,
            }
          : {
              x: 0,
              y: Math.min(d, 44),
              scale: 0.94,
              rotateZ: 0,
              rotateX: 4,
              rotateY: 0,
              transformPerspective: 1050,
            };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{
        x: 0,
        y: 0,
        scale: 1,
        rotateZ: 0,
        rotateX: 0,
        rotateY: 0,
      }}
      viewport={{ once, amount: 0.08 }}
      transition={{
        type: "spring",
        stiffness: 115,
        damping: 20,
        mass: 0.88,
        delay: Math.min(delay, 0.28),
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D depth emergence wrapper — rises forward out of the background Z-plane
 * without dropping opacity to zero, keeping child liquid glass crisp on scroll.
 */
export function Reveal3D({
  children,
  className,
  delay = 0,
  tilt = 7,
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
      initial={{
        scale: 0.88,
        y: 28,
        rotateX: tilt,
        transformPerspective: 1200,
      }}
      whileInView={{
        scale: 1,
        y: 0,
        rotateX: 0,
      }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{
        type: "spring",
        stiffness: 105,
        damping: 20,
        mass: 0.92,
        delay: Math.min(delay, 0.24),
      }}
    >
      {children}
    </motion.div>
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

/**
 * Scroll-gated below-the-fold wrapper.
 * Renders a lightweight semantic placeholder with reserved `minHeight` at launch
 * and mounts heavy section JS/glass/media only as the user scrolls within
 * `rootMargin` (or triggers an explicit navbar jump to `id`).
 */
export function LazySection({
  id,
  minHeight = 640,
  rootMargin = "220px 0px",
  children,
}: {
  id?: string;
  minHeight?: number;
  rootMargin?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin }
    );
    observer.observe(node);

    const onPrepare = (event: Event) => {
      const targetId = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (!targetId || targetId === id) {
        setVisible(true);
        observer.disconnect();
      }
    };
    window.addEventListener("ix-prepare-section", onPrepare);

    return () => {
      observer.disconnect();
      window.removeEventListener("ix-prepare-section", onPrepare);
    };
  }, [id, rootMargin, visible]);

  if (visible) return <>{children}</>;

  return (
    <div
      ref={ref}
      id={id}
      aria-hidden="true"
      className="scroll-mt-24"
      style={{ minHeight }}
    />
  );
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
