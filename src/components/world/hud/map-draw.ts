/**
 * Shared world-map drawing — derived from the ACTUAL world coordinates
 * in world-config. Used by both the minimap (rotating, player-centered)
 * and the full world map overlay (static, whole world).
 */
import { districts, landmarks, roads, shorelineZ, oceanStartX, worldBounds } from "@/lib/game/world-config";

export function drawWorldBase(
  ctx: CanvasRenderingContext2D,
  scale: number,
  detail: "mini" | "full"
) {
  const w = worldBounds.maxX - worldBounds.minX;
  const h = worldBounds.maxZ - worldBounds.minZ;

  // land
  ctx.fillStyle = "#131a2c";
  ctx.fillRect(0, 0, w * scale, h * scale);

  // ocean (south-west of the coast)
  const oceanX0 = (worldBounds.minX - worldBounds.minX) * scale;
  const oceanW = (oceanStartX - worldBounds.minX) * scale;
  const oceanY = (shorelineZ - worldBounds.minZ) * scale;
  const oceanH = (worldBounds.maxZ - shorelineZ) * scale;
  const grad = ctx.createLinearGradient(0, oceanY, 0, oceanY + oceanH);
  grad.addColorStop(0, "#1e4b5c");
  grad.addColorStop(1, "#122c44");
  ctx.fillStyle = grad;
  ctx.fillRect(oceanX0, oceanY, oceanW, oceanH);
  // beach line
  ctx.fillStyle = "#8f8462";
  ctx.fillRect(oceanX0, oceanY - 3, oceanW, 3);

  // district tints (full map only)
  if (detail === "full") {
    for (const d of districts) {
      ctx.fillStyle = hexAlpha(d.accent, 0.09);
      ctx.fillRect(
        (d.bounds.minX - worldBounds.minX) * scale,
        (d.bounds.minZ - worldBounds.minZ) * scale,
        (d.bounds.maxX - d.bounds.minX) * scale,
        (d.bounds.maxZ - d.bounds.minZ) * scale
      );
      ctx.strokeStyle = hexAlpha(d.accent, 0.35);
      ctx.lineWidth = 1;
      ctx.strokeRect(
        (d.bounds.minX - worldBounds.minX) * scale,
        (d.bounds.minZ - worldBounds.minZ) * scale,
        (d.bounds.maxX - d.bounds.minX) * scale,
        (d.bounds.maxZ - d.bounds.minZ) * scale
      );
    }
  }

  // roads
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const road of roads) {
    ctx.beginPath();
    road.points.forEach(([x, z], i) => {
      const px = (x - worldBounds.minX) * scale;
      const py = (z - worldBounds.minZ) * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = "#2f3852";
    ctx.lineWidth = Math.max(road.width * scale, 2);
    ctx.stroke();
    if (detail === "full") {
      ctx.strokeStyle = "#8b93b5";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // landmarks
  for (const lm of landmarks) {
    const px = (lm.position[0] - worldBounds.minX) * scale;
    const py = (lm.position[2] - worldBounds.minZ) * scale;
    ctx.fillStyle = lm.accent;
    ctx.beginPath();
    ctx.arc(px, py, detail === "full" ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
    if (detail === "full") {
      ctx.strokeStyle = "rgba(244,239,228,0.8)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

export function worldToMap(x: number, z: number, scale: number): [number, number] {
  return [(x - worldBounds.minX) * scale, (z - worldBounds.minZ) * scale];
}

function hexAlpha(hex: string, alpha: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export { districts, landmarks };
