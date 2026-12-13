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
import { WinnersStage } from "./winners-stage";
import { PrizeCashCard } from "./prize-cash-card";
import { TeamGalleryFolder } from "./team-gallery-folder";
import { AwardThemeSelector, LeaderboardPanel } from "./teams-leaderboard";
import {
  EvaluationDetailsDialog,
  PrizeDetailsDialog,
  TeamGalleryDialog,
} from "./awards-dialogs";

/** Podium order as it appears left → right on the 2-tier artwork (Runners Up left, Winner right). */
const SLOT_ORDER = [2, 1] as const;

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
      {/* 2-Tier Podium Stage + Winner & Runner-Up Prize Cards             */}
      {/* ---------------------------------------------------------------- */}
      <div className="relative">
        <WinnersStage />

        <div className="awards-slots mx-auto mt-6 grid max-w-4xl grid-cols-1 justify-items-center gap-6 md:grid-cols-2">
          {SLOT_ORDER.map((rank) => {
            const slot = slots.find((candidate) => candidate.award.rank === rank);
            if (!slot) return null;
            const isChampion = rank === 1;

            return (
              <div
                key={slot.award.id}
                className="awards-slot flex w-full max-w-[440px] flex-col"
                style={{ gap: `calc(var(--u) * 16)` }}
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
