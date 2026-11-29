/**
 * Procedural canvas textures for the protagonist's costume.
 * Pattern language follows the reference illustration: deep navy kurta
 * with geometric Odisha embroidery, ivory dhoti with red woven borders,
 * and a red-white gamucha.
 */
import * as THREE from "three";

export function makeKurtaTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;

  // deep navy base
  g.fillStyle = "#1c2748";
  g.fillRect(0, 0, 256, 256);

  // subtle fabric weave
  g.globalAlpha = 0.08;
  for (let y = 0; y < 256; y += 4) {
    g.fillStyle = y % 8 === 0 ? "#2c3a66" : "#141d3a";
    g.fillRect(0, y, 256, 2);
  }
  g.globalAlpha = 1;

  // center placket with embroidery
  g.fillStyle = "#223059";
  g.fillRect(112, 0, 32, 256);
  g.strokeStyle = "#c2452f";
  g.lineWidth = 2;
  g.strokeRect(114, 0, 28, 256);

  // diamond motifs down the placket
  const diamond = (cx: number, cy: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(cx, cy - r);
    g.lineTo(cx + r, cy);
    g.lineTo(cx, cy + r);
    g.lineTo(cx - r, cy);
    g.closePath();
    g.fill();
  };
  for (let y = 20; y < 256; y += 36) {
    diamond(128, y, 9, "#e0562e");
    diamond(128, y, 4, "#f2c14e");
    diamond(60, y + 12, 5, "#3f6f8f");
    diamond(196, y + 12, 5, "#3f6f8f");
  }

  // side geometric bands
  g.strokeStyle = "#e0562e";
  g.lineWidth = 1.5;
  for (let y = 8; y < 256; y += 24) {
    g.beginPath();
    g.moveTo(24, y);
    g.lineTo(40, y + 8);
    g.lineTo(24, y + 16);
    g.stroke();
    g.beginPath();
    g.moveTo(232, y);
    g.lineTo(216, y + 8);
    g.lineTo(232, y + 16);
    g.stroke();
  }

  // hem band
  g.fillStyle = "#8f2f3f";
  g.fillRect(0, 236, 256, 20);
  for (let x = 8; x < 256; x += 24) diamond(x, 246, 4, "#f2c14e");

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeGamuchaTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f3ede0";
  g.fillRect(0, 0, 128, 256);

  // red border stripes on both edges
  g.fillStyle = "#c22836";
  g.fillRect(0, 0, 14, 256);
  g.fillRect(114, 0, 14, 256);
  g.fillStyle = "#e0562e";
  g.fillRect(18, 0, 5, 256);
  g.fillRect(105, 0, 5, 256);

  // small woven motifs
  g.fillStyle = "#c22836";
  for (let y = 10; y < 256; y += 28) {
    g.beginPath();
    g.moveTo(64, y - 5);
    g.lineTo(70, y);
    g.lineTo(64, y + 5);
    g.lineTo(58, y);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeDhotiTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#efe9dc";
  g.fillRect(0, 0, 128, 256);
  // cloth folds
  g.globalAlpha = 0.12;
  for (let x = 0; x < 128; x += 10) {
    g.fillStyle = x % 20 === 0 ? "#cfc7b5" : "#ffffff";
    g.fillRect(x, 0, 4, 256);
  }
  g.globalAlpha = 1;
  // red woven border at the bottom
  g.fillStyle = "#c22836";
  g.fillRect(0, 226, 128, 30);
  g.fillStyle = "#f3ede0";
  for (let x = 6; x < 128; x += 18) {
    g.fillRect(x, 234, 6, 3);
    g.fillRect(x, 244, 6, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
