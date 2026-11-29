"use client";

/**
 * Full-screen world map overlay (M) — illustrated game-map style with
 * fast travel to configured district spawn points.
 */
import { useEffect, useRef, useState } from "react";
import { X, MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runtime } from "@/lib/game/state";
import {
  districts,
  landmarks,
  roads,
  shorelineZ,
  oceanStartX,
  worldBounds,
  type DistrictConfig,
} from "@/lib/game/world-config";
import { toast } from "sonner";

const W = 1000;
const H = 720;

function scaleFor(): number {
  const w = worldBounds.maxX - worldBounds.minX;
  const h = worldBounds.maxZ - worldBounds.minZ;
  return Math.min((W - 60) / w, (H - 60) / h);
}

export function WorldMap({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let alive = true;
    const scale = scaleFor();
    const ox = (W - (worldBounds.maxX - worldBounds.minX) * scale) / 2;
    const oy = (H - (worldBounds.maxZ - worldBounds.minZ) * scale) / 2;

    import("./map-draw").then(({ drawWorldBase, worldToMap }) => {
      if (!alive) return;
      const render = () => {
        if (!alive) return;
        ctx.fillStyle = "#080a14";
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.translate(ox, oy);
        drawWorldBase(ctx, scale, "full");

        // district labels
        ctx.font = "600 13px 'Rajdhani', sans-serif";
        ctx.textAlign = "center";
        for (const d of districts) {
          const cx = ((d.bounds.minX + d.bounds.maxX) / 2 - worldBounds.minX) * scale;
          const cz = ((d.bounds.minZ + d.bounds.maxZ) / 2 - worldBounds.minZ) * scale;
          ctx.fillStyle = hexAlpha(d.accent, 0.95);
          ctx.fillText(d.shortName, cx, cz);
        }

        // landmark labels
        ctx.font = "500 10px sans-serif";
        for (const lm of landmarks) {
          const [lx, lz] = worldToMap(lm.position[0], lm.position[2], scale);
          ctx.fillStyle = "rgba(244,239,228,0.85)";
          ctx.fillText(lm.title, lx, lz - 9);
        }

        // player position
        const [px, pz] = worldToMap(runtime.player.x, runtime.player.z, scale);
        drawPlayer(ctx, px, pz, "#f4efe4");
        // vehicle position
        const [vx, vz] = worldToMap(runtime.vehicle.x, runtime.vehicle.z, scale);
        ctx.fillStyle = "#ff9b58";
        ctx.beginPath();
        ctx.arc(vx, vz, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#080a14";
        ctx.stroke();
        ctx.font = "500 9px sans-serif";
        ctx.fillStyle = "#ff9b58";
        ctx.fillText("COASTAL GT", vx, vz + 14);
        ctx.restore();
      };
      render();
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const fastTravel = (d: DistrictConfig) => {
    const st = d.spawnPoint;
    runtime.pendingTeleport = { x: st[0], z: st[2] };
    toast.success(`Fast travelling to ${d.name}`, {
      description: "Buckle up — the Coastal GT will be nearby.",
    });
    onClose();
  };

  return (
    <div className="absolute inset-0 z-40 bg-midnight/92 backdrop-blur-sm flex flex-col p-4 md:p-8">
      {/* header */}
      <div className="flex items-center justify-between max-w-[1060px] w-full mx-auto mb-4">
        <div>
          <div className="font-hud tracking-[0.35em] text-cyan-brand text-xs uppercase">
            Odisha — The Next Frontier
          </div>
          <h2 className="font-display font-bold text-2xl text-ivory">World Map</h2>
        </div>
        <Button variant="outline" size="icon" onClick={onClose} aria-label="Close map">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 max-w-[1060px] w-full mx-auto flex-1 min-h-0">
        {/* map canvas */}
        <div className="relative flex-1 rounded-2xl overflow-hidden border border-white/10 bg-navy/40 min-h-[320px]">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className={`w-full h-full object-contain transition-opacity ${ready ? "opacity-100" : "opacity-0"}`}
          />
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="font-hud tracking-[0.3em] text-cyan-brand/70 text-sm animate-pulse">
                PLOTTING THE FRONTIER…
              </div>
            </div>
          )}
          <div className="absolute bottom-3 left-3 glass-chip rounded-lg px-3 py-1.5 text-[11px] text-ivory/80 flex items-center gap-2">
            <Navigation className="h-3 w-3 text-cyan-brand" /> You are the white marker
          </div>
        </div>

        {/* fast travel panel */}
        <div className="w-full lg:w-72 rounded-2xl border border-white/10 bg-navy/40 p-4 space-y-2 overflow-y-auto scrollbar-cinematic">
          <div className="font-hud tracking-[0.25em] text-[11px] uppercase text-muted-foreground mb-2">
            Fast travel
          </div>
          {districts
            .filter((d) => d.id !== "coastal-connector" && d.id !== "khordha")
            .map((d) => (
              <button
                key={d.id}
                onClick={() => fastTravel(d)}
                className="w-full text-left rounded-xl border border-white/10 bg-navy-light/50 hover:border-white/25 hover:bg-navy-light p-3 transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: d.accent }}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ivory truncate group-hover:text-white">
                      {d.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground line-clamp-2">{d.description}</div>
                  </div>
                  <MapPin className="h-4 w-4 ml-auto shrink-0 text-cyan-brand opacity-60 group-hover:opacity-100" />
                </div>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

function drawPlayer(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = "#080a14";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.strokeStyle = hexAlpha(color, 0.4);
  ctx.stroke();
  ctx.restore();
}

function hexAlpha(hex: string, alpha: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
