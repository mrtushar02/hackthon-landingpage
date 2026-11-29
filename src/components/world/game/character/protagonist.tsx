/**
 * Procedural stylized protagonist — built to match the supplied reference
 * illustration: young Indian male, black swept hair, reflective sunglasses,
 * navy embroidered kurta, ivory dhoti, red-white gamucha, sandals, wrist band.
 * ~1.75m tall. Animation is procedural (see animateCharacter).
 */
import * as THREE from "three";
import { useMemo } from "react";
import { makeDhotiTexture, makeGamuchaTexture, makeKurtaTexture } from "./textures";

export interface CharacterRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  gamucha: THREE.Group;
}

const SKIN = "#b07a54";
const HAIR = "#141414";

export function Protagonist({ rigRef }: { rigRef: React.MutableRefObject<CharacterRig | null> }) {
  const kurtaTex = useMemo(() => makeKurtaTexture(), []);
  const gamuchaTex = useMemo(() => makeGamuchaTexture(), []);
  const dhotiTex = useMemo(() => makeDhotiTexture(), []);

  const mats = useMemo(() => {
    return {
      skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.72 }),
      hair: new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.5 }),
      kurta: new THREE.MeshStandardMaterial({ map: kurtaTex, roughness: 0.85 }),
      dhoti: new THREE.MeshStandardMaterial({ map: dhotiTex, roughness: 0.9 }),
      gamucha: new THREE.MeshStandardMaterial({ map: gamuchaTex, roughness: 0.85 }),
      glasses: new THREE.MeshStandardMaterial({
        color: "#0b0b12",
        metalness: 0.92,
        roughness: 0.1,
      }),
      sandal: new THREE.MeshStandardMaterial({ color: "#8a4f2a", roughness: 0.8 }),
      gold: new THREE.MeshStandardMaterial({
        color: "#d8a24a",
        metalness: 0.85,
        roughness: 0.3,
      }),
      red: new THREE.MeshStandardMaterial({ color: "#c22836", roughness: 0.85 }),
    };
  }, [kurtaTex, dhotiTex, gamuchaTex]);

  return (
    <group
      ref={(g) => {
        if (!g) return;
        rigRef.current = {
          root: g,
          torso: g.getObjectByName("torso") as THREE.Group,
          head: g.getObjectByName("headPivot") as THREE.Group,
          leftArm: g.getObjectByName("leftArm") as THREE.Group,
          rightArm: g.getObjectByName("rightArm") as THREE.Group,
          leftLeg: g.getObjectByName("leftLeg") as THREE.Group,
          rightLeg: g.getObjectByName("rightLeg") as THREE.Group,
          gamucha: g.getObjectByName("gamucha") as THREE.Group,
        };
      }}
    >
      {/* ============ LEGS (pivot at hips, y = 0.9) ============ */}
      <group name="leftLeg" position={[0.11, 0.9, 0]}>
        {/* thigh — dhoti */}
        <mesh castShadow position={[0, -0.21, 0]}>
          <cylinderGeometry args={[0.098, 0.085, 0.44, 10]} />
          <primitive object={mats.dhoti} attach="material" />
        </mesh>
        {/* shin — dhoti, tapered */}
        <mesh castShadow position={[0, -0.62, 0]}>
          <cylinderGeometry args={[0.078, 0.062, 0.4, 10]} />
          <primitive object={mats.dhoti} attach="material" />
        </mesh>
        {/* red woven border at the ankle */}
        <mesh position={[0, -0.8, 0]}>
          <cylinderGeometry args={[0.064, 0.062, 0.045, 10]} />
          <primitive object={mats.red} attach="material" />
        </mesh>
        {/* sandal */}
        <mesh castShadow position={[0, -0.875, 0.05]}>
          <boxGeometry args={[0.11, 0.045, 0.24]} />
          <primitive object={mats.sandal} attach="material" />
        </mesh>
        {/* sandal strap */}
        <mesh position={[0, -0.845, 0.07]}>
          <boxGeometry args={[0.115, 0.015, 0.05]} />
          <primitive object={mats.sandal} attach="material" />
        </mesh>
      </group>

      <group name="rightLeg" position={[-0.11, 0.9, 0]}>
        <mesh castShadow position={[0, -0.21, 0]}>
          <cylinderGeometry args={[0.098, 0.085, 0.44, 10]} />
          <primitive object={mats.dhoti} attach="material" />
        </mesh>
        <mesh castShadow position={[0, -0.62, 0]}>
          <cylinderGeometry args={[0.078, 0.062, 0.4, 10]} />
          <primitive object={mats.dhoti} attach="material" />
        </mesh>
        <mesh position={[0, -0.8, 0]}>
          <cylinderGeometry args={[0.064, 0.062, 0.045, 10]} />
          <primitive object={mats.red} attach="material" />
        </mesh>
        <mesh castShadow position={[0, -0.875, 0.05]}>
          <boxGeometry args={[0.11, 0.045, 0.24]} />
          <primitive object={mats.sandal} attach="material" />
        </mesh>
        <mesh position={[0, -0.845, 0.07]}>
          <boxGeometry args={[0.115, 0.015, 0.05]} />
          <primitive object={mats.sandal} attach="material" />
        </mesh>
      </group>

      {/* ============ TORSO (pivot at hips, y = 0.9) ============ */}
      <group name="torso" position={[0, 0.9, 0]}>
        {/* kurta body — gently flared */}
        <mesh castShadow position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.195, 0.25, 0.66, 10]} />
          <primitive object={mats.kurta} attach="material" />
        </mesh>
        {/* shoulders */}
        <mesh castShadow position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.21, 0.2, 0.14, 10]} />
          <primitive object={mats.kurta} attach="material" />
        </mesh>
        {/* collar */}
        <mesh position={[0, 0.64, 0]}>
          <cylinderGeometry args={[0.085, 0.1, 0.07, 10]} />
          <primitive object={mats.kurta} attach="material" />
        </mesh>

        {/* GAMUCHA — sash over the shoulder */}
        <group name="gamucha" position={[0.16, 0.58, 0]}>
          {/* diagonal across chest */}
          <mesh castShadow position={[-0.14, -0.28, 0.19]} rotation={[0, 0, 0.62]}>
            <boxGeometry args={[0.085, 0.72, 0.018]} />
            <primitive object={mats.gamucha} attach="material" />
          </mesh>
          {/* over the shoulder */}
          <mesh castShadow position={[0.02, -0.02, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.1, 0.16, 0.24]} />
            <primitive object={mats.gamucha} attach="material" />
          </mesh>
          {/* hanging tail at the back */}
          <mesh castShadow position={[0.05, -0.3, -0.16]} rotation={[0.08, 0, 0.05]}>
            <boxGeometry args={[0.09, 0.5, 0.016]} />
            <primitive object={mats.gamucha} attach="material" />
          </mesh>
        </group>

        {/* ============ ARMS (pivot at shoulders) ============ */}
        <group name="leftArm" position={[0.225, 0.5, 0]}>
          {/* upper sleeve */}
          <mesh castShadow position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.062, 0.056, 0.32, 8]} />
            <primitive object={mats.kurta} attach="material" />
          </mesh>
          {/* forearm sleeve */}
          <mesh castShadow position={[0, -0.42, 0]}>
            <cylinderGeometry args={[0.052, 0.046, 0.24, 8]} />
            <primitive object={mats.kurta} attach="material" />
          </mesh>
          {/* gold wrist band */}
          <mesh position={[0, -0.53, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.03, 8]} />
            <primitive object={mats.gold} attach="material" />
          </mesh>
          {/* hand */}
          <mesh castShadow position={[0, -0.6, 0]}>
            <sphereGeometry args={[0.052, 10, 8]} />
            <primitive object={mats.skin} attach="material" />
          </mesh>
        </group>

        <group name="rightArm" position={[-0.225, 0.5, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.062, 0.056, 0.32, 8]} />
            <primitive object={mats.kurta} attach="material" />
          </mesh>
          <mesh castShadow position={[0, -0.42, 0]}>
            <cylinderGeometry args={[0.052, 0.046, 0.24, 8]} />
            <primitive object={mats.kurta} attach="material" />
          </mesh>
          <mesh position={[0, -0.53, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.03, 8]} />
            <primitive object={mats.gold} attach="material" />
          </mesh>
          <mesh castShadow position={[0, -0.6, 0]}>
            <sphereGeometry args={[0.052, 10, 8]} />
            <primitive object={mats.skin} attach="material" />
          </mesh>
        </group>

        {/* ============ HEAD ============ */}
        <group name="headPivot" position={[0, 0.68, 0]}>
          {/* neck */}
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.09, 8]} />
            <primitive object={mats.skin} attach="material" />
          </mesh>
          {/* head */}
          <mesh castShadow position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.115, 14, 12]} />
            <primitive object={mats.skin} attach="material" />
          </mesh>
          {/* swept black hair — cap */}
          <mesh castShadow position={[0, 0.2, -0.015]} scale={[1.06, 0.9, 1.06]}>
            <sphereGeometry args={[0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <primitive object={mats.hair} attach="material" />
          </mesh>
          {/* swept fringe */}
          <mesh castShadow position={[0.045, 0.235, 0.055]} rotation={[0.35, 0, -0.45]}>
            <boxGeometry args={[0.13, 0.05, 0.1]} />
            <primitive object={mats.hair} attach="material" />
          </mesh>
          <mesh castShadow position={[-0.04, 0.245, 0.05]} rotation={[0.3, 0, 0.5]}>
            <boxGeometry args={[0.1, 0.045, 0.08]} />
            <primitive object={mats.hair} attach="material" />
          </mesh>
          {/* SUNGLASSES — reflective */}
          <group position={[0, 0.155, 0.098]}>
            <mesh rotation={[0, 0, 0]}>
              <boxGeometry args={[0.055, 0.045, 0.014]} />
              <primitive object={mats.glasses} attach="material" />
            </mesh>
            <mesh position={[0.058, 0, 0]}>
              <boxGeometry args={[0.055, 0.045, 0.014]} />
              <primitive object={mats.glasses} attach="material" />
            </mesh>
            {/* bridge */}
            <mesh position={[0.029, 0.008, 0]}>
              <boxGeometry args={[0.026, 0.012, 0.012]} />
              <primitive object={mats.glasses} attach="material" />
            </mesh>
            {/* arms of the glasses */}
            <mesh position={[-0.085, 0.005, -0.05]} rotation={[0, 0.3, 0]}>
              <boxGeometry args={[0.012, 0.012, 0.11]} />
              <primitive object={mats.glasses} attach="material" />
            </mesh>
            <mesh position={[0.085, 0.005, -0.05]} rotation={[0, -0.3, 0]}>
              <boxGeometry args={[0.012, 0.012, 0.11]} />
              <primitive object={mats.glasses} attach="material" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/** accumulated gait clock — lets playback rate scale with speed without phase jumps */
let gaitPhase = 0;
let lastGaitTime = -1;

/**
 * Procedural animator — idle breathing / walk / run with blending.
 * `speed` in m/s. Called every frame by the scene controller.
 */
export function animateCharacter(rig: CharacterRig, speed: number, time: number) {
  const run = speed > 4.2;
  const amp = Math.min(speed / 2.0, 1.25);
  const freq = run ? 10.5 : 7.2;
  // playback rate tracks actual ground speed, clamped to 0.6–1.8×
  const rate = THREE.MathUtils.clamp(speed / 3.4, 0.6, 1.8);
  // frame dt since the last call, clamped (long gaps = paused / intro)
  const dt = lastGaitTime < 0 ? 1 / 60 : Math.min(Math.max(time - lastGaitTime, 0), 0.05);
  lastGaitTime = time;
  gaitPhase += freq * rate * dt;
  const cycle = gaitPhase;

  // legs
  const legSwing = Math.sin(cycle) * (run ? 0.85 : 0.55) * amp;
  rig.leftLeg.rotation.x = legSwing;
  rig.rightLeg.rotation.x = -legSwing;
  // knee bend illusion
  rig.leftLeg.rotation.z = 0;
  // arms swing opposite
  const armSwing = Math.sin(cycle) * (run ? 0.7 : 0.42) * amp;
  rig.leftArm.rotation.x = -armSwing;
  rig.rightArm.rotation.x = armSwing;
  rig.leftArm.rotation.z = -0.08;
  rig.rightArm.rotation.z = 0.08;

  // torso: lean + breathing + bob
  const breathe = Math.sin(time * 1.7) * 0.012;
  rig.torso.rotation.x = run ? 0.14 : amp * 0.045;
  rig.torso.scale.y = 1 + breathe;
  rig.torso.position.y = 0.9 + Math.abs(Math.sin(cycle)) * 0.028 * amp;

  // idle micro motion
  if (amp < 0.05) {
    rig.head.rotation.y = Math.sin(time * 0.4) * 0.12;
    rig.leftArm.rotation.x = Math.sin(time * 0.9) * 0.045;
    rig.rightArm.rotation.x = -Math.sin(time * 0.9) * 0.045;
  } else {
    rig.head.rotation.y *= 0.92;
  }

  // gamucha secondary motion
  rig.gamucha.rotation.z = Math.sin(time * 2.2) * 0.06 * amp + Math.sin(time * 0.7) * 0.025;
  rig.gamucha.rotation.x = Math.sin(cycle * 0.5) * 0.05 * amp;
}
