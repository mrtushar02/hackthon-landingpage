/**
 * COASTAL GT — original procedural grand-tourer (retro-inspired coupe).
 * Midnight blue metallic paint, cyan reflections, magenta light details,
 * dark glass, rear light strip. NOT a copy of any real vehicle design.
 */
import * as THREE from "three";
import { useMemo } from "react";

export interface VehicleModel {
  root: THREE.Group;
  body: THREE.Group; // pitch/roll applied here
  wheels: THREE.Group[]; // spin groups (4)
  frontSteer: THREE.Group[]; // steering pivot groups (2)
  driverDoor: THREE.Group;
  brakeMat: THREE.MeshStandardMaterial;
  headMat: THREE.MeshStandardMaterial;
  tailMat: THREE.MeshStandardMaterial;
}

export function CoastalGT({ modelRef }: { modelRef: React.MutableRefObject<VehicleModel | null> }) {
  const mats = useMemo(() => {
    return {
      paint: new THREE.MeshPhysicalMaterial({
        color: "#16244e",
        metalness: 0.85,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      paintDark: new THREE.MeshPhysicalMaterial({
        color: "#0e1730",
        metalness: 0.85,
        roughness: 0.34,
        clearcoat: 0.8,
        clearcoatRoughness: 0.14,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: "#0a0e18",
        metalness: 0.95,
        roughness: 0.08,
        transparent: true,
        opacity: 0.88,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: "#c8d2e0",
        metalness: 1,
        roughness: 0.18,
      }),
      rubber: new THREE.MeshStandardMaterial({ color: "#15161a", roughness: 0.92 }),
      head: new THREE.MeshStandardMaterial({
        color: "#eaf6ff",
        emissive: "#bfe9ff",
        emissiveIntensity: 1.6,
      }),
      tail: new THREE.MeshStandardMaterial({
        color: "#ff2d55",
        emissive: "#ff1f44",
        emissiveIntensity: 1.4,
      }),
      magenta: new THREE.MeshStandardMaterial({
        color: "#f044a8",
        emissive: "#f044a8",
        emissiveIntensity: 1.2,
      }),
      grille: new THREE.MeshStandardMaterial({ color: "#0c0c10", roughness: 0.5, metalness: 0.6 }),
      seat: new THREE.MeshStandardMaterial({ color: "#241a2e", roughness: 0.9 }),
    };
  }, []);

  return (
    <group
      ref={(g) => {
        if (!g) return;
        const wheels: THREE.Group[] = [];
        const frontSteer: THREE.Group[] = [];
        for (const n of ["wheelFL", "wheelFR", "wheelRL", "wheelRR"]) {
          const w = g.getObjectByName(n);
          if (w) wheels.push(w as THREE.Group);
        }
        for (const n of ["steerFL", "steerFR"]) {
          const s = g.getObjectByName(n);
          if (s) frontSteer.push(s as THREE.Group);
        }
        modelRef.current = {
          root: g,
          body: g.getObjectByName("bodyGroup") as THREE.Group,
          wheels,
          frontSteer,
          driverDoor: g.getObjectByName("driverDoor") as THREE.Group,
          brakeMat: mats.tail,
          headMat: mats.head,
          tailMat: mats.tail,
        };
      }}
    >
      <group name="bodyGroup">
        {/* main chassis */}
        <mesh castShadow receiveShadow position={[0, 0.52, 0]}>
          <boxGeometry args={[1.86, 0.44, 4.5]} />
          <primitive object={mats.paint} attach="material" />
        </mesh>
        {/* lower skirt */}
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[1.8, 0.2, 4.3]} />
          <primitive object={mats.paintDark} attach="material" />
        </mesh>
        {/* long bonnet (slight wedge) */}
        <mesh castShadow position={[0, 0.82, -1.35]} rotation={[-0.045, 0, 0]}>
          <boxGeometry args={[1.7, 0.22, 1.9]} />
          <primitive object={mats.paint} attach="material" />
        </mesh>
        {/* trunk */}
        <mesh castShadow position={[0, 0.84, 1.75]} rotation={[0.03, 0, 0]}>
          <boxGeometry args={[1.7, 0.2, 1.1]} />
          <primitive object={mats.paint} attach="material" />
        </mesh>
        {/* cabin — dark glass */}
        <mesh castShadow position={[0, 1.12, 0.28]}>
          <boxGeometry args={[1.58, 0.52, 2.05]} />
          <primitive object={mats.glass} attach="material" />
        </mesh>
        {/* roof */}
        <mesh castShadow position={[0, 1.4, 0.32]}>
          <boxGeometry args={[1.5, 0.07, 1.7]} />
          <primitive object={mats.paint} attach="material" />
        </mesh>
        {/* windshield frame */}
        <mesh position={[0, 1.1, -0.75]} rotation={[-0.5, 0, 0]}>
          <boxGeometry args={[1.5, 0.05, 0.06]} />
          <primitive object={mats.chrome} attach="material" />
        </mesh>
        {/* front bumper */}
        <mesh position={[0, 0.36, -2.3]}>
          <boxGeometry args={[1.9, 0.24, 0.2]} />
          <primitive object={mats.paintDark} attach="material" />
        </mesh>
        {/* rear bumper */}
        <mesh position={[0, 0.36, 2.3]}>
          <boxGeometry args={[1.9, 0.24, 0.2]} />
          <primitive object={mats.paintDark} attach="material" />
        </mesh>
        {/* twin tailpipes — the exhaust gas leaves from here */}
        {[-0.52, 0.52].map((x, i) => (
          <group key={i} position={[x, 0.27, 2.36]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.075, 0.075, 0.22, 14]} />
              <primitive object={mats.chrome} attach="material" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]}>
              <cylinderGeometry args={[0.058, 0.058, 0.24, 14]} />
              <primitive object={mats.grille} attach="material" />
            </mesh>
          </group>
        ))}
        {/* grille */}
        <mesh position={[0, 0.56, -2.26]}>
          <boxGeometry args={[0.9, 0.18, 0.06]} />
          <primitive object={mats.grille} attach="material" />
        </mesh>
        {/* HEADLIGHTS */}
        <mesh position={[0.62, 0.62, -2.27]}>
          <boxGeometry args={[0.42, 0.1, 0.05]} />
          <primitive object={mats.head} attach="material" />
        </mesh>
        <mesh position={[-0.62, 0.62, -2.27]}>
          <boxGeometry args={[0.42, 0.1, 0.05]} />
          <primitive object={mats.head} attach="material" />
        </mesh>
        {/* REAR LIGHT STRIP */}
        <mesh position={[0, 0.68, 2.31]}>
          <boxGeometry args={[1.7, 0.08, 0.04]} />
          <primitive object={mats.tail} attach="material" />
        </mesh>
        {/* magenta accent detail on the skirt */}
        <mesh position={[0.94, 0.42, 0]}>
          <boxGeometry args={[0.02, 0.04, 3.2]} />
          <primitive object={mats.magenta} attach="material" />
        </mesh>
        <mesh position={[-0.94, 0.42, 0]}>
          <boxGeometry args={[0.02, 0.04, 3.2]} />
          <primitive object={mats.magenta} attach="material" />
        </mesh>
        {/* mirrors */}
        <mesh position={[0.98, 1.02, -0.55]}>
          <boxGeometry args={[0.18, 0.09, 0.14]} />
          <primitive object={mats.paintDark} attach="material" />
        </mesh>
        <mesh position={[-0.98, 1.02, -0.55]}>
          <boxGeometry args={[0.18, 0.09, 0.14]} />
          <primitive object={mats.paintDark} attach="material" />
        </mesh>
        {/* spoiler */}
        <mesh castShadow position={[0, 1.02, 2.25]}>
          <boxGeometry args={[1.6, 0.05, 0.35]} />
          <primitive object={mats.paintDark} attach="material" />
        </mesh>
        {/* interior seats (visible through glass) */}
        <mesh position={[0.4, 0.85, 0.35]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <primitive object={mats.seat} attach="material" />
        </mesh>
        <mesh position={[-0.4, 0.85, 0.35]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <primitive object={mats.seat} attach="material" />
        </mesh>
        {/* steering wheel */}
        <mesh position={[0.42, 1.02, -0.35]} rotation={[-0.5, 0, 0]}>
          <torusGeometry args={[0.13, 0.02, 8, 20]} />
          <primitive object={mats.grille} attach="material" />
        </mesh>
        {/* DRIVER DOOR (left side, pivot at front edge) */}
        <group name="driverDoor" position={[-0.94, 0.62, -0.9]}>
          <mesh castShadow position={[0, 0, 0.62]}>
            <boxGeometry args={[0.05, 0.5, 1.25]} />
            <primitive object={mats.paint} attach="material" />
          </mesh>
          {/* door window */}
          <mesh position={[0, 0.42, 0.62]}>
            <boxGeometry args={[0.04, 0.34, 1.0]} />
            <primitive object={mats.glass} attach="material" />
          </mesh>
          {/* door handle */}
          <mesh position={[0.05, 0.1, 1.05]}>
            <boxGeometry args={[0.03, 0.03, 0.16]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
        </group>
        {/* passenger door (static) */}
        <group position={[0.94, 0.62, -0.9]}>
          <mesh castShadow position={[0, 0, 0.62]}>
            <boxGeometry args={[0.05, 0.5, 1.25]} />
            <primitive object={mats.paint} attach="material" />
          </mesh>
        </group>
      </group>

      {/* ============ WHEELS ============ */}
      {/* The model is authored nose-first toward -z, and the scene rotates the
          root by heading + PI so the nose leads the direction of travel. */}
      {/* front-left with steering pivot */}
      <group name="steerFL" position={[0.86, 0.36, -1.45]}>
        <group name="wheelFL">
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
            <primitive object={mats.rubber} attach="material" />
          </mesh>
          {/* hub */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.17, 0.17, 0.28, 12]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
        </group>
      </group>
      <group name="steerFR" position={[-0.86, 0.36, -1.45]}>
        <group name="wheelFR">
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
            <primitive object={mats.rubber} attach="material" />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.17, 0.17, 0.28, 12]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
        </group>
      </group>
      <group name="wheelRL" position={[0.86, 0.36, 1.45]}>
        <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
          <primitive object={mats.rubber} attach="material" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.28, 12]} />
          <primitive object={mats.chrome} attach="material" />
        </mesh>
      </group>
      <group name="wheelRR" position={[-0.86, 0.36, 1.45]}>
        <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
          <primitive object={mats.rubber} attach="material" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.28, 12]} />
          <primitive object={mats.chrome} attach="material" />
        </mesh>
      </group>

      {/* headlamp beam — throws light down the road at dusk */}
      <spotLight
        position={[0, 0.7, -2.2]}
        angle={0.5}
        penumbra={0.65}
        intensity={38}
        distance={46}
        decay={1.6}
        color="#dff2ff"
      />
    </group>
  );
}

/** wheel spin + steering + body attitude, called every frame */
export function animateVehicle(
  model: VehicleModel,
  speed: number,
  steerInput: number,
  accel: number,
  dt: number,
  braking: boolean
) {
  const spin = (speed / 0.36) * dt;
  // nose is toward -z, so a forward roll is a negative rotation about x
  for (const w of model.wheels) w.rotation.x -= spin;
  const steerLerp = 1 - Math.exp(-8 * dt);
  for (const s of model.frontSteer) {
    s.rotation.y += (-steerInput * 0.42 - s.rotation.y) * steerLerp;
  }
  // body pitch under accel/braking and roll in corners
  const targetPitch = THREE.MathUtils.clamp(accel * 0.02, -0.06, 0.08);
  const targetRoll = THREE.MathUtils.clamp(steerInput * Math.min(Math.abs(speed) / 30, 1) * 0.09, -0.09, 0.09);
  const attitudeLerp = 1 - Math.exp(-5 * dt);
  model.body.rotation.x += (targetPitch - model.body.rotation.x) * attitudeLerp;
  model.body.rotation.z += (targetRoll - model.body.rotation.z) * attitudeLerp;
  // brake light intensity
  model.brakeMat.emissiveIntensity = braking ? 2.6 : 1.2;
}
