/** Procedural canvas textures for the world environment. */
import * as THREE from "three";

function canvasTexture(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
  repeat = 1
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  return tex;
}

/** grass / scrub ground */
export function makeGroundTexture(): THREE.CanvasTexture {
  return canvasTexture(
    256,
    256,
    (g) => {
      g.fillStyle = "#4a5d3a";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const shade = ["#3f5232", "#55683f", "#5d7046", "#43583a", "#67794a"][
          Math.floor(Math.random() * 5)
        ];
        g.fillStyle = shade;
        g.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
      }
    },
    40
  );
}

/** sand */
export function makeSandTexture(): THREE.CanvasTexture {
  return canvasTexture(
    128,
    128,
    (g) => {
      g.fillStyle = "#d9c294";
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = Math.random() > 0.5 ? "#cdb488" : "#e4cf9f";
        g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
      }
    },
    30
  );
}

/** asphalt */
export function makeAsphaltTexture(): THREE.CanvasTexture {
  return canvasTexture(
    128,
    128,
    (g) => {
      g.fillStyle = "#2e2f36";
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 700; i++) {
        g.fillStyle = Math.random() > 0.5 ? "#383a42" : "#282930";
        g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
      }
    },
    8
  );
}

/** building facade with windows */
export function makeFacadeTexture(
  base: string,
  windowColor: string,
  litChance = 0.35,
  cols = 4,
  rows = 4
): THREE.CanvasTexture {
  return canvasTexture(
    256,
    256,
    (g) => {
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 256);
      g.globalAlpha = 0.06;
      for (let i = 0; i < 400; i++) {
        g.fillStyle = Math.random() > 0.5 ? "#000000" : "#ffffff";
        g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
      g.globalAlpha = 1;
      const cw = 256 / cols;
      const ch = 256 / rows;
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          const lit = Math.random() < litChance;
          g.fillStyle = lit
            ? Math.random() > 0.5
              ? "#ffd9a0"
              : "#ffe9c4"
            : windowColor;
          g.fillRect(x * cw + cw * 0.25, y * ch + ch * 0.2, cw * 0.5, ch * 0.55);
        }
      }
    },
    1
  );
}

/** glass facade (modern campus) */
export function makeGlassFacadeTexture(): THREE.CanvasTexture {
  return canvasTexture(
    256,
    256,
    (g) => {
      g.fillStyle = "#1d2b4a";
      g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 24) {
        for (let y = 0; y < 256; y += 20) {
          const grad = g.createLinearGradient(x, y, x + 20, y + 16);
          grad.addColorStop(0, "#2b4270");
          grad.addColorStop(1, Math.random() > 0.82 ? "#ffe1ad" : "#18233f");
          g.fillStyle = grad;
          g.fillRect(x + 2, y + 2, 20, 16);
        }
      }
    },
    2
  );
}

/** temple stone texture */
export function makeStoneTexture(): THREE.CanvasTexture {
  return canvasTexture(
    128,
    128,
    (g) => {
      g.fillStyle = "#b99e6f";
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = "#9c8154";
      g.lineWidth = 1;
      for (let y = 0; y < 128; y += 16) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(128, y);
        g.stroke();
      }
      for (let i = 0; i < 500; i++) {
        g.fillStyle = Math.random() > 0.5 ? "#aa8f63" : "#c4ab7c";
        g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
      }
    },
    3
  );
}

/** shop signboard with text */
export function makeSignTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 64);
  g.strokeStyle = fg;
  g.lineWidth = 3;
  g.strokeRect(4, 4, 248, 56);
  g.fillStyle = fg;
  g.font = "bold 30px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** stylized butterfly X logo drawn on canvas (for world signage) */
export function drawButterfly(g: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  const petal = (sx: number, sy: number, rot: number, color: string) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot);
    g.scale(sx * s, sy * s);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(18, -26, 56, -30, 64, -8);
    g.bezierCurveTo(52, 6, 20, 10, 0, 0);
    g.fill();
    g.restore();
  };
  petal(1, 1, -0.5, "#f044a8");
  petal(-1, 1, 0.5, "#923df2");
  petal(1, 1, 2.4, "#a24df0");
  petal(-1, 1, -2.4, "#2189ff");
  g.fillStyle = "#f4efe4";
  g.beginPath();
  g.ellipse(cx, cy, 4 * s, 14 * s, 0, 0, Math.PI * 2);
  g.fill();
}

/** INNOVATEX event banner */
export function makeBannerTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#1a1040");
  grad.addColorStop(0.55, "#3a1660");
  grad.addColorStop(1, "#10152a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  drawButterfly(g, 128, 128, 1.15);
  g.fillStyle = "#f4efe4";
  g.font = "900 52px sans-serif";
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText("INNOVATEX", 220, 108);
  const g2 = g.createLinearGradient(220, 130, 470, 190);
  g2.addColorStop(0, "#f044a8");
  g2.addColorStop(1, "#2189ff");
  g.fillStyle = g2;
  g.font = "900 64px sans-serif";
  g.fillText("6.0", 220, 172);
  g.fillStyle = "#42c9de";
  g.font = "600 20px sans-serif";
  g.fillText("THE NEXT FRONTIER", 222, 222);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** GIET gate text */
export function makeGateTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const g = c.getContext("2d")!;
  g.fillStyle = "#101527";
  g.fillRect(0, 0, 512, 96);
  g.strokeStyle = "#42c9de";
  g.lineWidth = 4;
  g.strokeRect(6, 6, 500, 84);
  g.fillStyle = "#f4efe4";
  g.font = "800 44px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** soft radial sprite (particles / clouds) */
export function makeGlowSpriteTexture(inner: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.5, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** cloud puff sprite */
export function makeCloudTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 26; i++) {
    const x = 30 + Math.random() * 196;
    const y = 40 + Math.random() * 60;
    const r = 18 + Math.random() * 34;
    const grad = g.createRadialGradient(x, y, 1, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** palm frond (alpha) */
export function makeFrondTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 128, 64);
  g.strokeStyle = "#3f6f34";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(4, 32);
  g.quadraticCurveTo(64, 22, 124, 32);
  g.stroke();
  for (let i = 0; i < 22; i++) {
    const t = i / 22;
    const x = 8 + t * 112;
    const len = 22 * (1 - Math.abs(t - 0.5) * 0.9);
    g.strokeStyle = i % 2 === 0 ? "#4c7f3c" : "#3a6a30";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x, 32);
    g.lineTo(x + 8, 32 - len);
    g.stroke();
    g.beginPath();
    g.moveTo(x, 32);
    g.lineTo(x + 8, 32 + len);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
