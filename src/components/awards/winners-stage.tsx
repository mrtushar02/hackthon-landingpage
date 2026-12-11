"use client";

import Image from "next/image";
import {
  CHARACTER_ART,
  PLATFORM_ANCHORS,
  PODIUM_IMAGE,
  PODIUM_TOP,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  placeCharacter,
  px,
  py,
} from "./stage-geometry";
import type { AwardRank } from "@/types/awards";

/** Podium order as it appears left → right on the artwork. */
export const STAGE_ORDER: AwardRank[] = [2, 1, 3];

/* ------------------------------------------------------------------ */
/* Atmosphere                                                          */
/* ------------------------------------------------------------------ */

/**
 * Background atmosphere only: a warm sunset bloom behind the podium, three
 * light shafts, a floor and a vignette. Everything is `aria-hidden` and
 * pointer-transparent so the campus background behind the section stays
 * visible and nothing here can swallow a click.
 */
export function StageEnvironment() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* warm bloom behind the podium */}
      <div
        className="awards-stage__bloom absolute"
        style={{
          left: px(60),
          top: py(PODIUM_TOP + 40),
          width: px(1800),
          height: py(760),
        }}
      />
      {/* horizon haze */}
      <div
        className="awards-stage__haze absolute"
        style={{ left: 0, top: py(PODIUM_TOP + 240), width: "100%", height: py(520) }}
      />
      {/* light shafts */}
      {STAGE_ORDER.map((rank) => {
        const anchor = PLATFORM_ANCHORS[rank];
        const shaftWidth = 470;
        return (
          <div
            key={`shaft-${rank}`}
            className="awards-stage__shaft absolute"
            style={{
              left: px(anchor.x - shaftWidth / 2),
              top: py(30),
              width: px(shaftWidth),
              height: py(anchor.contactY - 30),
            }}
          />
        );
      })}
      {/* floor */}
      <div
        className="awards-stage__floor absolute"
        style={{
          left: 0,
          top: py(PODIUM_TOP + 700),
          width: "100%",
          height: py(STAGE_HEIGHT - (PODIUM_TOP + 700)),
        }}
      />
      {/* floor reflection of the podium base */}
      <div
        className="awards-stage__reflection absolute"
        style={{
          left: px(120),
          top: py(PODIUM_TOP + 734),
          width: px(1680),
          height: py(96),
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Podium                                                              */
/* ------------------------------------------------------------------ */

export function PodiumArtwork() {
  return (
    <div
      className="absolute"
      style={{ left: 0, top: py(PODIUM_TOP), width: "100%", height: py(PODIUM_IMAGE.height) }}
    >
      <Image
        src="/assets/awards/podium.webp"
        alt="Illuminated winners podium with first, second and third place blocks"
        width={PODIUM_IMAGE.width}
        height={PODIUM_IMAGE.height}
        priority
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact shadows                                                     */
/* ------------------------------------------------------------------ */

/**
 * Soft contact shadow on each lit top face. It sits above the podium and
 * below the characters so the soles read as grounded rather than pasted on.
 */
export function StageContactShadows() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {STAGE_ORDER.map((rank) => {
        const anchor = PLATFORM_ANCHORS[rank];
        const width = anchor.halfWidth * 1.15;
        return (
          <div
            key={`shadow-${rank}`}
            className="awards-stage__contact absolute"
            style={{
              left: px(anchor.x - width / 2),
              top: py(anchor.contactY - 14),
              width: px(width),
              height: py(34),
            }}
          />
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */

/**
 * A single winner figure. Strictly static — no float, bob, tilt or parallax —
 * because the supplied artwork is already posed in a celebratory stance and
 * moving it would break the contact with the podium.
 */
export function StaticWinnerCharacter({ rank }: { rank: AwardRank }) {
  const art = CHARACTER_ART[rank];
  const placement = placeCharacter(rank);

  return (
    <div
      className="pointer-events-none absolute select-none"
      data-stage-character={rank}
      style={{
        left: px(placement.left),
        top: py(placement.top),
        width: px(placement.width),
        height: py(placement.height),
      }}
    >
      <Image
        src={art.src}
        alt={art.alt}
        width={art.width}
        height={art.height}
        priority
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vignette                                                            */
/* ------------------------------------------------------------------ */

export function StageVignette() {
  return <div className="awards-stage__vignette pointer-events-none absolute inset-0" aria-hidden="true" />;
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

/**
 * The composed stage: a fixed 1920 × 1400 logical canvas rendered with
 * percentage positioning, so every viewport gets the same composition.
 */
export function WinnersStage({ children }: { children?: React.ReactNode }) {
  return (
    <div
      className="awards-stage relative w-full"
      style={{ aspectRatio: `${STAGE_WIDTH} / ${STAGE_HEIGHT}` }}
    >
      <StageEnvironment />
      <PodiumArtwork />
      <StageContactShadows />
      {STAGE_ORDER.map((rank) => (
        <StaticWinnerCharacter key={rank} rank={rank} />
      ))}
      <StageVignette />
      {children}
    </div>
  );
}
