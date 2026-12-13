"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Lock, X } from "lucide-react";

export interface GalleryPhoto {
  id: string | number;
  image?: string;
  caption?: string;
  subtitle?: string;
}

const defaultPhotos: GalleryPhoto[] = [
  { id: 1, image: "/images/card-innovation.webp" },
  { id: 2, image: "/images/card-technology.webp" },
  { id: 3, image: "/images/card-collaboration.webp" },
  { id: 4, image: "/images/card-experience.webp" },
  { id: 5, image: "/images/giet-campus-home.webp" },
];

export interface InteractiveFolderGalleryProps {
  photos?: GalleryPhoto[];
  folderName?: string;
  folderSubLabel?: string;
  folderMeta?: React.ReactNode;
  accent?: string;
  locked?: boolean;
  dragHintText?: string;
  actionLabel?: string;
  ariaLabel?: string;
  compact?: boolean;
  onInspectDetails?: () => void;
  className?: string;
}

export function InteractiveFolderGallery({
  photos = defaultPhotos,
  folderName = "Photography.gallery",
  folderSubLabel,
  folderMeta,
  accent = "#ff9b58",
  locked = false,
  dragHintText = "Drag any card down to close",
  actionLabel = "View full details",
  ariaLabel,
  compact = false,
  onInspectDetails,
  className,
}: InteractiveFolderGalleryProps) {
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  const [hoverFolder, setHoverFolder] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const update = () => setIsNarrow(window.innerWidth < 640);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const displayPhotos = photos.length > 0 ? photos.slice(0, 5) : [];
  const mid = (displayPhotos.length - 1) / 2;

  const containerH = compact
    ? isFolderOpen
      ? "min-h-[300px]"
      : "min-h-[268px]"
    : "min-h-[500px]";

  const cardSizeClass = compact
    ? "w-[118px] h-40 sm:w-36 sm:h-44"
    : "w-56 h-72";

  const spreadX = compact ? (isNarrow ? 104 : 148) : isNarrow ? 76 : 130;
  const openY = compact ? -28 : -130;

  return (
    <div className={`relative w-full ${compact ? "py-3" : "py-32"} ${className || ""}`}>
      <div className={`relative flex w-full flex-col items-center justify-center transition-all duration-300 ${containerH}`}>
        <div
          className={`relative z-0 flex w-full ${
            compact ? "max-w-[380px] h-[255px]" : "max-w-[400px] h-[500px]"
          } justify-center pointer-events-none`}
        >
          {/* Back folder body + top-left tab */}
          <motion.div
            className={`absolute ${compact ? "bottom-3 w-[288px] sm:w-[320px] h-44" : "bottom-6 w-80 h-56"} drop-shadow-2xl`}
            animate={{ opacity: isFolderOpen ? 0.14 : 1, scale: isFolderOpen ? 0.92 : 1 }}
            transition={{ duration: 0.28 }}
          >
            <div
              className={`absolute top-0 left-0 ${compact ? "w-28 h-8" : "w-32 h-10"} bg-linear-to-t from-[#1e1e1e] to-[#2e2e2e] rounded-t-xl border-t border-l border-r`}
              style={{ borderColor: `${accent}35` }}
            />
            <div
              className={`absolute ${compact ? "top-6" : "top-8"} left-0 right-0 bottom-0 bg-linear-to-b from-[#1e1e1e] to-[#0a0a0a] rounded-b-xl rounded-tr-xl border shadow-[inset_0_0_40px_rgba(0,0,0,0.8)]`}
              style={{ borderColor: `${accent}35` }}
            />
            <div className={`absolute ${compact ? "top-8" : "top-10"} left-2 right-2 bottom-2 bg-black rounded-lg shadow-inner pointer-events-none`} />
          </motion.div>

          {/* Fanned / draggable cards */}
          <div className={`absolute ${compact ? "bottom-7" : "bottom-10"} z-10 flex justify-center`}>
            {displayPhotos.map((photo, i) => {
              const offset = i - mid;

              const stackY = hoverFolder ? offset * -8 - (compact ? 26 : 40) : offset * -4 - (compact ? 4 : 0);
              const stackX = hoverFolder ? offset * (compact ? 22 : 30) : offset * 3;
              const stackRotate = hoverFolder ? offset * 8 : offset * 3.5;
              const stackScale = 1 - Math.abs(offset) * 0.035;

              const openX = offset * spreadX;
              const openRotate = offset * 2.5;
              const openScale = compact ? 1.02 : 1.05;

              return (
                <motion.div
                  key={photo.id}
                  drag={isFolderOpen}
                  dragSnapToOrigin
                  onDragEnd={(_, info) => {
                    if (info.offset.y > 75 && isFolderOpen) {
                      setIsFolderOpen(false);
                      setHoverFolder(false);
                    }
                  }}
                  className={`absolute bottom-0 ${cardSizeClass} rounded-xl bg-[#0b0d17] shadow-[0_20px_40px_rgba(0,0,0,0.75)] overflow-hidden border origin-bottom ${
                    isFolderOpen ? "cursor-grab active:cursor-grabbing pointer-events-auto" : "pointer-events-none"
                  }`}
                  style={{ borderColor: `${accent}45` }}
                  animate={
                    !isFolderOpen
                      ? {
                          y: stackY,
                          x: stackX,
                          rotate: stackRotate,
                          scale: stackScale,
                          zIndex: i + 10,
                        }
                      : {
                          y: openY,
                          x: openX,
                          rotate: openRotate,
                          scale: openScale,
                          zIndex: 40 + i,
                        }
                  }
                  whileHover={isFolderOpen ? { scale: openScale + 0.06, y: openY - 8, zIndex: 100 } : {}}
                  whileDrag={isFolderOpen ? { scale: openScale + 0.1, rotate: 5, zIndex: 150 } : {}}
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                >
                  {photo.image ? (
                    <img
                      src={photo.image}
                      alt={photo.caption || "Gallery item"}
                      className="h-full w-full object-cover pointer-events-none"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col items-center justify-center p-2.5 text-center bg-[#0c0e1a]"
                      style={{
                        backgroundImage: `linear-gradient(155deg, ${accent}2e, #0c0e1a 62%, #070811)`,
                      }}
                    >
                      {locked ? (
                        <Lock className="size-6 text-ivory/50" aria-hidden="true" />
                      ) : (
                        <span
                          className="mb-2 inline-block size-2 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                      )}
                      {photo.caption ? (
                        <span className="mt-2 font-display text-xs font-bold text-ivory sm:text-sm">
                          {photo.caption}
                        </span>
                      ) : null}
                      {photo.subtitle ? (
                        <span className="mt-1 font-hud text-[9px] uppercase tracking-[0.18em] text-ivory/65">
                          {photo.subtitle}
                        </span>
                      ) : null}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Front 3D hinged metallic flap */}
          <motion.button
            type="button"
            aria-label={ariaLabel || `Open ${folderName}`}
            className={`group/flap absolute bottom-0 ${
              compact ? "w-[308px] sm:w-[344px] h-[138px]" : "w-[340px] h-44"
            } drop-shadow-[0_-18px_36px_rgba(0,0,0,0.85)] cursor-pointer z-20 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/75 rounded-2xl`}
            style={{
              transformOrigin: "bottom",
              pointerEvents: isFolderOpen ? "none" : "auto",
            }}
            animate={{
              opacity: isFolderOpen ? 0 : 1,
              rotateX: hoverFolder ? -25 : 0,
              y: hoverFolder ? 8 : 0,
            }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onMouseEnter={() => setHoverFolder(true)}
            onMouseLeave={() => setHoverFolder(false)}
            onClick={() => setIsFolderOpen(true)}
          >
            <div
              className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden rounded-2xl border bg-linear-to-b from-[#2b2b34] via-[#171720] to-[#0e0e14] pb-4 px-4 shadow-[inset_0_2px_10px_rgba(255,255,255,0.12)]"
              style={{ borderColor: `${accent}55` }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/50 to-transparent"
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-16 opacity-35 transition-opacity group-hover/flap:opacity-60"
                style={{
                  background: `radial-gradient(ellipse at 50% 0%, ${accent}, transparent 75%)`,
                }}
              />

              <div className="relative flex w-full max-w-[94%] flex-col items-center justify-center rounded-xl border border-white/10 bg-black/90 px-4 py-2.5 text-center shadow-inner backdrop-blur-md">
                <div className="flex max-w-full items-center gap-1.5">
                  {locked ? (
                    <Lock className="size-3.5 shrink-0 text-ivory/65" aria-hidden="true" />
                  ) : null}
                  <span className="truncate font-display text-sm font-bold tracking-tight text-white/95 sm:text-[15px]">
                    {folderName}
                  </span>
                </div>
                {folderSubLabel ? (
                  <span className="mt-0.5 max-w-full truncate font-hud text-[10px] font-medium uppercase tracking-[0.18em] text-ivory/65">
                    {folderSubLabel}
                  </span>
                ) : null}
                {folderMeta ? (
                  <div className="mt-1 flex max-w-full items-center justify-center gap-1.5 text-[11px] text-ivory/80">
                    {folderMeta}
                  </div>
                ) : null}
              </div>
            </div>
          </motion.button>
        </div>

        {/* Open-state drag hint + close & details controls */}
        <motion.div
          animate={{ opacity: isFolderOpen ? 1 : 0, y: isFolderOpen ? 0 : 28 }}
          transition={{ duration: 0.24 }}
          className={`relative z-30 mt-2 flex flex-wrap items-center justify-center gap-2 ${
            isFolderOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <span className="rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-hud text-[9px] font-semibold uppercase tracking-[0.2em] text-white/65 backdrop-blur-md">
            {dragHintText}
          </span>
          {onInspectDetails ? (
            <button
              type="button"
              onClick={onInspectDetails}
              className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory backdrop-blur-md transition hover:bg-white/20"
            >
              {actionLabel}
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setIsFolderOpen(false);
              setHoverFolder(false);
            }}
            aria-label="Close folder"
            className="inline-flex size-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-ivory/75 backdrop-blur-md transition hover:bg-white/20 hover:text-ivory"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export { InteractiveFolderGallery as Component };
