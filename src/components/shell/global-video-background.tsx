"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The source clip was decomposed with FFmpeg into one JPEG per frame:
 * 1920x1080, 24fps, 14.58s -> 350 frames, exported at 1280x720 into
 * public/frames/frame_0001.jpg … frame_0350.jpg.
 */
const FRAME_COUNT = 350;
/** 2x frame steps per scroll pixel; the 350-frame clip loops twice per page. */
const SCROLL_SPEED = 2;
const PRELOAD_RADIUS = 6;

function frameSrc(index: number) {
  return `/frames/frame_${String(index + 1).padStart(4, "0")}.jpg`;
}

/**
 * Persistent, scroll-driven frame-sequence background for the whole SPA.
 *
 * One <img> is mounted in Shell outside the route views, so navigation never
 * remounts it. Document scroll progress selects a frame index: scrolling down
 * walks forward through the sequence, scrolling back walks backward. No video
 * element, no autoplay, no clock-based playback.
 */
export function GlobalVideoBackground() {
  const imageRef = useRef<HTMLImageElement>(null);
  const [frameFailed, setFrameFailed] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;

    let raf = 0;
    let lastIndex = -1;
    const cache = new Map<number, HTMLImageElement>();

    const getFrame = (index: number) => {
      if (index < 0 || index >= FRAME_COUNT) return null;
      let cached = cache.get(index);
      if (!cached) {
        cached = new Image();
        cached.src = frameSrc(index);
        cache.set(index, cached);
      }
      return cached;
    };

    const applyFrame = () => {
      raf = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const stepped = Math.round(progress * (FRAME_COUNT - 1) * SCROLL_SPEED);
      const index = ((stepped % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;

      if (index === lastIndex) return;
      lastIndex = index;

      const frame = getFrame(index);
      if (frame && image.src !== frame.src) image.src = frame.src;

      // Keep a small window of neighbouring frames decoded for instant scrubbing.
      for (let i = index - PRELOAD_RADIUS; i <= index + PRELOAD_RADIUS; i++) {
        getFrame(i);
      }
      if (cache.size > 32) {
        for (const key of [...cache.keys()]) {
          if (key < index - PRELOAD_RADIUS - 2 || key > index + PRELOAD_RADIUS + 2) {
            cache.delete(key);
          }
        }
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(applyFrame);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);

    // Views change page height; recompute the scroll -> frame mapping.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.documentElement);
    observer.observe(document.body);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-midnight"
    >
      {/* Still artwork stays behind the sequence as a reliable fallback. */}
      <img
        src="/images/hero-bg-custom.png"
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {!frameFailed ? (
        <img
          ref={imageRef}
          src={frameSrc(0)}
          alt=""
          draggable={false}
          decoding="sync"
          onError={() => setFrameFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      {/* Keeps text legible over the footage on every view. */}
      <div className="absolute inset-0 bg-midnight/45" />
    </div>
  );
}
