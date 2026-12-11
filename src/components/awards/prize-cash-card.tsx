"use client";

import { useMemo } from "react";
import { Award as AwardIcon, Lock, Sparkles } from "lucide-react";
import { formatAwardAmount } from "@/lib/content/awards-data";
import type { Award } from "@/types/awards";

/** Scale unit — 1cqw of the enclosing `.awards-slot` container. */
export const u = (n: number) => `calc(var(--u, 1px) * ${n})`;

/* ------------------------------------------------------------------ */
/* Laurel                                                              */
/* ------------------------------------------------------------------ */

/** A single laurel branch, mirrored by the caller. */
function LaurelBranch({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 40 60"
      aria-hidden="true"
      className="shrink-0"
      style={{
        width: u(26),
        height: u(38),
        transform: flip ? "scaleX(-1)" : undefined,
      }}
      fill="none"
    >
      <path
        d="M34 56C16 50 6 34 8 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      {[
        [8, 12, -24],
        [7, 22, -14],
        [9, 32, -4],
        [13, 41, 8],
        [19, 48, 20],
      ].map(([cx, cy, rot], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
          <path
            d="M0 0C4 -6 10 -7 14 -3C10 2 4 3 0 0Z"
            fill="currentColor"
            opacity="0.9"
          />
          <path
            d="M0 0C-4 -6 -10 -7 -14 -3C-10 2 -4 3 0 0Z"
            fill="currentColor"
            opacity="0.6"
          />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Cash card                                                           */
/* ------------------------------------------------------------------ */

export interface PrizeCashCardProps {
  award: Award;
  /** Opens the award details dialog. */
  onOpenDetails: (award: Award) => void;
  /** Slightly larger treatment for the champion card. */
  emphasized?: boolean;
}

export function PrizeCashCard({ award, onOpenDetails, emphasized }: PrizeCashCardProps) {
  const amountLabel = formatAwardAmount(award.amount);
  const announced = award.amount !== null;

  const style = useMemo(
    () =>
      ({
        "--award-accent": award.accent,
        "--award-accent-soft": award.accentSoft,
      }) as React.CSSProperties,
    [award.accent, award.accentSoft]
  );

  return (
    <button
      type="button"
      onClick={() => onOpenDetails(award)}
      style={style}
      aria-label={`${award.title} — ${amountLabel}. Open award details.`}
      className="awards-card group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
    >
      <span
        className="awards-card__body relative block w-full overflow-hidden"
        style={{
          borderRadius: u(20),
          paddingTop: u(16),
          paddingBottom: u(16),
          paddingLeft: u(20),
          paddingRight: u(20),
        }}
      >
        {/* rank numeral watermark */}
        <span
          aria-hidden="true"
          className="awards-card__rank pointer-events-none absolute select-none font-display font-black"
          style={{
            right: u(14),
            bottom: u(-10),
            fontSize: u(96),
            lineHeight: 1,
          }}
        >
          {award.rank}
        </span>

        {/* headline */}
        <span className="relative flex items-center justify-center" style={{ gap: u(10) }}>
          <span className="awards-card__accent">
            <LaurelBranch />
          </span>
          <span
            className="font-hud font-bold uppercase text-ivory"
            style={{ fontSize: u(13), letterSpacing: "0.26em" }}
          >
            {award.title}
          </span>
          <span className="awards-card__accent">
            <LaurelBranch flip />
          </span>
        </span>

        {/* amount */}
        <span
          className="awards-card__amount relative mt-1 block text-center font-display font-black"
          style={{
            fontSize: announced ? u(36) : u(21),
            lineHeight: 1.08,
            letterSpacing: announced ? "-0.01em" : "0.06em",
          }}
        >
          {amountLabel}
        </span>

        {/* badge */}
        <span className="relative mt-2 flex justify-center">
          <span
            className="awards-card__badge inline-flex items-center font-hud font-bold uppercase"
            style={{
              fontSize: u(11),
              letterSpacing: "0.2em",
              borderRadius: u(999),
              paddingTop: u(5),
              paddingBottom: u(5),
              paddingLeft: u(16),
              paddingRight: u(16),
              gap: u(6),
            }}
          >
            {announced ? (
              <Sparkles aria-hidden="true" style={{ width: u(12), height: u(12) }} />
            ) : (
              <Lock aria-hidden="true" style={{ width: u(11), height: u(11) }} />
            )}
            {award.badge}
          </span>
        </span>
      </span>

      <span
        aria-hidden="true"
        className="awards-card__hint pointer-events-none absolute left-1/2 -translate-x-1/2 font-hud font-semibold uppercase text-ivory/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        style={{ top: u(-18), fontSize: u(10), letterSpacing: "0.24em" }}
      >
        <AwardIcon className="mr-1 inline-block" style={{ width: u(10), height: u(10) }} />
        Details
      </span>
    </button>
  );
}
