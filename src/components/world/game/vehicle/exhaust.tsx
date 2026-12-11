/**
 * Exhaust gas for the Coastal GT.
 *
 * A pooled, world-space particle system: two jets of gas leave the tailpipes,
 * inherit the car's velocity, get kicked backwards, then billow, rise and
 * thin out. Volume, density and turbulence all scale with throttle and rpm,
 * so a cold idle is a lazy wisp while a hard pull is a thick plume.
 *
 * Particles are shaded as soft round puffs with a custom point shader, which
 * lets every particle carry its own size, opacity and grey level.
 */
import * as THREE from "three";

const MAX = 320;

export class ExhaustSystem {
  readonly points: THREE.Points;

  private readonly positions = new Float32Array(MAX * 3);
  private readonly sizes = new Float32Array(MAX);
  private readonly alphas = new Float32Array(MAX);
  private readonly shades = new Float32Array(MAX);
  private readonly velocities = new Float32Array(MAX * 3);
  private readonly ages = new Float32Array(MAX);
  private readonly lives = new Float32Array(MAX);
  private readonly seeds = new Float32Array(MAX);
  private readonly baseSize = new Float32Array(MAX);
  private readonly baseAlpha = new Float32Array(MAX);
  private cursor = 0;
  private emitCarry = 0;
  private time = 0;

  constructor() {
    for (let i = 0; i < MAX; i++) {
      this.ages[i] = 1;
      this.lives[i] = 1;
      this.seeds[i] = Math.random() * 100;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(this.sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(this.alphas, 1));
    geo.setAttribute("aShade", new THREE.BufferAttribute(this.shades, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uScale: { value: 900 },
        uTint: { value: new THREE.Color("#c9cdd6") },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aShade;
        uniform float uScale;
        varying float vAlpha;
        varying float vShade;
        void main() {
          vAlpha = aAlpha;
          vShade = aShade;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uScale / max(0.1, -mv.z);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTint;
        varying float vAlpha;
        varying float vShade;
        void main() {
          vec2 d = gl_PointCoord - 0.5;
          float r = length(d) * 2.0;
          if (r > 1.0) discard;
          // dense core, soft falloff, slight upward shading for volume
          float body = pow(1.0 - r, 1.6);
          float light = 0.82 + 0.18 * (-d.y * 2.0);
          vec3 col = mix(vec3(0.09, 0.09, 0.11), uTint, vShade) * light;
          gl_FragColor = vec4(col, body * vAlpha);
        }
      `,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }

  /** scale the point sprites with the drawing buffer height */
  setViewport(heightPx: number, fovDeg: number) {
    const mat = this.points.material as THREE.ShaderMaterial;
    mat.uniforms.uScale.value = heightPx / (2 * Math.tan((fovDeg * Math.PI) / 360));
  }

  private spawn(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    life: number,
    alpha: number,
    shade: number
  ) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % MAX;
    this.positions[i * 3] = x;
    this.positions[i * 3 + 1] = y;
    this.positions[i * 3 + 2] = z;
    this.velocities[i * 3] = vx;
    this.velocities[i * 3 + 1] = vy;
    this.velocities[i * 3 + 2] = vz;
    this.ages[i] = 0;
    this.lives[i] = life;
    this.baseSize[i] = size;
    this.baseAlpha[i] = alpha;
    this.shades[i] = shade;
    this.sizes[i] = size;
    this.alphas[i] = alpha;
  }

  /**
   * @param x,y,z     world position of the tailpipes
   * @param dirX,dirZ unit vector pointing out of the back of the car
   * @param carVX,carVZ world velocity of the car
   * @param throttle  0..1 (0 = coasting / idle)
   * @param rpm       0..1
   */
  update(
    dt: number,
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    carVX: number,
    carVZ: number,
    throttle: number,
    rpm: number,
    active = true
  ) {
    this.time += dt;

    /* ---- emission ---- */
    const load = Math.min(1, throttle * 0.75 + rpm * 0.45);
    const rate = active ? 16 + load * 120 : 0; // particles per second
    this.emitCarry += rate * dt;
    const sideX = dirZ;
    const sideZ = -dirX;
    while (this.emitCarry >= 1) {
      this.emitCarry -= 1;
      const pipe = Math.random() > 0.5 ? 0.52 : -0.52;
      const jitter = (Math.random() - 0.5) * 0.12;
      const speed = 2.2 + load * 6.5 + Math.random() * 1.4;
      const spread = 0.5 + load * 0.9;
      this.spawn(
        x + sideX * pipe + dirX * 0.06,
        y + 0.02 + Math.random() * 0.05,
        z + sideZ * pipe + dirZ * 0.06,
        carVX * 0.35 + dirX * speed + (Math.random() - 0.5) * spread + sideX * jitter,
        0.35 + Math.random() * 0.7 + load * 0.5,
        carVZ * 0.35 + dirZ * speed + (Math.random() - 0.5) * spread + sideZ * jitter,
        0.24 + load * 0.22 + Math.random() * 0.12,
        1.0 + load * 1.1 + Math.random() * 0.6,
        0.2 + load * 0.5 + Math.random() * 0.12,
        0.35 + load * 0.4 + Math.random() * 0.2
      );
    }

    /* ---- integrate ---- */
    for (let i = 0; i < MAX; i++) {
      const age = this.ages[i] + dt;
      const life = this.lives[i];
      this.ages[i] = age;
      if (age >= life) {
        this.alphas[i] = 0;
        this.sizes[i] = 0;
        continue;
      }
      const t = age / life;
      const k = i * 3;
      // drag: the gas stops quickly once it leaves the pipe
      const drag = Math.exp(-2.6 * dt);
      this.velocities[k] *= drag;
      this.velocities[k + 2] *= drag;
      // buoyancy + curl
      const seed = this.seeds[i];
      this.velocities[k + 1] += (0.9 - this.velocities[k + 1] * 0.9) * dt;
      this.velocities[k] += Math.sin(this.time * 2.3 + seed) * 0.55 * dt;
      this.velocities[k + 2] += Math.cos(this.time * 2.1 + seed * 1.7) * 0.55 * dt;

      this.positions[k] += this.velocities[k] * dt;
      this.positions[k + 1] += this.velocities[k + 1] * dt;
      this.positions[k + 2] += this.velocities[k + 2] * dt;

      // billow out as it disperses, fade in fast then thin away
      this.sizes[i] = this.baseSize[i] * (1 + t * 4.2);
      const fadeIn = Math.min(1, t * 9);
      const fadeOut = Math.pow(1 - t, 1.5);
      this.alphas[i] = this.baseAlpha[i] * fadeIn * fadeOut;
      // gas lightens as it mixes with air
      this.shades[i] = Math.min(1, this.shades[i] + t * 0.35);
    }

    const geo = this.points.geometry;
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
    geo.attributes.aAlpha.needsUpdate = true;
    geo.attributes.aShade.needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    (this.points.material as THREE.ShaderMaterial).dispose();
  }
}
