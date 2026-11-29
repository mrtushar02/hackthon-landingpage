/**
 * Central game state machine (Zustand) + mutable per-frame runtime.
 * Zustand holds ONLY discrete state changes (phase, region, prompts, settings).
 * Fast per-frame data lives in `runtime` (plain mutable object) — read by
 * rAF-driven HUD pieces so React never re-renders at 60fps.
 */
import { create } from "zustand";
import type { RegionId } from "./world-config";

export type GamePhase =
  | "LOADING"
  | "INTRO"
  | "ON_FOOT"
  | "ENTERING_VEHICLE"
  | "DRIVING"
  | "EXITING_VEHICLE"
  | "INTERACTING"
  | "PAUSED"
  | "PHOTO";

export type Quality = "high" | "medium" | "low";

export interface GameSettings {
  quality: Quality;
  masterVolume: number; // 0..1
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  sensitivity: number; // 0.4..2
  reducedMotion: boolean;
}

interface GameStore {
  phase: GamePhase;
  previousPhase: GamePhase | null;
  region: RegionId;
  regionName: string;
  landmarkName: string | null;
  prompt: string | null;
  objective: string;
  discovered: string[];
  introSkipped: boolean;
  hudVisible: boolean;
  photoMode: boolean;
  settings: GameSettings;
  isTouch: boolean;
  setPhase: (p: GamePhase) => void;
  setRegion: (id: RegionId, name: string) => void;
  setLandmarkName: (n: string | null) => void;
  setPrompt: (p: string | null) => void;
  setObjective: (o: string) => void;
  discover: (id: string) => void;
  setHudVisible: (v: boolean) => void;
  setSettings: (partial: Partial<GameSettings>) => void;
  setIsTouch: (v: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  phase: "LOADING",
  previousPhase: null,
  region: "coastal-highway",
  regionName: "Coastal Highway",
  landmarkName: null,
  prompt: null,
  objective: "EXPLORE THE COAST",
  discovered: [],
  introSkipped: false,
  hudVisible: false,
  photoMode: false,
  isTouch: false,
  settings: {
    quality: "high",
    masterVolume: 0.8,
    musicVolume: 0.6,
    sfxVolume: 0.9,
    muted: false,
    sensitivity: 1,
    reducedMotion: false,
  },
  setPhase: (phase) =>
    set((s) => ({
      previousPhase: s.phase === "PAUSED" ? s.previousPhase : s.phase,
      phase,
    })),
  setRegion: (region, regionName) => set({ region, regionName }),
  setLandmarkName: (landmarkName) => set({ landmarkName }),
  setPrompt: (prompt) => set({ prompt }),
  setObjective: (objective) => set({ objective }),
  discover: (id) =>
    set((s) =>
      s.discovered.includes(id) ? s : { discovered: [...s.discovered, id] }
    ),
  setHudVisible: (hudVisible) => set({ hudVisible }),
  setSettings: (partial) =>
    set((s) => ({ settings: { ...s.settings, ...partial } })),
  setIsTouch: (isTouch) => set({ isTouch }),
}));

/* ------------------------------------------------------------------ */
/* Mutable runtime — written by game systems each frame, read by HUD   */
/* ------------------------------------------------------------------ */

export interface RuntimeState {
  /** player (character) world position */
  player: { x: number; y: number; z: number; heading: number };
  /** vehicle state */
  vehicle: { x: number; y: number; z: number; heading: number; speed: number; gear: "D" | "R" | "N" };
  /** camera yaw (radians) for minimap orientation */
  camYaw: number;
  /** intro timeline progress 0..1 */
  introProgress: number;
  /** signal for one-shot actions */
  requestEnterVehicle: boolean;
  requestExitVehicle: boolean;
  /** photo-mode orbit angles */
  photoYaw: number;
  photoPitch: number;
  photoDist: number;
  time: number;
  /** fast-travel request written by the world map */
  pendingTeleport: { x: number; z: number } | null;
  /** request to restart the intro cinematic (from pause menu) */
  requestReplayIntro: boolean;
}

export const runtime: RuntimeState = {
  player: { x: 0, y: 0, z: 0, heading: 0 },
  vehicle: { x: 0, y: 0, z: 0, heading: 0, speed: 0, gear: "N" },
  camYaw: 0,
  introProgress: 0,
  requestEnterVehicle: false,
  requestExitVehicle: false,
  photoYaw: 0,
  photoPitch: 0,
  photoDist: 6,
  time: 0,
  pendingTeleport: null,
  requestReplayIntro: false,
};

export const OBJECTIVES: Record<string, string> = {
  "coastal-highway": "EXPLORE THE COAST",
  "coastal-connector": "FOLLOW THE ROAD INLAND",
  puri: "DISCOVER PURI",
  bhubaneswar: "VISIT THE HERITAGE DISTRICT",
  khordha: "REACH GIET CAMPUS",
  giet: "ENTER REGISTRATION HQ",
};
