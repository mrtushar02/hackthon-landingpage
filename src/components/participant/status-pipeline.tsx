"use client";

import { Check } from "lucide-react";

import type { RegistrationStatus } from "@/lib/contracts";
import { cn } from "@/lib/utils";

export const STATUS_META: Record<
  RegistrationStatus,
  { label: string; badgeClassName: string; caption: string }
> = {
  DRAFT: {
    label: "DRAFT",
    badgeClassName: "border-border bg-muted text-muted-foreground",
    caption: "Registration drafted — not yet submitted.",
  },
  SUBMITTED: {
    label: "SUBMITTED",
    badgeClassName: "border-sunset-orange/40 bg-sunset-orange/10 text-sunset-orange",
    caption: "Application submitted — awaiting organizer review.",
  },
  UNDER_REVIEW: {
    label: "UNDER REVIEW",
    badgeClassName: "border-cyan-brand/40 bg-cyan-brand/10 text-cyan-brand",
    caption: "Organizers are reviewing your registration.",
  },
  APPROVED: {
    label: "APPROVED",
    badgeClassName: "border-emerald-400/40 bg-emerald-400/10 text-emerald-400",
    caption: "You are in. See you at the frontier.",
  },
  REJECTED: {
    label: "REJECTED",
    badgeClassName: "border-destructive/40 bg-destructive/10 text-destructive",
    caption: "This registration was not approved. Contact the organizers for details.",
  },
};

const PIPELINE: { status: RegistrationStatus; label: string }[] = [
  { status: "DRAFT", label: "Draft" },
  { status: "SUBMITTED", label: "Submitted" },
  { status: "UNDER_REVIEW", label: "Under Review" },
  { status: "APPROVED", label: "Approved" },
];

/**
 * Horizontal status pipeline: Draft → Submitted → Under Review → Approved.
 * Reached nodes glow with the brand gradient; REJECTED halts the line in red.
 */
export function StatusPipeline({ status }: { status: RegistrationStatus }) {
  const rejected = status === "REJECTED";
  const reachedIndex = rejected
    ? PIPELINE.findIndex((node) => node.status === "SUBMITTED")
    : PIPELINE.findIndex((node) => node.status === status);

  return (
    <div>
      <ol
        className="flex w-full items-start"
        aria-label={`Registration status pipeline: currently ${STATUS_META[status].label}`}
      >
        {PIPELINE.map((node, index) => {
          const reached = index <= reachedIndex;
          const isCurrent = !rejected && node.status === status;
          return (
            <li
              key={node.status}
              className={cn("flex min-w-0 flex-1 items-start", index === PIPELINE.length - 1 && "flex-none")}
            >
              <div className="flex flex-col items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border font-hud text-xs font-semibold transition-colors",
                    reached &&
                      !rejected &&
                      "border-transparent bg-gradient-to-br from-neon-pink via-electric-purple to-electric-blue text-white",
                    rejected && reached && "border-destructive/60 bg-destructive/15 text-destructive",
                    isCurrent && "glow-pink",
                    !reached && "border-border bg-navy/60 text-muted-foreground"
                  )}
                >
                  {reached ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true">{index + 1}</span>
                  )}
                </span>
                <span
                  className={cn(
                    "text-center font-hud text-[10px] tracking-[0.14em] uppercase",
                    isCurrent
                      ? "text-neon-pink"
                      : reached
                        ? "text-ivory"
                        : "text-muted-foreground"
                  )}
                >
                  {node.label}
                </span>
              </div>
              {index < PIPELINE.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-4 h-0.5 min-w-2 flex-1 mx-1.5 sm:mx-2.5",
                    reached && index < reachedIndex
                      ? rejected
                        ? "bg-destructive/60"
                        : "bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue"
                      : "bg-border/70"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">{STATUS_META[status].caption}</p>
    </div>
  );
}
