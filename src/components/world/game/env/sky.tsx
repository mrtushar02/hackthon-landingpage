/**
 * Sky dome + lighting rig.
 * A single `atmosphere.dusk` value (0 = night for the intro, 1 = sunset for
 * gameplay) drives sky colors, sun intensity, fog and stars.
 */
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { atmosphere } from "./atmosphere";

const skyVert = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFrag = /* glsl */ `
  uniform float uDusk;
  uniform vec3 uSunDir;
  varying vec3 vWorldPosition;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, -0.15, 1.0);

    // sunset palette
    vec3 sunZenith = vec3(0.16, 0.12, 0.42);
    vec3 sunMid = vec3(0.62, 0.24, 0.38);
    vec3 sunHorizon = vec3(1.0, 0.55, 0.26);
    // night palette
    vec3 nightZenith = vec3(0.012, 0.014, 0.05);
    vec3 nightHorizon = vec3(0.07, 0.05, 0.14);

    vec3 sunCol = mix(sunHorizon, mix(sunMid, sunZenith, smoothstep(0.08, 0.55, h)), smoothstep(-0.02, 0.12, h));
    vec3 nightCol = mix(nightHorizon, nightZenith, smoothstep(0.0, 0.4, h));
    vec3 col = mix(nightCol, sunCol, uDusk);

    // sun disc + glow
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float disc = smoothstep(0.99955, 0.9998, sunDot);
    float glow = pow(sunDot, 180.0) * 0.5 + pow(sunDot, 14.0) * 0.1;
    col += (disc * vec3(1.0, 0.9, 0.7) * 1.6 + glow * vec3(1.0, 0.55, 0.3)) * uDusk;

    // stars at night
    float stars = step(0.9985, hash(floor(dir * 400.0))) * smoothstep(0.1, 0.35, h);
    col += stars * (1.0 - uDusk) * 0.9;

    // horizon haze band
    float haze = smoothstep(0.06, 0.0, abs(dir.y - 0.02));
    col = mix(col, mix(vec3(0.1, 0.07, 0.16), vec3(0.98, 0.5, 0.3), uDusk), haze * 0.35);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SUN_DIR = new THREE.Vector3(-0.55, 0.22, 0.8).normalize();

export function SkyAndLighting() {
  const { scene } = useThree();
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        uniforms: {
          uDusk: { value: 0 },
          uSunDir: { value: SUN_DIR.clone() },
        },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    []
  );

  const nightFog = useMemo(() => new THREE.Color("#07060f"), []);
  const sunsetFog = useMemo(() => new THREE.Color("#3d2440"), []);
  const cloudFog = useMemo(() => new THREE.Color("#cdbfe8"), []);

  useFrame(() => {
    const dusk = atmosphere.dusk;
    // eslint-disable-next-line react-hooks/immutability -- R3F frame mutation
    skyMat.uniforms.uDusk.value = dusk;

    if (sunRef.current) {
       
      sunRef.current.intensity = 0.06 + dusk * 2.1 * (1 - atmosphere.cloud * 0.6);
       
      sunRef.current.color.setHSL(0.07, 0.75, 0.62);
    }
    if (hemiRef.current) {
       
      hemiRef.current.intensity = 0.12 + dusk * 0.55 + atmosphere.cloud * 0.5;
    }
    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) {
       
      fog.color.copy(nightFog).lerp(sunsetFog, dusk).lerp(cloudFog, atmosphere.cloud);
      // eslint-disable-next-line react-hooks/immutability -- animated fog
      fog.density = 0.0009 + atmosphere.fogDensity + (1 - dusk) * 0.0011;
    }
  });

  return (
    <>
      <mesh scale={[3000, 3000, 3000]} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 20]} />
        <primitive object={skyMat} attach="material" />
      </mesh>
      <directionalLight
        ref={sunRef}
        position={[-260, 160, 240]}
        intensity={0}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={800}
        shadow-camera-left={-160}
        shadow-camera-right={160}
        shadow-camera-top={160}
        shadow-camera-bottom={-160}
        shadow-bias={-0.0004}
        color="#ffb070"
      />
      <hemisphereLight ref={hemiRef} args={["#8a7bd0", "#403020", 0.3]} />
      {/* environment reflections for car paint / sunglasses */}
      <ReflectionEnv />
    </>
  );
}

/** PMREM-processed gradient environment for metallic reflections */
let envTexture: THREE.Texture | null = null;

function ReflectionEnv() {
  const { scene, gl } = useThree();

  useEffect(() => {
    if (envTexture) {
      // eslint-disable-next-line react-hooks/immutability -- three.js scene wiring
      scene.environment = envTexture;
      return;
    }
    try {
      const envScene = new THREE.Scene();
      const geo = new THREE.SphereGeometry(50, 16, 12);
      const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: {},
        vertexShader: skyVert,
        fragmentShader: `
          varying vec3 vWorldPosition;
          void main() {
            vec3 dir = normalize(vWorldPosition);
            vec3 top = vec3(0.25, 0.2, 0.55);
            vec3 mid = vec3(0.9, 0.45, 0.4);
            vec3 bot = vec3(0.12, 0.1, 0.2);
            vec3 col = mix(bot, mid, smoothstep(-0.3, 0.1, dir.y));
            col = mix(col, top, smoothstep(0.1, 0.7, dir.y));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      envScene.add(new THREE.Mesh(geo, mat));
      const pmrem = new THREE.PMREMGenerator(gl);
      envTexture = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
      scene.environment = envTexture;
    } catch {
      /* env generation is optional */
    }
  }, [scene, gl]);

  return null;
}

export { SUN_DIR };
