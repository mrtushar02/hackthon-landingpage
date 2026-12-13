"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 350 decomposed drone frames in public/frames/frame_0001.jpg … frame_0350.jpg.
 * Stepping continuously in a 0 -> 349 -> 0 ping-pong mirror avoids the abrupt
 * aerial-to-ground teleport mid-page, while driving progression directly from
 * `window.scrollY / PIXELS_PER_STEP` prevents lazy-section height updates from
 * ever reversing frames backward.
 */
const FRAME_COUNT = 350;
const CYCLE_LEN = (FRAME_COUNT - 1) * 2; // 698 steps for full 0 -> 349 -> 0 loop
const PIXELS_PER_STEP = 22;
const INITIAL_PRELOAD_END = 24;
const KEYFRAME_STRIDE = 8;
const AHEAD_RADIUS = 18;
const BEHIND_RADIUS = 6;
const MAX_CACHE_FRAMES = 240;

function frameSrc(index: number) {
  return `/frames/frame_${String(index + 1).padStart(4, "0")}.jpg`;
}

function stepToFrameIndex(step: number): number {
  const m = ((step % CYCLE_LEN) + CYCLE_LEN) % CYCLE_LEN;
  return m < FRAME_COUNT ? m : CYCLE_LEN - m;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih || !cw || !ch) return;

  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * Persistent, scroll-driven canvas frame-sequence background for the whole SPA.
 *
 * Preloads & decodes JPEG frames into an offscreen cache and blits ready
 * frames onto a fixed `<canvas>`, eliminating `<img src>` abort/decode stalls
 * so fast continuous scrolling stays silky smooth with zero stuck frames.
 */
export function GlobalVideoBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let raf = 0;
    let warmTimer: number | null = null;
    let lastScrollY = window.scrollY;
    let lastStep = 0;
    let targetIndex = 0;
    let drawnIndex = -1;
    let cw = 0;
    let ch = 0;
    let disposed = false;

    const ready = new Map<number, HTMLImageElement>();
    const pending = new Map<number, HTMLImageElement>();

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      cw = Math.max(1, Math.round(vw * dpr));
      ch = Math.max(1, Math.round(vh * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const current = ready.get(drawnIndex) ?? ready.get(0);
      if (current) drawCover(ctx, current, cw, ch);
    };

    const paintFrame = (index: number, img: HTMLImageElement) => {
      if (disposed) return;
      drawnIndex = index;
      drawCover(ctx, img, cw, ch);
      setCurrentFrameIndex(index);
    };

    const findNearestReady = (target: number): [number, HTMLImageElement] | null => {
      let bestIdx = -1;
      let bestDist = Infinity;
      let bestImg: HTMLImageElement | null = null;
      for (const [idx, img] of ready) {
        const d = Math.abs(target - idx);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
          bestImg = img;
        }
      }
      return bestImg ? [bestIdx, bestImg] : null;
    };

    const ensureFrame = (index: number) => {
      if (disposed || index < 0 || index >= FRAME_COUNT) return;
      const cached = ready.get(index);
      if (cached) {
        ready.delete(index);
        ready.set(index, cached);
        return;
      }
      if (pending.has(index)) return;

      const img = new Image();
      img.decoding = "async";
      pending.set(index, img);

      const markReady = () => {
        if (disposed) return;
        pending.delete(index);
        if (!img.naturalWidth) return;

        ready.set(index, img);
        if (ready.size > MAX_CACHE_FRAMES) {
          for (const oldKey of ready.keys()) {
            if (oldKey % KEYFRAME_STRIDE !== 0 && oldKey !== drawnIndex && oldKey !== 0) {
              ready.delete(oldKey);
              if (ready.size <= MAX_CACHE_FRAMES) break;
            }
          }
        }

        if (
          drawnIndex === -1 ||
          Math.abs(targetIndex - index) <= Math.abs(targetIndex - drawnIndex)
        ) {
          paintFrame(index, img);
        }
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(markReady, markReady);
        } else {
          markReady();
        }
      };
      img.onerror = () => {
        pending.delete(index);
        if (index === 0) setFallbackFailed(true);
      };
      img.src = frameSrc(index);
    };

    const applyScroll = () => {
      raf = 0;
      const scrollY = Math.max(0, window.scrollY);
      const dir = scrollY >= lastScrollY ? 1 : -1;
      lastScrollY = scrollY;

      const step = Math.round(scrollY / PIXELS_PER_STEP);
      const index = stepToFrameIndex(step);
      lastStep = step;
      targetIndex = index;

      const exact = ready.get(index);
      if (exact) {
        if (drawnIndex !== index) paintFrame(index, exact);
      } else {
        ensureFrame(index);
        const nearest = findNearestReady(index);
        if (
          nearest &&
          nearest[0] !== drawnIndex &&
          Math.abs(index - nearest[0]) < Math.abs(index - drawnIndex)
        ) {
          paintFrame(nearest[0], nearest[1]);
        }
      }

      // Direction-aware sliding preload window along the ping-pong curve
      const start = dir > 0 ? -BEHIND_RADIUS : -AHEAD_RADIUS;
      const end = dir > 0 ? AHEAD_RADIUS : BEHIND_RADIUS;
      for (let offset = start; offset <= end; offset++) {
        ensureFrame(stepToFrameIndex(lastStep + offset));
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(applyScroll);
    };

    resizeCanvas();
    ensureFrame(0);

    // Preload initial frames 1..24 in small batches right away so immediate wheel
    // scrolling never stalls on frame 1, followed by sparse keyframes across 0..349.
    const warmupQueue: number[] = [];
    for (let i = 1; i <= INITIAL_PRELOAD_END; i++) warmupQueue.push(i);
    for (let i = INITIAL_PRELOAD_END + KEYFRAME_STRIDE; i < FRAME_COUNT; i += KEYFRAME_STRIDE) {
      warmupQueue.push(i);
    }

    let qIdx = 0;
    const pumpWarmup = () => {
      if (disposed) return;
      for (let b = 0; b < 3 && qIdx < warmupQueue.length; b++) {
        ensureFrame(warmupQueue[qIdx++]);
      }
      if (qIdx < warmupQueue.length) {
        warmTimer = window.setTimeout(pumpWarmup, 45);
      }
    };
    warmTimer = window.setTimeout(pumpWarmup, 30);

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);

    return () => {
      disposed = true;
      if (raf) window.cancelAnimationFrame(raf);
      if (warmTimer !== null) window.clearTimeout(warmTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      ready.clear();
      pending.clear();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-midnight"
    >
      {/* Still artwork stays behind the canvas as an instant fallback on first paint. */}
      <img
        src="/images/hero-bg-custom.png"
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {!fallbackFailed ? (
        <canvas
          ref={canvasRef}
          data-frame-src={frameSrc(currentFrameIndex)}
          className="absolute inset-0 h-full w-full"
        />
      ) : null}
      {/* Keeps text legible over the footage on every view. */}
      <div className="absolute inset-0 bg-midnight/45" />
    </div>
  );
}
