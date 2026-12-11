"use client";

/**
 * PartnerLogo — generated monogram brand mark for the 06 / Partners wall.
 *
 * These are original typographic marks, not the organizations' official
 * trademarks. Each shape is deliberately distinct so the six accreditation
 * cards read as separate brands in the marquee. Replace with real logo files
 * in `event-data.ts` once the partnership assets are supplied.
 */

import type { PartnerLogoShape } from "@/lib/content/event-data";

const DECOR: Record<PartnerLogoShape, React.ReactNode> = {
  orbit: (
    <>
      <circle cx="36" cy="36" r="25.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.42" />
      <circle cx="59" cy="14" r="3.2" fill="currentColor" opacity="0.9" />
    </>
  ),
  crest: (
    <path
      d="M36 8 L58 15.5 V34 C58 48 48 57 36 62.5 C24 57 14 48 14 34 V15.5 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      opacity="0.4"
    />
  ),
  chevron: (
    <>
      <path d="M18 20 L36 9.5 L54 20" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
      <path d="M18 28 L36 17.5 L54 28" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.3" />
    </>
  ),
  hex: (
    <polygon
      points="36,8 60,22 60,50 36,64 12,50 12,22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      opacity="0.42"
    />
  ),
  rings: (
    <>
      <circle cx="36" cy="36" r="26" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.42" />
      <circle cx="36" cy="36" r="20.5" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.26" />
    </>
  ),
  grid: (
    <>
      {[21, 36, 51].flatMap((cx) =>
        [21, 36, 51].map((cy) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.9" fill="currentColor" opacity="0.35" />
        ))
      )}
    </>
  ),
};

const MONO_SIZE: Record<number, number> = { 2: 25, 3: 21, 4: 17, 5: 14 };

export function PartnerLogo({
  monogram,
  shape,
  accent,
}: {
  monogram: string;
  shape: PartnerLogoShape;
  accent: string;
}) {
  return (
    <span
      className="partner-logo"
      style={{ "--partner-accent": accent } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 72 72" className="h-full w-full">
        {DECOR[shape]}
        <text
          x="36"
          y="41"
          textAnchor="middle"
          dominantBaseline="middle"
          className="partner-logo__mono"
          style={{ fontSize: MONO_SIZE[monogram.length] ?? 18 }}
        >
          {monogram}
        </text>
      </svg>
    </span>
  );
}
