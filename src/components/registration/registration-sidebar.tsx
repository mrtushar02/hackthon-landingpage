"use client";

import { ArrowLeft, Check } from "lucide-react";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Badge } from "@/components/ui/badge";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";

export interface WizardStep {
  n: number;
  label: string;
}

export const WIZARD_STEPS: WizardStep[] = [
  { n: 1, label: "Account" },
  { n: 2, label: "College" },
  { n: 3, label: "Team" },
  { n: 4, label: "Hackathon" },
  { n: 5, label: "Review" },
  { n: 6, label: "Confirm" },
];

/**
 * Six numbered step nodes connected by a line.
 * Completed + current nodes use the brand gradient.
 */
export function StepRail({
  current,
  onJump,
  compact = false,
  className,
}: {
  current: number;
  onJump?: (step: number) => void;
  compact?: boolean;
  className?: string;
}) {
  return (
    <ol
      className={cn("flex w-full items-start", className)}
      aria-label={`Registration progress: step ${current} of ${WIZARD_STEPS.length}`}
    >
      {WIZARD_STEPS.map((step, i) => {
        const isDone = step.n < current;
        const isCurrent = step.n === current;
        const clickable = onJump !== undefined && step.n < current;
        const node = (
          <span
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "relative flex shrink-0 items-center justify-center rounded-full border font-hud text-xs font-semibold tracking-widest transition-colors",
              compact ? "size-7" : "size-9",
              isDone &&
                "border-transparent bg-gradient-to-br from-neon-pink via-electric-purple to-electric-blue text-white",
              isCurrent &&
                "border-neon-pink bg-navy text-neon-pink glow-pink",
              !isDone && !isCurrent && "border-border bg-navy/60 text-muted-foreground"
            )}
          >
            {isDone ? (
              <Check className={compact ? "size-3.5" : "size-4"} aria-hidden="true" />
            ) : (
              <span aria-hidden="true">{step.n}</span>
            )}
            <span className="sr-only">{`Step ${step.n}: ${step.label}`}</span>
          </span>
        );
        return (
          <li
            key={step.n}
            className={cn(
              "flex min-w-0 flex-1 items-start",
              i === WIZARD_STEPS.length - 1 && "flex-none"
            )}
          >
            <div className="flex flex-col items-center gap-1.5">
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onJump?.(step.n)}
                  className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  aria-label={`Go back to step ${step.n}: ${step.label}`}
                >
                  {node}
                </button>
              ) : (
                node
              )}
              {!compact && (
                <span
                  className={cn(
                    "hidden font-hud text-[10px] tracking-[0.18em] uppercase xl:block",
                    isCurrent ? "text-neon-pink" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              )}
            </div>
            {i < WIZARD_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-0.5 min-w-3 flex-1 sm:mx-2",
                  compact ? "mt-3" : "mt-[17px]",
                  isDone
                    ? "bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue"
                    : "bg-border/70"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Desktop brand sidebar for the registration wizard (hidden on mobile). */
export function RegistrationSidebar({ current }: { current: number }) {
  return (
    <aside
      className="sticky top-0 hidden h-screen w-[360px] shrink-0 flex-col overflow-y-auto border-r border-border/60 bg-navy/40 p-8 lg:flex xl:w-[420px] scrollbar-cinematic"
      aria-label="INNOVATEX 6.0 registration information"
    >
      <div className="flex items-center gap-3">
        <ButterflyMark size={44} glow />
        <div>
          <p className="font-display text-xl font-bold leading-tight text-ivory">
            INNOVATEX <span className="text-gradient-brand">6.0</span>
          </p>
          <p className="font-hud text-[11px] tracking-[0.35em] text-cyan-brand uppercase">
            The Next Frontier
          </p>
        </div>
      </div>

      <p className="mt-6 font-hud text-sm tracking-[0.4em] text-muted-foreground uppercase">
        Explore. Register. Innovate.
      </p>

      {/* Decorative Odisha panel */}
      <div
        className="vignette mt-6 h-44 rounded-2xl border border-border/60 bg-gradient-to-br from-electric-purple/25 via-navy-light to-electric-blue/15 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(8, 10, 20, 0.68), rgba(8, 10, 20, 0.68)), url('/images/about-odisha.png')",
        }}
        role="img"
        aria-label="Cinematic view of the Odisha coastline, home of INNOVATEX 6.0"
      >
        <div className="relative z-10 flex h-full flex-col justify-end p-4">
          <p className="font-script text-xl text-ivory">The world of Odisha awaits</p>
          <p className="mt-1 text-xs text-muted-foreground">
            From the Coastal Highway to the GIET campus — your frontier starts here.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <p className="mb-3 font-hud text-[11px] tracking-[0.3em] text-muted-foreground uppercase">
          Registration Steps
        </p>
        <StepRail current={current} />
      </div>

      <div className="mt-8 space-y-3 border-t border-border/60 pt-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Venue</p>
          <p className="text-right text-sm font-medium text-ivory">{eventConfig.venue}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Status</p>
          <Badge
            variant="outline"
            className="border-emerald-400/40 bg-emerald-400/10 text-emerald-400"
          >
            {eventConfig.registrationOpen ? "Registration open" : "Registration closed"}
          </Badge>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Format</p>
          <p className="text-right text-sm font-medium text-ivory">{eventConfig.mode}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate("home")}
        className="mt-auto flex items-center gap-2 pt-8 text-sm text-muted-foreground transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 rounded-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to home
      </button>
    </aside>
  );
}

/** Compact top banner shown on mobile instead of the sidebar. */
export function WizardMobileBanner({ current }: { current: number }) {
  return (
    <header className="border-b border-border/60 bg-navy/60 lg:hidden">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <ButterflyMark size={32} glow />
          <div>
            <p className="font-display text-base font-bold leading-tight text-ivory">
              INNOVATEX <span className="text-gradient-brand">6.0</span>
            </p>
            <p className="font-hud text-[10px] tracking-[0.3em] text-cyan-brand uppercase">
              The Next Frontier
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="hidden border-emerald-400/40 bg-emerald-400/10 text-emerald-400 sm:inline-flex"
        >
          Registration open
        </Badge>
        <button
          type="button"
          onClick={() => navigate("home")}
          className="rounded-md p-2 text-muted-foreground transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label="Back to home"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mx-auto max-w-2xl px-4 pb-4">
        <StepRail current={current} compact />
      </div>
    </header>
  );
}
