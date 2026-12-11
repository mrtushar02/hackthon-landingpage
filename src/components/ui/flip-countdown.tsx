"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Target for the countdown — the opening ceremony on 13 March 2027. */
const TARGET = new Date("2027-03-13T00:00:00");

type Units = { days: number; hours: number; minutes: number; seconds: number };

function diff(target: Date): Units {
  const ms = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    minutes: Math.floor((ms / 60_000) % 60),
    seconds: Math.floor((ms / 1_000) % 60),
  };
}

const ZERO: Units = { days: 0, hours: 0, minutes: 0, seconds: 0 };

/**
 * One split-flap tile. The card is split in half. On a change the OLD top
 * flap falls away to reveal the NEW upper digit, then the NEW bottom flap
 * swings in over the OLD lower digit. Keeping the static halves and the two
 * flaps on the same value snapshot is what makes the reveal read as one
 * mechanical motion — especially on the once-a-second seconds tile.
 */
function FlipTile({ value, label }: { value: number; label: string }) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(value);
  const [flipping, setFlipping] = useState(false);
  const currentRef = useRef(value);

  useEffect(() => {
    if (value === currentRef.current) return;
    setPrevious(currentRef.current);
    currentRef.current = value;
    setCurrent(value);
    setFlipping(true);
    // matches the two 0.31s CSS flap phases end-to-end
    const t = window.setTimeout(() => setFlipping(false), 620);
    return () => window.clearTimeout(t);
  }, [value]);

  const next = String(current).padStart(2, "0");
  const prev = String(previous).padStart(2, "0");

  return (
    <div className="flip-tile">
      <div className="flip-tile__card">
        {/* static upper: the new digit is exposed as the old top flap falls */}
        <div className="flip-tile__half flip-tile__half--top">
          <span>{next}</span>
        </div>
        {/* static lower: keeps the old digit until the new flap covers it */}
        <div className="flip-tile__half flip-tile__half--bottom">
          <span>{flipping ? prev : next}</span>
        </div>
        {/* one animation cycle per value change */}
        {flipping && (
          <div key={current} className="flip-tile__flaps">
            <div className="flip-tile__flap flip-tile__flap--top">
              <span>{prev}</span>
            </div>
            <div className="flip-tile__flap flip-tile__flap--bottom">
              <span>{next}</span>
            </div>
          </div>
        )}
        {/* hinge + side pins */}
        <span aria-hidden className="flip-tile__hinge" />
        <span aria-hidden className="flip-tile__pin flip-tile__pin--left" />
        <span aria-hidden className="flip-tile__pin flip-tile__pin--right" />
      </div>
      <span className="flip-tile__label">{label}</span>
    </div>
  );
}

export function FlipCountdown({ className }: { className?: string }) {
  // Start at zero on both server and client so hydration matches, then
  // populate the real remaining time on mount.
  const [units, setUnits] = useState<Units>(ZERO);

  useEffect(() => {
    setUnits(diff(TARGET));
    let timer = 0;
    // Re-schedule against the next real second boundary so the seconds tile
    // advances once per tick instead of drifting with a fixed 1s interval.
    const tick = () => {
      setUnits(diff(TARGET));
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 8);
    };
    timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 8);
    return () => window.clearTimeout(timer);
  }, []);

  const tiles = [
    { value: units.days, label: "Days" },
    { value: units.hours, label: "Hours" },
    { value: units.minutes, label: "Minutes" },
    { value: units.seconds, label: "Seconds" },
  ];

  return (
    <div className={cn("flip-countdown", className)} aria-live="off">
      {tiles.map((tile) => (
        <FlipTile key={tile.label} value={tile.value} label={tile.label} />
      ))}
    </div>
  );
}
