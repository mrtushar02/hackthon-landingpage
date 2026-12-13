"use client";

/**
 * PartnerLogo — distinctive brand emblem marks for the 06 / Partners showcase,
 * with clean vector brand marks for featured institutional/community partners
 * and geometric monogram emblems for custom partners without an uploaded logo.
 */

import type { PartnerLogoShape } from "@/lib/content/event-data";

const DECOR: Record<PartnerLogoShape, React.ReactNode> = {
  orbit: (
    <>
      <circle cx="36" cy="36" r="25.5" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.48" />
      <circle cx="59" cy="14" r="3.4" fill="currentColor" opacity="0.92" />
    </>
  ),
  crest: (
    <path
      d="M36 8 L58 15.5 V34 C58 48 48 57 36 62.5 C24 57 14 48 14 34 V15.5 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.45"
    />
  ),
  chevron: (
    <>
      <path d="M18 20 L36 9.5 L54 20" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <path d="M18 28 L36 17.5 L54 28" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.34" />
    </>
  ),
  hex: (
    <polygon
      points="36,8 60,22 60,50 36,64 12,50 12,22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.48"
    />
  ),
  rings: (
    <>
      <circle cx="36" cy="36" r="26" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
      <circle cx="36" cy="36" r="20.5" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.28" />
    </>
  ),
  grid: (
    <>
      {[21, 36, 51].flatMap((cx) =>
        [21, 36, 51].map((cy) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" fill="currentColor" opacity="0.38" />
        ))
      )}
    </>
  ),
};

const BRAND_MARKS: Record<string, React.ReactNode> = {
  GDG: (
    <g fill="none" strokeWidth="6.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M31 20 L15 36" stroke="#4285F4" />
      <path d="M15 36 L31 52" stroke="#EA4335" />
      <path d="M41 20 L57 36" stroke="#FBBC05" />
      <path d="M57 36 L41 52" stroke="#34A853" />
    </g>
  ),
  IIC: (
    <g>
      <circle cx="36" cy="36" r="27" fill="none" stroke="#ff9b58" strokeWidth="1.8" strokeDasharray="7 4" opacity="0.65" />
      <path
        d="M36 14 C26.6 14 20 20.8 20 29.4 C20 35.1 23.1 39.2 26.8 42.4 C28.1 43.6 29 45.2 29.4 47 H42.6 C43 45.2 43.9 43.6 45.2 42.4 C48.9 39.2 52 35.1 52 29.4 C52 20.8 45.4 14 36 14 Z"
        fill="#ff9b58"
        fillOpacity="0.2"
        stroke="#ffb478"
        strokeWidth="2.4"
      />
      <path d="M30.5 51.5 H41.5 M32.5 56 H39.5" stroke="#ffe0ba" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M36 22 V33 M30.5 27.5 H41.5" stroke="#fff4e6" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="57" cy="16" r="3" fill="#ff9b58" />
    </g>
  ),
  BPUT: (
    <g>
      <circle cx="36" cy="36" r="26.5" fill="none" stroke="#e15aa8" strokeWidth="1.6" strokeDasharray="3 3" opacity="0.7" />
      <path
        d="M36 11 L43 22 H29 Z"
        fill="#ffc76b"
      />
      <path
        d="M21 25 H51 V40 C51 48 44 54.5 36 58 C28 54.5 21 48 21 40 Z"
        fill="#e15aa8"
        fillOpacity="0.2"
        stroke="#ff85c9"
        strokeWidth="2.2"
      />
      <path d="M26.5 34 Q31.5 31 36 35 Q40.5 31 45.5 34 V44 Q40.5 41.5 36 45 Q31.5 41.5 26.5 44 Z" fill="#fff6eb" opacity="0.92" />
    </g>
  ),
  AICTE: (
    <g>
      <circle cx="36" cy="36" r="22" fill="none" stroke="#7fd4e0" strokeWidth="2.4" strokeDasharray="5 3" opacity="0.85" />
      <circle cx="36" cy="36" r="14.5" fill="#7fd4e0" fillOpacity="0.16" stroke="#7fd4e0" strokeWidth="1.8" />
      <path d="M36 16 C39 22 42 26 42 30.5 C42 34 39.3 36.8 36 36.8 C32.7 36.8 30 34 30 30.5 C30 26 33 22 36 16 Z" fill="#ffd27d" />
      <path d="M23 44 C27 40 32 41 36 44 C40 41 45 40 49 44 L46 49 C42 46.5 38.5 47 36 49.5 C33.5 47 30 46.5 26 49 Z" fill="#fff8ef" />
    </g>
  ),
  NBA: (
    <g>
      <polygon
        points="36,10 58,23 58,49 36,62 14,49 14,23"
        fill="#8d47e8"
        fillOpacity="0.22"
        stroke="#b687ff"
        strokeWidth="2.4"
      />
      <polygon points="36,16 38.4,21.2 44,21.9 39.8,25.8 40.9,31.4 36,28.6 31.1,31.4 32.2,25.8 28,21.9 33.6,21.2" fill="#ffd27d" />
      <path d="M23 40 L32 48.5 L49 32.5" fill="none" stroke="#ffffff" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  NIRF: (
    <g>
      <rect x="17" y="34" width="10" height="20" rx="2.5" fill="#ff9933" />
      <rect x="31" y="21" width="10" height="33" rx="2.5" fill="#ffffff" />
      <rect x="45" y="28" width="10" height="26" rx="2.5" fill="#34d399" />
      <path d="M16 18 Q36 10 56 18" fill="none" stroke="#7ef29d" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
    </g>
  ),
};

const MONO_SIZE: Record<number, number> = { 2: 24, 3: 20, 4: 16, 5: 14 };

export function PartnerLogo({
  monogram,
  shape,
  accent,
  brandName,
  size = "sm",
}: {
  monogram: string;
  shape: PartnerLogoShape;
  accent: string;
  brandName?: string;
  size?: "sm" | "md";
}) {
  const key = (brandName ?? monogram).trim().toUpperCase();
  const brandMark = BRAND_MARKS[key] ?? BRAND_MARKS[monogram.trim().toUpperCase()];

  return (
    <span
      className={`partner-logo ${size === "sm" ? "partner-logo--sm" : ""}`}
      style={{ "--partner-accent": accent } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 72 72" className="h-full w-full p-1">
        {brandMark ? (
          brandMark
        ) : (
          <>
            {DECOR[shape]}
            <text
              x="36"
              y="40"
              textAnchor="middle"
              dominantBaseline="middle"
              className="partner-logo__mono"
              style={{ fontSize: MONO_SIZE[monogram.length] ?? 17 }}
            >
              {monogram}
            </text>
          </>
        )}
      </svg>
    </span>
  );
}
