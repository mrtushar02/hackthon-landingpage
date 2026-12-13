/**
 * Winners Stage — 2-tier podium composition geometry (`Winner` + `1st Runners Up`).
 */

import type { AwardRank } from "@/types/awards";

export const STAGE_WIDTH = 1024;
export const STAGE_HEIGHT = 768;

/** Native pixel size of `public/assets/awards/podium-2tier.png`. */
export const PODIUM_2TIER_IMAGE = {
  src: "/assets/awards/podium-2tier.png",
  width: 1024,
  height: 768,
} as const;

export interface PlatformAnchor {
  /** Horizontal spotlight centre in logical canvas x (0..1024). */
  x: number;
  /** Vertical spotlight reach in logical canvas y (0..768). */
  contactY: number;
  /** Spotlight spread width. */
  halfWidth: number;
}

export const PLATFORM_ANCHORS: Record<AwardRank, PlatformAnchor> = {
  2: {
    x: 325,
    contactY: 500,
    halfWidth: 210,
  },
  1: {
    x: 650,
    contactY: 420,
    halfWidth: 230,
  },
};

export const px = (value: number) => `${(value / STAGE_WIDTH) * 100}%`;
export const py = (value: number) => `${(value / STAGE_HEIGHT) * 100}%`;
