"use client";

import type { ReactNode } from "react";

/**
 * Standard page header for admin tabs — PURE LIQUID GLASS style.
 * HUD eyebrow, display title, muted ivory description and optional
 * action buttons. Set `framed` to lift the header onto its own
 * frosted `.glass` card (used where hierarchy benefits, e.g. overview).
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  framed = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  framed?: boolean;
}) {
  const content = (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="font-hud text-[11px] font-semibold tracking-[0.3em] uppercase text-cyan-brand/80">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ivory sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ivory/60">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      ) : null}
    </div>
  );

  if (!framed) return content;

  return (
    <div className="glass glass-sheen rounded-2xl p-5 sm:p-6">{content}</div>
  );
}
