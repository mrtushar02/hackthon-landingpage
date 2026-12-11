"use client";

import { useState } from "react";
import { LiquidGlassCard } from "./liquid-glass-card";

/** Minimal demo — general cards over a rich backdrop with live toggles. */
export function LiquidGlassCardDemo() {
  const [water, setWater] = useState(true);
  const [tilt, setTilt] = useState(true);
  const [selected, setSelected] = useState(false);

  const cards = [
    {
      title: "Build",
      subtitle: "Ship a working prototype in one 30-hour push.",
      badge: "Track 01",
      image: "/images/card-innovation.webp",
      items: ["Prototype in 30 hours", "Mentor at every table"],
    },
    {
      title: "Mentor",
      subtitle: "Industry mentors at every table, all weekend.",
      badge: "Track 02",
      image: "/images/card-collaboration.webp",
      items: ["Industry mentors", "Open-source libraries"],
    },
    {
      title: "Launch",
      subtitle: "Demo live before judges and the campus crowd.",
      badge: "Track 03",
      image: "/images/card-technology.webp",
      items: ["Live demo", "Judges and campus crowd"],
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-midnight px-6 py-20 text-ivory">
      <img
        src="/images/hero-bg-custom.png"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-midnight/30" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        <h2 className="mb-8 font-display text-4xl font-black tracking-tight">
          Liquid glass cards
        </h2>

        <div className="mb-10 flex flex-wrap gap-3">
          {[
            { label: "Water", value: water, set: setWater },
            { label: "Tilt", value: tilt, set: setTilt },
            { label: "Selected", value: selected, set: setSelected },
          ].map((toggle) => (
            <button
              key={toggle.label}
              type="button"
              onClick={() => toggle.set(!toggle.value)}
              aria-pressed={toggle.value}
              className="glass-chip rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              {toggle.label}: {toggle.value ? "on" : "off"}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {cards.map((card, i) => (
            <LiquidGlassCard
              key={card.title}
              title={card.title}
              subtitle={card.subtitle}
              badge={card.badge}
              image={card.image}
              items={card.items}
              water={water}
              tilt={tilt ? 11 : 0}
              selected={selected && i === 0}
              actionLabel="Explore"
              onAction={() => undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default LiquidGlassCardDemo;
