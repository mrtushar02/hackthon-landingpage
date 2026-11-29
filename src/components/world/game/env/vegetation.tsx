/**
 * Vegetation — instanced palms (with wind sway), trees, bushes.
 * Instanced rendering keeps draw calls low across the whole world.
 */
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeFrondTexture } from "./textures";

interface Instance {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

function palmPositions(): Instance[] {
  const out: Instance[] = [];
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed % 1000) / 1000;
  };
  // along the coastal highway (south side, between road and beach)
  for (let x = -1000; x < -270; x += 34) {
    out.push({ x: x + rnd() * 12, z: 408 + rnd() * 30, scale: 0.85 + rnd() * 0.5, rot: rnd() * Math.PI * 2 });
    if (rnd() > 0.45) out.push({ x: x + rnd() * 20, z: 322 - rnd() * 14, scale: 0.7 + rnd() * 0.4, rot: rnd() * Math.PI * 2 });
  }
  // connector region
  for (let i = 0; i < 26; i++) {
    out.push({
      x: -240 + rnd() * 360,
      z: 40 + rnd() * 380,
      scale: 0.75 + rnd() * 0.5,
      rot: rnd() * Math.PI * 2,
    });
  }
  // puri + bhubaneswar outskirts
  for (let i = 0; i < 16; i++) {
    out.push({ x: 160 + rnd() * 460, z: -320 + rnd() * 380, scale: 0.7 + rnd() * 0.5, rot: rnd() * 6 });
  }
  // khordha + campus border
  for (let i = 0; i < 14; i++) {
    out.push({ x: 630 + rnd() * 460, z: 70 + rnd() * 440, scale: 0.7 + rnd() * 0.4, rot: rnd() * 6 });
  }
  return out;
}

function treePositions(): Instance[] {
  const out: Instance[] = [];
  let seed = 31;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed % 1000) / 1000;
  };
  for (let i = 0; i < 90; i++) {
    // spread over inland greens, avoiding roads roughly by bands
    const zone = i % 3;
    if (zone === 0) out.push({ x: -240 + rnd() * 380, z: -20 + rnd() * 380, scale: 0.8 + rnd() * 0.7, rot: rnd() * 6 });
    else if (zone === 1) out.push({ x: 140 + rnd() * 480, z: -340 + rnd() * 420, scale: 0.7 + rnd() * 0.8, rot: rnd() * 6 });
    else out.push({ x: 620 + rnd() * 470, z: 40 + rnd() * 470, scale: 0.8 + rnd() * 0.6, rot: rnd() * 6 });
  }
  return out;
}

export function Palms() {
  const palms = useMemo(() => palmPositions(), []);
  const frondTex = useMemo(() => makeFrondTexture(), []);

  const headGeo = useMemo(() => {
    const planes: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) {
      const g = new THREE.PlaneGeometry(3.4, 1.5);
      g.translate(1.6, 0, 0);
      const m = new THREE.Matrix4();
      const rotY = new THREE.Matrix4().makeRotationY((i / 7) * Math.PI * 2);
      const rotZ = new THREE.Matrix4().makeRotationZ(-0.5 - (i % 2) * 0.18);
      m.multiplyMatrices(rotY, rotZ);
      g.applyMatrix4(m);
      planes.push(g);
    }
    const merged = mergeGeometries(planes);
    return merged ?? new THREE.PlaneGeometry(3, 3);
  }, []);

  const headMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: frondTex,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.9,
        color: "#d8ffd0",
      }),
    [frondTex]
  );

  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.16, 0.26, 7, 7), []);
  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.95 }),
    []
  );

  const headRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const trunk = trunkRef.current;
    if (!trunk) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    palms.forEach((p, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot);
      m.compose(
        new THREE.Vector3(p.x, (3.5 * p.scale), p.z),
        q,
        new THREE.Vector3(p.scale, p.scale, p.scale)
      );
      trunk.setMatrixAt(i, m);
    });
    trunk.instanceMatrix.needsUpdate = true;
  }, [palms]);

  useFrame(({ clock }) => {
    const head = headRef.current;
    if (!head) return;
    const t = clock.elapsedTime;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    palms.forEach((p, i) => {
      const sway = Math.sin(t * 1.3 + p.x * 0.05 + p.z * 0.03) * 0.045;
      e.set(sway * 0.5, p.rot + Math.sin(t * 0.4 + i) * 0.02, sway);
      q.setFromEuler(e);
      m.compose(
        new THREE.Vector3(p.x, 7 * p.scale, p.z),
        q,
        new THREE.Vector3(p.scale, p.scale, p.scale)
      );
      head.setMatrixAt(i, m);
    });
    head.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, palms.length]} castShadow />
      <instancedMesh ref={headRef} args={[headGeo, headMat, palms.length]} castShadow />
    </>
  );
}

export function Trees() {
  const trees = useMemo(() => treePositions(), []);

  const canopyGeo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const s1 = new THREE.SphereGeometry(1.6, 10, 8);
    s1.translate(0, 4.4, 0);
    const s2 = new THREE.SphereGeometry(1.1, 8, 8);
    s2.translate(0.9, 3.7, 0.3);
    const s3 = new THREE.SphereGeometry(1.0, 8, 8);
    s3.translate(-0.8, 3.9, -0.4);
    parts.push(s1, s2, s3);
    const merged = mergeGeometries(parts);
    return merged ?? s1;
  }, []);

  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.18, 0.3, 3.6, 6), []);
  const canopyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#3c5c30", roughness: 0.95 }),
    []
  );
  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#5c4530", roughness: 0.95 }),
    []
  );

  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const canopy = canopyRef.current;
    const trunk = trunkRef.current;
    if (!canopy || !trunk) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    trees.forEach((p, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot);
      m.compose(
        new THREE.Vector3(p.x, 0, p.z),
        q,
        new THREE.Vector3(p.scale, p.scale, p.scale)
      );
      canopy.setMatrixAt(i, m);
      trunk.setMatrixAt(i, m);
    });
    canopy.instanceMatrix.needsUpdate = true;
    trunk.instanceMatrix.needsUpdate = true;
  }, [trees]);

  return (
    <>
      <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, trees.length]} castShadow />
      <instancedMesh ref={canopyRef} args={[canopyGeo, canopyMat, trees.length]} castShadow />
    </>
  );
}
