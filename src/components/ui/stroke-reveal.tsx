"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

/**
 * StrokeReveal — the React Bits "StrokeText" entrance, applied to markup that
 * already exists instead of replacing it.
 *
 * The original StrokeText renders its own SVG <text>, which means it also
 * chooses its own font metrics, size and box. This component keeps the caller's
 * DOM as the single source of truth: the headline is rendered twice from the
 * same children — once as the real (filled) text and once as an absolutely
 * positioned outline copy — so the font, tracking and placement are exactly
 * what the design system already produced.
 *
 * Timeline (same shape as StrokeText):
 *   1. every character outline draws on, staggered, with `drawDuration`;
 *   2. after `fillDelay` the fill wipes in from `wipeFrom`;
 *   3. the outline fades away as the fill lands, leaving the original type.
 *
 * Characters are wrapped in plain inline spans, which do not break text
 * shaping, so kerning and letter-spacing are unchanged.
 */

type WipeFrom = "left" | "right" | "top" | "bottom";

/** `inset()` clip that hides `amount` percent of the box from `from`. */
function clipFor(from: WipeFrom, amount: number) {
  const v = `${amount}%`;
  if (from === "right") return `inset(0% 0% 0% ${v})`;
  if (from === "top") return `inset(${v} 0% 0% 0%)`;
  if (from === "bottom") return `inset(0% 0% ${v} 0%)`;
  return `inset(0% ${v} 0% 0%)`;
}

/** Split every string in a node tree into per-character inline spans. */
function splitChars(node: ReactNode, key = "c"): ReactNode[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") {
    return Array.from(String(node)).map((ch, i) => (
      <span key={`${key}-${i}`} data-stroke-char="">
        {ch}
      </span>
    ));
  }
  if (Array.isArray(node)) return node.flatMap((n, i) => splitChars(n, `${key}-${i}`));
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (el.props.children === undefined) return [el];
    return [
      cloneElement(
        el,
        { key: `${key}-e` } as Partial<{ children?: ReactNode }>,
        ...splitChars(el.props.children, `${key}-k`)
      ),
    ];
  }
  return [node];
}

/** True when the element or one of its ancestors is hidden but still laid out. */
function isHidden(el: HTMLElement) {
  let node: HTMLElement | null = el;
  while (node) {
    if (getComputedStyle(node).visibility === "hidden") return true;
    node = node.parentElement;
  }
  return false;
}

export interface StrokeRevealProps {
  /** The headline markup — rendered as the fill and as the outline copy. */
  children: ReactNode;
  className?: string;
  /** Colour of the outline while it draws on. */
  strokeColor?: string;
  strokeWidth?: number;
  /** Seconds each character outline spends drawing on. */
  drawDuration?: number;
  /** Seconds to wait after the outline draw before the fill begins. */
  fillDelay?: number;
  /** Delay in seconds between each character. */
  stagger?: number;
  /** GSAP easing used for the outline draw. */
  ease?: string;
  /** When the timeline starts. */
  trigger?: "mount" | "scroll";
  fillMode?: "wipe" | "fade" | "none";
  /** Side the fill wipes in from. */
  wipeFrom?: WipeFrom;
  /** Delay before the whole timeline starts. */
  delay?: number;
  /** Draw the outline again whenever the pointer enters, after the first draw. */
  hoverRedraw?: boolean;
  style?: CSSProperties;
}

export function StrokeReveal({
  children,
  className,
  strokeColor = "#ff9b58",
  strokeWidth = 1.6,
  drawDuration = 1.1,
  fillDelay = 0.15,
  stagger = 0.05,
  ease = "power2.out",
  trigger = "mount",
  fillMode = "wipe",
  wipeFrom = "left",
  delay = 0,
  hoverRedraw = false,
  style,
}: StrokeRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = rootRef.current;
    if (!root) return;

    const chars = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-stroke-char]"));
    const fill = root.querySelector<HTMLElement>("[data-stroke-fill]");
    const outline = root.querySelector<HTMLElement>("[data-stroke-outline]");
    if (!chars.length || !fill || !outline) return;

    const fillDuration = Math.max(0.4, drawDuration * 0.5);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const showEnd = () => {
      gsap.set(chars, { clipPath: clipFor(wipeFrom, 0) });
      gsap.set(fill, { clipPath: clipFor(wipeFrom, 0), opacity: 1 });
      gsap.set(outline, { opacity: 0 });
    };

    if (reduced || fillMode === "none") {
      showEnd();
      return;
    }

    // ShatterType renders the headline once per shard and hides every copy but
    // the uncut one. Those hidden copies must not each run a timeline.
    if (isHidden(root)) {
      showEnd();
      return;
    }

    const build = () => {
      gsap.killTweensOf([chars, fill, outline]);
      gsap.set(chars, { clipPath: clipFor(wipeFrom, 100) });
      gsap.set(fill, {
        clipPath: fillMode === "wipe" ? clipFor(wipeFrom, 100) : clipFor(wipeFrom, 0),
        opacity: fillMode === "wipe" ? 1 : 0,
      });
      gsap.set(outline, { opacity: 1 });

      const tl = gsap.timeline({ paused: true, delay, defaults: { overwrite: "auto" } });
      tl.to(
        chars,
        { clipPath: clipFor(wipeFrom, 0), duration: drawDuration, ease, stagger },
        0
      );
      if (fillMode === "wipe") {
        tl.to(
          fill,
          { clipPath: clipFor(wipeFrom, 0), duration: fillDuration, ease: "power2.inOut" },
          drawDuration + fillDelay
        );
      } else {
        tl.to(
          fill,
          { opacity: 1, duration: fillDuration, ease: "power2.out" },
          drawDuration + fillDelay
        );
      }
      // the outline hands over to the real type as the fill lands
      tl.to(
        outline,
        { opacity: 0, duration: fillDuration, ease: "power1.inOut" },
        drawDuration + fillDelay
      );
      return tl;
    };

    let timeline: gsap.core.Timeline | null = null;
    let redraw: gsap.core.Timeline | null = null;

    const play = () => {
      timeline?.kill();
      timeline = build();
      timeline.play(0);
    };

    if (trigger === "scroll") {
      timeline = build();
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            timeline?.play(0);
            io.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      io.observe(root);
      return () => {
        io.disconnect();
        timeline?.kill();
        gsap.killTweensOf([chars, fill, outline]);
      };
    }

    play();

    const onEnter = () => {
      if (!hoverRedraw) return;
      if (!timeline || timeline.progress() < 1 || redraw?.isActive()) return;
      redraw?.kill();
      redraw = gsap
        .timeline()
        .set(outline, { opacity: 1 })
        .set(chars, { clipPath: clipFor(wipeFrom, 100) })
        .to(chars, {
          clipPath: clipFor(wipeFrom, 0),
          duration: drawDuration * 0.8,
          ease,
          stagger,
        })
        .to(outline, { opacity: 0, duration: 0.45, ease: "power1.inOut" });
    };
    root.addEventListener("pointerenter", onEnter);

    return () => {
      root.removeEventListener("pointerenter", onEnter);
      timeline?.kill();
      redraw?.kill();
      gsap.killTweensOf([chars, fill, outline]);
    };
  }, [
    mounted,
    drawDuration,
    fillDelay,
    stagger,
    ease,
    trigger,
    fillMode,
    wipeFrom,
    delay,
    hoverRedraw,
  ]);

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      style={
        {
          ...style,
          "--stroke-reveal-color": strokeColor,
          "--stroke-reveal-width": `${strokeWidth}px`,
        } as CSSProperties
      }
    >
      {/* the real headline — the fill that wipes in */}
      <div data-stroke-fill="">{children}</div>

      {/* outline copy — draws on, then hands over to the fill */}
      {mounted ? (
        <div aria-hidden data-stroke-outline="" className="stroke-reveal__outline">
          {splitChars(children)}
        </div>
      ) : null}
    </div>
  );
}
