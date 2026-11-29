"use client";

/**
 * Pause menu + settings (quality, audio, sensitivity, reduced motion).
 */
import { useEffect } from "react";
import {
  Home,
  Map as MapIcon,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useGameStore, type Quality } from "@/lib/game/state";
import { audio } from "@/lib/game/audio-engine";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";

export function PauseMenu({
  onResume,
  onOpenMap,
  onRestartIntro,
}: {
  onResume: () => void;
  onOpenMap: () => void;
  onRestartIntro: () => void;
}) {
  const settings = useGameStore((s) => s.settings);
  const setSettings = useGameStore((s) => s.setSettings);

  useEffect(() => {
    audio.setVolumes({
      master: settings.masterVolume,
      music: settings.musicVolume,
      sfx: settings.sfxVolume,
      muted: settings.muted,
    });
  }, [settings]);

  return (
    <div className="absolute inset-0 z-50 bg-midnight/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl hud-frame p-6 md:p-8 max-h-[92vh] overflow-y-auto scrollbar-cinematic">
        {/* header */}
        <div className="flex items-center gap-3 mb-6">
          <ButterflyMark size={40} glow />
          <div>
            <div className="font-hud tracking-[0.35em] text-cyan-brand text-[10px] uppercase">
              Game Paused
            </div>
            <h2 className="font-display font-bold text-2xl text-ivory">Pause Menu</h2>
          </div>
        </div>

        {/* actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
          <Button
            onClick={onResume}
            className="bg-gradient-to-r from-neon-pink to-electric-purple hover:opacity-90 text-white"
          >
            <Play className="h-4 w-4 mr-2" /> Resume
          </Button>
          <Button variant="outline" onClick={onOpenMap}>
            <MapIcon className="h-4 w-4 mr-2" /> Map
          </Button>
          <Button variant="outline" onClick={onRestartIntro}>
            <RotateCcw className="h-4 w-4 mr-2" /> Replay Intro
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              audio.stopEngine();
              navigate("home");
            }}
          >
            <Home className="h-4 w-4 mr-2" /> Exit to Site
          </Button>
        </div>

        {/* settings */}
        <div className="space-y-6">
          <h3 className="font-hud tracking-[0.3em] text-xs uppercase text-muted-foreground">
            Graphics
          </h3>
          <div className="flex flex-wrap gap-2">
            {(["high", "medium", "low"] as Quality[]).map((q) => (
              <button
                key={q}
                onClick={() => setSettings({ quality: q })}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm tracking-widest uppercase font-hud border transition-colors",
                  settings.quality === q
                    ? "border-electric-purple bg-electric-purple/20 text-ivory"
                    : "border-white/15 text-muted-foreground hover:border-white/30"
                )}
              >
                {q}
              </button>
            ))}
          </div>

          <h3 className="font-hud tracking-[0.3em] text-xs uppercase text-muted-foreground">
            Audio
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SettingSlider
              label="Master"
              value={settings.masterVolume}
              onChange={(v) => setSettings({ masterVolume: v })}
            />
            <SettingSlider
              label="Music / Ambience"
              value={settings.musicVolume}
              onChange={(v) => setSettings({ musicVolume: v })}
            />
            <SettingSlider
              label="SFX"
              value={settings.sfxVolume}
              onChange={(v) => setSettings({ sfxVolume: v })}
            />
          </div>
          <button
            onClick={() => setSettings({ muted: !settings.muted })}
            className="flex items-center gap-2 text-sm text-ivory/85 hover:text-white"
          >
            {settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {settings.muted ? "Muted" : "Sound on"}
          </button>

          <h3 className="font-hud tracking-[0.3em] text-xs uppercase text-muted-foreground">
            Controls
          </h3>
          <SettingSlider
            label="Mouse sensitivity"
            value={settings.sensitivity / 2}
            onChange={(v) => setSettings({ sensitivity: v * 2 })}
          />

          <label className="flex items-center gap-3 text-sm text-ivory/85 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => setSettings({ reducedMotion: e.target.checked })}
              className="w-4 h-4 accent-[#923df2]"
            />
            Reduced motion (disables HUD shake and intro flourish)
          </label>
        </div>

        <div className="mt-6 text-[11px] text-muted-foreground leading-relaxed">
          INNOVATEX 6.0 — ODISHA: THE NEXT FRONTIER. All audio is original,
          synthesized in-browser via the spatial audio engine. No copyrighted
          game assets are used.
        </div>
      </div>
    </div>
  );
}

function SettingSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground tracking-wider uppercase">
        {label}
      </Label>
      <Slider
        value={[Math.round(value * 100)]}
        min={0}
        max={100}
        step={1}
        onValueChange={(v) => onChange(v[0] / 100)}
      />
    </div>
  );
}
