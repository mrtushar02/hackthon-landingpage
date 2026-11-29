/**
 * Terrain: ground, beach sand, road network (asphalt + dashes), street lamps.
 * All derived from the real road network in world-config — the same data the
 * minimap uses.
 */
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { roads, shorelineZ } from "@/lib/game/world-config";
import { makeAsphaltTexture, makeGroundTexture, makeSandTexture } from "./textures";

function RoadMeshes() {
  const asphaltTex = useMemo(() => makeAsphaltTexture(), []);

  const segments = useMemo(() => {
    const items: {
      cx: number;
      cz: number;
      len: number;
      rot: number;
      width: number;
    }[] = [];
    for (const road of roads) {
      for (let i = 0; i < road.points.length - 1; i++) {
        const [x1, z1] = road.points[i];
        const [x2, z2] = road.points[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        items.push({
          cx: (x1 + x2) / 2,
          cz: (z1 + z2) / 2,
          len: len + 2,
          rot: Math.atan2(dx, dz),
          width: road.width,
        });
      }
    }
    return items;
  }, []);

  const dashes = useMemo(() => {
    const items: { x: number; z: number; rot: number }[] = [];
    for (const road of roads) {
      for (let i = 0; i < road.points.length - 1; i++) {
        const [x1, z1] = road.points[i];
        const [x2, z2] = road.points[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const rot = Math.atan2(dx, dz);
        const count = Math.floor(len / 9);
        for (let j = 0; j < count; j++) {
          const t = (j + 0.5) / count;
          items.push({ x: x1 + dx * t, z: z1 + dz * t, rot });
        }
      }
    }
    return items;
  }, []);

  const dashGeo = useMemo(() => new THREE.BoxGeometry(0.3, 0.04, 3.2), []);
  const dashMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#e8e0c8", roughness: 0.7 }),
    []
  );
  const instRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const inst = instRef.current;
    if (!inst) return;
    const m = new THREE.Matrix4();
    dashes.forEach((d, i) => {
      m.makeRotationY(d.rot);
      m.setPosition(d.x, 0.07, d.z);
      inst.setMatrixAt(i, m);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  return (
    <>
      {segments.map((s, i) => (
        <mesh
          key={`road-${i}`}
          position={[s.cx, 0.02, s.cz]}
          rotation={[0, s.rot, 0]}
          receiveShadow
        >
          <boxGeometry args={[s.width, 0.08, s.len]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.95} />
        </mesh>
      ))}
      <instancedMesh ref={instRef} args={[dashGeo, dashMat, dashes.length]} frustumCulled />
    </>
  );
}

export function Terrain() {
  const groundTex = useMemo(() => makeGroundTexture(), []);
  const sandTex = useMemo(() => makeSandTexture(), []);

  return (
    <>
      {/* main ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[2400, 1800]} />
        <meshStandardMaterial map={groundTex} roughness={1} />
      </mesh>
      {/* beach sand along the shoreline */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-540, -0.02, shorelineZ - 14]}
        receiveShadow
      >
        <planeGeometry args={[1180, 28]} />
        <meshStandardMaterial map={sandTex} color="#b8a47c" roughness={1} />
      </mesh>
      <RoadMeshes />
    </>
  );
}
