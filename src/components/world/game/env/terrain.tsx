/**
 * Terrain: ground, beach sand, the road network and its paint.
 *
 * The roads are not flat boxes. Each carriageway is a ribbon swept along the
 * real polyline from world-config with a contoured cross-section: a crowned
 * asphalt slab (centre proud of the edges), raised concrete kerbs with a
 * vertical face, and a gravel verge that slopes back to the ground. Paint
 * (edge lines, centre dashes, worn patches, zebra crossings and stop bars)
 * is laid on top of the crown.
 *
 * The same profile constants drive `roadSurfaceHeight` in world-config, so
 * the car and the protagonist actually ride on the crowned surface.
 */
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import {
  roads,
  shorelineZ,
  ROAD_CROWN,
  ROAD_EDGE,
  CURB_HEIGHT,
  CURB_WIDTH,
  SHOULDER_WIDTH,
  type RoadSegment,
} from "@/lib/game/world-config";
import {
  makeAsphaltNormalMap,
  makeAsphaltTexture,
  makeCurbTexture,
  makeGravelTexture,
  makeGroundTexture,
  makePaintTexture,
  makeSandTexture,
} from "./textures";

/* ------------------------------------------------------------------ */
/* centreline sampling                                                 */
/* ------------------------------------------------------------------ */

interface Sample {
  x: number;
  z: number;
  /** unit tangent (direction of travel) */
  tx: number;
  tz: number;
  /** distance travelled along the road */
  dist: number;
}

const STEP = 3;

function sampleRoad(road: RoadSegment): Sample[] {
  const out: Sample[] = [];
  const pts = road.points;
  let dist = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz) || 1;
    const steps = Math.max(1, Math.round(len / STEP));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push({ x: x1 + dx * t, z: z1 + dz * t, tx: dx / len, tz: dz / len, dist: dist + len * t });
    }
    dist += len;
  }
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const dl = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1;
  out.push({
    x: last[0],
    z: last[1],
    tx: (last[0] - prev[0]) / dl,
    tz: (last[1] - prev[1]) / dl,
    dist,
  });

  // smooth the tangent at polyline corners so bends read as curves, not kinks
  for (let i = 1; i < out.length - 1; i++) {
    const sx = out[i - 1].tx + out[i + 1].tx;
    const sz = out[i - 1].tz + out[i + 1].tz;
    const l = Math.hypot(sx, sz) || 1;
    out[i].tx = sx / l;
    out[i].tz = sz / l;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* ribbon builder                                                      */
/* ------------------------------------------------------------------ */

interface ProfilePoint {
  /** lateral offset from the centreline, metres */
  off: number;
  y: number;
}

/**
 * Sweeps a cross-section along the centreline. `scale` widens or narrows the
 * profile (used so paint follows the crown of the road it sits on).
 */
function ribbon(
  samples: Sample[],
  profile: ProfilePoint[],
  vRepeat: number,
  width: number
): THREE.BufferGeometry {
  const cols = profile.length;
  const positions = new Float32Array(samples.length * cols * 3);
  const uvs = new Float32Array(samples.length * cols * 2);
  const indices: number[] = [];

  samples.forEach((s, i) => {
    // right-hand normal of the travel direction
    const nx = s.tz;
    const nz = -s.tx;
    for (let c = 0; c < cols; c++) {
      const p = profile[c];
      const k = (i * cols + c) * 3;
      positions[k] = s.x + nx * p.off;
      positions[k + 1] = p.y;
      positions[k + 2] = s.z + nz * p.off;
      const u = (i * cols + c) * 2;
      uvs[u] = (p.off + width / 2) / width;
      uvs[u + 1] = s.dist / vRepeat;
    }
    if (i > 0) {
      for (let c = 0; c < cols - 1; c++) {
        const a = (i - 1) * cols + c;
        const b = a + 1;
        const d = i * cols + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** asphalt surface height at a lateral offset (the crown profile) */
function crownY(off: number, half: number) {
  const k = Math.min(1, Math.abs(off) / half);
  return ROAD_EDGE + (ROAD_CROWN - ROAD_EDGE) * (1 - k * k);
}

/** paint sits a hair above the asphalt so it never z-fights */
const PAINT_LIFT = 0.012;

/* ------------------------------------------------------------------ */
/* carriageway                                                         */
/* ------------------------------------------------------------------ */

function Carriageway({ road }: { road: RoadSegment }) {
  const asphaltTex = useMemo(() => makeAsphaltTexture(), []);
  const normalTex = useMemo(() => makeAsphaltNormalMap(), []);
  const curbTex = useMemo(() => makeCurbTexture(), []);
  const gravelTex = useMemo(() => makeGravelTexture(), []);

  const samples = useMemo(() => sampleRoad(road), [road]);
  const half = road.width / 2;
  const asphaltHalf = half - CURB_WIDTH;

  const geo = useMemo(() => {
    // crowned asphalt slab
    const cols = 9;
    const asphalt: ProfilePoint[] = [];
    for (let c = 0; c < cols; c++) {
      const off = -asphaltHalf + (2 * asphaltHalf * c) / (cols - 1);
      asphalt.push({ off, y: crownY(off, asphaltHalf) });
    }
    // kerb: vertical face on the road side, flat top, face down to the verge
    const kerbL: ProfilePoint[] = [
      { off: -half, y: CURB_HEIGHT },
      { off: -asphaltHalf, y: CURB_HEIGHT },
      { off: -asphaltHalf, y: ROAD_EDGE },
    ];
    const kerbR: ProfilePoint[] = [
      { off: asphaltHalf, y: ROAD_EDGE },
      { off: asphaltHalf, y: CURB_HEIGHT },
      { off: half, y: CURB_HEIGHT },
    ];
    // gravel verge sloping from the kerb back to the ground
    const vergeL: ProfilePoint[] = [
      { off: -half - SHOULDER_WIDTH, y: 0 },
      { off: -half, y: CURB_HEIGHT * 0.55 },
      { off: -half, y: CURB_HEIGHT },
    ];
    const vergeR: ProfilePoint[] = [
      { off: half, y: CURB_HEIGHT },
      { off: half, y: CURB_HEIGHT * 0.55 },
      { off: half + SHOULDER_WIDTH, y: 0 },
    ];
    return {
      asphalt: ribbon(samples, asphalt, 9, road.width),
      kerbs: [
        ribbon(samples, kerbL, 2.4, road.width),
        ribbon(samples, kerbR, 2.4, road.width),
      ],
      verges: [
        ribbon(samples, vergeL, 5, road.width),
        ribbon(samples, vergeR, 5, road.width),
      ],
    };
  }, [samples, half, asphaltHalf, road.width]);

  return (
    <group>
      <mesh geometry={geo.asphalt} receiveShadow>
        <meshStandardMaterial
          map={asphaltTex}
          normalMap={normalTex}
          normalScale={[0.9, 0.9]}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>
      {geo.kerbs.map((g, i) => (
        <mesh key={`k${i}`} geometry={g} receiveShadow castShadow>
          <meshStandardMaterial map={curbTex} roughness={0.85} />
        </mesh>
      ))}
      {geo.verges.map((g, i) => (
        <mesh key={`v${i}`} geometry={g} receiveShadow>
          <meshStandardMaterial map={gravelTex} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* paint                                                               */
/* ------------------------------------------------------------------ */

interface PaintSpec {
  x: number;
  z: number;
  heading: number;
  /** along the road */
  len: number;
  /** across the road */
  wid: number;
  /** lateral offset from the centreline */
  off: number;
  /** half-width of the asphalt this paint sits on (for the crown) */
  half: number;
  tone: number;
}

/** A zebra crossing and its stop bar, laid out from a centreline sample. */
function crossingSpec(sample: Sample, half: number, asphaltHalf: number): PaintSpec[] {
  const out: PaintSpec[] = [];
  const stripeLen = 3.4;
  const stripeWid = 0.55;
  const gap = 0.55;
  const usable = asphaltHalf * 2 - 1.2;
  const count = Math.max(2, Math.floor(usable / (stripeWid + gap)));
  const start = -((count - 1) * (stripeWid + gap)) / 2;
  for (let i = 0; i < count; i++) {
    out.push({
      x: sample.x,
      z: sample.z,
      heading: Math.atan2(sample.tx, sample.tz),
      len: stripeLen,
      wid: stripeWid,
      off: start + i * (stripeWid + gap),
      half: asphaltHalf,
      tone: 0.92,
    });
  }
  // stop bars either side of the crossing
  for (const dir of [-1, 1]) {
    const d = dir * (stripeLen / 2 + 2.4);
    out.push({
      x: sample.x + sample.tx * d,
      z: sample.z + sample.tz * d,
      heading: Math.atan2(sample.tx, sample.tz),
      len: 0.45,
      wid: asphaltHalf * 2 - 0.8,
      off: 0,
      half: asphaltHalf,
      tone: 0.95,
    });
  }
  return out;
}

function RoadPaint() {
  const paintTex = useMemo(() => makePaintTexture(), []);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  const { lines, patches, marks } = useMemo(() => {
    const lineGeos: THREE.BufferGeometry[] = [];
    const patchSpecs: PaintSpec[] = [];
    const markSpecs: PaintSpec[] = [];
    // deterministic pseudo-random so the world is identical every run
    let seed = 9173;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (const road of roads) {
      const samples = sampleRoad(road);
      const half = road.width / 2;
      const asphaltHalf = half - CURB_WIDTH;

      // solid edge lines hugging the crown
      for (const side of [-1, 1]) {
        const centre = side * (asphaltHalf - 0.55);
        lineGeos.push(
          ribbon(
            samples,
            [
              { off: centre - 0.11, y: crownY(centre - 0.11, asphaltHalf) + PAINT_LIFT },
              { off: centre + 0.11, y: crownY(centre + 0.11, asphaltHalf) + PAINT_LIFT },
            ],
            4,
            road.width
          )
        );
      }

      // centre dashes
      for (let i = 0; i < samples.length - 1; i++) {
        const s = samples[i];
        if (Math.floor(s.dist / 3.2) % 2 !== 0) continue;
        patchSpecs.push({
          x: s.x,
          z: s.z,
          heading: Math.atan2(s.tx, s.tz),
          len: 3.2,
          wid: 0.2,
          off: 0,
          half: asphaltHalf,
          tone: 0.9,
        });
      }

      // worn white repair patches and paint blocks along the carriageway
      for (let i = 2; i < samples.length - 2; i += 3) {
        const s = samples[i];
        if (rnd() > 0.55) continue;
        const wid = 0.9 + rnd() * 2.6;
        const len = 1.2 + rnd() * 3.4;
        const off = (rnd() - 0.5) * (asphaltHalf * 2 - wid - 1.2);
        patchSpecs.push({
          x: s.x + s.tz * off,
          z: s.z - s.tx * off,
          heading: Math.atan2(s.tx, s.tz),
          len,
          wid,
          off,
          half: asphaltHalf,
          tone: 0.55 + rnd() * 0.3,
        });
      }
    }

    // zebra crossings at the district thresholds
    const crossingAt: [number, number][] = [
      [-560, 374],
      [360, 20],
      [760, -80],
      [880, 262],
    ];
    for (const [cx, cz] of crossingAt) {
      let best: Sample | null = null;
      let bestD = Infinity;
      let bestHalf = 6;
      for (const road of roads) {
        for (const s of sampleRoad(road)) {
          const d = Math.hypot(s.x - cx, s.z - cz);
          if (d < bestD) {
            bestD = d;
            best = s;
            bestHalf = road.width / 2;
          }
        }
      }
      if (best) markSpecs.push(...crossingSpec(best, bestHalf, bestHalf - CURB_WIDTH));
    }

    return { lines: lineGeos, patches: patchSpecs, marks: markSpecs };
  }, []);

  const all = useMemo(() => [...patches, ...marks], [patches, marks]);
  const instRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const inst = instRef.current;
    if (!inst) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const c = new THREE.Color();
    all.forEach((spec, i) => {
      // plane is authored in XY, so lay it flat and spin it to the road
      e.set(-Math.PI / 2, 0, 0);
      q.setFromEuler(e);
      const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), spec.heading);
      q.premultiply(yaw);
      // sit on the crown at this lateral offset
      const y = crownY(spec.off, spec.half) + PAINT_LIFT * 1.6;
      p.set(spec.x, y, spec.z);
      s.set(spec.wid, spec.len, 1);
      m.compose(p, q, s);
      inst.setMatrixAt(i, m);
      c.setScalar(spec.tone);
      inst.setColorAt(i, c);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, [all]);

  return (
    <group>
      {lines.map((g, i) => (
        <mesh key={`l${i}`} geometry={g} receiveShadow>
          <meshStandardMaterial map={paintTex} roughness={0.75} transparent opacity={0.86} />
        </mesh>
      ))}
      <instancedMesh ref={instRef} args={[geo, undefined, all.length]} receiveShadow>
        <meshStandardMaterial map={paintTex} roughness={0.8} transparent opacity={0.88} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* terrain                                                             */
/* ------------------------------------------------------------------ */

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
      {roads.map((road, i) => (
        <Carriageway key={`road-${i}`} road={road} />
      ))}
      <RoadPaint />
    </>
  );
}
