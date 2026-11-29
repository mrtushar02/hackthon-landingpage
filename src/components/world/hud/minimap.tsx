"use client";

/**
 * Rotating GTA-style minimap — player-centered, camera-north,
 * drawn from the actual world coordinate system each frame.
 */
import { useEffect, useRef } from "react";
import { runtime } from "@/lib/game/state";
import { landmarks, worldBounds } from "@/lib/game/world-config";

const SIZE = 176;
const SCALE = 0.55; // map units per metre

export function Minimap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // offscreen base map rendered once
    const off = document.createElement("canvas");
    off.width = 1200;
    off.height = 900;
    const offCtx = off.getContext("2d");
    let offReady = false;
    let offScale = 0;

    const renderBase = () => {
      if (!offCtx) return;
      const w = worldBounds.maxX - worldBounds.minX;
      const h = worldBounds.maxZ - worldBounds.minZ;
      offScale = Math.min(off.width / w, off.height / h);
      off.width = Math.ceil(w * offScale);
      off.height = Math.ceil(h * offScale);
      // dynamic import to share the drawing code
      import("./map-draw").then(({ drawWorldBase }) => {
        offCtx.clearRect(0, 0, off.width, off.height);
        drawWorldBase(offCtx, offScale, "mini");
        offReady = true;
      });
    };
    renderBase();

    const draw = () => {
      const ctx2 = canvas.getContext("2d");
      if (ctx2) {
        const cx = SIZE / 2;
        const cy = SIZE / 2;
        const px = runtime.player.x;
        const pz = runtime.player.z;
        const yaw = runtime.camYaw; // camera-forward = up on the minimap

        ctx2.clearRect(0, 0, SIZE, SIZE);
        ctx2.save();
        // circular clip
        ctx2.beginPath();
        ctx2.arc(cx, cy, SIZE / 2 - 2, 0, Math.PI * 2);
        ctx2.clip();

        // dark backdrop
        ctx2.fillStyle = "#0a0e1c";
        ctx2.fillRect(0, 0, SIZE, SIZE);

        if (offReady) {
          ctx2.translate(cx, cy);
          ctx2.rotate(yaw);
          ctx2.scale(SCALE / offScale, SCALE / offScale);
          // map so that the player is at origin
          const ox = (px - worldBounds.minX) * offScale;
          const oz = (pz - worldBounds.minZ) * offScale;
          ctx2.drawImage(off, -ox, -oz);
          ctx2.scale(offScale / SCALE, offScale / SCALE);

          // landmark glow dots (closer look)
          for (const lm of landmarks) {
            const lx = (lm.position[0] - px) * SCALE;
            const lz = (lm.position[2] - pz) * SCALE;
            if (Math.abs(lx) > SIZE || Math.abs(lz) > SIZE) continue;
            ctx2.fillStyle = lm.accent;
            ctx2.shadowColor = lm.accent;
            ctx2.shadowBlur = 6;
            ctx2.beginPath();
            ctx2.arc(lx, lz, 3, 0, Math.PI * 2);
            ctx2.fill();
            ctx2.shadowBlur = 0;
          }

          // vehicle marker
          const vx = (runtime.vehicle.x - px) * SCALE;
          const vz = (runtime.vehicle.z - pz) * SCALE;
          if (Math.hypot(vx, vz) < SIZE / 2 / 1) {
            ctx2.fillStyle = "#ff9b58";
            ctx2.save();
            ctx2.translate(vx, vz);
            ctx2.rotate(yaw - runtime.vehicle.heading + Math.PI);
            ctx2.fillRect(-3, -5, 6, 10);
            ctx2.restore();
          }
          ctx2.restore();
        }

        // player arrow (fixed at centre, pointing up)
        ctx2.save();
        ctx2.translate(cx, cy);
        ctx2.fillStyle = "#f4efe4";
        ctx2.strokeStyle = "#080a14";
        ctx2.lineWidth = 1.5;
        ctx2.beginPath();
        ctx2.moveTo(0, -7);
        ctx2.lineTo(5, 5);
        ctx2.lineTo(0, 2.5);
        ctx2.lineTo(-5, 5);
        ctx2.closePath();
        ctx2.fill();
        ctx2.stroke();
        ctx2.restore();

        // north indicator
        ctx2.save();
        ctx2.translate(cx, cy);
        ctx2.rotate(yaw);
        ctx2.fillStyle = "#f044a8";
        ctx2.font = "bold 10px sans-serif";
        ctx2.textAlign = "center";
        ctx2.fillText("N", 0, -SIZE / 2 + 12);
        ctx2.restore();
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div className="relative" aria-label="Minimap">
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        className="rounded-full border-2 border-white/20 shadow-xl shadow-black/50"
      />
      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-electric-purple animate-pulse" />
    </div>
  );
}
