"use client";

import Image from "next/image";
import {
  Award as AwardIcon,
  CheckCircle2,
  ExternalLink,
  Lock,
  Scale,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { judgingCriteria } from "@/lib/content/event-data";
import { formatAwardAmount } from "@/lib/content/awards-data";
import type { Award, AwardTheme, Team } from "@/types/awards";
import { FolderLockedNotice } from "./team-gallery-folder";

/* ------------------------------------------------------------------ */
/* Prize details                                                       */
/* ------------------------------------------------------------------ */

export interface PrizeDetailsDialogProps {
  award: Award | null;
  team: Team | null;
  theme: AwardTheme | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PrizeDetailsDialog({
  award,
  team,
  theme,
  open,
  onOpenChange,
}: PrizeDetailsDialogProps) {
  if (!award) return null;
  const announced = award.amount !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="awards-dialog max-w-lg">
        <DialogHeader>
          <span
            className="font-hud text-[11px] font-semibold uppercase tracking-[0.32em]"
            style={{ color: award.accent }}
          >
            {award.title}
          </span>
          <DialogTitle className="font-display text-2xl font-black tracking-tight text-ivory">
            {award.label}
          </DialogTitle>
          <DialogDescription className="text-ivory/70">{award.eligibility}</DialogDescription>
        </DialogHeader>

        <div
          className="rounded-2xl border p-5"
          style={{
            borderColor: `${award.accent}55`,
            background: `linear-gradient(150deg, ${award.accent}22, rgba(12,16,32,0.72) 60%)`,
          }}
        >
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/70">
            Cash prize
          </span>
          <p
            className="mt-1 font-display font-black"
            style={{
              color: award.accent,
              fontSize: announced ? "clamp(1.75rem, 6vw, 2.4rem)" : "1.05rem",
              letterSpacing: announced ? "-0.01em" : "0.12em",
            }}
          >
            {formatAwardAmount(award.amount)}
          </p>
          <p className="mt-2 flex items-center gap-2 font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/65">
            {announced ? (
              <Sparkles className="size-3.5" aria-hidden="true" />
            ) : (
              <Lock className="size-3.5" aria-hidden="true" />
            )}
            {announced
              ? "Confirmed by the organizing desk"
              : "Confirmed on stage at the awards ceremony"}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-ivory/10 bg-ivory/[0.03] p-3">
            <dt className="font-hud text-[10px] uppercase tracking-[0.26em] text-ivory/55">Scope</dt>
            <dd className="mt-1 font-hud text-sm font-semibold text-ivory">
              {award.scope === "theme" ? "One team per theme" : "One team overall"}
            </dd>
          </div>
          <div className="rounded-xl border border-ivory/10 bg-ivory/[0.03] p-3">
            <dt className="font-hud text-[10px] uppercase tracking-[0.26em] text-ivory/55">Theme</dt>
            <dd className="mt-1 flex items-center gap-2 font-hud text-sm font-semibold text-ivory">
              {theme ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                  />
                  {theme.title}
                </>
              ) : (
                "Decided at the event"
              )}
            </dd>
          </div>
        </dl>

        {team ? (
          <div className="rounded-xl border border-ivory/10 bg-ivory/[0.03] p-4">
            <p className="font-hud text-[10px] uppercase tracking-[0.26em] text-ivory/55">
              Awarded to
            </p>
            <p className="mt-1 font-display text-lg font-bold text-ivory">{team.name}</p>
            <p className="font-hud text-sm text-ivory/75">{team.project}</p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-ivory/15 bg-ivory/[0.02] p-4">
            <p className="flex items-center gap-2 font-hud text-xs uppercase tracking-[0.2em] text-ivory/70">
              <Lock className="size-3.5" aria-hidden="true" />
              Recipient to be announced
            </p>
          </div>
        )}

        {award.benefits.length > 0 ? (
          <ul className="space-y-2">
            {award.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5 text-sm text-ivory/80">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0"
                  style={{ color: award.accent }}
                  aria-hidden="true"
                />
                {benefit}
              </li>
            ))}
          </ul>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Team gallery                                                        */
/* ------------------------------------------------------------------ */

export interface TeamGalleryDialogProps {
  team: Team | null;
  theme: AwardTheme | undefined;
  award: Award | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lockedLabel: string;
  lockedSubLabel: string;
}

export function TeamGalleryDialog({
  team,
  theme,
  award,
  open,
  onOpenChange,
  lockedLabel,
  lockedSubLabel,
}: TeamGalleryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="awards-dialog max-h-[88vh] max-w-2xl overflow-y-auto">
        {team ? (
          <>
            <DialogHeader>
              <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.32em] text-ivory/60">
                Team folder
              </span>
              <DialogTitle className="font-display text-2xl font-black tracking-tight text-ivory">
                {team.name}
              </DialogTitle>
              <DialogDescription className="text-ivory/70">
                {team.project}
                {theme ? ` · ${theme.title}` : ""}
              </DialogDescription>
            </DialogHeader>

            {award ? (
              <div
                className="flex items-center gap-3 rounded-xl border px-4 py-3"
                style={{
                  borderColor: `${award.accent}55`,
                  background: `linear-gradient(120deg, ${award.accent}1f, rgba(12,16,32,0.6))`,
                }}
              >
                <AwardIcon
                  className="size-5 shrink-0"
                  style={{ color: award.accent }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-hud text-[10px] uppercase tracking-[0.26em] text-ivory/60">
                    {award.title}
                  </p>
                  <p className="font-display text-sm font-bold text-ivory">{award.label}</p>
                </div>
                <span
                  className="ml-auto font-display text-sm font-black"
                  style={{ color: award.accent }}
                >
                  {formatAwardAmount(award.amount)}
                </span>
              </div>
            ) : null}

            {team.photos.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {team.photos.map((photo) => (
                  <li
                    key={photo.id}
                    className="relative aspect-[4/3] overflow-hidden rounded-xl border border-ivory/15"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 640px) 45vw, 220px"
                      unoptimized={photo.src.startsWith("/api/")}
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="rounded-xl border border-ivory/10 bg-ivory/[0.03] p-4">
              <p className="flex items-center gap-2 font-hud text-[10px] uppercase tracking-[0.26em] text-ivory/55">
                <Users className="size-3.5" aria-hidden="true" />
                Members ({team.members.length})
              </p>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {team.members.map((member) => (
                  <li key={member.id} className="text-sm text-ivory/85">
                    <span className="font-semibold">{member.name}</span>
                    <span className="block font-hud text-xs uppercase tracking-[0.16em] text-ivory/55">
                      {member.role}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {team.projectUrl ? (
              <a
                href={team.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 self-start rounded-full border border-ivory/20 px-4 py-2 font-hud text-xs font-semibold uppercase tracking-[0.2em] text-ivory transition hover:border-ivory/45 hover:bg-ivory/10"
              >
                Project repository
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="sr-only">{lockedLabel}</DialogTitle>
              <DialogDescription className="sr-only">{lockedSubLabel}</DialogDescription>
            </DialogHeader>
            <FolderLockedNotice label={lockedLabel} sub={lockedSubLabel} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Evaluation details (judging criteria)                               */
/* ------------------------------------------------------------------ */

export interface EvaluationDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * The judging criteria used to live as a visible panel in this section. It is
 * now an accessible dialog so the leaderboard can take the stage, while the
 * weights stay one click away.
 */
export function EvaluationDetailsDialog({ open, onOpenChange }: EvaluationDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="awards-dialog max-w-lg">
        <DialogHeader>
          <span className="flex items-center gap-2 font-hud text-[11px] font-semibold uppercase tracking-[0.32em] text-ivory/60">
            <Scale className="size-3.5" aria-hidden="true" />
            Evaluation details
          </span>
          <DialogTitle className="font-display text-2xl font-black tracking-tight text-ivory">
            Judging Criteria
          </DialogTitle>
          <DialogDescription className="text-ivory/70">
            Every project is scored against the same four weighted criteria, across every theme.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-4">
          {judgingCriteria.map((criterion) => (
            <li key={criterion.id}>
              <div className="flex items-center justify-between">
                <span className="font-hud text-xs font-semibold uppercase tracking-[0.2em] text-ivory/80">
                  {criterion.label}
                </span>
                <span className="font-display text-sm font-black text-ivory">
                  {criterion.weight}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sunset-orange via-neon-pink to-electric-purple"
                  style={{ width: `${criterion.weight}%` }}
                />
              </div>
            </li>
          ))}
        </ul>

        <p className="font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/55">
          Total 100% · scores out of 100
        </p>
      </DialogContent>
    </Dialog>
  );
}
