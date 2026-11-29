/**
 * District architecture — procedural stylized-realistic buildings:
 * Coastal shacks, Puri (Jagannath-inspired temple + bazaar),
 * Bhubaneswar (Lingaraj-inspired temple + old town),
 * Khordha (modern buildings), GIET Innovation Campus.
 * Cultural note: temples are exterior-only, respectful representations.
 */
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { atmosphere } from "./atmosphere";
import {
  drawButterfly,
  makeBannerTexture,
  makeFacadeTexture,
  makeGateTexture,
  makeGlassFacadeTexture,
  makeSignTexture,
  makeStoneTexture,
} from "./textures";

/* ---------------- shared temple builder ---------------- */

function KalingaTemple({
  position,
  scale = 1,
  accentLight = false,
}: {
  position: [number, number, number];
  scale?: number;
  accentLight?: boolean;
}) {
  const stoneTex = useMemo(() => makeStoneTexture(), []);
  const flagRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.elapsedTime * 2.2) * 0.35;
    }
  });

  const stone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.92 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: "#8f7748", roughness: 0.95 });
  const gold = new THREE.MeshStandardMaterial({
    color: "#d8a24a",
    metalness: 0.9,
    roughness: 0.3,
  });
  const flag = new THREE.MeshStandardMaterial({
    color: "#c22836",
    side: THREE.DoubleSide,
    roughness: 0.85,
  });

  return (
    <group position={position} scale={scale}>
      {/* raised platform */}
      <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
        <boxGeometry args={[46, 1.2, 40]} />
        <primitive object={stone} attach="material" />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
        <boxGeometry args={[40, 0.7, 34]} />
        <primitive object={stoneDark} attach="material" />
      </mesh>

      {/* main deul — stacked tapering tiers (shikhara) */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <group key={i}>
          <mesh castShadow receiveShadow position={[0, 2.6 + i * 4.4, 0]}>
            <boxGeometry args={[20 - i * 2.6, 4.5, 20 - i * 2.6]} />
            <primitive object={stone} attach="material" />
          </mesh>
          {/* carved ring detail */}
          <mesh position={[0, 4.9 + i * 4.4, 0]}>
            <boxGeometry args={[20.8 - i * 2.6, 0.5, 20.8 - i * 2.6]} />
            <primitive object={stoneDark} attach="material" />
          </mesh>
          {/* vertical ribs on each face */}
          {[-1, 1].map((side) => (
            <mesh key={`rib-${side}`} position={[side * (10.05 - i * 1.3), 2.6 + i * 4.4, 0]}>
              <boxGeometry args={[0.5, 4.4, 3.4]} />
              <primitive object={stoneDark} attach="material" />
            </mesh>
          ))}
        </group>
      ))}
      {/* amalaka crown */}
      <mesh castShadow position={[0, 30.4, 0]}>
        <cylinderGeometry args={[3.4, 2.4, 1.6, 12]} />
        <primitive object={stoneDark} attach="material" />
      </mesh>
      <mesh castShadow position={[0, 31.8, 0]}>
        <sphereGeometry args={[1.1, 10, 8]} />
        <primitive object={gold} attach="material" />
      </mesh>
      {/* flag pole + waving flag */}
      <mesh position={[0, 34.2, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 5, 6]} />
        <primitive object={gold} attach="material" />
      </mesh>
      <mesh ref={flagRef} position={[1.3, 35.6, 0]}>
        <planeGeometry args={[2.4, 1.5]} />
        <primitive object={flag} attach="material" />
      </mesh>

      {/* smaller shrine towers flanking */}
      {[
        [-15, 0, 12],
        [15, 0, 12],
      ].map((p, i) => (
        <group key={`shrine-${i}`} position={p as [number, number, number]}>
          <mesh castShadow position={[0, 2.2, 0]}>
            <boxGeometry args={[6, 4, 6]} />
            <primitive object={stone} attach="material" />
          </mesh>
          <mesh castShadow position={[0, 5, 0]}>
            <boxGeometry args={[4.4, 1.8, 4.4]} />
            <primitive object={stone} attach="material" />
          </mesh>
          <mesh position={[0, 6.4, 0]}>
            <cylinderGeometry args={[2.2, 1.6, 1, 10]} />
            <primitive object={stoneDark} attach="material" />
          </mesh>
        </group>
      ))}

      {/* compound wall + gates */}
      <mesh castShadow receiveShadow position={[0, 1.1, -21]}>
        <boxGeometry args={[52, 2.2, 1.4]} />
        <primitive object={stoneDark} attach="material" />
      </mesh>
      {[
        [-26, 0, 21],
        [26, 0, 21],
      ].map((p, i) => (
        <mesh key={`pillar-${i}`} castShadow position={p as [number, number, number]}>
          <boxGeometry args={[2, 6, 2]} />
          <primitive object={stone} attach="material" />
        </mesh>
      ))}
      {/* decorative festival flags along the compound */}
      {[-18, -6, 6, 18].map((x, i) => (
        <group key={`festival-${i}`} position={[x, 0, 23]}>
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 6, 5]} />
            <primitive object={stoneDark} attach="material" />
          </mesh>
          <mesh position={[0.5, 5.4, 0]}>
            <planeGeometry args={[1, 0.8]} />
            <meshStandardMaterial
              color={["#f044a8", "#ff9b58", "#42c9de", "#f2c14e"][i]}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      {accentLight && (
        <pointLight position={[0, 10, 20]} intensity={26} distance={70} color="#ffb070" />
      )}
    </group>
  );
}

/* ---------------- shop / house builder ---------------- */

function Building({
  position,
  size,
  base,
  windowColor,
  roofColor,
  sign,
  litChance,
}: {
  position: [number, number, number];
  size: [number, number, number];
  base: string;
  windowColor: string;
  roofColor?: string;
  sign?: { text: string; bg: string; fg: string };
  litChance?: number;
}) {
  const tex = useMemo(
    () => makeFacadeTexture(base, windowColor, litChance ?? 0.3, 4, Math.max(2, Math.round(size[1] / 2.4))),
    [base, windowColor, size, litChance]
  );
  const signTex = useMemo(() => (sign ? makeSignTexture(sign.text, sign.bg, sign.fg) : null), [sign]);

  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, size[1] / 2, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial map={tex} roughness={0.92} />
      </mesh>
      {roofColor && (
        <mesh castShadow position={[0, size[1] + 0.28, 0]}>
          <boxGeometry args={[size[0] + 0.8, 0.55, size[2] + 0.8]} />
          <meshStandardMaterial color={roofColor} roughness={0.9} />
        </mesh>
      )}
      {signTex && (
        <mesh position={[0, size[1] * 0.72, size[2] / 2 + 0.06]}>
          <planeGeometry args={[Math.min(size[0] * 0.8, 7), 1.7]} />
          <meshStandardMaterial map={signTex} roughness={0.7} />
        </mesh>
      )}
    </group>
  );
}

/* ---------------- districts ---------------- */

export function CoastalShacks() {
  return (
    <>
      <Building
        position={[-520, 0, 342]}
        size={[9, 4.2, 8]}
        base="#c9a06a"
        windowColor="#4a3826"
        roofColor="#8a4f3a"
        sign={{ text: "CHAI STOP", bg: "#7a3b2a", fg: "#ffe9c4" }}
      />
      <Building
        position={[-720, 0, 342]}
        size={[10, 4.6, 8]}
        base="#b98d5f"
        windowColor="#42321f"
        roofColor="#7d4636"
        sign={{ text: "SEA VIEW", bg: "#274b5e", fg: "#eaf6ff" }}
      />
      {/* beach umbrellas / viewpoint */}
      {[-460, -452, -468].map((x, i) => (
        <group key={i} position={[x + i * 2, 0, 428]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.8, 5]} />
            <meshStandardMaterial color="#e8e0c8" />
          </mesh>
          <mesh position={[0, 2.8, 0]} rotation={[0, i * 0.8, 0]}>
            <coneGeometry args={[2, 0.9, 8]} />
            <meshStandardMaterial
              color={["#f044a8", "#ff9b58", "#2189ff"][i]}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      {/* coastal road barriers */}
      {[-1000, -900, -800, -700, -600, -500, -400, -300].map((x, i) => (
        <mesh key={i} castShadow position={[x, 0.45, 396]}>
          <boxGeometry args={[22, 0.7, 0.25]} />
          <meshStandardMaterial color="#d8d2c0" roughness={0.8} />
        </mesh>
      ))}
    </>
  );
}

export function PuriDistrict() {
  return (
    <group>
      <KalingaTemple position={[380, 0, -90]} scale={1.05} accentLight />
      {/* bazaar street shops */}
      <Building
        position={[315, 0, 60]}
        size={[8, 5, 30]}
        base="#d9b98a"
        windowColor="#3f2f1c"
        roofColor="#96543c"
        sign={{ text: "HANDLOOM", bg: "#8f2f3f", fg: "#ffe9c4" }}
      />
      <Building
        position={[315, 0, 20]}
        size={[8, 4.4, 16]}
        base="#cfae7d"
        windowColor="#40301d"
        roofColor="#8a4c38"
        sign={{ text: "PUJA STORE", bg: "#27503f", fg: "#ffe9c4" }}
      />
      <Building
        position={[440, 0, 40]}
        size={[12, 6, 10]}
        base="#d4b384"
        windowColor="#3a2c1a"
        roofColor="#8a4c38"
        sign={{ text: "ODISHA CRAFT", bg: "#384a72", fg: "#ffe9c4" }}
        litChance={0.45}
      />
      {/* guest house row */}
      <Building
        position={[500, 0, -20]}
        size={[14, 8, 12]}
        base="#e0c9a0"
        windowColor="#2f3f55"
        roofColor="#96543c"
        litChance={0.5}
      />
      <Building
        position={[540, 0, 30]}
        size={[10, 6.5, 10]}
        base="#d8bf94"
        windowColor="#33404f"
        roofColor="#8a4c38"
      />
      {/* street flags across the bazaar */}
      {[-30, 0, 30].map((z, i) => (
        <mesh key={i} position={[352, 6.5, 60 + z * 0.6]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[16, 1.2]} />
          <meshStandardMaterial
            color={["#f044a8", "#42c9de", "#ff9b58"][i]}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export function BhubaneswarDistrict() {
  const stoneTex = useMemo(() => makeStoneTexture(), []);
  return (
    <group>
      <KalingaTemple position={[870, 0, -180]} scale={0.92} accentLight />
      {/* old town carved houses */}
      {[
        [760, 0, -40, 8, 5],
        [782, 0, -30, 7, 6.5],
        [804, 0, -50, 8, 5.5],
        [755, 0, -75, 7, 4.5],
        [990, 0, -60, 9, 5],
        [1000, 0, -110, 8, 6],
      ].map((p, i) => (
        <group key={i} position={[p[0], 0, p[2]]}>
          <mesh castShadow receiveShadow position={[0, p[4] / 2, 0]}>
            <boxGeometry args={[p[3], p[4], p[3]]} />
            <meshStandardMaterial
              map={stoneTex}
              color={["#c9b28a", "#bda57c", "#d2bd95"][i % 3]}
              roughness={0.95}
            />
          </mesh>
          {/* carved balcony */}
          <mesh position={[0, p[4] * 0.62, p[3] / 2 + 0.5]}>
            <boxGeometry args={[p[3] * 0.7, 0.25, 1.2]} />
            <meshStandardMaterial color="#8f7748" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* temple tank / pond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[810, 0.02, -60]}>
        <planeGeometry args={[36, 26]} />
        <meshStandardMaterial color="#2a5560" roughness={0.25} metalness={0.35} />
      </mesh>
      {/* heritage info arch */}
      <mesh castShadow position={[870, 5, -110]}>
        <boxGeometry args={[18, 10, 1.4]} />
        <meshStandardMaterial map={stoneTex} roughness={0.95} />
      </mesh>
    </group>
  );
}

export function KhordhaDistrict() {
  return (
    <group>
      <Building
        position={[820, 0, 120]}
        size={[10, 6, 9]}
        base="#d8cfc0"
        windowColor="#2f3f55"
        roofColor="#6a6a72"
        sign={{ text: "KHORDHA", bg: "#274b5e", fg: "#eaf6ff" }}
      />
      <Building
        position={[950, 0, 150]}
        size={[12, 7.5, 10]}
        base="#cfd8dd"
        windowColor="#2b3a4e"
        roofColor="#5f6a72"
        litChance={0.4}
      />
      <Building
        position={[800, 0, 190]}
        size={[9, 5, 8]}
        base="#d9cdb8"
        windowColor="#33404f"
        roofColor="#8a5a3a"
        sign={{ text: "AUTO STAND", bg: "#3f6f8f", fg: "#ffffff" }}
      />
    </group>
  );
}

export function GietCampus() {
  const glassTex = useMemo(() => makeGlassFacadeTexture(), []);
  const bannerTex = useMemo(() => makeBannerTexture(), []);
  const gateTex = useMemo(() => makeGateTexture("GIET — INNOVATION CAMPUS"), []);
  const sponsorTexA = useMemo(
    () => makeSignTexture("SPONSOR", "#101527", "#42c9de"),
    []
  );
  const regSignTex = useMemo(
    () => makeSignTexture("REGISTRATION", "#3a1660", "#f4efe4"),
    []
  );
  const screenTex = useMemo(
    () => makeSignTexture("INNOVATEX 6.0 — REGISTER NOW", "#101527", "#f044a8"),
    []
  );
  const holoAlpha = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = "#ffffff";
    drawButterfly(g, 64, 64, 0.9);
    return new THREE.CanvasTexture(c);
  }, []);
  const hqRef = useRef<THREE.Group>(null);

  // animated event glow at the HQ
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (hqRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.06;
      hqRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      {/* ============ MAIN GATE ============ */}
      <group position={[880, 0, 240]}>
        {[-14, 14].map((x, i) => (
          <mesh key={i} castShadow position={[x, 4, 0]}>
            <boxGeometry args={[2.4, 8, 2.4]} />
            <meshStandardMaterial color="#cfd4dc" roughness={0.6} metalness={0.2} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 8.4, 0]}>
          <boxGeometry args={[32, 2.2, 2]} />
          <meshStandardMaterial color="#1a2140" roughness={0.5} />
        </mesh>
        <mesh position={[0, 8.4, 1.05]}>
          <planeGeometry args={[26, 1.9]} />
          <meshStandardMaterial map={gateTex} emissive="#42c9de" emissiveIntensity={0.25} emissiveMap={gateTex} />
        </mesh>
        {/* gate lights */}
        {[-14, 14].map((x, i) => (
          <pointLight key={i} position={[x, 7, 3]} intensity={14} distance={40} color="#42c9de" />
        ))}
        {/* security booth */}
        <mesh castShadow position={[20, 1.5, 4]}>
          <boxGeometry args={[4, 3, 4]} />
          <meshStandardMaterial color="#c8ccd4" roughness={0.7} />
        </mesh>
      </group>

      {/* ============ CAMPUS AVENUE TREES / LAMPS ============ */}
      {[-10, 10].map((x, i) => (
        <group key={i}>
          {[300, 350, 400, 450].map((z, j) => (
            <group key={j} position={[880 + x, 0, z]}>
              <mesh position={[0, 3, 0]}>
                <cylinderGeometry args={[0.07, 0.1, 6, 6]} />
                <meshStandardMaterial color="#3a3f48" />
              </mesh>
              <mesh position={[0, 6, 0]}>
                <sphereGeometry args={[0.35, 8, 8]} />
                <meshStandardMaterial
                  color="#fff2d0"
                  emissive="#ffdf9e"
                  emissiveIntensity={0.9}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* ============ ACADEMIC BLOCKS ============ */}
      <group position={[805, 0, 330]}>
        <mesh castShadow receiveShadow position={[0, 7, 0]}>
          <boxGeometry args={[80, 14, 70]} />
          <meshStandardMaterial map={glassTex} roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 14.3, 0]}>
          <boxGeometry args={[82, 0.6, 72]} />
          <meshStandardMaterial color="#39404e" roughness={0.7} />
        </mesh>
      </group>
      <group position={[958, 0, 330]}>
        <mesh castShadow receiveShadow position={[0, 6, 0]}>
          <boxGeometry args={[70, 12, 66]} />
          <meshStandardMaterial map={glassTex} roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 12.3, 0]}>
          <boxGeometry args={[72, 0.6, 68]} />
          <meshStandardMaterial color="#39404e" roughness={0.7} />
        </mesh>
      </group>

      {/* courtyard + benches */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[880, 0.015, 330]}>
        <planeGeometry args={[56, 46]} />
        <meshStandardMaterial color="#5a6470" roughness={0.9} />
      </mesh>
      {[
        [868, 320],
        [892, 320],
        [868, 345],
        [892, 345],
      ].map((p, i) => (
        <mesh key={i} castShadow position={[p[0], 0.4, p[1]]}>
          <boxGeometry args={[2.2, 0.12, 0.6]} />
          <meshStandardMaterial color="#7a5a3a" roughness={0.85} />
        </mesh>
      ))}

      {/* ============ INNOVATEX EVENT AREA ============ */}
      {/* banner gates across the avenue */}
      {[285, 375].map((z, i) => (
        <group key={i} position={[880, 0, z]}>
          {[-8, 8].map((x, j) => (
            <mesh key={j} castShadow position={[x, 4.5, 0]}>
              <cylinderGeometry args={[0.12, 0.14, 9, 6]} />
              <meshStandardMaterial color="#e8e0c8" />
            </mesh>
          ))}
          <mesh position={[0, 8.6, 0]}>
            <planeGeometry args={[16, 4]} />
            <meshStandardMaterial map={bannerTex} side={THREE.DoubleSide} emissive="#923df2" emissiveIntensity={0.3} emissiveMap={bannerTex} />
          </mesh>
        </group>
      ))}

      {/* sponsor display boards */}
      {[-18, -6, 6, 18].map((x, i) => (
        <mesh key={i} position={[880 + x, 1.6, 396]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[8, 3.2]} />
          <meshStandardMaterial map={sponsorTexA} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* project exhibition tents */}
      {([
        [820, 440, "#f044a8"],
        [940, 440, "#2189ff"],
      ] as [number, number, string][]).map((p, i) => (
        <group key={i} position={[p[0], 0, p[1]]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <coneGeometry args={[5.5, 2.6, 4]} />
            <meshStandardMaterial color={p[2]} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
          {[
            [-3, -3],
            [3, -3],
            [-3, 3],
            [3, 3],
          ].map((leg, j) => (
            <mesh key={j} position={[leg[0], 1.2, leg[1]]}>
              <cylinderGeometry args={[0.06, 0.06, 2.4, 5]} />
              <meshStandardMaterial color="#e8e0c8" />
            </mesh>
          ))}
        </group>
      ))}

      {/* ============ REGISTRATION HQ ============ */}
      <group position={[880, 0, 442]}>
        <mesh castShadow receiveShadow position={[0, 6, 0]}>
          <boxGeometry args={[44, 12, 30]} />
          <meshStandardMaterial map={glassTex} roughness={0.3} metalness={0.5} />
        </mesh>
        {/* giant banner on the facade */}
        <mesh position={[0, 8.5, 15.3]}>
          <planeGeometry args={[26, 13]} />
          <meshStandardMaterial map={bannerTex} emissive="#f044a8" emissiveIntensity={0.5} emissiveMap={bannerTex} />
        </mesh>
        {/* entrance canopy */}
        <mesh castShadow position={[0, 3.4, 18]}>
          <boxGeometry args={[14, 0.5, 8]} />
          <meshStandardMaterial color="#1a2140" roughness={0.4} metalness={0.5} />
        </mesh>
        {/* pink + blue event illumination */}
        <pointLight position={[-12, 8, 18]} intensity={60} distance={60} color="#f044a8" />
        <pointLight position={[12, 8, 18]} intensity={60} distance={60} color="#2189ff" />
        <pointLight position={[0, 12, 22]} intensity={40} distance={50} color="#923df2" />
        {/* glowing butterfly hologram above the entrance */}
        <group ref={hqRef} position={[0, 16, 14]}>
          <mesh>
            <planeGeometry args={[10, 10]} />
            <meshBasicMaterial
              color="#f044a8"
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
              alphaMap={holoAlpha}
            />
          </mesh>
        </group>
        {/* registration sign */}
        <mesh position={[0, 4.6, 16]}>
          <planeGeometry args={[10, 1.6]} />
          <meshStandardMaterial map={regSignTex} emissive="#923df2" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* event screen with announcements */}
      <group position={[820, 0, 300]}>
        <mesh castShadow position={[0, 3.5, 0]}>
          <boxGeometry args={[0.4, 7, 0.4]} />
          <meshStandardMaterial color="#3a3f48" />
        </mesh>
        <mesh position={[0.25, 6, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[7, 4]} />
          <meshStandardMaterial
            map={screenTex}
            emissive="#40223a"
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
    </group>
  );
}

/* street lamps along the coastal highway */
export function CoastalLamps() {
  const positions = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = -980; x <= -280; x += 60) out.push([x, 366]);
    return out;
  }, []);
  return (
    <>
      {positions.map((p, i) => (
        <group key={i} position={[p[0], 0, p[1]]}>
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 6.4, 6]} />
            <meshStandardMaterial color="#3a3f48" />
          </mesh>
          <mesh position={[0, 6.35, 0.5]}>
            <boxGeometry args={[0.9, 0.14, 0.5]} />
            <meshStandardMaterial color="#2f343c" />
          </mesh>
          <mesh position={[0, 6.2, 0.8]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshStandardMaterial
              color="#fff2d0"
              emissive="#ffdf9e"
              emissiveIntensity={1.4}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}
