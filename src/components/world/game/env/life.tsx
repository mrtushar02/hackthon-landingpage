/**
 * Ambient world life — procedural clouds, flying birds, dusk fireflies.
 * Low cost: sprites + tiny geometries, no per-frame allocation.
 */
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { makeCloudTexture, makeGlowSpriteTexture } from "./textures";
import { atmosphere } from "./atmosphere";

export function Clouds() {
  const cloudTex = useMemo(() => makeCloudTexture(), []);
  const groupRef = useRef<THREE.Group>(null);

  const clouds = useMemo(() => {
    const arr: { pos: [number, number, number]; scale: number; speed: number }[] = [];
    let seed = 91;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed % 1000) / 1000;
    };
    for (let i = 0; i < 22; i++) {
      arr.push({
        pos: [-900 + rnd() * 2000, 120 + rnd() * 140, -600 + rnd() * 1300],
        scale: 90 + rnd() * 160,
        speed: 1.2 + rnd() * 2.4,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.elapsedTime;
    for (const c of clouds) {
      // eslint-disable-next-line react-hooks/immutability -- animated cloud drift
      c.pos[0] += c.speed * 0.016;
      if (c.pos[0] > 1200) c.pos[0] = -1100;
    }
    g.children.forEach((child, i) => {
      child.position.set(...clouds[i].pos);
    });
    const mat = (g.children[0] as THREE.Sprite)?.material as THREE.SpriteMaterial;
    if (mat) mat.opacity = 0.35 + atmosphere.dusk * 0.45;
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <sprite key={i} scale={[c.scale, c.scale * 0.45, 1]}>
          <spriteMaterial map={cloudTex} transparent opacity={0.6} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export function Birds() {
  const groupRef = useRef<THREE.Group>(null);
  const birds = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => ({
      radius: 60 + i * 22,
      height: 40 + (i % 3) * 14,
      speed: 0.1 + (i % 4) * 0.035,
      phase: i * 1.7,
      cx: -500 + (i % 3) * 620,
      cz: 200 - (i % 4) * 150,
    }));
  }, []);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.children.forEach((bird, i) => {
      const b = birds[i];
      const a = t * b.speed + b.phase;
      bird.position.set(b.cx + Math.cos(a) * b.radius, b.height + Math.sin(t * 0.7 + i) * 3, b.cz + Math.sin(a) * b.radius);
      bird.rotation.y = -a;
      // wing flap
      const flap = Math.sin(t * 9 + i) * 0.5;
      (bird.children[0] as THREE.Mesh).rotation.z = flap;
      (bird.children[1] as THREE.Mesh).rotation.z = -flap;
    });
    g.visible = atmosphere.dusk > 0.3;
  });

  return (
    <group ref={groupRef}>
      {birds.map((_, i) => (
        <group key={i}>
          <mesh>
            <planeGeometry args={[1.6, 0.5]} />
            <meshBasicMaterial color="#1c1626" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[1.4, 0, 0]}>
            <planeGeometry args={[1.6, 0.5]} />
            <meshBasicMaterial color="#1c1626" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Fireflies() {
  const tex = useMemo(
    () => makeGlowSpriteTexture("rgba(255,220,140,1)", "rgba(255,170,80,0.4)"),
    []
  );
  const groupRef = useRef<THREE.Group>(null);
  const points = useMemo(() => {
    return Array.from({ length: 46 }, (_, i) => ({
      x: -1000 + ((i * 197) % 1900),
      y: 0.6 + ((i * 83) % 30) / 10,
      z: -300 + ((i * 431) % 800),
      phase: i * 0.7,
    }));
  }, []);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.visible = atmosphere.dusk > 0.45;
    g.children.forEach((s, i) => {
      const p = points[i];
      s.position.set(
        p.x + Math.sin(t * 0.5 + p.phase) * 2,
        p.y + Math.sin(t * 0.8 + p.phase * 2) * 0.6,
        p.z + Math.cos(t * 0.4 + p.phase) * 2
      );
      (s as THREE.Sprite).scale.setScalar(0.5 + Math.sin(t * 2 + p.phase) * 0.2);
    });
  });

  return (
    <group ref={groupRef}>
      {points.map((_, i) => (
        <sprite key={i}>
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0.9} />
        </sprite>
      ))}
    </group>
  );
}
