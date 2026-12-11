"use client";

import type { ReactNode } from "react";

/**
 * Standard page header for admin tabs — spatial glassmorphism typography.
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
    <div className="gd-view-head">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="font-hud text-[11px] font-semibold tracking-[0.26em] uppercase opacity-70">
            {eyebrow}
          </p>
        ) : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="gd-view-actions shrink-0">{actions}</div> : null}
    </div>
  );

  if (!framed) return content;

  return <div className="gd-panel mb-2">{content}</div>;
}
