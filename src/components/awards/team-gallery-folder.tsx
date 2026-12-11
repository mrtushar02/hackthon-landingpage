"use client";

import Image from "next/image";
import { ChevronRight, Folder, Lock, Users } from "lucide-react";
import type { AwardTheme, Team } from "@/types/awards";
import { u } from "./prize-cash-card";

/* ------------------------------------------------------------------ */
/* Photo stack                                                         */
/* ------------------------------------------------------------------ */

/**
 * Up to three overlapping thumbnails, fanned like prints in a folder.
 * Falls back to a tinted placeholder when the team has no photos yet.
 */
export function TeamPhotoStack({ team, accent }: { team: Team | null; accent: string }) {
  const photos = team?.photos.slice(0, 3) ?? [];

  if (photos.length === 0) {
    return (
      <span
        className="awards-folder__stack relative block shrink-0"
        style={{ width: u(86), height: u(62) }}
        aria-hidden="true"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="awards-folder__photo absolute inset-0 flex items-center justify-center rounded-[6px] border border-ivory/20"
            style={{
              transform: `rotate(${(i - 1) * 5}deg) translate(${(i - 1) * 3}px, ${(1 - i) * 2}px)`,
              background: `linear-gradient(140deg, ${accent}38, rgba(12,16,32,0.9))`,
              opacity: 1 - i * 0.18,
            }}
          >
            {i === 1 ? (
              <Lock style={{ width: u(18), height: u(18) }} className="text-ivory/45" />
            ) : null}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span
      className="awards-folder__stack relative block shrink-0"
      style={{ width: u(86), height: u(62) }}
      aria-hidden="true"
    >
      {photos.map((photo, i) => (
        <span
          key={photo.id}
          className="awards-folder__photo absolute inset-0 overflow-hidden rounded-[6px] border border-ivory/25"
          style={{
            transform: `rotate(${(i - 1) * 5}deg) translate(${(i - 1) * 3}px, ${(1 - i) * 2}px)`,
            zIndex: photos.length - i,
          }}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="120px"
            unoptimized={photo.src.startsWith("/api/")}
            className="object-cover"
          />
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Folder                                                              */
/* ------------------------------------------------------------------ */

export interface TeamGalleryFolderProps {
  team: Team | null;
  theme: AwardTheme | undefined;
  accent: string;
  /** Copy shown while results are unpublished. */
  lockedLabel: string;
  lockedSubLabel: string;
  onOpen: () => void;
}

export function TeamGalleryFolder({
  team,
  theme,
  accent,
  lockedLabel,
  lockedSubLabel,
  onOpen,
}: TeamGalleryFolderProps) {
  const locked = team === null;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={
        locked
          ? `${lockedLabel}. ${lockedSubLabel}. Open folder details.`
          : `Open the gallery folder for ${team.name}, project ${team.project}`
      }
      style={{ "--folder-accent": accent } as React.CSSProperties}
      className="awards-folder group relative block w-full text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
    >
      <span
        className="awards-folder__body relative flex w-full items-center"
        style={{
          borderRadius: u(16),
          paddingTop: u(12),
          paddingBottom: u(12),
          paddingLeft: u(12),
          paddingRight: u(12),
          gap: u(14),
        }}
      >
        <TeamPhotoStack team={team} accent={accent} />

        <span className="min-w-0 flex-1">
          <span
            className="block truncate font-display font-bold text-ivory"
            style={{ fontSize: u(19), lineHeight: 1.15 }}
          >
            {locked ? lockedLabel : team.name}
          </span>

          {locked ? (
            <span
              className="mt-0.5 block truncate font-hud font-semibold uppercase text-ivory/65"
              style={{ fontSize: u(11), letterSpacing: "0.18em" }}
            >
              {lockedSubLabel}
            </span>
          ) : (
            <>
              <span
                className="mt-0.5 block truncate font-hud font-medium text-ivory/80"
                style={{ fontSize: u(13), lineHeight: 1.3 }}
              >
                <span className="text-ivory/55">Project: </span>
                {team.project}
              </span>
              {theme ? (
                <span
                  className="mt-0.5 flex items-center font-hud font-medium text-ivory/80"
                  style={{ fontSize: u(13), lineHeight: 1.3, gap: u(6) }}
                >
                  <span className="text-ivory/55">Theme: </span>
                  <span
                    aria-hidden="true"
                    className="inline-block shrink-0 rounded-full"
                    style={{ width: u(8), height: u(8), backgroundColor: theme.accent }}
                  />
                  <span className="truncate">{theme.shortLabel}</span>
                </span>
              ) : null}
            </>
          )}
        </span>

        <span
          className="awards-folder__action flex shrink-0 items-center justify-center rounded-full transition"
          style={{ width: u(36), height: u(36) }}
          aria-hidden="true"
        >
          {locked ? (
            <Lock style={{ width: u(15), height: u(15) }} />
          ) : (
            <ChevronRight style={{ width: u(18), height: u(18) }} />
          )}
        </span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Locked-state hint used by the dialog                                */
/* ------------------------------------------------------------------ */

export function FolderLockedNotice({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-ivory/15 bg-ivory/5 text-ivory/70">
        <Folder className="size-6" aria-hidden="true" />
      </span>
      <p className="font-display text-lg font-bold text-ivory">{label}</p>
      <p className="max-w-sm font-hud text-xs uppercase tracking-[0.22em] text-ivory/65">{sub}</p>
      <p className="mt-2 flex items-center gap-2 font-hud text-[11px] uppercase tracking-[0.2em] text-ivory/50">
        <Users className="size-3.5" aria-hidden="true" />
        Teams of 2–5 · every theme
      </p>
    </div>
  );
}
