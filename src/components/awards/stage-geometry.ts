/**
 * Winners Stage — composition geometry.
 *
 * The stage is authored once in a fixed logical coordinate system
 * (1920 × 1400) and scaled to the container with CSS percentages, so every
 * resolution renders the identical composition.
 *
 * Every number below was measured from the supplied transparent artwork with
 * an alpha / colour scan and then visually calibrated against the podium.
 */

import type { AwardRank } from "@/types/awards";

/* ------------------------------------------------------------------ */
/* Logical canvas                                                      */
/* ------------------------------------------------------------------ */

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1400;

/** Native pixel size of `public/assets/awards/podium.webp`. */
export const PODIUM_IMAGE = { width: 1920, height: 819 } as const;

/**
 * Vertical offset of the podium artwork inside the logical canvas.
 *
 * The podium is drawn 1:1 (its native width already equals the canvas
 * width). 380 leaves head-room for the champion's raised trophy at the top
 * and 200 px of floor below the podium for the team folders.
 */
export const PODIUM_TOP = 380;

/* ------------------------------------------------------------------ */
/* Character artwork                                                   */
/* ------------------------------------------------------------------ */

export interface CharacterArt {
  src: string;
  /** Native pixel size of the transparent asset. */
  width: number;
  height: number;
  /** Horizontal midpoint between the two shoes, in native pixels. */
  soleMidX: number;
  /** Bottom-most opaque pixel (the shoe soles), in native pixels. */
  soleBottomY: number;
  /** Top-most pixel of the head, in native pixels. */
  headTopY: number;
  alt: string;
}

/**
 * `soleMidX` / `soleBottomY` come from a column scan of the alpha channel:
 * the two shoe clusters of each figure and the lowest opaque row. Anchoring
 * on the midpoint between the outer edges of both shoes centres the figure
 * on its platform.
 */
export const CHARACTER_ART: Record<AwardRank, CharacterArt> = {
  1: {
    src: "/assets/awards/champion.webp",
    width: 1086,
    height: 1448,
    soleMidX: 508,
    soleBottomY: 1431,
    headTopY: 330,
    alt: "Champion celebrating on the podium, raising a golden trophy",
  },
  2: {
    src: "/assets/awards/first-runner-up.webp",
    width: 1086,
    height: 1448,
    soleMidX: 465,
    soleBottomY: 1431,
    headTopY: 170,
    alt: "First runners-up celebrating on the podium with both arms raised",
  },
  3: {
    src: "/assets/awards/second-runner-up.webp",
    width: 1086,
    height: 1448,
    soleMidX: 577,
    soleBottomY: 1447,
    headTopY: 145,
    alt: "Second runners-up celebrating on the podium with a raised fist",
  },
};

/**
 * Uniform scale applied to every character so the three figures read as the
 * same size. The artwork was generated at slightly different body heights
 * (champion 1101 px head-to-sole, silver 1261 px, bronze 1302 px), so a
 * shared scale keeps the podium perspective believable.
 */
export const CHARACTER_SCALE = 0.33;

/* ------------------------------------------------------------------ */
/* Platform contact points                                             */
/* ------------------------------------------------------------------ */

export interface PlatformAnchor {
  /** Centre of the lit top face / podium numeral, in logical canvas x. */
  x: number;
  /** Line the shoe soles rest on, in logical canvas y. */
  contactY: number;
  /** Half-width of the lit top face — used for the contact shadow. */
  halfWidth: number;
  /** Podium numeral vertical extent, in logical canvas y. */
  numeralTopY: number;
  numeralBottomY: number;
}

/**
 * `x` is the measured centre of each podium numeral (the "1" glyph core
 * spans podium x 909–1011, the "2" spans 363–484, the "3" spans 1420–1584),
 * which is also where the block's lit top face is centred.
 *
 * `contactY` is the middle of the lit top face, read off 2× crops: the
 * centre block's top face spans podium y 197–240, the left block 347–385 and
 * the right block 385–415. Landing the soles mid-band makes the figures
 * stand on the surface instead of floating above it or cutting into the
 * front face.
 */
export const PLATFORM_ANCHORS: Record<AwardRank, PlatformAnchor> = {
  1: {
    x: 960,
    contactY: PODIUM_TOP + 226,
    halfWidth: 300,
    numeralTopY: PODIUM_TOP + 356,
    numeralBottomY: PODIUM_TOP + 510,
  },
  2: {
    x: 424,
    contactY: PODIUM_TOP + 371,
    halfWidth: 262,
    numeralTopY: PODIUM_TOP + 441,
    numeralBottomY: PODIUM_TOP + 578,
  },
  3: {
    x: 1502,
    contactY: PODIUM_TOP + 402,
    halfWidth: 250,
    numeralTopY: PODIUM_TOP + 450,
    numeralBottomY: PODIUM_TOP + 589,
  },
};

/* ------------------------------------------------------------------ */
/* Placement maths                                                     */
/* ------------------------------------------------------------------ */

export interface CharacterPlacement {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Rendered height of the figure's head-to-sole span. */
  figureHeight: number;
  /** Logical canvas y of the top of the head. */
  headTopY: number;
}

/**
 * Place a character so its soles land exactly on a platform contact line.
 *
 *   left = anchorX − soleMidX · scale
 *   top  = contactY − soleBottomY · scale
 */
export function placeCharacter(rank: AwardRank): CharacterPlacement {
  const art = CHARACTER_ART[rank];
  const anchor = PLATFORM_ANCHORS[rank];
  const scale = CHARACTER_SCALE;
  return {
    left: anchor.x - art.soleMidX * scale,
    top: anchor.contactY - art.soleBottomY * scale,
    width: art.width * scale,
    height: art.height * scale,
    figureHeight: (art.soleBottomY - art.headTopY) * scale,
    headTopY: anchor.contactY - (art.soleBottomY - art.headTopY) * scale,
  };
}

/* ------------------------------------------------------------------ */
/* Percentage helpers                                                  */
/* ------------------------------------------------------------------ */

/** Logical canvas x → percentage of the stage width. */
export const px = (value: number) => `${(value / STAGE_WIDTH) * 100}%`;
/** Logical canvas y → percentage of the stage height. */
export const py = (value: number) => `${(value / STAGE_HEIGHT) * 100}%`;

/* ------------------------------------------------------------------ */
/* Overlay layout (prize cash cards + team folders)                    */
/* ------------------------------------------------------------------ */

/**
 * On wide viewports the cash cards and folders sit over the podium front
 * faces and floor, exactly as in the supplied reference artwork. On narrow
 * viewports they fall back to a stacked grid below the stage, so this block
 * only drives the desktop overlay.
 *
 * Widths are capped at 500 px so the three columns never collide: the
 * anchors are 536 px apart at their closest (424 → 960).
 */
export const OVERLAY = {
  cardWidth: 500,
  cardHeight: 196,
  /** Top of the cash-card row. Sits just under the podium numerals. */
  cardTop: 972,
  /** The champion card is lifted to clear the taller centre block. */
  championLift: 34,
  folderWidth: 500,
  folderHeight: 168,
  folderTop: 1184,
} as const;
