"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useAnimationControls,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface LiquidGlassCardProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  /** Backdrop / media image rendered at the top of the card. */
  media?: string;
  /** Alias for `media`. */
  image?: string;
  /** Generic text rows — useful for feature lists and spec cards. */
  items?: ReactNode[];
  children?: ReactNode;
  /** Action or metadata slot pinned to the bottom. */
  footer?: ReactNode;
  actionLabel?: string;
  selected?: boolean;
  /** Alias for `selected`, for feature/featured cards. */
  popular?: boolean;
  featured?: boolean;
  /** Max pointer tilt in degrees. 0 disables it. */
  tilt?: number;
  /** Enable the SVG water-refraction filter on the backdrop. */
  water?: boolean;
  onSelect?: () => void;
  onAction?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * LiquidGlassCard — a general-purpose water-glass panel.
 *
 * The body is genuinely translucent: a faint dark veil under a directional
 * white sheen, so the backdrop reads through the card. The glass effect comes
 * from blur, soft inset edges and a thin iridescent rim — never from an opaque
 * slab. No pricing logic or terminology lives here.
 */
export function LiquidGlassCard({
  title,
  subtitle,
  badge,
  media,
  image,
  items,
  children,
  footer,
  actionLabel,
  selected = false,
  popular = false,
  featured = false,
  tilt = 0,
  water = true,
  onSelect,
  onAction,
  className,
  style,
}: LiquidGlassCardProps) {
  const rawId = useId();
  const filterId = `lg-refract-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [waterSupported, setWaterSupported] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const sweep = useAnimationControls();

  const isSelected = selected || popular || featured;
  const source = media ?? image;

  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports) {
      setWaterSupported(
        CSS.supports("backdrop-filter", `url("#${filterId}") brightness(1.04)`)
      );
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [filterId]);

  // A light streak sweeps across the glass when the selection state changes.
  useEffect(() => {
    if (reduce) return;
    sweep.start({ x: ["-120%", "120%"], opacity: [0, 0.55, 0] }, { duration: 0.9 });
  }, [isSelected, reduce, sweep]);

  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(30);
  const glareX = useSpring(pointerX, { stiffness: 260, damping: 30 });
  const glareY = useSpring(pointerY, { stiffness: 260, damping: 30 });
  const rotateX = useSpring(useMotionValue(0), { stiffness: 180, damping: 20 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 180, damping: 20 });

  const glare = useMotionTemplate`radial-gradient(460px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.14), transparent 62%)`;

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse" || !finePointer) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    pointerX.set(px * 100);
    pointerY.set(py * 100);
    if (tilt) {
      rotateY.set((px - 0.5) * tilt * 2);
      rotateX.set(-(py - 0.5) * tilt * 2);
    }
  };

  const onPointerLeave = () => {
    pointerX.set(50);
    pointerY.set(30);
    rotateX.set(0);
    rotateY.set(0);
  };

  const handleSelect = () => {
    onSelect?.();
  };

  const waterStyle =
    water && waterSupported
      ? {
          backdropFilter: `url("#${filterId}") brightness(1.04)`,
          WebkitBackdropFilter: "blur(14px) saturate(160%)",
        }
      : undefined;

  const interactive = Boolean(onSelect);

  return (
    <motion.div
      ref={ref}
      className={cn(
        "lg-card",
        isSelected && "lg-card--selected",
        interactive && "lg-card--interactive",
        className
      )}
      data-water={water ? "true" : "false"}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={interactive ? handleSelect : undefined}
      onKeyDown={
        interactive
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleSelect();
              }
            }
          : undefined
      }
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={interactive ? isSelected : undefined}
      style={{
        rotateX: reduce ? 0 : rotateX,
        rotateY: reduce ? 0 : rotateY,
        transformPerspective: 1100,
        ...waterStyle,
        ...style,
      }}
    >
      {/* Hidden per-instance SVG filter for Chromium backdrop refraction. */}
      <svg
        className="lg-card__defs"
        aria-hidden="true"
        focusable="false"
        width="0"
        height="0"
      >
        <defs>
          <filter
            id={filterId}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.006 0.011"
              numOctaves={2}
              seed={7}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={46}
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feGaussianBlur in="displaced" stdDeviation={7} result="softened" />
            <feColorMatrix in="softened" type="saturate" values="1.45" />
          </filter>
        </defs>
      </svg>

      <span className="lg-card__sheen" aria-hidden="true" />
      <motion.span
        className="lg-card__sweep"
        style={{ opacity: 0 }}
        animate={sweep}
        aria-hidden="true"
      />
      <motion.span
        className="lg-card__glare"
        style={{ background: glare }}
        aria-hidden="true"
      />
      <span className="lg-card__rim" aria-hidden="true" />

      <div className="lg-card__body">
        {badge ? <span className="lg-card__badge">{badge}</span> : null}
        {source ? (
          <img
            className="lg-card__media"
            src={source}
            alt={title ?? ""}
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {title ? <h3 className="lg-card__title">{title}</h3> : null}
        {subtitle ? <p className="lg-card__subtitle">{subtitle}</p> : null}
        {items?.length ? (
          <ul className="lg-card__items">
            {items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : null}
        {children}
        {footer ??
          (actionLabel ? (
            <button
              type="button"
              className="lg-card__action"
              onClick={(event) => {
                event.stopPropagation();
                onAction?.();
              }}
            >
              {actionLabel}
            </button>
          ) : null)}
      </div>
    </motion.div>
  );
}

export default LiquidGlassCard;
