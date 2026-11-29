"use client";

/**
 * WORLD VIEW — ODISHA: THE NEXT FRONTIER
 * Flow: loading experience → ENTER WORLD (user gesture: audio start) →
 * 16s cinematic intro (skippable) → playable open world with HUD.
 * WebGL fallback keeps the site usable when 3D is unavailable.
 */
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import * as THREE from "three";
import { ArrowLeft, Gamepad2, Volume2, Zap, Map, ShieldAlert } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import { GameHud } from "./hud/hud";
import { WorldMap } from "./hud/world-map";
import { PauseMenu } from "./hud/pause-menu";
import { PhotoHud } from "./hud/photo-hud";
import { DiscoveryCard, RegionBanner, ControlHint } from "./hud/overlays";
import { IntroCinematic } from "./intro/intro-cinematic";
import { TouchControls } from "./hud/touch-controls";
import { useGameStore, runtime, type GamePhase } from "@/lib/game/state";
import { input, attachInput, detachInput, requestPointerLock, consume } from "@/lib/game/input";
import { audio } from "@/lib/game/audio-engine";
import { navigate } from "@/lib/router";

const Canvas = dynamic(() => import("@react-three/fiber").then((m) => m.Canvas), {
  ssr: false,
});
const GameScene = dynamic(() => import("./game-scene").then((m) => m.GameScene), {
  ssr: false,
});

type Stage = "loading" | "intro" | "play";

function supportsWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext("webgl2") || c.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function WorldView() {
  const [stage, setStage] = useState<Stage>("loading");
  const [webglOk] = useState(() => (typeof window === "undefined" ? true : supportsWebGL()));
  const [mapOpen, setMapOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phase = useGameStore((s) => s.phase);
  const hudVisible = useGameStore((s) => s.hudVisible);
  const settings = useGameStore((s) => s.settings);
  const isTouch = useGameStore((s) => s.isTouch);

  /* touch detection */
  useEffect(() => {
    const isTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    useGameStore.getState().setIsTouch(isTouch);
    if (isTouch) {
      useGameStore.getState().setSettings({ quality: "low" });
    }
  }, []);

  const pause = useCallback(() => {
    const st = useGameStore.getState();
    if (document.pointerLockElement) document.exitPointerLock();
    st.setPhase("PAUSED");
    setPaused(true);
    audio.blip(300, 0.08, "sine", 0.06);
  }, []);

  const resume = useCallback(() => {
    const st = useGameStore.getState();
    const back = st.previousPhase ?? "ON_FOOT";
    st.setPhase(back === "PAUSED" || back === "INTRO" ? "ON_FOOT" : back);
    setPaused(false);
    setMapOpen(false);
    requestPointerLock(canvasRef.current);
  }, []);

  const enterPhoto = useCallback(() => {
    const st = useGameStore.getState();
    st.setPhase("PHOTO");
    input.freeLook = true;
    setPhotoMode(true);
    if (document.pointerLockElement) document.exitPointerLock();
    audio.blip(700, 0.1, "triangle", 0.08);
  }, []);

  const exitPhoto = useCallback(() => {
    const st = useGameStore.getState();
    input.freeLook = false;
    const back = st.previousPhase === "DRIVING" ? "DRIVING" : "ON_FOOT";
    st.setPhase(back);
    setPhotoMode(false);
    requestPointerLock(canvasRef.current);
  }, []);

  const skipIntro = useCallback(() => {
    const st = useGameStore.getState();
    st.setPhase("ON_FOOT");
    st.setHudVisible(true);
    runtime.introProgress = 1;
    audio.blip(880, 0.12, "triangle", 0.1);
  }, []);

  /* keyboard-driven UI (map/pause/photo) via input one-shots */
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (consume("pausePressed")) {
        const st = useGameStore.getState();
        if (st.phase === "INTRO") {
          // ESC during intro = skip
          skipIntro();
        } else if (mapOpen) {
          setMapOpen(false);
        } else if (photoMode) {
          exitPhoto();
        } else if (st.phase === "PAUSED") {
          resume();
        } else if (st.phase === "ON_FOOT" || st.phase === "DRIVING") {
          pause();
        }
      }
      if (consume("mapPressed")) {
        const st = useGameStore.getState();
        if (st.phase === "ON_FOOT" || st.phase === "DRIVING" || st.phase === "PAUSED") {
          setMapOpen((v) => !v);
          if (!mapOpen) {
            if (document.pointerLockElement) document.exitPointerLock();
            if (st.phase !== "PAUSED") pause();
          } else {
            resume();
          }
        }
      }
      if (consume("photoPressed")) {
        const st = useGameStore.getState();
        if (st.phase === "ON_FOOT" || st.phase === "DRIVING") {
          enterPhoto();
        } else if (st.phase === "PHOTO") {
          exitPhoto();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mapOpen, photoMode, pause, resume, enterPhoto, exitPhoto, skipIntro]);

  /* mount / unmount */
  useEffect(() => {
    attachInput();
    // debug handles (harmless; useful for QA automation)
    (window as unknown as Record<string, unknown>).__ixRuntime = runtime;
    (window as unknown as Record<string, unknown>).__ixInput = input;
    (window as unknown as Record<string, unknown>).__ixStore = useGameStore;
    return () => {
      detachInput();
      audio.stopEngine();
      input.freeLook = false;
    };
  }, []);

  /* enter the world (user gesture — required for audio) */
  const enterWorld = useCallback(() => {
    audio.setVolumes({
      master: settings.masterVolume,
      music: settings.musicVolume,
      sfx: settings.sfxVolume,
      muted: settings.muted,
    });
    void audio.start();
    setStage("intro");
    useGameStore.getState().setPhase("INTRO");
  }, [settings]);

  /* derived stage: once gameplay starts, the intro overlay yields to play
     (all post-intro phases keep the play stage, incl. pause/photo) */
  const PLAY_PHASES: GamePhase[] = [
    "ON_FOOT",
    "DRIVING",
    "PAUSED",
    "PHOTO",
    "INTERACTING",
    "ENTERING_VEHICLE",
    "EXITING_VEHICLE",
  ];
  const effectiveStage: Stage =
    stage === "intro" && PLAY_PHASES.includes(phase) ? "play" : stage;

  /* wheel zoom in photo mode */
  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (photoMode) {
        runtime.photoDist = Math.min(22, Math.max(3, runtime.photoDist + e.deltaY * 0.01));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: true });
    return () => el.removeEventListener("wheel", onWheel);
  }, [photoMode]);

  /* keep canvas reference for pointer lock + capture */
  useEffect(() => {
    canvasRef.current = document.querySelector("canvas[data-engine]");
  });

  if (!webglOk) {
    return <WebGLFallback />;
  }

  return (
    <div className="fixed inset-0 bg-midnight overflow-hidden" role="application" aria-label="INNOVATEX open world">
      {/* ============ 3D CANVAS ============ */}
      {effectiveStage !== "loading" && (
        <div ref={canvasWrapRef} className="absolute inset-0">
          <Suspense fallback={null}>
            <Canvas
              shadows
              dpr={
                settings.quality === "high"
                  ? [1, 1.75]
                  : settings.quality === "medium"
                    ? [1, 1.35]
                    : [0.75, 1]
              }
              camera={{ fov: 58, near: 0.1, far: 4200, position: [-660, 24, 500] }}
              gl={{ antialias: settings.quality !== "low", powerPreference: "high-performance", preserveDrawingBuffer: true }}
              onCreated={({ gl, scene }) => {
                gl.domElement.setAttribute("data-engine", "three");
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = 1.05;
                scene.fog = new THREE.FogExp2("#07060f", 0.0018);
                canvasRef.current = gl.domElement;
              }}
            >
              <GameScene />
            </Canvas>
          </Suspense>
        </div>
      )}

      {/* ============ LOADING EXPERIENCE ============ */}
      {effectiveStage === "loading" && <WorldLoading onEnter={enterWorld} />}

      {/* ============ CINEMATIC INTRO OVERLAY ============ */}
      {effectiveStage === "intro" && phase === "INTRO" && <IntroCinematic onSkip={skipIntro} />}

      {/* ============ GAMEPLAY HUD ============ */}
      {effectiveStage === "play" && hudVisible && !photoMode && (
        <GameHud
          onOpenMap={() => {
            setMapOpen(true);
            pause();
          }}
          onPause={pause}
          onPhoto={enterPhoto}
        />
      )}

      {effectiveStage === "play" && !photoMode && <DiscoveryCard />}
      {effectiveStage === "play" && !photoMode && <RegionBanner />}

      {effectiveStage === "play" && (phase === "ON_FOOT" || phase === "DRIVING") && !photoMode && !mapOpen && (
        <ControlHint canvasRef={canvasRef} />
      )}

      {effectiveStage === "play" && isTouch && !photoMode && !mapOpen && !paused && (
        <TouchControls />
      )}

      {/* ============ OVERLAYS ============ */}
      {mapOpen && effectiveStage === "play" && (
        <WorldMap
          onClose={() => {
            setMapOpen(false);
            resume();
          }}
        />
      )}

      {paused && !mapOpen && (
        <PauseMenu
          onResume={resume}
          onOpenMap={() => setMapOpen(true)}
          onRestartIntro={() => {
            setPaused(false);
            setStage("intro");
            runtime.requestReplayIntro = true;
          }}
        />
      )}

      {photoMode && <PhotoHud onExit={exitPhoto} />}

      {/* exit-to-site affordance during intro */}
      {effectiveStage === "intro" && (
        <button
          onClick={() => navigate("home")}
          className="absolute top-4 left-4 z-50 glass-chip rounded-full pl-3 pr-4 py-2 flex items-center gap-2 text-ivory/80 hover:text-white text-xs font-hud tracking-[0.2em] uppercase"
        >
          <ArrowLeft className="h-4 w-4" /> Back to site
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading experience                                                  */
/* ------------------------------------------------------------------ */

const LOADING_STEPS = [
  "Surveying the Odisha coastline…",
  "Raising Kalinga temple spires…",
  "Painting the Coastal GT…",
  "Tuning the spatial audio engine…",
  "Charting the open world…",
];

function WorldLoading({ onEnter }: { onEnter: () => void }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const reduced = useGameStore((s) => s.settings.reducedMotion);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min((performance.now() - start) / 2200, 1);
      setProgress(Math.round(t * 100));
      if (t >= 1) {
        setReady(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stepIndex = Math.min(Math.floor((progress / 100) * LOADING_STEPS.length), LOADING_STEPS.length - 1);

  return (
    <div className="absolute inset-0 bg-midnight flex flex-col overflow-hidden">
      {/* ambient glows */}
      <div className="absolute -top-40 -left-40 w-[560px] h-[560px] rounded-full bg-electric-purple/20 blur-[140px] animate-pulse-glow" />
      <div className="absolute -bottom-52 -right-40 w-[620px] h-[620px] rounded-full bg-neon-pink/15 blur-[150px] animate-pulse-glow" />
      {/* grid floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(rgba(66,201,222,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(66,201,222,0.25) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "linear-gradient(to top, black, transparent)",
          WebkitMaskImage: "linear-gradient(to top, black, transparent)",
        }}
      />

      <div className="relative flex-1 flex flex-col items-center justify-center p-6 gap-8">
        <div className={`flex flex-col items-center ${reduced ? "" : "animate-float"}`}>
          <ButterflyMark size={110} glow />
        </div>

        <div className="text-center space-y-3">
          <div className="font-hud tracking-[0.5em] text-cyan-brand text-xs uppercase">
            InnovateX 6.0 presents
          </div>
          <h1 className="font-display font-black text-4xl md:text-6xl text-ivory title-stroke uppercase">
            Odisha <span className="text-gradient-brand">—</span> The Next Frontier
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto text-sm md:text-base">
            An open-world journey from the Coastal Highway to the GIET Innovation
            Campus. Walk, drive, discover — then register for the hackathon.
          </p>
        </div>

        {/* progress */}
        <div className="w-full max-w-md space-y-3">
          <div className="h-1.5 rounded-full bg-navy-light overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="font-hud tracking-[0.25em] text-[11px] uppercase text-ivory/60 text-center">
            {!ready ? LOADING_STEPS[stepIndex] : "World ready"}
          </div>
        </div>

        {/* feature chips */}
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { icon: Gamepad2, label: "Third-person exploration" },
            { icon: Zap, label: "Coastal GT driving" },
            { icon: Map, label: "Six districts to discover" },
            { icon: Volume2, label: "Spatial audio engine" },
          ].map((f) => (
            <div
              key={f.label}
              className="glass-chip rounded-full px-4 py-2 flex items-center gap-2 text-xs text-ivory/75"
            >
              <f.icon className="h-3.5 w-3.5 text-cyan-brand" />
              {f.label}
            </div>
          ))}
        </div>

        {/* enter */}
        <div className="flex flex-col items-center gap-3">
          <Button
            size="lg"
            onClick={onEnter}
            disabled={!ready}
            className="text-lg px-10 py-6 rounded-full bg-gradient-to-r from-neon-pink to-electric-purple hover:opacity-95 text-white glow-pink disabled:opacity-40"
          >
            {ready ? "ENTER WORLD" : "PREPARING…"}
          </Button>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5" />
            Headphones recommended — original spatial audio starts on entry
          </div>
        </div>

        <button
          onClick={() => navigate("home")}
          className="absolute top-4 left-4 glass-chip rounded-full pl-3 pr-4 py-2 flex items-center gap-2 text-ivory/80 hover:text-white text-xs font-hud tracking-[0.2em] uppercase"
        >
          <ArrowLeft className="h-4 w-4" /> Back to site
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* WebGL fallback                                                      */
/* ------------------------------------------------------------------ */

function WebGLFallback() {
  return (
    <div className="min-h-screen bg-midnight flex flex-col items-center justify-center p-6 text-center gap-6">
      <div className="w-20 h-20 rounded-2xl bg-navy-light flex items-center justify-center">
        <ShieldAlert className="h-10 w-10 text-sunset-orange" />
      </div>
      <div className="space-y-2 max-w-md">
        <h1 className="font-display font-bold text-2xl text-ivory">
          The open world needs WebGL
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your browser or device doesn&apos;t support WebGL, which powers the 3D
          experience. You can still explore everything else — including
          registration.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          onClick={() => navigate("register")}
          className="bg-gradient-to-r from-neon-pink to-electric-purple text-white"
        >
          Register Now
        </Button>
        <Button variant="outline" onClick={() => navigate("home")}>
          Back to Home
        </Button>
      </div>
    </div>
  );
}
