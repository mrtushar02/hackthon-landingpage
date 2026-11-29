"use client";

import { ArrowLeft, Check } from "lucide-react";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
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
 * Completed + current nodes use soft brand gradient fills; tracks stay white/10.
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
                "border-white/20 bg-gradient-to-br from-neon-pink/30 via-electric-purple/40 to-electric-blue/30 text-ivory",
              isCurrent &&
                "border-electric-purple/60 bg-gradient-to-br from-electric-purple/35 to-electric-blue/20 text-ivory",
              !isDone && !isCurrent && "border-white/15 bg-white/5 text-muted-foreground"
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
                    isCurrent ? "text-cyan-brand" : "text-muted-foreground"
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
                  isDone ? "bg-white/25" : "bg-white/10"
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
      className="glass-deep sticky top-0 hidden h-screen w-[360px] shrink-0 flex-col overflow-y-auto border-y-0! border-l-0! p-8 lg:flex xl:w-[420px] scrollbar-cinematic"
      aria-label="INNOVATEX 6.0 registration information"
    >
      {/* Dimmed campus backdrop with a gradient mask */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.16]"
          style={{
            backgroundImage: "url('/images/region-campus.png')",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 55%, transparent 85%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 55%, transparent 85%)",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-full flex-col">
        <div className="flex items-center gap-3">
          <ButterflyMark size={44} glow={false} />
          <div>
            <p className="font-display text-xl font-bold leading-tight text-ivory">
              INNOVATEX <span className="text-gradient-brand">6.0</span>
            </p>
          </div>
        </div>

        <span className="section-pill mt-4 w-fit">The Next Frontier</span>

        <p className="mt-7 font-hud text-[11px] tracking-[0.32em] text-ivory/50 uppercase">
          Explore. Register. Innovate.
        </p>

        {/* Decorative Odisha panel */}
        <div
          className="glass-chip mt-6 h-44 overflow-hidden rounded-2xl"
          role="img"
          aria-label="Cinematic view of the Odisha coastline, home of INNOVATEX 6.0"
        >
          <div className="relative flex h-full flex-col justify-end p-4">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center opacity-40"
              style={{ backgroundImage: "url('/images/about-odisha.png')" }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/40 to-transparent"
            />
            <div className="relative">
              <p className="font-script text-xl text-ivory">The world of Odisha awaits</p>
              <p className="mt-1 text-xs text-muted-foreground">
                From the Coastal Highway to the GIET campus — your frontier starts here.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-3 font-hud text-[11px] tracking-[0.3em] text-ivory/60 uppercase">
            Registration Steps
          </p>
          <StepRail current={current} />
        </div>

        {/* Event info — plain muted rows */}
        <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Venue</p>
            <p className="text-right text-sm font-medium text-ivory">{eventConfig.venue}</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Status</p>
            <p className="flex items-center gap-1.5 text-right text-sm font-medium text-ivory">
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  eventConfig.registrationOpen ? "bg-emerald-400" : "bg-muted-foreground"
                )}
              />
              {eventConfig.registrationOpen ? "Registration open" : "Registration closed"}
            </p>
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
      </div>
    </aside>
  );
}

/** Compact top banner shown on mobile instead of the sidebar. */
export function WizardMobileBanner({ current }: { current: number }) {
  return (
    <header className="glass-deep sticky top-0 z-30 rounded-none border-x-0! border-t-0! lg:hidden">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <ButterflyMark size={32} glow={false} />
          <div>
            <p className="font-display text-base font-bold leading-tight text-ivory">
              INNOVATEX <span className="text-gradient-brand">6.0</span>
            </p>
            <p className="font-hud text-[10px] tracking-[0.3em] text-cyan-brand uppercase">
              The Next Frontier
            </p>
          </div>
        </div>
        <span className="glass-chip hidden items-center gap-1.5 rounded-full px-3 py-1 font-hud text-[10px] tracking-[0.2em] text-ivory/80 uppercase sm:inline-flex">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
          Registration open
        </span>
        <button
          type="button"
          onClick={() => navigate("home")}
          className="glass-chip rounded-full p-2 text-ivory/75 transition-colors hover:bg-white/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
