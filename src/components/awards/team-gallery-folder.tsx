"use client";

import { Folder, Users } from "lucide-react";
import {
  InteractiveFolderGallery,
  type GalleryPhoto,
} from "@/components/ui/interactive-folder-gallery";
import type { AwardTheme, Team } from "@/types/awards";

/* ------------------------------------------------------------------ */
/* Interactive 3D Folder (wraps InteractiveFolderGallery)              */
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

  const photos: GalleryPhoto[] =
    !locked && team.photos.length > 0
      ? team.photos.slice(0, 5).map((photo) => ({
          id: photo.id,
          image: photo.src,
          caption: photo.caption || team.name,
        }))
      : locked
        ? [
            { id: "lock-1", caption: lockedLabel, subtitle: "Category Slot" },
            { id: "lock-2", caption: lockedSubLabel, subtitle: "Encrypted" },
            { id: "lock-3", caption: "Standings", subtitle: "InnovateX 6.0" },
          ]
        : [
            { id: "team-1", caption: team.name, subtitle: "Verified Squad" },
            { id: "team-2", caption: `Project: ${team.project}`, subtitle: "Submission" },
            {
              id: "team-3",
              caption: theme ? theme.shortLabel : "Open Track",
              subtitle: `${team.members.length || 2} Members`,
            },
          ];

  return (
    <InteractiveFolderGallery
      compact
      photos={photos}
      folderName={locked ? lockedLabel : team.name}
      folderSubLabel={locked ? lockedSubLabel : `Project: ${team.project}`}
      folderMeta={
        !locked && theme ? (
          <span className="inline-flex items-center gap-1.5 font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory/80">
            <span
              aria-hidden="true"
              className="inline-block size-2 shrink-0 rounded-full"
              style={{ backgroundColor: theme.accent }}
            />
            <span className="truncate">Theme: {theme.shortLabel}</span>
          </span>
        ) : null
      }
      accent={accent}
      locked={locked}
      dragHintText="Drag card down to close"
      actionLabel={locked ? "Folder Status" : "Team & Gallery"}
      ariaLabel={
        locked
          ? `${lockedLabel}. ${lockedSubLabel}. Open folder details.`
          : `Open the gallery folder for ${team.name}, project ${team.project}`
      }
      onInspectDetails={onOpen}
    />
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
