"use client";

/**
 * Game HUD — region/landmark (top-left), controls (top-right),
 * minimap (bottom-left), objective + prompts (bottom-centre),
 * contextual controls + speed (bottom-right).
 */
import { useEffect, useState } from "react";
import { Map, Pause, Volume2, VolumeX, Camera, Keyboard } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Minimap } from "./minimap";
import { runtime, useGameStore } from "@/lib/game/state";
import { audio } from "@/lib/game/audio-engine";
import { cn } from "@/lib/utils";

function useRafValue<T>(selector: () => T): T {
  const [val, setVal] = useState<T>(selector);
  useEffect(() => {
    let raf = 0;
    let last = selector();
    const loop = () => {
      const next = selector();
      if (next !== last) {
        last = next;
        setVal(next);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [selector]);
  return val;
}

const CONTROLS_FOOT = [
  ["W A S D", "Move"],
  ["SHIFT", "Sprint"],
  ["MOUSE", "Camera"],
  ["E", "Interact"],
  ["M", "Map"],
  ["ESC", "Pause"],
];

const CONTROLS_DRIVE = [
  ["W / S", "Accelerate / Brake"],
  ["A / D", "Steer"],
  ["SPACE", "Handbrake"],
  ["E", "Exit vehicle"],
];

export function GameHud({
  onOpenMap,
  onPause,
  onPhoto,
}: {
  onOpenMap: () => void;
  onPause: () => void;
  onPhoto: () => void;
}) {
  const regionName = useGameStore((s) => s.regionName);
  const prompt = useGameStore((s) => s.prompt);
  const objective = useGameStore((s) => s.objective);
  const phase = useGameStore((s) => s.phase);
  const muted = useGameStore((s) => s.settings.muted);
  const speed = useRafValue(() => Math.round(runtime.vehicle.speed));
  const gear = useRafValue(() => runtime.vehicle.gear);
  const driving = phase === "DRIVING" || phase === "ENTERING_VEHICLE" || phase === "EXITING_VEHICLE";

  const controls = driving ? CONTROLS_DRIVE : CONTROLS_FOOT;

  return (
    <div
      className="absolute inset-0 z-30 pointer-events-none select-none font-hud"
      aria-hidden={false}
    >
      {/* ============ TOP LEFT — brand + region ============ */}
      <div className="absolute top-4 left-4 md:top-5 md:left-5 flex items-center gap-3">
        <div className="glass-chip rounded-full pl-1.5 pr-4 py-1.5 flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-pink/30 via-electric-purple/30 to-electric-blue/30 flex items-center justify-center">
            <ButterflyMark size={22} />
          </span>
          <div>
            <div className="text-[9px] tracking-[0.3em] text-cyan-brand/80 uppercase">
              Odisha
            </div>
            <div className="text-sm font-semibold tracking-widest text-ivory uppercase">
              {regionName}
            </div>
          </div>
        </div>
      </div>

      {/* ============ TOP RIGHT — actions ============ */}
      <div className="absolute top-4 right-4 md:top-5 md:right-5 flex items-center gap-2 pointer-events-auto">
        <HudButton label="Photo mode (P)" onClick={onPhoto}>
          <Camera className="h-4 w-4" />
        </HudButton>
        <HudButton label="World map (M)" onClick={onOpenMap}>
          <Map className="h-4 w-4" />
        </HudButton>
        <HudButton
          label={muted ? "Unmute" : "Mute"}
          onClick={() => {
            const next = !muted;
            useGameStore.getState().setSettings({ muted: next });
            audio.setVolumes({ muted: next });
          }}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </HudButton>
        <HudButton label="Pause (ESC)" onClick={onPause}>
          <Pause className="h-4 w-4" />
        </HudButton>
      </div>

      {/* ============ BOTTOM LEFT — minimap ============ */}
      <div className="absolute bottom-4 left-4 md:bottom-5 md:left-5 hidden sm:block">
        <Minimap />
      </div>

      {/* ============ BOTTOM CENTRE — prompt + objective ============ */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 w-full px-4 pointer-events-none">
        {prompt && (phase === "ON_FOOT" || phase === "DRIVING") && (
          <div className="hud-frame rounded-full px-5 py-2.5 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <span className="w-7 h-7 rounded-md bg-gradient-to-br from-neon-pink to-electric-purple text-white text-sm font-bold flex items-center justify-center">
              E
            </span>
            <span className="tracking-[0.2em] text-ivory text-sm">{prompt.replace("E — ", "")}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-[11px] tracking-[0.25em] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-pink animate-pulse" />
          <span className="text-ivory/70">{objective}</span>
        </div>
      </div>

      {/* ============ BOTTOM RIGHT — controls + speed ============ */}
      <div className="absolute bottom-4 right-4 md:bottom-5 md:right-5 flex flex-col items-end gap-2">
        {driving && (
          <div className="hud-frame rounded-xl px-4 py-2.5 flex items-center gap-3">
            <div className="text-right">
              <div className="text-3xl font-bold text-ivory leading-none tabular-nums">
                {speed}
              </div>
              <div className="text-[9px] tracking-[0.3em] text-cyan-brand">KM/H</div>
            </div>
            <div className="w-px h-8 bg-white/15" />
            <div
              className={cn(
                "text-xl font-bold",
                gear === "R" ? "text-sunset-orange" : gear === "N" ? "text-muted-foreground" : "text-emerald-400"
              )}
            >
              {gear}
            </div>
          </div>
        )}
        <div className="hidden md:block hud-frame rounded-xl px-3.5 py-2.5 space-y-1">
          {controls.map(([k, v]) => (
            <div key={k} className="flex items-center gap-2 text-[10px] tracking-wider">
              <Keyboard className="h-3 w-3 text-cyan-brand/70" />
              <span className="text-ivory/90 font-semibold w-16">{k}</span>
              <span className="text-muted-foreground">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HudButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="w-9 h-9 rounded-full glass-chip flex items-center justify-center text-ivory/85 hover:text-white hover:border-electric-purple/60 transition-colors"
    >
      {children}
    </button>
  );
}
