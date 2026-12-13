"use client";

import {
  PLATFORM_ANCHORS,
  PODIUM_2TIER_IMAGE,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  px,
  py,
} from "./stage-geometry";
import type { AwardRank } from "@/types/awards";

/** Podium order as it appears left -> right on the 2-tier artwork. */
export const STAGE_ORDER: AwardRank[] = [2, 1];

export function StageEnvironment() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* warm bloom behind the podium */}
      <div
        className="awards-stage__bloom absolute"
        style={{
          left: px(60),
          top: py(140),
          width: px(900),
          height: py(520),
        }}
      />
      {/* horizon haze */}
      <div
        className="awards-stage__haze absolute"
        style={{ left: 0, top: py(320), width: "100%", height: py(360) }}
      />
      {/* two stage spotlights aligned to Runner-Up (left) and Champion (right) */}
      {STAGE_ORDER.map((rank) => {
        const anchor = PLATFORM_ANCHORS[rank];
        const shaftWidth = 280;
        return (
          <div
            key={`shaft-${rank}`}
            className="awards-stage__shaft absolute"
            style={{
              left: px(anchor.x - shaftWidth / 2),
              top: py(12),
              width: px(shaftWidth),
              height: py(anchor.contactY),
            }}
          />
        );
      })}
      {/* floor reflection beneath the podium base */}
      <div
        className="awards-stage__reflection absolute"
        style={{
          left: px(90),
          top: py(660),
          width: px(844),
          height: py(76),
        }}
      />
    </div>
  );
}

/**
 * 2-tier Winners & Runners-Up stage using the official transparent PNG artwork.
 */
export function WinnersStage({ children }: { children?: React.ReactNode }) {
  return (
    <div
      className="awards-stage relative mx-auto w-full max-w-4xl"
      style={{ aspectRatio: `${STAGE_WIDTH} / ${STAGE_HEIGHT}` }}
    >
      <StageEnvironment />
      <img
        src={PODIUM_2TIER_IMAGE.src}
        alt="Winners stage podium featuring 1st Prize Champion Team and 2nd Prize 1st Runners Up"
        width={PODIUM_2TIER_IMAGE.width}
        height={PODIUM_2TIER_IMAGE.height}
        draggable={false}
        className="relative z-10 h-full w-full select-none object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)]"
      />
      {children}
    </div>
  );
}
