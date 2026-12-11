"use client";

import { useMemo, useState } from "react";
import { Scale, Sparkles } from "lucide-react";
import { useSiteState } from "@/lib/live/site-state-context";
import {
  awardsData,
  getLeaderboard,
  getPodiumSlots,
  isPublished,
} from "@/lib/content/awards-data";
import type { Award, AwardsData } from "@/types/awards";
import { OVERLAY, PLATFORM_ANCHORS, px, py } from "./stage-geometry";
import { WinnersStage } from "./winners-stage";
import { PrizeCashCard } from "./prize-cash-card";
import { TeamGalleryFolder } from "./team-gallery-folder";
import { AwardThemeSelector, LeaderboardPanel } from "./teams-leaderboard";
import {
  EvaluationDetailsDialog,
  PrizeDetailsDialog,
  TeamGalleryDialog,
} from "./awards-dialogs";

/** Podium order as it appears left → right on the artwork. */
const SLOT_ORDER = [2, 1, 3] as const;

export interface WinnersStageShowcaseProps {
  data?: AwardsData;
}

export function WinnersStageShowcase({ data: overrideData }: WinnersStageShowcaseProps) {
  const { state } = useSiteState();
  const data = overrideData ?? state?.awards ?? awardsData;
  const published = isPublished(data);
  const slots = useMemo(() => getPodiumSlots(data), [data]);
  const leaderboard = useMemo(() => getLeaderboard(data), [data]);

  const [themeFilter, setThemeFilter] = useState<string | null>(null);
  const [activeAward, setActiveAward] = useState<Award | null>(null);
  const [activeTeamAwardId, setActiveTeamAwardId] = useState<string | null>(null);
  const [evaluationOpen, setEvaluationOpen] = useState(false);

  const filteredLeaderboard = useMemo(
    () =>
      themeFilter === null
        ? leaderboard
        : leaderboard.filter((entry) => entry.team.themeId === themeFilter),
    [leaderboard, themeFilter]
  );

  const activeTeamSlot = useMemo(
    () => slots.find((slot) => slot.award.id === activeTeamAwardId) ?? null,
    [slots, activeTeamAwardId]
  );

  const lockedLabel = published ? "Team to be announced" : "Team to be announced";
  const lockedSubLabel =
    data.status === "pre-event"
      ? `Results on ${data.resultsDateLabel}`
      : data.status === "pending"
        ? "Jury deliberation in progress"
        : "Awaiting the final verdict";

  return (
    <div className="awards-showcase">
      {/* ---------------------------------------------------------------- */}
      {/* Stage + podium overlay                                           */}
      {/* ---------------------------------------------------------------- */}
      <div className="relative">
        <WinnersStage />

        {/*
          On `lg` and up the cash cards and folders are pinned over the
          podium front faces and floor. Below `lg` they fall back to a
          stacked grid under the stage so the type stays readable.
        */}
        <div className="awards-slots mt-8 grid grid-cols-1 gap-5 min-[900px]:grid-cols-3 lg:absolute lg:inset-0 lg:mt-0 lg:block lg:gap-0">
          {SLOT_ORDER.map((rank) => {
            const slot = slots.find((candidate) => candidate.award.rank === rank);
            if (!slot) return null;
            const anchor = PLATFORM_ANCHORS[rank];
            const isChampion = rank === 1;
            const top = OVERLAY.cardTop - (isChampion ? OVERLAY.championLift : 0);

            return (
              <div
                key={slot.award.id}
                className="awards-slot mx-auto flex w-full max-w-[500px] flex-col"
                style={
                  {
                    "--slot-left": px(anchor.x - OVERLAY.cardWidth / 2),
                    "--slot-top": py(top),
                    "--slot-width": px(OVERLAY.cardWidth),
                    gap: `calc(var(--u) * 16)`,
                  } as React.CSSProperties
                }
              >
                <PrizeCashCard
                  award={slot.award}
                  emphasized={isChampion}
                  onOpenDetails={setActiveAward}
                />
                <TeamGalleryFolder
                  team={slot.team}
                  theme={slot.theme}
                  accent={slot.award.accent}
                  lockedLabel={lockedLabel}
                  lockedSubLabel={lockedSubLabel}
                  onOpen={() => setActiveTeamAwardId(slot.award.id)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Leaderboard                                                      */}
      {/* ---------------------------------------------------------------- */}
      <div className="mt-10 sm:mt-14">
        <LeaderboardPanel
          entries={filteredLeaderboard}
          status={data.status}
          resultsDateLabel={data.resultsDateLabel}
          filteredEmpty={published && filteredLeaderboard.length === 0 && leaderboard.length > 0}
          eventLabel={`${data.eventName} ${data.edition}`}
        >
          <div className="flex flex-col gap-4">
            <AwardThemeSelector
              themes={data.themes}
              value={themeFilter}
              onChange={setThemeFilter}
              disabled={!published}
            />
            <button
              type="button"
              onClick={() => setEvaluationOpen(true)}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-ivory/20 px-4 py-2 font-hud text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/80 transition hover:border-ivory/45 hover:bg-ivory/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
            >
              <Scale className="size-3.5" aria-hidden="true" />
              Evaluation details
            </button>
          </div>
        </LeaderboardPanel>

        {!published ? (
          <p className="mt-4 flex items-center justify-center gap-2 text-center font-hud text-[11px] uppercase tracking-[0.24em] text-ivory/50">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Theme filter unlocks when the standings publish
          </p>
        ) : null}
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Dialogs                                                          */}
      {/* ---------------------------------------------------------------- */}
      <PrizeDetailsDialog
        award={activeAward}
        team={slots.find((slot) => slot.award.id === activeAward?.id)?.team ?? null}
        theme={slots.find((slot) => slot.award.id === activeAward?.id)?.theme}
        open={activeAward !== null}
        onOpenChange={(open) => {
          if (!open) setActiveAward(null);
        }}
      />

      <TeamGalleryDialog
        team={activeTeamSlot?.team ?? null}
        theme={activeTeamSlot?.theme}
        award={activeTeamSlot?.award ?? null}
        open={activeTeamAwardId !== null}
        onOpenChange={(open) => {
          if (!open) setActiveTeamAwardId(null);
        }}
        lockedLabel={lockedLabel}
        lockedSubLabel={lockedSubLabel}
      />

      <EvaluationDetailsDialog open={evaluationOpen} onOpenChange={setEvaluationOpen} />
    </div>
  );
}
