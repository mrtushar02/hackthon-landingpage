"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";

/**
 * 08 / THE ENDLESS GALLERY — a GSAP perspective corridor.
 * Photo planes fly toward the viewer from the deep, alternating left and
 * right walls, fading in from the void and dissolving as they pass the
 * camera. The loop never ends — an endless reel of InnovateX × Odisha
 * moments. Tweens pause while the section is off-screen.
 */

const IMAGE_URLS = [
  "/images/odisha-coast.webp",
  "/images/region-coast.webp",
  "/images/odisha-chilika.webp",
  "/images/region-puri.webp",
  "/images/odisha-jagannath.webp",
  "/images/odisha-konark.webp",
  "/images/odisha-lingaraj.webp",
  "/images/region-bhubaneswar.webp",
  "/images/odisha-textile.webp",
  "/images/card-innovation.webp",
  "/images/region-campus.webp",
  "/images/giet-campus.webp",
];

const TOTAL = IMAGE_URLS.length;
const Z_FAR = -2400;
const Z_NEAR = 780;
const RANGE = Z_NEAR - Z_FAR;
const DURATION = 16;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

const css = `
.endless-root,
.endless-root *,
.endless-root *::before,
.endless-root *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.endless-root {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: #070811;
  color: #ffffff;
  font-family: inherit;
  user-select: none;
  pointer-events: none;
}

.endless-root .endless-scene {
  position: absolute;
  inset: 0;
  -webkit-perspective: 1100px;
  perspective: 1100px;
  -webkit-perspective-origin: 50% 50%;
  perspective-origin: 50% 50%;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

.endless-root .endless-world {
  position: absolute;
  inset: 0;
  -webkit-transform: translate3d(0, 0, 0);
  transform: translate3d(0, 0, 0);
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

.endless-root .endless-plane {
  position: absolute;
  top: 50%;
  left: 50%;
  background-color: #070811;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
  transform-origin: 50% 50%;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
}

.endless-root .endless-plane img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
}

.endless-root .endless-title {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 50;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  text-align: center;
  color: #ffffff;
  font-family: inherit;
  line-height: 1;
  white-space: nowrap;
}

.endless-root .endless-eyebrow {
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.42em;
  text-transform: uppercase;
  color: rgba(242, 240, 234, 0.55);
}

.endless-root .endless-eyebrow .endless-eyebrow-index {
  color: #ff4d9d;
}

.endless-root .endless-eyebrow .endless-eyebrow-slash {
  margin: 0 0.5rem;
  color: rgba(242, 240, 234, 0.3);
}

.endless-root .endless-heading {
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-shadow: 0 24px 70px rgba(7, 8, 17, 0.85);
}

@media (min-width: 768px) {
  .endless-root .endless-title {
    gap: 1.15rem;
  }
  .endless-root .endless-eyebrow {
    font-size: 0.6875rem;
  }
}

.endless-root .endless-footer {
  position: absolute;
  bottom: 2.5rem;
  left: 50%;
  z-index: 50;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  transform: translateX(-50%);
  color: #8f8fa3;
}

@media (min-width: 768px) {
  .endless-root .endless-footer {
    bottom: 2rem;
  }
}

.endless-root .endless-globe {
  display: block;
  flex-shrink: 0;
}

.endless-root .endless-caption {
  color: #8f8fa3;
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  line-height: 1.3;
  text-align: center;
  white-space: nowrap;
}

/* iOS WebKit flattens nested 3D when an ancestor uses overflow: hidden. */
@supports (-webkit-touch-callout: none) {
  .endless-root {
    overflow: visible;
    -webkit-clip-path: inset(0);
    clip-path: inset(0);
  }
}
`;

function opacityForProgress(progress: number) {
  if (progress < FADE_IN) return Math.max(0, progress / FADE_IN);
  if (progress > 1 - FADE_OUT) return Math.max(0, (1 - progress) / FADE_OUT);
  return 1;
}

function getLayout() {
  const width = window.innerWidth;
  const planeW = width < 768 ? Math.min(width * 0.26, 200) : Math.min(width * 0.26, 440);
  return {
    planeW,
    planeH: planeW * (4 / 3),
    offsetX: width * 0.33,
    angle: 24,
  };
}

export function EndlessGallery() {
  const { state } = useSiteState();
  const gs = state?.config.siteContent?.gallerySection ?? DEFAULT_SITE_CONTENT.gallerySection;
  const images = gs.images.length > 0 ? gs.images : DEFAULT_SITE_CONTENT.gallerySection.images;
  const total = images.length;
  const imagesKey = images.map((i) => `${i.id}:${i.url}`).join("|");

  const rootRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const world = worldRef.current;
    if (!root || !world || total === 0) return;

    const planes = Array.from(world.querySelectorAll<HTMLElement>(".endless-plane"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tweens: gsap.core.Tween[] = [];

    gsap.ticker.lagSmoothing(0);
    gsap.set(world, { force3D: true });

    const applyLayout = () => {
      const { planeW, planeH, offsetX, angle } = getLayout();
      planes.forEach((plane, index) => {
        const isLeft = index % 2 === 0;
        plane.style.width = `${planeW}px`;
        plane.style.height = `${planeH}px`;
        gsap.set(plane, {
          xPercent: -50,
          yPercent: -50,
          x: isLeft ? -offsetX : offsetX,
          y: 0,
          rotationY: isLeft ? angle : -angle,
          force3D: true,
        });
      });
    };

    applyLayout();

    planes.forEach((plane, index) => {
      const img = plane.querySelector("img") as HTMLImageElement;
      const startProgress = index / total;

      gsap.set(plane, { z: Z_FAR + startProgress * RANGE });
      img.style.opacity = String(opacityForProgress(startProgress));
      plane.style.zIndex = String(Math.round(startProgress * 1000));

      if (reduceMotion) return;

      const tween = gsap.fromTo(
        plane,
        { z: Z_FAR },
        {
          z: Z_NEAR,
          duration: DURATION,
          ease: "none",
          repeat: -1,
          immediateRender: false,
        }
      );

      tween.eventCallback("onUpdate", () => {
        const progress = tween.progress();
        img.style.opacity = String(opacityForProgress(progress));
        plane.style.zIndex = String(Math.round(progress * 1000));
      });

      tween.progress(startProgress);
      tweens.push(tween);
    });

    // Freeze the corridor while it is outside the viewport.
    let io: IntersectionObserver | null = null;
    if (tweens.length > 0) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            tweens.forEach((tween) => (entry.isIntersecting ? tween.play() : tween.pause()));
          }
        },
        { threshold: 0.02 }
      );
      io.observe(root);
    }

    window.addEventListener("resize", applyLayout);

    return () => {
      window.removeEventListener("resize", applyLayout);
      io?.disconnect();
      tweens.forEach((tween) => tween.kill());
      gsap.killTweensOf(planes);
    };
  }, [imagesKey, total]);

  return (
    <section
      ref={rootRef}
      id="gallery"
      className="endless-root scroll-mt-24"
      aria-label="Endless gallery — moments from InnovateX and Odisha"
    >
      <style>{css}</style>
      <div className="endless-scene">
        <div className="endless-world" ref={worldRef}>
          {images.map((item) => (
            <div className="endless-plane" key={item.id}>
              <img src={item.url} alt={item.label} loading="eager" decoding="async" />
            </div>
          ))}
        </div>
      </div>
      <div className="endless-title">
        <p className="endless-eyebrow">
          <span className="endless-eyebrow-index">08</span>
          <span className="endless-eyebrow-slash">/</span>
          {gs.eyebrow}
        </p>
        <h1 className="endless-heading">{gs.heading}</h1>
      </div>
      <div className="endless-footer">
        <svg
          className="endless-globe"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          height="24"
          width="24"
          aria-hidden="true"
        >
          <path
            stroke="currentColor"
            strokeWidth="1"
            d="M23 12c0 -6.075 -4.925 -11 -11 -11m11 11c0 6.075 -4.925 11 -11 11m11 -11c0 2.21 -4.925 4 -11 4S1 14.21 1 12M12 1C5.925 1 1 5.925 1 12M12 1c2.761 0 5 4.925 5 11s-2.239 11 -5 11m0 -22C9.239 1 7 5.925 7 12s2.239 11 5 11M1 12c0 6.075 4.925 11 11 11"
          />
        </svg>
        <p className="endless-caption">{gs.caption}</p>
      </div>
    </section>
  );
}
