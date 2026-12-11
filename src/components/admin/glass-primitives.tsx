"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, X } from "lucide-react";

export type ChartTone = "coral" | "ink" | "teal" | "ochre";
export type CountFormat = "number" | "percent";

const numberFmt = new Intl.NumberFormat("en-IN");

export const formatCount: Record<CountFormat, (value: number) => string> = {
  number: (value) => numberFmt.format(Math.round(value)),
  percent: (value) => `${value.toFixed(1)}%`,
};

export function GdCounter({
  value,
  format = "number",
}: {
  value: number;
  format?: CountFormat;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const start = prevRef.current;
    prevRef.current = value;
    if (start === value || reduced) return;
    const duration = 520;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + (value - start) * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);

  const text = formatCount[format](reduced ? value : display);
  const exact = formatCount[format](value);
  return (
    <>
      <span aria-hidden="true">{text}</span>
      <span className="gd-sr">{exact}</span>
    </>
  );
}

export function GdPanel({
  title,
  subtitle,
  action,
  className = "",
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`gd-panel ${className}`} data-gd-enter>
      <header className="gd-panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function GdMetric({
  title,
  icon,
  value,
  format,
  change,
  detail,
  tone,
}: {
  title: string;
  icon: ReactNode;
  value: number;
  format?: CountFormat;
  change?: string;
  detail?: string;
  tone?: "teal" | "coral";
}) {
  return (
    <article className="gd-metric" data-tone={tone} data-gd-enter>
      <div className="gd-metric-head">
        <span>{title}</span>
        <span className="gd-metric-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <strong className="gd-metric-value">
        <GdCounter value={value} format={format} />
      </strong>
      <div className="gd-metric-caption">
        {change ? (
          <span className="gd-delta" data-attention={tone === "coral"}>
            {change.startsWith("−") ? (
              <ArrowDownRight aria-hidden="true" />
            ) : (
              <ArrowUpRight aria-hidden="true" />
            )}
            {change}
          </span>
        ) : null}
        <span>{detail ?? "live from database"}</span>
      </div>
    </article>
  );
}

export function GdLegend({
  entries,
}: {
  entries: { label: string; tone: ChartTone }[];
}) {
  return (
    <div className="gd-legend">
      {entries.map(({ label, tone }) => (
        <span key={label}>
          <i data-tone={tone} aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  );
}

export interface GdStackItem {
  label: string;
  lower: number;
  upper: number;
}

export function GdStackChart({
  items,
  labels,
  tones,
  title,
}: {
  items: GdStackItem[];
  labels: [string, string];
  tones: [ChartTone, ChartTone];
  title: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...items.map((item) => item.lower + item.upper)) * 1.15;
  const selected = active === null ? undefined : items[active];

  return (
    <figure className="gd-stack" aria-label={title}>
      <div className="gd-stack-meta">
        <GdLegend
          entries={labels.map((label, index) => ({ label, tone: tones[index] }))}
        />
        {selected ? (
          <span className="gd-chart-readout">
            {selected.label} · {numberFmt.format(selected.lower + selected.upper)}
          </span>
        ) : null}
      </div>
      <div
        className="gd-stack-plot"
        style={{ "--gd-series-count": items.length } as CSSProperties}
        onMouseLeave={() => setActive(null)}
      >
        {items.map((item, index) => {
          const total = item.lower + item.upper;
          const heightPct = total === 0 ? 4 : (total / max) * 100;
          return (
            <button
              type="button"
              className="gd-stack-column"
              key={item.label}
              aria-label={`${item.label}: ${item.lower} ${labels[0]}, ${item.upper} ${labels[1]}`}
              aria-pressed={active === index}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              onMouseEnter={() => setActive(index)}
              onClick={() => setActive(index)}
            >
              <span className="gd-stack-track" aria-hidden="true">
                <span className="gd-stack-bar" style={{ height: `${heightPct}%` }}>
                  {item.upper > 0 ? (
                    <i data-tone={tones[1]} style={{ flexGrow: item.upper }} />
                  ) : null}
                  <i
                    data-tone={tones[0]}
                    style={{ flexGrow: Math.max(item.lower, total === 0 ? 1 : 0) }}
                  />
                </span>
              </span>
              <span className="gd-stack-label" aria-hidden="true">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </figure>
  );
}

export function GdStatusBadge({
  status,
  label,
}: {
  status: "teal" | "coral" | "ochre" | "ink";
  label: string;
}) {
  return (
    <span className="gd-status" data-state={status}>
      <i aria-hidden="true" />
      {label}
    </span>
  );
}

export function GdDialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector("input")?.focus();
  }, []);
  return (
    <dialog
      className="gd-dialog"
      ref={ref}
      aria-labelledby={label}
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <section className="gd-dialog-inner">
        <header>
          <h2 id={label}>{title}</h2>
          <button
            type="button"
            className="gd-icon-button"
            aria-label="Close dialog"
            onClick={() => ref.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
