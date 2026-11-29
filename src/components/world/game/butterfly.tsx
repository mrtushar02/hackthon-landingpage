/**
 * Rigged 3D butterfly for the cinematic intro — matches the official
 * butterfly X logo identity (pink/purple/blue gradient wings).
 * Body + two independently animated wings + particle trail.
 */
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

export interface ButterflyRig {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  trail: THREE.Points;
}

const wingVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const wingFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSpread; // 0 folded -> 1 fully spread
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // brand gradient: pink at the top, purple mid, blue at the wing tip
    vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.55, vUv.y));
    col = mix(col, uColorC, smoothstep(0.55, 1.0, vUv.x));

    // glossy fresnel like the logo
    float fres = pow(1.0 - abs(dot(vNormal, vViewDir)), 1.6);
    col += fres * vec3(0.65, 0.5, 0.95) * 0.85;

    // subtle energy veins
    float veins = smoothstep(0.03, 0.0, abs(fract(vUv.x * 5.0 + vUv.y * 2.0) - 0.5) * 0.5);
    col += veins * 0.12;

    // emissive glow
    col *= 1.15 + uSpread * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function wingShapeGeometry(): THREE.BufferGeometry {
  // two sharp petals per wing (upper + lower) — together the mirrored wings
  // form the X silhouette of the official logo
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  // upper petal — sweeps up and out
  shape.bezierCurveTo(0.25, 0.7, 1.5, 1.9, 2.35, 1.15);
  shape.bezierCurveTo(2.05, 0.85, 1.25, 0.45, 0.5, 0.05);
  // notch at the wing root
  shape.lineTo(0.55, -0.1);
  // lower petal — sweeps down and out
  shape.bezierCurveTo(1.45, -0.5, 2.2, -1.25, 2.5, -1.9);
  shape.bezierCurveTo(1.55, -1.85, 0.5, -0.9, 0, -0.15);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 24);
  geo.computeVertexNormals();
  return geo;
}

export function IntroButterfly({ rigRef }: { rigRef: React.MutableRefObject<ButterflyRig | null> }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: wingVert,
        fragmentShader: wingFrag,
        uniforms: {
          uTime: { value: 0 },
          uSpread: { value: 1 },
          uColorA: { value: new THREE.Color("#f044a8") },
          uColorB: { value: new THREE.Color("#923df2") },
          uColorC: { value: new THREE.Color("#2189ff") },
        },
        side: THREE.DoubleSide,
      }),
    []
  );

  const wingGeo = useMemo(() => wingShapeGeometry(), []);

  const trail = useMemo(() => {
    const N = 60;
    const positions = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const m = new THREE.PointsMaterial({
      color: "#e08bff",
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Points(geo, m);
  }, []);

  const trailPos = useMemo(() => new Float32Array(60 * 3), []);
  const trailIdx = useRef(0);

  useFrame(({ clock }) => {
    // eslint-disable-next-line react-hooks/immutability -- R3F frame mutation
    mat.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group
      ref={(g) => {
        if (!g) return;
        rigRef.current = {
          group: g,
          leftWing: g.getObjectByName("leftWing") as THREE.Group,
          rightWing: g.getObjectByName("rightWing") as THREE.Group,
          trail,
        };
        if (!trail.parent) g.add(trail);
      }}
    >
      {/* body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.09, 0.9, 8]} />
        <meshStandardMaterial color="#f4efe4" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* antennae */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.06, 0.04, -0.5]} rotation={[0.6, 0, s * -0.35]}>
          <cylinderGeometry args={[0.012, 0.004, 0.5, 4]} />
          <meshStandardMaterial color="#f4efe4" />
        </mesh>
      ))}
      {/* LEFT WING — pivot at body */}
      <group name="leftWing">
        <mesh geometry={wingGeo} position={[0.05, 0, 0]} rotation={[0, 0, 0]}>
          <primitive object={mat} attach="material" />
        </mesh>
      </group>
      {/* RIGHT WING — mirrored */}
      <group name="rightWing" scale={[-1, 1, 1]}>
        <mesh geometry={wingGeo} position={[0.05, 0, 0]}>
          <primitive object={mat} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Wing flap animation: fold 0..1 (0 = closed, 1 = open).
 * flapSpeed controls flight flutter.
 */
export function animateButterflyWings(
  rig: ButterflyRig,
  time: number,
  fold: number,
  flapSpeed: number
) {
  const flap = Math.sin(time * flapSpeed) * (1 - fold) * 0.9;
  const open = 0.25 + fold * 1.2;
  rig.leftWing.rotation.y = open + flap;
  rig.rightWing.rotation.y = -(open + flap);
  rig.leftWing.rotation.x = (1 - fold) * Math.sin(time * flapSpeed * 0.5) * 0.12;
  rig.rightWing.rotation.x = rig.leftWing.rotation.x;
}

export function updateButterflyTrail(rig: ButterflyRig, x: number, y: number, z: number) {
  const positions = rig.trail.geometry.getAttribute("position") as THREE.BufferAttribute;
  const i = rig.trail.userData.idx ?? 0;
  positions.setXYZ(i, x, y, z);
  rig.trail.userData.idx = (i + 1) % 60;
  positions.needsUpdate = true;
}
