/**
 * Ocean — custom shader: animated waves, sun reflection streak, shore foam.
 * Occupies the south side of the Coastal Highway region.
 */
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { atmosphere } from "./atmosphere";
import { SUN_DIR } from "./sky";

const vert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 p = position;
    // gentle swell
    p.z += sin(p.x * 0.08 + uTime * 1.2) * 0.6 + sin(p.y * 0.05 + uTime * 0.8) * 0.8;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const frag = /* glsl */ `
  uniform float uTime;
  uniform float uDusk;
  uniform vec3 uSunDir;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    // base water gradient — deep navy to teal near the horizon
    float depth = smoothstep(0.0, 1.0, vUv.y);
    vec3 nightDeep = vec3(0.02, 0.03, 0.08);
    vec3 nightShallow = vec3(0.05, 0.08, 0.14);
    vec3 sunDeep = vec3(0.05, 0.12, 0.3);
    vec3 sunShallow = vec3(0.2, 0.45, 0.55);
    vec3 deep = mix(nightDeep, sunDeep, uDusk);
    vec3 shallow = mix(nightShallow, sunShallow, uDusk);
    vec3 col = mix(shallow, deep, depth);

    // moving wave bands
    float w1 = sin(vWorldPos.x * 0.35 + uTime * 1.7) * 0.5 + 0.5;
    float w2 = sin(vWorldPos.z * 0.22 - uTime * 1.1 + vWorldPos.x * 0.1) * 0.5 + 0.5;
    float waves = w1 * w2;
    col += waves * mix(vec3(0.03), vec3(0.1, 0.14, 0.13), uDusk);

    // sun reflection streak toward camera
    vec3 vd = normalize(vWorldPos - cameraPosition);
    vec3 rd = reflect(vd, normalize(vec3(0.0, 1.0, 0.0)));
    float spec = pow(max(dot(rd, normalize(uSunDir)), 0.0), 60.0);
    col += spec * vec3(1.0, 0.55, 0.25) * uDusk * 1.6;

    // sparkle
    float sparkle = pow(waves, 12.0) * uDusk * 0.25;
    col += sparkle * vec3(1.0, 0.8, 0.5);

    // foam at the shoreline edge (uv.y near 0)
    float foamBand = smoothstep(0.035, 0.0, vUv.y);
    float foamPulse = sin(uTime * 1.4 + vWorldPos.x * 0.3) * 0.5 + 0.5;
    col = mix(col, vec3(0.95, 0.9, 0.8), foamBand * (0.35 + foamPulse * 0.4) * uDusk + foamBand * 0.06);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function Ocean() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          uTime: { value: 0 },
          uDusk: { value: 0 },
          uSunDir: { value: SUN_DIR.clone() },
        },
        fog: false,
      }),
    []
  );

  useFrame(({ clock }) => {
    // eslint-disable-next-line react-hooks/immutability -- R3F frame mutation
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uDusk.value = atmosphere.dusk;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-560, 0.05, 930]} receiveShadow>
      <planeGeometry args={[1280, 940, 48, 32]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}
