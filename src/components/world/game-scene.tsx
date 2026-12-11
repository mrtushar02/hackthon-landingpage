/**
 * GameScene — the heart of the open world.
 * Contains environment + entities + the master useFrame loop implementing:
 *  - IntroController cinematic timeline (16s, skippable)
 *  - Character controller (walk/sprint, collisions)
 *  - Coastal GT arcade driving physics
 *  - Enter/exit vehicle sequences
 *  - Camera modes (intro / walk / drive / photo) with smooth transitions
 *  - Region detection + landmark discovery + interaction prompts
 */
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { SkyAndLighting } from "./game/env/sky";
import { Ocean } from "./game/env/ocean";
import { Terrain } from "./game/env/terrain";
import { Palms, Trees } from "./game/env/vegetation";
import {
  BhubaneswarDistrict,
  CoastalLamps,
  CoastalShacks,
  GietCampus,
  KhordhaDistrict,
  PuriDistrict,
} from "./game/env/architecture";
import { Birds, Clouds, Fireflies } from "./game/env/life";
import { atmosphere } from "./game/env/atmosphere";
import { Protagonist, animateCharacter } from "./game/character/protagonist";
import type { CharacterRig } from "./game/character/protagonist";
import { CoastalGT, animateVehicle } from "./game/vehicle/coastal-gt";
import type { VehicleModel } from "./game/vehicle/coastal-gt";
import { ExhaustSystem } from "./game/vehicle/exhaust";
import { IntroButterfly, animateButterflyWings, updateButterflyTrail } from "./game/butterfly";
import type { ButterflyRig } from "./game/butterfly";
import {
  colliders,
  districtAt,
  landmarks,
  playerSpawn,
  vehicleSpawn,
  vehicleSpawnHeading,
  introEndCamera,
  worldBounds,
  shorelineZ,
  oceanStartX,
  nearestRoadPose,
  roadSurfaceHeight,
} from "@/lib/game/world-config";
import { runtime, useGameStore, OBJECTIVES } from "@/lib/game/state";
import { input, consume, resetTransientInput } from "@/lib/game/input";
import { audio } from "@/lib/game/audio-engine";
import { navigate } from "@/lib/router";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;

/* reusable per-frame temporaries — no allocations inside the frame loops */
const _v1 = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camFwd = new THREE.Vector3();
const _camRot = new THREE.Vector3();
const _lookAhead = new THREE.Vector3();
const _listenerFwd = new THREE.Vector3();
const _resolveOut = { x: 0, z: 0, hit: false };

const HQ_LANDMARK = landmarks.find((l) => l.id === "registration-hq") ?? null;

function lerpV3(out: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, t: number) {
  out.lerpVectors(a, b, t);
  return out;
}

/** circle vs AABB list resolution — pushes the circle out of colliders */
function resolveCircle(x: number, z: number, r: number): { x: number; z: number; hit: boolean } {
  let hit = false;
  for (const c of colliders) {
    const nx = clamp(x, c.minX, c.maxX);
    const nz = clamp(z, c.minZ, c.maxZ);
    const dx = x - nx;
    const dz = z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      const d = Math.sqrt(d2) || 0.0001;
      const push = r - d;
      x += (dx / d) * push;
      z += (dz / d) * push;
      hit = true;
    }
  }
  _resolveOut.x = x;
  _resolveOut.z = z;
  _resolveOut.hit = hit;
  return _resolveOut;
}

/** keep camera out of buildings (sphere vs AABB, incl. height check) */
function resolveCamera(pos: THREE.Vector3): void {
  for (const c of colliders) {
    if (pos.y > 16) continue; // above most buildings
    const nx = clamp(pos.x, c.minX, c.maxX);
    const nz = clamp(pos.z, c.minZ, c.maxZ);
    const dx = pos.x - nx;
    const dz = pos.z - nz;
    const d2 = dx * dx + dz * dz;
    const r = 0.8;
    if (d2 < r * r) {
      const d = Math.sqrt(d2) || 0.0001;
      pos.x += (dx / d) * (r - d);
      pos.z += (dz / d) * (r - d);
    }
  }
}

/* ------------------------------------------------------------------ */
/* scene                                                               */
/* ------------------------------------------------------------------ */

export function GameScene() {
  const rigRef = useRef<CharacterRig | null>(null);
  const vehicleRef = useRef<VehicleModel | null>(null);
  const butterflyRef = useRef<ButterflyRig | null>(null);

  return (
    <>
      <SkyAndLighting />
      <Clouds />
      <Birds />
      <Fireflies />
      <Ocean />
      <Terrain />
      <Palms />
      <Trees />
      <CoastalShacks />
      <CoastalLamps />
      <PuriDistrict />
      <BhubaneswarDistrict />
      <KhordhaDistrict />
      <GietCampus />
      <Protagonist rigRef={rigRef} />
      <CoastalGT modelRef={vehicleRef} />
      <IntroButterfly rigRef={butterflyRef} />
      <GameSystems rigRef={rigRef} vehicleRef={vehicleRef} butterflyRef={butterflyRef} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* master systems loop                                                 */
/* ------------------------------------------------------------------ */

function GameSystems({
  rigRef,
  vehicleRef,
  butterflyRef,
}: {
  rigRef: React.MutableRefObject<CharacterRig | null>;
  vehicleRef: React.MutableRefObject<VehicleModel | null>;
  butterflyRef: React.MutableRefObject<ButterflyRig | null>;
}) {
  const { camera, gl, scene } = useThree();
  const exhaust = useMemo(() => new ExhaustSystem(), []);
  useEffect(() => () => exhaust.dispose(), [exhaust]);

  const phase = useGameStore((s) => s.phase);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const settings = useGameStore((s) => s.settings);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const {
    setPhase,
    setRegion,
    setPrompt,
    setObjective,
    discover,
    setLandmarkName,
    setHudVisible,
  } = useGameStore.getState();

  /* ---------------- per-system mutable state ---------------- */
  const mem = useRef({
    introStart: -1,
    playerPos: new THREE.Vector3(playerSpawn[0], playerSpawn[1], playerSpawn[2]),
    playerVel: new THREE.Vector3(),
    playerHeading: 0,
    playerSpeed: 0,
    camYaw: Math.PI,
    camPitch: 0.22,
    // vehicle
    vehPos: new THREE.Vector3(vehicleSpawn[0], vehicleSpawn[1], vehicleSpawn[2]),
    vehHeading: vehicleSpawnHeading,
    vehSpeed: 0,
    vehY: 0,
    vehVelDir: new THREE.Vector3(
      Math.sin(vehicleSpawnHeading),
      0,
      Math.cos(vehicleSpawnHeading)
    ),
    steerInput: 0,
    throttle: 0,
    // transitions
    seqStart: -1,
    camMode: "intro" as "intro" | "walk" | "drive" | "photo",
    camTransition: 1, // 0..1 blend on mode change
    camPos: new THREE.Vector3(),
    camLook: new THREE.Vector3(),
    lastRegion: "",
    promptId: "",
    stepTimer: 0,
    landmarkTimer: 0,
    photoYaw: 0,
    photoPitch: 0.3,
    photoDist: 7,
    introLight: null as THREE.PointLight | null,
    initialized: false,
    time: 0,
  });

  /* init entity transforms once */
  useEffect(() => {
    const m = mem.current;
    if (m.initialized) return;
    const rig = rigRef.current;
    const veh = vehicleRef.current;
    if (!rig || !veh) return;
    rig.root.position.copy(m.playerPos);
    rig.root.rotation.y = m.playerHeading;
    veh.root.position.copy(m.vehPos);
    veh.root.rotation.y = m.vehHeading + Math.PI;
    m.initialized = true;
  });

  /* quality → shadows */
  useEffect(() => {
    scene.traverse((o) => {
      if (o instanceof THREE.DirectionalLight) {
        o.castShadow = settingsRef.current.quality !== "low";
        o.shadow.mapSize.width = settingsRef.current.quality === "high" ? 2048 : 1024;
        o.shadow.mapSize.height = settingsRef.current.quality === "high" ? 2048 : 1024;
        if (o.shadow.map) {
          o.shadow.map.dispose();
          o.shadow.map = null;
        }
      }
    });
  }, [settings.quality, scene]);

  /* ---------------- fast-travel teleport ---------------- */
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = runtime.pendingTeleport;
      if (t && mem.current.initialized) {
        const m = mem.current;
        // always arrive on the carriageway, centred in the lane and pointing
        // the way the road runs
        const pose = nearestRoadPose(t.x, t.z);
        if (phaseRef.current === "DRIVING") {
          m.vehPos.set(pose.x, 0, pose.z);
          m.vehHeading = pose.heading;
          m.vehSpeed = 0;
          m.vehVelDir.set(Math.sin(pose.heading), 0, Math.cos(pose.heading));
          vehicleRef.current?.root.position.copy(m.vehPos);
          m.playerPos.set(pose.x, 0, pose.z);
        } else {
          // on foot: stand at the destination, GT parked on the road beside them
          m.playerPos.set(t.x, 0, t.z);
          m.playerVel.set(0, 0, 0);
          rigRef.current?.root.position.copy(m.playerPos);
          m.vehPos.set(pose.x, 0, pose.z);
          m.vehHeading = pose.heading;
          m.vehSpeed = 0;
          m.vehVelDir.set(Math.sin(pose.heading), 0, Math.cos(pose.heading));
          vehicleRef.current?.root.position.copy(m.vehPos);
        }
        runtime.pendingTeleport = null;
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  /* ---------------- master frame loop ---------------- */
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const m = mem.current;
    const rig = rigRef.current;
    const veh = vehicleRef.current;
    const fly = butterflyRef.current;
    if (!rig || !veh || !fly) return;
    const currentPhase = phaseRef.current;
    m.time += dt;
    runtime.time = m.time;
    const sens = settingsRef.current.sensitivity;

    /* replay-intro request (from the pause menu) */
    if (runtime.requestReplayIntro) {
      runtime.requestReplayIntro = false;
      m.introStart = -1;
      m.camMode = "intro";
      m.playerPos.set(playerSpawn[0], playerSpawn[1], playerSpawn[2]);
      m.vehPos.set(vehicleSpawn[0], vehicleSpawn[1], vehicleSpawn[2]);
      m.vehHeading = vehicleSpawnHeading;
      m.vehSpeed = 0;
      m.vehVelDir.set(Math.sin(m.vehHeading), 0, Math.cos(m.vehHeading));
      m.playerVel.set(0, 0, 0);
      rig.root.position.copy(m.playerPos);
      veh.root.position.copy(m.vehPos);
      fly.group.visible = false;
      atmosphere.dusk = 0;
      atmosphere.fogDensity = 0;
      atmosphere.cloud = 0;
      useGameStore.getState().setHudVisible(false);
      useGameStore.getState().setPhase("INTRO");
      phaseRef.current = "INTRO";
      resetTransientInput();
      return;
    }

    const paused = currentPhase === "PAUSED";
    const simActive = !paused && currentPhase !== "INTRO" && currentPhase !== "LOADING";

    /* ==================================================
       INTRO CINEMATIC
       ================================================== */
    if (currentPhase === "INTRO") {
      // wall-clock timing so the 16s cinematic stays true 16s even at low fps
      if (m.introStart < 0) m.introStart = performance.now();
      const t = (performance.now() - m.introStart) / 1000;
      runtime.introProgress = Math.min(t / 16, 1);

      const cam = camera as THREE.PerspectiveCamera;

      // piecewise cinematic camera
      const pA = new THREE.Vector3(-660, 24, 500);
      const pB = new THREE.Vector3(-645, 18, 460);
      const butterflyCenter = new THREE.Vector3(-628, 16, 430);

      if (t < 3) {
        // SCENE 01 — the signal: slow push over the dark coast
        const k = easeInOut(t / 3);
        lerpV3(m.camPos, pA, pB, k);
        m.camLook.set(-600, 6, 380);
        cam.position.copy(m.camPos);
        cam.lookAt(m.camLook);
        // butterfly waits off-screen
        fly.group.visible = false;
      } else if (t < 6) {
        // SCENE 02 — butterfly arrival
        fly.group.visible = true;
        const k = easeInOut((t - 3) / 3);
        const from = new THREE.Vector3(-760, 34, 560);
        const to = butterflyCenter.clone();
        fly.group.position.lerpVectors(from, to, k);
        fly.group.rotation.z = Math.sin(t * 4) * 0.12;
        fly.group.rotation.y = -0.6 + k * 0.6;
        animateButterflyWings(fly, t, 0.15, 14);
        updateButterflyTrail(fly, fly.group.position.x, fly.group.position.y, fly.group.position.z);
        // camera drifts to frame it
        lerpV3(m.camPos, pB, new THREE.Vector3(-640, 15, 448), k);
        cam.position.copy(m.camPos);
        m.camLook.lerp(butterflyCenter, 0.04);
        cam.lookAt(m.camLook);
      } else if (t < 9) {
        // SCENE 03 — wings open at centre
        const k = clamp((t - 6) / 3, 0, 1);
        fly.group.position.copy(butterflyCenter);
        fly.group.rotation.set(0, 0, Math.sin(t * 1.5) * 0.04);
        animateButterflyWings(fly, t, easeInOut(k), 4 - k * 3);
        // camera settles facing the butterfly
        lerpV3(m.camPos, new THREE.Vector3(-640, 15, 448), new THREE.Vector3(-636, 14, 424), k * 0.4);
        cam.position.copy(m.camPos);
        cam.lookAt(butterflyCenter);
        // butterfly becomes a light source
        if (!m.introLight) {
          const light = new THREE.PointLight("#c86bff", 0, 90);
          state.scene.add(light);
          m.introLight = light;
        }
        if (m.introLight) {
          m.introLight.position.copy(butterflyCenter);
          m.introLight.intensity = k * 60;
        }
      } else if (t < 11) {
        // SCENE 04 — brand reveal (DOM handles text; camera subtle push)
        animateButterflyWings(fly, t, 1, 1.4);
        const k = (t - 9) / 2;
        cam.position.lerpVectors(new THREE.Vector3(-636, 14, 424), new THREE.Vector3(-634, 13.5, 427), k * 0.5);
        cam.lookAt(butterflyCenter);
        if (m.introLight) m.introLight.intensity = 60 + Math.sin(t * 3) * 12;
      } else if (t < 14) {
        // SCENE 05 — cloud journey: fly through the butterfly into clouds
        const k = easeInOut((t - 11) / 3);
        atmosphere.fogDensity = k * 0.03;
        atmosphere.cloud = k;
        const start = new THREE.Vector3(-634, 13.5, 427);
        const mid = new THREE.Vector3(-628, 16, 430);
        const high = new THREE.Vector3(-610, 150, 320);
        if (k < 0.35) {
          cam.position.lerpVectors(start, mid, k / 0.35);
        } else {
          cam.position.lerpVectors(mid, high, (k - 0.35) / 0.65);
        }
        cam.lookAt(m.camLook.set(-600 + k * 40, 20 + k * 60, 380 - k * 60));
        if (m.introLight) m.introLight.intensity = (1 - k) * 80;
        // hide butterfly as we pass through it
        if (k > 0.3) fly.group.visible = false;
      } else {
        // SCENE 06 — world reveal: descend to behind the protagonist (t 14-16,
        // and the branch stays active past 16 so the phase flip can never stall)
        const k = easeInOut((t - 14) / 2);
        atmosphere.dusk = k;
        atmosphere.fogDensity = (1 - k) * 0.03;
        atmosphere.cloud = 1 - k;
        const high = new THREE.Vector3(-610, 150, 320);
        const end = new THREE.Vector3(introEndCamera.position[0], introEndCamera.position[1], introEndCamera.position[2]);
        cam.position.lerpVectors(high, end, k);
        const lookHigh = new THREE.Vector3(-560, 30, 380);
        const lookEnd = new THREE.Vector3(introEndCamera.lookAt[0], introEndCamera.lookAt[1], introEndCamera.lookAt[2]);
        cam.lookAt(lerpV3(m.camLook, lookHigh, lookEnd, k));
        // hud + controls unlock
        if (t > 15.2) {
          const st = useGameStore.getState();
          if (!st.hudVisible) st.setHudVisible(true);
        }
        if (t >= 15.98) finishIntro(m, setPhase);
      }
      // keep the character idling during the intro
      animateCharacter(rig, 0, m.time);
      // audio listener follows camera
      const fwd = new THREE.Vector3();
      cam.getWorldDirection(fwd);
      audio.updateListener(cam.position.x, cam.position.y, cam.position.z, fwd.x, fwd.y, fwd.z);
      return;
    }

    /* ==================================================
       INTRO SKIP SNAP
       ================================================== */
    if (currentPhase === "ON_FOOT" && m.camMode === "intro") {
      finishIntro(m, setPhase, true);
    }

    /* ==================================================
       PAUSED — freeze simulation, camera stays
       ================================================== */
    if (!simActive) {
      return;
    }

    /* ==================================================
       ENTERING VEHICLE sequence
       ================================================== */
    if (currentPhase === "ENTERING_VEHICLE") {
      if (m.seqStart < 0) {
        m.seqStart = m.time;
        m.playerVel.set(0, 0, 0);
      }
      const k = clamp((m.time - m.seqStart) / 1.6, 0, 1);
      // character walks to the driver door (front-left of the car)
      const sideX = Math.cos(m.vehHeading);
      const sideZ = -Math.sin(m.vehHeading);
      const doorPos = _v1.set(
        m.vehPos.x + sideX * 1.7 + Math.sin(m.vehHeading) * 0.9,
        0,
        m.vehPos.z + sideZ * 1.7 + Math.cos(m.vehHeading) * 0.9
      );
      if (k < 0.45) {
        m.playerPos.lerp(doorPos, Math.min(dt * 4, 1));
        m.playerHeading = m.vehHeading + Math.PI / 2;
        animateCharacter(rig, 2.2, m.time);
        rig.root.visible = true;
      } else {
        rig.root.visible = false;
      }
      // door opens then closes
      if (veh.driverDoor) {
        veh.driverDoor.rotation.y = k < 0.75 ? easeInOut(k / 0.75) * 1.1 : (1 - (k - 0.75) / 0.25) * 1.1;
      }
      rig.root.position.copy(m.playerPos);
      rig.root.rotation.y = m.playerHeading;
      if (k >= 1) {
        m.seqStart = -1;
        m.camMode = "drive";
        m.camTransition = 0;
        setPhase("DRIVING");
        audio.startEngine();
        audio.ignition(m.vehPos.x, m.vehPos.y + 0.5, m.vehPos.z);
      }
      updateCamera(m, camera, dt, rig, veh, currentPhase);
      return;
    }

    /* ==================================================
       EXITING VEHICLE sequence
       ================================================== */
    if (currentPhase === "EXITING_VEHICLE") {
      if (m.seqStart < 0) {
        m.seqStart = m.time;
        m.playerVel.set(0, 0, 0);
      }
      const k = clamp((m.time - m.seqStart) / 1.4, 0, 1);
      if (veh.driverDoor) {
        veh.driverDoor.rotation.y = k < 0.5 ? easeInOut(k / 0.5) * 1.1 : (1 - (k - 0.5) / 0.5) * 1.1;
      }
      if (k > 0.35) {
        rig.root.visible = true;
        // step out to the left of the car heading, ~1.6 m, never inside a collider
        const exitPos = _v1.set(
          m.vehPos.x + Math.cos(m.vehHeading) * 1.6,
          0,
          m.vehPos.z - Math.sin(m.vehHeading) * 1.6
        );
        m.playerPos.lerp(exitPos, Math.min(dt * 5, 1));
        const exRes = resolveCircle(m.playerPos.x, m.playerPos.z, 0.45);
        m.playerPos.x = clamp(exRes.x, worldBounds.minX, worldBounds.maxX);
        m.playerPos.z = clamp(exRes.z, worldBounds.minZ, worldBounds.maxZ);
        m.playerHeading = m.vehHeading + Math.PI / 2;
        animateCharacter(rig, 1.4, m.time);
        rig.root.position.copy(m.playerPos);
        rig.root.rotation.y = m.playerHeading;
      }
      if (k >= 1) {
        m.seqStart = -1;
        m.camMode = "walk";
        m.camTransition = 0;
        audio.stopEngine();
        resetTransientInput();
        setPhase("ON_FOOT");
      }
      updateCamera(m, camera, dt, rig, veh, currentPhase);
      return;
    }

    /* ==================================================
       PHOTO MODE — orbit around current entity
       ================================================== */
    if (currentPhase === "PHOTO") {
      m.photoYaw -= input.mouseDX * 0.004;
      m.photoPitch = clamp(m.photoPitch - input.mouseDY * 0.003, -0.2, 1.2);
      input.mouseDX = 0;
      input.mouseDY = 0;
      const target = _camTarget
        .copy(m.camMode === "drive" ? m.vehPos : m.playerPos)
        .setY(m.camMode === "drive" ? 1.2 : 1.4);
      const dist = m.photoDist;
      const cx = target.x + Math.sin(m.photoYaw) * Math.cos(m.photoPitch) * dist;
      const cz = target.z + Math.cos(m.photoYaw) * Math.cos(m.photoPitch) * dist;
      const cy = target.y + Math.sin(m.photoPitch) * dist;
      camera.position.set(cx, Math.max(cy, 0.6), cz);
      camera.lookAt(target);
      runtime.photoYaw = m.photoYaw;
      runtime.photoPitch = m.photoPitch;
      runtime.photoDist = m.photoDist;
      if (m.camMode !== "drive") animateCharacter(rig, 0, m.time);
      return;
    }

    /* ==================================================
       ON_FOOT — character controller
       ================================================== */
    if (currentPhase === "ON_FOOT") {
      // camera look from mouse
      if (input.pointerLocked) {
        m.camYaw -= input.mouseDX * 0.0022 * sens;
        m.camPitch = clamp(m.camPitch + input.mouseDY * 0.0016 * sens, -0.2, 1.05);
      }
      // touch camera
      if (input.touchCameraDX !== 0 || input.touchCameraDY !== 0) {
        m.camYaw -= input.touchCameraDX * 0.006;
        m.camPitch = clamp(m.camPitch + input.touchCameraDY * 0.004, -0.2, 1.05);
        input.touchCameraDX = 0;
        input.touchCameraDY = 0;
      }
      input.mouseDX = 0;
      input.mouseDY = 0;

      // movement input (camera-relative)
      let ix = 0;
      let iz = 0;
      if (input.forward) iz -= 1;
      if (input.backward) iz += 1;
      if (input.left) ix -= 1;
      if (input.right) ix += 1;
      ix += input.joyX;
      iz += input.joyY;
      const inputLen = Math.hypot(ix, iz);
      if (inputLen > 1) {
        ix /= inputLen;
        iz /= inputLen;
      }
      const sprint = input.sprint || input.touchSprint;
      const maxSpeed = sprint ? 6.6 : 3.4;

      const sinY = Math.sin(m.camYaw);
      const cosY = Math.cos(m.camYaw);
      // camera-forward on the ground plane is -(sinY, cosY): W walks into the screen
      const moveX = ix * cosY + iz * sinY;
      const moveZ = ix * -sinY + iz * cosY;

      // ease horizontal velocity toward target velocity (frame-rate independent)
      const velK = inputLen > 0.001 ? 12 : 9; // accel vs decel
      const velF = 1 - Math.exp(-velK * dt);
      m.playerVel.x += (moveX * maxSpeed - m.playerVel.x) * velF;
      m.playerVel.z += (moveZ * maxSpeed - m.playerVel.z) * velF;

      m.playerPos.x += m.playerVel.x * dt;
      m.playerPos.z += m.playerVel.z * dt;

      // world bounds
      m.playerPos.x = clamp(m.playerPos.x, worldBounds.minX, worldBounds.maxX);
      m.playerPos.z = clamp(m.playerPos.z, worldBounds.minZ, worldBounds.maxZ);
      // shoreline: cannot walk into the ocean
      if (m.playerPos.x < oceanStartX && m.playerPos.z > shorelineZ + 2) {
        m.playerPos.z = shorelineZ + 2;
      }
      // collisions
      const resolved = resolveCircle(m.playerPos.x, m.playerPos.z, 0.45);
      m.playerPos.x = resolved.x;
      m.playerPos.z = resolved.z;

      // vehicle as obstacle when on foot
      const vdx = m.playerPos.x - m.vehPos.x;
      const vdz = m.playerPos.z - m.vehPos.z;
      const vd = Math.hypot(vdx, vdz);
      if (vd < 2.6 && vd > 0.001) {
        const push = 2.6 - vd;
        m.playerPos.x += (vdx / vd) * push;
        m.playerPos.z += (vdz / vd) * push;
      }

      // heading
      const speed = Math.hypot(m.playerVel.x, m.playerVel.z);
      m.playerSpeed = speed;
      if (speed > 0.4) {
        const targetHeading = Math.atan2(m.playerVel.x, m.playerVel.z);
        let dh = targetHeading - m.playerHeading;
        while (dh > Math.PI) dh -= Math.PI * 2;
        while (dh < -Math.PI) dh += Math.PI * 2;
        // weighty, speed-scaled turn rate (≈11 rad/s walking → ≈7 sprinting)
        const turnRate = 11 - clamp(speed / 6.6, 0, 1) * 4;
        const maxTurn = turnRate * dt;
        m.playerHeading += clamp(dh, -maxTurn, maxTurn);
      }

      // footsteps
      if (speed > 0.8) {
        m.stepTimer -= dt * (sprint ? 1.7 : 1);
        if (m.stepTimer <= 0) {
          m.stepTimer = 0.42;
          audio.footstep();
        }
      }

      rig.root.position.copy(m.playerPos);
      rig.root.rotation.y = m.playerHeading;
      animateCharacter(rig, speed, m.time);

      // walk on the road crown / kerb / verge rather than through it
      m.playerPos.y = roadSurfaceHeight(m.playerPos.x, m.playerPos.z);
      rig.root.position.y = m.playerPos.y;

      runtime.player.x = m.playerPos.x;
      runtime.player.y = m.playerPos.y;
      runtime.player.z = m.playerPos.z;
      runtime.player.heading = m.playerHeading;
      // keep the vehicle marker live on the minimap while on foot
      runtime.vehicle.x = m.vehPos.x;
      runtime.vehicle.y = m.vehPos.y;
      runtime.vehicle.z = m.vehPos.z;
      runtime.vehicle.heading = m.vehHeading;
      runtime.camYaw = m.camYaw;

      // interactions: vehicle / portal
      const distToVeh = Math.hypot(m.playerPos.x - m.vehPos.x, m.playerPos.z - m.vehPos.z);
      let prompt: string | null = null;
      let promptId = "";
      if (distToVeh < 4.5) {
        prompt = "E — ENTER VEHICLE";
        promptId = "vehicle";
      }
      // registration HQ portal
      const hq = HQ_LANDMARK;
      if (hq) {
        const dhq = Math.hypot(m.playerPos.x - hq.position[0], m.playerPos.z - hq.position[2]);
        if (dhq < hq.radius) {
          prompt = "E — ENTER REGISTRATION HQ";
          promptId = "hq";
        }
      }
      if (promptId !== m.promptId) {
        m.promptId = promptId;
        setPrompt(prompt);
      } else if (prompt !== null && useGameStore.getState().prompt !== prompt) {
        setPrompt(prompt);
      }

      if (consume("interactPressed")) {
        if (promptId === "vehicle") {
          setPrompt(null);
          m.promptId = "";
          resetTransientInput();
          audio.thud(300, 0.2, 0.2);
          setPhase("ENTERING_VEHICLE");
          m.seqStart = -1;
        } else if (promptId === "hq") {
          setPrompt(null);
          m.promptId = "";
          setPhase("INTERACTING");
          audio.blip(520, 0.2, "triangle", 0.15);
          setTimeout(() => navigate("register"), 750);
        }
      }

      // landmark discovery
      checkLandmarks(m, setLandmarkName, discover, "player");
      checkRegion(m, setRegion, setObjective, "player");
    }

    /* ==================================================
       DRIVING — arcade physics
       ================================================== */
    if (currentPhase === "DRIVING") {
      if (input.pointerLocked || useGameStore.getState().isTouch) {
        // mouse slightly rotates the chase camera yaw offset (look-around)
        m.camYaw -= input.mouseDX * 0.0009 * sens;
      }
      input.mouseDX = 0;
      input.mouseDY = 0;

      let throttle = 0;
      if (input.forward || input.joyY < -0.3) throttle = 1;
      if (input.backward || input.joyY > 0.3) throttle = -1;
      let steer = 0;
      if (input.left) steer -= 1;
      if (input.right) steer += 1;
      steer += input.joyX;

      const isBraking = throttle < 0 && m.vehSpeed > 0.5;
      const handbrake = input.handbrake;

      // longitudinal
      if (throttle > 0) {
        m.vehSpeed += 13 * dt * (1 - Math.min(Math.abs(m.vehSpeed) / 38, 0.85));
      } else if (throttle < 0) {
        if (m.vehSpeed > 0.5) m.vehSpeed -= 26 * dt; // brake
        else m.vehSpeed -= 8 * dt; // reverse
      } else {
        m.vehSpeed -= m.vehSpeed * 0.5 * dt; // engine drag
      }
      if (handbrake) m.vehSpeed -= m.vehSpeed * 2.4 * dt;
      m.vehSpeed = clamp(m.vehSpeed, -11, 38);
      if (Math.abs(m.vehSpeed) < 0.05 && throttle === 0) m.vehSpeed = 0;

      // steering — eased input, response slows near top speed (≈4.5/s → ≈2.2/s)
      const spdFrac = Math.min(Math.abs(m.vehSpeed) / 38, 1);
      m.steerInput = damp(m.steerInput, clamp(steer, -1, 1), 4.5 - spdFrac * 2.3, dt);
      // heading rate scales with signed speed, reduced at high speed for stability
      if (Math.abs(m.vehSpeed) > 0.4) {
        const turnRate = 1.9 * clamp(m.vehSpeed / 10, -1, 1) * (1 - spdFrac * 0.55) * (handbrake ? 1.6 : 1);
        m.vehHeading -= m.steerInput * turnRate * dt;
      }

      // grip — velocity direction eases toward heading; per-second grip 0.90 (0.78 handbrake drift)
      const fwdX = Math.sin(m.vehHeading);
      const fwdZ = Math.cos(m.vehHeading);
      const gripBlend = 1 - Math.pow(handbrake ? 0.22 : 0.1, dt);
      m.vehVelDir.x += (fwdX - m.vehVelDir.x) * gripBlend;
      m.vehVelDir.z += (fwdZ - m.vehVelDir.z) * gripBlend;
      const vlen = Math.hypot(m.vehVelDir.x, m.vehVelDir.z) || 1;
      m.vehVelDir.x /= vlen;
      m.vehVelDir.z /= vlen;

      m.vehPos.x += m.vehVelDir.x * m.vehSpeed * dt;
      m.vehPos.z += m.vehVelDir.z * m.vehSpeed * dt;

      // bounds + shoreline
      m.vehPos.x = clamp(m.vehPos.x, worldBounds.minX, worldBounds.maxX);
      m.vehPos.z = clamp(m.vehPos.z, worldBounds.minZ, worldBounds.maxZ);
      if (m.vehPos.x < oceanStartX && m.vehPos.z > shorelineZ - 2) {
        m.vehPos.z = shorelineZ - 2;
        if (Math.abs(m.vehSpeed) > 4) audio.thud(160, 0.3, 0.25);
        m.vehSpeed *= -0.2;
      }

      // collisions
      const vres = resolveCircle(m.vehPos.x, m.vehPos.z, 1.6);
      if (vres.hit) {
        m.vehPos.x = vres.x;
        m.vehPos.z = vres.z;
        if (Math.abs(m.vehSpeed) > 4) {
          audio.thud(140, 0.35, 0.3);
        }
        m.vehSpeed *= -0.25;
      }

      // ride on the crowned road surface (kerbs and verge included)
      const surfaceY = roadSurfaceHeight(m.vehPos.x, m.vehPos.z);
      m.vehY += (surfaceY - m.vehY) * (1 - Math.exp(-14 * dt));
      m.vehPos.y = m.vehY;
      veh.root.position.copy(m.vehPos);
      // the model is authored nose-first toward -z
      veh.root.rotation.y = m.vehHeading + Math.PI;
      animateVehicle(veh, m.vehSpeed, m.steerInput, throttle, dt, isBraking || handbrake);
      m.throttle += ((throttle > 0 ? 1 : 0) - m.throttle) * (1 - Math.exp(-10 * dt));
      audio.updateEngine(
        m.vehSpeed,
        throttle > 0,
        m.vehPos.x,
        m.vehPos.y + 0.6,
        m.vehPos.z,
        m.throttle
      );

      runtime.vehicle.x = m.vehPos.x;
      runtime.vehicle.y = m.vehPos.y;
      runtime.vehicle.z = m.vehPos.z;
      runtime.vehicle.heading = m.vehHeading;
      runtime.vehicle.speed = Math.abs(m.vehSpeed) * 3.6; // km/h for HUD
      runtime.vehicle.gear = m.vehSpeed < -0.5 ? "R" : m.vehSpeed < 0.5 ? "N" : "D";

      // exit interaction
      const canExit = Math.abs(m.vehSpeed) < 2;
      const exitPrompt = canExit ? "E — EXIT VEHICLE" : null;
      if (m.promptId !== "exit") {
        m.promptId = "exit";
        setPrompt(exitPrompt);
      } else if (exitPrompt !== useGameStore.getState().prompt) {
        setPrompt(exitPrompt);
      }
      if (consume("interactPressed")) {
        if (canExit) {
          setPrompt(null);
          m.promptId = "";
          resetTransientInput();
          setPhase("EXITING_VEHICLE");
          m.seqStart = -1;
        } else {
          audio.blip(240, 0.1, "square", 0.08);
        }
      }

      checkLandmarks(m, setLandmarkName, discover, "vehicle");
      checkRegion(m, setRegion, setObjective, "vehicle");
    }

    /* ==================================================
       CAMERA (walk/drive with transition blending)
       ================================================== */
    updateCamera(m, camera, dt, rig, veh, currentPhase);

    /* exhaust gas — emitted only while the engine is running */
    {
      const fwdX = Math.sin(m.vehHeading);
      const fwdZ = Math.cos(m.vehHeading);
      const cam = camera as THREE.PerspectiveCamera;
      exhaust.setViewport(gl.domElement.height, cam.fov);
      exhaust.update(
        dt,
        m.vehPos.x - fwdX * 2.36,
        m.vehPos.y + 0.27,
        m.vehPos.z - fwdZ * 2.36,
        -fwdX,
        -fwdZ,
        m.vehVelDir.x * m.vehSpeed,
        m.vehVelDir.z * m.vehSpeed,
        m.throttle,
        Math.min(1, Math.abs(m.vehSpeed) / 38),
        currentPhase === "DRIVING"
      );
    }

    // audio listener
    camera.getWorldDirection(_listenerFwd);
    audio.updateListener(
      camera.position.x,
      camera.position.y,
      camera.position.z,
      _listenerFwd.x,
      _listenerFwd.y,
      _listenerFwd.z
    );
  });

  return <primitive object={exhaust.points} />;
}

/* ------------------------------------------------------------------ */
/* camera modes                                                        */
/* ------------------------------------------------------------------ */

function updateCamera(
  m: React.MutableRefObject<{
    camYaw: number;
    camPitch: number;
    camMode: "intro" | "walk" | "drive" | "photo";
    camTransition: number;
    camPos: THREE.Vector3;
    camLook: THREE.Vector3;
    playerPos: THREE.Vector3;
    playerVel: THREE.Vector3;
    vehPos: THREE.Vector3;
    vehVelDir: THREE.Vector3;
    vehHeading: number;
    vehSpeed: number;
    steerInput: number;
    photoYaw: number;
    photoPitch: number;
    photoDist: number;
  }>["current"],
  camera: THREE.Camera,
  dt: number,
  rig: CharacterRig,
  veh: VehicleModel,
  phase: string
) {
  const target = _camTarget;
  const desired = _camDesired;
  let spdFrac = 0;

  if (m.camMode === "drive") {
    // rear chase with look-ahead
    spdFrac = Math.min(Math.abs(m.vehSpeed) / 38, 1);
    const back = 8.6 + spdFrac * 2.2;
    const height = 3.4 + spdFrac * 0.8;
    const fwd = _camFwd.set(Math.sin(m.vehHeading), 0, Math.cos(m.vehHeading));
    const yawOff = m.camYaw * 0.12;
    const rotated = _camRot.set(
      fwd.x * Math.cos(yawOff) - fwd.z * Math.sin(yawOff),
      0,
      fwd.x * Math.sin(yawOff) + fwd.z * Math.cos(yawOff)
    );
    desired.copy(m.vehPos).addScaledVector(rotated, -back).setY(height);
    // small lateral offset opposite steering — cinematic outside-the-turn angle
    const lateral = m.steerInput * 0.85 * spdFrac;
    desired.x += -rotated.z * lateral;
    desired.z += rotated.x * lateral;
    target.copy(m.vehPos).addScaledVector(rotated, 6).setY(1.6);
    // velocity look-ahead, clamped to 6 m
    _lookAhead.set(m.vehVelDir.x * m.vehSpeed, 0, m.vehVelDir.z * m.vehSpeed).multiplyScalar(0.5);
    if (_lookAhead.lengthSq() > 36) _lookAhead.setLength(6);
    target.add(_lookAhead);
  } else {
    // third-person walk
    const dist = 4.8;
    const cp = Math.cos(m.camPitch);
    desired.set(
      m.playerPos.x + Math.sin(m.camYaw) * cp * dist,
      m.playerPos.y + 1.55 + Math.sin(m.camPitch) * dist,
      m.playerPos.z + Math.cos(m.camYaw) * cp * dist
    );
    target.set(m.playerPos.x, m.playerPos.y + 1.55, m.playerPos.z);
    // velocity look-ahead, clamped to 2.5 m
    _lookAhead.set(m.playerVel.x, 0, m.playerVel.z).multiplyScalar(0.35);
    if (_lookAhead.lengthSq() > 6.25) _lookAhead.setLength(2.5);
    target.add(_lookAhead);
  }

  resolveCamera(desired);

  // frame-rate independent exponential follow (pos k≈5 drive / k≈6 walk)
  const posK = 1 - Math.exp(-(m.camMode === "drive" ? 5 : 6) * dt);
  m.camPos.lerp(desired, posK);
  camera.position.copy(m.camPos);

  const lookK = 1 - Math.exp(-(m.camMode === "drive" ? 6 : 4.5) * dt);
  m.camLook.lerp(target, lookK);
  camera.lookAt(m.camLook);

  // FOV: 55→60 while sprinting on foot, 62→74 with speed while driving
  const sprinting = phase === "ON_FOOT" && (input.sprint || input.touchSprint);
  const targetFov = m.camMode === "drive" ? 62 + spdFrac * 12 : sprinting ? 60 : 55;
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov += (targetFov - cam.fov) * (1 - Math.exp(-4 * dt));
  cam.updateProjectionMatrix();
}

/* ------------------------------------------------------------------ */
/* landmarks + regions                                                 */
/* ------------------------------------------------------------------ */

function checkLandmarks(
  m: { playerPos: THREE.Vector3; vehPos: THREE.Vector3; landmarkTimer: number },
  setLandmarkName: (n: string | null) => void,
  discover: (id: string) => void,
  mode: "player" | "vehicle"
) {
  const pos = mode === "player" ? m.playerPos : m.vehPos;
  for (const lm of landmarks) {
    const d = Math.hypot(pos.x - lm.position[0], pos.z - lm.position[2]);
    if (d < lm.radius) {
      const st = useGameStore.getState();
      if (!st.discovered.includes(lm.id)) {
        discover(lm.id);
        setLandmarkName(`${lm.title}|${lm.location}|${lm.description}`);
        audio.blip(880, 0.14, "triangle", 0.1);
      }
      return;
    }
  }
}

function checkRegion(
  m: { playerPos: THREE.Vector3; vehPos: THREE.Vector3; lastRegion: string },
  setRegion: (id: "coastal-highway" | "coastal-connector" | "puri" | "bhubaneswar" | "khordha" | "giet", name: string) => void,
  setObjective: (o: string) => void,
  mode: "player" | "vehicle"
) {
  const pos = mode === "player" ? m.playerPos : m.vehPos;
  const d = districtAt(pos.x, pos.z);
  if (d.id !== m.lastRegion) {
    m.lastRegion = d.id;
    setRegion(d.id, d.name);
    setObjective(OBJECTIVES[d.id] ?? "EXPLORE");
  }
}

/* ------------------------------------------------------------------ */
/* intro finish                                                        */
/* ------------------------------------------------------------------ */

function finishIntro(
  m: {
    camMode: "intro" | "walk" | "drive" | "photo";
    camPos: THREE.Vector3;
    camLook: THREE.Vector3;
    camYaw: number;
    camPitch: number;
    playerPos: THREE.Vector3;
    introLight: THREE.PointLight | null;
    time: number;
  },
  setPhase: (p: "ON_FOOT") => void,
  skip = false
) {
  atmosphere.dusk = 1;
  atmosphere.fogDensity = 0;
  atmosphere.cloud = 0;
  if (m.introLight) m.introLight.intensity = 0;
  m.camMode = "walk";
  // derive the orbit yaw from the authored snap so the follow camera continues
  // the cinematic framing instead of swinging around the protagonist
  m.camYaw = Math.atan2(
    introEndCamera.position[0] - playerSpawn[0],
    introEndCamera.position[2] - playerSpawn[2]
  );
  m.camPitch = 0.22;
  // snap the camera to the authored gameplay framing so the follow camera
  // never has to lerp across from a stale cinematic position
  m.camPos.set(introEndCamera.position[0], introEndCamera.position[1], introEndCamera.position[2]);
  m.camLook.set(introEndCamera.lookAt[0], introEndCamera.lookAt[1], introEndCamera.lookAt[2]);
  m.playerPos.set(playerSpawn[0], playerSpawn[1], playerSpawn[2]);
  const st = useGameStore.getState();
  st.setHudVisible(true);
  resetTransientInput();
  setPhase("ON_FOOT");
  if (skip) audio.impact();
}
