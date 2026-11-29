"use client";

/**
 * Cinematic intro DOM overlay — deterministic 16s timeline companion to the
 * 3D IntroController inside the canvas. Handles letterbox, red/blue signal
 * sweeps, brand reveal typography, cloud whiteout, skip + sound controls.
 */
import { useEffect, useRef, useState } from "react";
import { SkipForward, Volume2, VolumeX } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { runtime, useGameStore } from "@/lib/game/state";
import { audio } from "@/lib/game/audio-engine";

type IntroStage = "signal" | "arrival" | "wings" | "brand" | "cloud" | "reveal";

function stageFor(t: number): IntroStage {
  if (t < 3) return "signal";
  if (t < 6) return "arrival";
  if (t < 9) return "wings";
  if (t < 11) return "brand";
  if (t < 14) return "cloud";
  return "reveal";
}

export function IntroCinematic({ onSkip }: { onSkip: () => void }) {
  const [stage, setStage] = useState<IntroStage>("signal");
  const [showBrand, setShowBrand] = useState(false);
  const muted = useGameStore((s) => s.settings.muted);
  const lastCue = useRef<string>("");

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const t = runtime.introProgress * 16;
      const s = stageFor(t);
      setStage((prev) => (prev === s ? prev : s));

      // audio cues fired exactly once per stage
      const cues: Record<string, () => void> = {
        signal: () => audio.impact(),
        arrival: () => audio.shimmer(),
        wings: () => audio.shimmer(),
        brand: () => audio.impact(),
      };
      if (s !== lastCue.current && cues[s]) {
        lastCue.current = s;
        cues[s]();
      }
      // brand text shows slightly into the brand stage
      if (s === "brand" || s === "cloud") {
        setShowBrand(true);
      }
      if (s === "reveal") setShowBrand(false);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="absolute inset-0 z-40 pointer-events-none select-none overflow-hidden">
      {/* letterbox bars */}
      <div
        className={`absolute top-0 left-0 right-0 bg-midnight transition-all duration-1000 ease-out ${
          stage === "reveal" ? "h-0" : "h-[9vh]"
        }`}
        style={{ transitionDelay: stage === "reveal" ? "300ms" : "0ms" }}
      />
      <div
        className={`absolute bottom-0 left-0 right-0 bg-midnight transition-all duration-1000 ease-out ${
          stage === "reveal" ? "h-0" : "h-[9vh]"
        }`}
        style={{ transitionDelay: stage === "reveal" ? "300ms" : "0ms" }}
      />

      {/* SCENE 01 — red / blue signal sweeps */}
      {stage === "signal" && (
        <>
          <div
            className="absolute inset-y-0 w-[45%] -left-[45%] animate-sweep"
            style={{
              background:
                "linear-gradient(105deg, transparent 0%, rgba(255,40,70,0.34) 45%, rgba(255,40,70,0.55) 50%, rgba(255,40,70,0.34) 55%, transparent 100%)",
              animationDuration: "3.2s",
            }}
          />
          <div
            className="absolute inset-y-0 w-[45%] -left-[45%] animate-sweep"
            style={{
              background:
                "linear-gradient(75deg, transparent 0%, rgba(33,137,255,0.3) 45%, rgba(33,137,255,0.5) 50%, rgba(33,137,255,0.3) 55%, transparent 100%)",
              animationDuration: "3.6s",
              animationDelay: "0.7s",
            }}
          />
          <div className="absolute inset-0 bg-midnight/55" />
        </>
      )}

      {/* dark vignette during the butterfly scenes */}
      {(stage === "arrival" || stage === "wings") && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,10,20,0.75)_100%)] transition-opacity duration-700" />
      )}

      {/* SCENE 04 — brand reveal */}
      {showBrand && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 animate-in fade-in duration-700">
          <div
            className="flex items-center gap-4 animate-in slide-in-from-bottom-6 duration-1000 fill-mode-both"
            style={{ animationDelay: "0ms" }}
          >
            <h1 className="font-display font-black text-6xl md:text-8xl tracking-tight text-ivory title-stroke">
              INNOVATEX
            </h1>
          </div>
          <div
            className="text-gradient-pink-blue font-display font-black text-7xl md:text-9xl leading-none animate-in slide-in-from-bottom-8 duration-1000 fill-mode-both"
            style={{ animationDelay: "150ms" }}
          >
            6.0
          </div>
          <div
            className="font-script text-neon-pink text-3xl md:text-4xl -rotate-2 mt-1 animate-in fade-in slide-in-from-bottom-4 duration-1000 fill-mode-both"
            style={{ animationDelay: "350ms" }}
          >
            The Next Frontier
          </div>
          {/* light sweep across the title */}
          <div className="absolute top-1/2 left-0 right-0 h-40 -translate-y-1/2 overflow-hidden pointer-events-none">
            <div
              className="absolute inset-y-0 w-40 animate-sweep"
              style={{
                background:
                  "linear-gradient(105deg, transparent, rgba(255,255,255,0.35) 50%, transparent)",
                animationDuration: "1.6s",
                animationIterationCount: "1",
              }}
            />
          </div>
        </div>
      )}

      {/* SCENE 05 — cloud whiteout */}
      {(stage === "cloud" || (stage === "reveal" && runtime.introProgress < 0.97)) && (
        <div
          className="absolute inset-0 transition-opacity duration-[1500ms]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(226,214,246,0.98) 0%, rgba(196,178,232,0.9) 45%, rgba(146,108,220,0.75) 100%)",
            opacity: stage === "cloud" ? 0.92 : Math.max(0, (runtime.introProgress - 0.875) / 0.095) * 0.92,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* skip + sound — pointer-events enabled */}
      <div className="absolute bottom-[11vh] right-5 md:bottom-[11vh] md:right-8 flex items-center gap-2 pointer-events-auto z-50">
        <button
          onClick={() => {
            const next = !muted;
            useGameStore.getState().setSettings({ muted: next });
            audio.setVolumes({ muted: next });
          }}
          aria-label={muted ? "Unmute" : "Mute"}
          className="w-9 h-9 rounded-full glass-chip flex items-center justify-center text-ivory/80 hover:text-white"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          onClick={onSkip}
          className="glass-chip rounded-full pl-3 pr-4 py-2 flex items-center gap-2 text-ivory/90 hover:text-white text-xs tracking-[0.25em] uppercase font-hud"
        >
          <SkipForward className="h-4 w-4" />
          Skip Intro
        </button>
      </div>

      {/* subtle brand mark top-center during butterfly scenes */}
      {(stage === "arrival" || stage === "wings") && (
        <div className="absolute top-[10vh] left-1/2 -translate-x-1/2 opacity-40">
          <ButterflyMark size={30} glow />
        </div>
      )}
    </div>
  );
}
