"use client";

/**
 * Landmark discovery card + region banner + click-to-control hint.
 */
import { useEffect, useState } from "react";
import { MapPin, MousePointerClick } from "lucide-react";
import { useGameStore } from "@/lib/game/state";
import { requestPointerLock } from "@/lib/game/input";
import { ButterflyMark } from "@/components/shell/butterfly-mark";

export function DiscoveryCard() {
  const landmark = useGameStore((s) => s.landmarkName);

  if (!landmark) return null;
  const [title, location, description] = landmark.split("|");

  return (
    <div
      key={landmark}
      className="absolute top-24 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-md animate-in fade-in slide-in-from-top-6 duration-500 pointer-events-none"
    >
      <div className="hud-frame rounded-2xl p-5 glow-purple">
        <div className="flex items-center gap-2 mb-1.5">
          <MapPin className="h-4 w-4 text-neon-pink" />
          <span className="font-hud tracking-[0.3em] text-cyan-brand text-[10px] uppercase">
            Landmark discovered
          </span>
        </div>
        <h3 className="font-display font-bold text-xl text-ivory uppercase tracking-wide">
          {title}
        </h3>
        <div className="font-hud tracking-[0.25em] text-neon-pink text-xs uppercase mb-2">
          {location}
        </div>
        <p className="text-sm text-ivory/75 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export function RegionBanner() {
  const regionName = useGameStore((s) => s.regionName);
  const [banner, setBanner] = useState<{ name: string; visible: boolean }>({
    name: regionName,
    visible: false,
  });

  useEffect(() => {
    if (regionName === banner.name) return;
    const t1 = setTimeout(() => {
      setBanner({ name: regionName, visible: true });
    }, 50);
    const t2 = setTimeout(() => {
      setBanner((b) => ({ ...b, visible: false }));
    }, 3300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [regionName, banner.name]);

  if (!banner.visible) return null;
  return (
    <div className="absolute top-[16vh] left-1/2 -translate-x-1/2 z-40 pointer-events-none text-center animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="font-hud tracking-[0.5em] text-cyan-brand text-xs uppercase mb-1">
        Entering region
      </div>
      <div className="font-display font-bold text-3xl md:text-4xl text-ivory uppercase title-stroke">
        {banner.name}
      </div>
      <div className="mx-auto mt-2 h-px w-40 bg-gradient-to-r from-transparent via-neon-pink to-transparent" />
    </div>
  );
}

export function ControlHint({ canvasRef }: { canvasRef: React.RefObject<HTMLCanvasElement | null> }) {
  const [armed, setArmed] = useState(false);
  const isTouch = useGameStore((s) => s.isTouch);
  const phase = useGameStore((s) => s.phase);
  const driving = phase === "DRIVING";

  useEffect(() => {
    const onLock = () => setArmed(document.pointerLockElement !== null);
    document.addEventListener("pointerlockchange", onLock);
    return () => document.removeEventListener("pointerlockchange", onLock);
  }, []);

  if (isTouch || armed) return null;

  return (
    <button
      onClick={() => {
        requestPointerLock(canvasRef.current);
        setArmed(true);
      }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-midnight/25 backdrop-blur-[1px] transition-opacity hover:bg-midnight/10"
      aria-label="Click to take control"
    >
      <div className="hud-frame rounded-2xl px-8 py-6 flex flex-col items-center gap-3 pointer-events-none">
        <ButterflyMark size={36} glow />
        <div className="font-display font-bold text-xl text-ivory uppercase tracking-wide">
          Click to take control
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MousePointerClick className="h-4 w-4 text-cyan-brand" />
          <span className="font-hud tracking-[0.2em] uppercase">
            {driving
              ? "W/S drive · A/D steer · Space handbrake"
              : "WASD move · Mouse look · E interact"}
          </span>
        </div>
      </div>
    </button>
  );
}
