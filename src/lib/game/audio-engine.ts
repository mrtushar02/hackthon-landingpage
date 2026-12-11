/**
 * INNOVATEX 6.0 — Spatial Audio Engine.
 * 100% original synthesized audio via WebAudio (no external sound assets).
 * Positional sound via PannerNode (HRTF): ocean, temple bells, campus event
 * hum, and the Coastal GT engine are all localized in world space.
 * Audio starts only after a user gesture (no forced autoplay).
 */

import { shorelineZ, oceanStartX } from "./world-config";

type Ctx = AudioContext;

class AudioEngine {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private started = false;
  private muted = false;
  private masterVol = 0.8;
  private musicVol = 0.6;
  private sfxVol = 0.9;

  // ambience nodes
  private oceanGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private campusGain: GainNode | null = null;
  private bellTimer: number | null = null;

  /* ---------------- vehicle engine + exhaust ---------------- */

  // engine
  private engineOsc: OscillatorNode | null = null;
  private engineSub: OscillatorNode | null = null;
  private engineHarm: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private enginePanner: PannerNode | null = null;
  private engineRunning = false;
  // exhaust + tyres
  private exhaustSrc: AudioBufferSourceNode | null = null;
  private exhaustFilter: BiquadFilterNode | null = null;
  private exhaustGain: GainNode | null = null;
  private roadFilter: BiquadFilterNode | null = null;
  private roadGain: GainNode | null = null;
  private lastThrottle = 0;
  private popBudget = 0;

  private listenerPos = { x: 0, y: 0, z: 0 };

  get isStarted() {
    return this.started;
  }

  /** Must be called from a user gesture */
  async start() {
    if (this.started) {
      await this.ctx?.resume();
      return;
    }
    try {
      const ctx = new AudioContext();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.masterVol;
      this.master.connect(ctx.destination);

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = this.musicVol;
      this.musicBus.connect(this.master);

      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = this.sfxVol;
      this.sfxBus.connect(this.master);

      this.started = true;
      this.startAmbience();
      await ctx.resume();
    } catch {
      // audio unavailable — game continues silently
    }
  }

  setVolumes(v: { master?: number; music?: number; sfx?: number; muted?: boolean }) {
    if (typeof v.master === "number") this.masterVol = v.master;
    if (typeof v.music === "number") this.musicVol = v.music;
    if (typeof v.sfx === "number") this.sfxVol = v.sfx;
    if (typeof v.muted === "boolean") this.muted = v.muted;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master?.gain.setTargetAtTime(this.muted ? 0 : this.masterVol, t, 0.05);
    this.musicBus?.gain.setTargetAtTime(this.musicVol, t, 0.05);
    this.sfxBus?.gain.setTargetAtTime(this.sfxVol, t, 0.05);
  }

  updateListener(x: number, y: number, z: number, fx: number, fy: number, fz: number) {
    if (!this.ctx) return;
    const l = this.ctx.listener;
    const t = this.ctx.currentTime;
    this.listenerPos = { x, y, z };
    if (l.positionX) {
      l.positionX.setTargetAtTime(x, t, 0.02);
      l.positionY.setTargetAtTime(y, t, 0.02);
      l.positionZ.setTargetAtTime(z, t, 0.02);
      l.forwardX.setTargetAtTime(fx, t, 0.02);
      l.forwardY.setTargetAtTime(fy, t, 0.02);
      l.forwardZ.setTargetAtTime(fz, t, 0.02);
      l.upX.setTargetAtTime(0, t, 0.02);
      l.upY.setTargetAtTime(1, t, 0.02);
      l.upZ.setTargetAtTime(0, t, 0.02);
    } else {
      // legacy fallback
      (l as unknown as { setPosition(a: number, b: number, c: number): void }).setPosition(x, y, z);
      (l as unknown as { setOrientation(...a: number[]): void }).setOrientation(fx, fy, fz, 0, 1, 0);
    }
  }

  /* ---------------- noise helpers ---------------- */

  private noiseBuffer(seconds = 2): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      // pink-ish noise
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + 0.029 * white;
      b1 = 0.985 * b1 + 0.032 * white;
      b2 = 0.95 * b2 + 0.048 * white;
      d[i] = (b0 + b1 + b2 + white * 0.05) * 0.25;
    }
    return buf;
  }

  private makePanner(x: number, y: number, z: number, refDist = 18, maxDist = 420): PannerNode {
    const p = this.ctx!.createPanner();
    p.panningModel = "HRTF";
    p.distanceModel = "inverse";
    p.refDistance = refDist;
    p.maxDistance = maxDist;
    p.rolloffFactor = 1.1;
    p.positionX.value = x;
    p.positionY.value = y;
    p.positionZ.value = z;
    return p;
  }

  /* ---------------- ambience ---------------- */

  private startAmbience() {
    const ctx = this.ctx!;
    const noise = this.noiseBuffer(4);

    // OCEAN — positioned along the shoreline
    const oceanSrc = ctx.createBufferSource();
    oceanSrc.buffer = noise;
    oceanSrc.loop = true;
    const oceanLP = ctx.createBiquadFilter();
    oceanLP.type = "lowpass";
    oceanLP.frequency.value = 420;
    const oceanWaveGain = ctx.createGain();
    oceanWaveGain.gain.value = 0.16;
    // slow wave LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.07;
    lfo.connect(lfoGain).connect(oceanWaveGain.gain);
    lfo.start();
    const oceanPanner = this.makePanner(
      (oceanStartX - 1050) / 2 - 500,
      0,
      shorelineZ + 160,
      120,
      1400
    );
    oceanSrc.connect(oceanLP).connect(oceanWaveGain).connect(oceanPanner).connect(this.musicBus!);
    oceanSrc.start();
    this.oceanGain = oceanWaveGain;

    // WIND — ambient, non positional
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noise;
    windSrc.loop = true;
    const windBP = ctx.createBiquadFilter();
    windBP.type = "bandpass";
    windBP.frequency.value = 800;
    windBP.Q.value = 0.6;
    const windG = ctx.createGain();
    windG.gain.value = 0.028;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.05;
    const windLfoG = ctx.createGain();
    windLfoG.gain.value = 0.012;
    windLfo.connect(windLfoG).connect(windG.gain);
    windLfo.start();
    windSrc.connect(windBP).connect(windG).connect(this.musicBus!);
    windSrc.start();
    this.windGain = windG;

    // CAMPUS EVENT HUM — at GIET
    const campusPanner = this.makePanner(880, 4, 380, 60, 500);
    const campusG = ctx.createGain();
    campusG.gain.value = 0.035;
    for (const f of [110, 110.7, 164.8]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const of = ctx.createBiquadFilter();
      of.type = "lowpass";
      of.frequency.value = 320;
      o.connect(of).connect(campusG);
      o.start();
    }
    campusG.connect(campusPanner).connect(this.musicBus!);
    this.campusGain = campusG;

    // TEMPLE BELLS — periodic soft strikes at both temples
    const bell = () => {
      if (!this.started) return;
      this.strikeBell(380, 8, -90);
      setTimeout(() => this.strikeBell(870, 8, -180), 2600);
    };
    this.bellTimer = window.setInterval(bell, 15000);
  }

  private strikeBell(x: number, y: number, z: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const panner = this.makePanner(x, y, z, 30, 600);
    panner.connect(this.musicBus!);
    const partials = [1, 2.01, 2.74, 3.76, 5.4];
    const base = 220;
    partials.forEach((mult, i) => {
      const o = ctx.createOscillator();
      o.frequency.value = base * mult * (1 + (Math.random() - 0.5) * 0.004);
      const g = ctx.createGain();
      const amp = 0.09 / (i + 1);
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2 - i * 0.3);
      o.connect(g).connect(panner);
      o.start(now);
      o.stop(now + 3.4);
    });
  }

  /* ---------------- vehicle engine ---------------- */

  startEngine() {
    if (!this.ctx || this.engineRunning) return;
    const ctx = this.ctx;
    this.engineRunning = true;
    const panner = this.makePanner(0, 1, 0, 10, 220);

    /* --- combustion: saw + sub + a detuned harmonic for the growl --- */
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    filter.Q.value = 2.2;
    const gain = ctx.createGain();
    gain.gain.value = 0;

    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 55;
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = 27;
    const harm = ctx.createOscillator();
    harm.type = "square";
    harm.frequency.value = 110;
    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.22;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.5;
    osc.connect(filter);
    sub.connect(subGain).connect(filter);
    harm.connect(harmGain).connect(filter);
    filter.connect(gain).connect(panner);

    /* --- exhaust: band-passed noise that burbles with the firing rate --- */
    const noise = this.noiseBuffer(3);
    const exhaustSrc = ctx.createBufferSource();
    exhaustSrc.buffer = noise;
    exhaustSrc.loop = true;
    const exhaustFilter = ctx.createBiquadFilter();
    exhaustFilter.type = "bandpass";
    exhaustFilter.frequency.value = 260;
    exhaustFilter.Q.value = 0.9;
    const exhaustGain = ctx.createGain();
    exhaustGain.gain.value = 0;
    exhaustSrc.connect(exhaustFilter).connect(exhaustGain).connect(panner);

    /* --- tyres on the road surface --- */
    const roadSrc = ctx.createBufferSource();
    roadSrc.buffer = noise;
    roadSrc.loop = true;
    roadSrc.playbackRate.value = 0.8;
    const roadFilter = ctx.createBiquadFilter();
    roadFilter.type = "lowpass";
    roadFilter.frequency.value = 300;
    const roadGain = ctx.createGain();
    roadGain.gain.value = 0;
    roadSrc.connect(roadFilter).connect(roadGain).connect(panner);

    panner.connect(this.sfxBus!);

    osc.start();
    sub.start();
    harm.start();
    exhaustSrc.start();
    roadSrc.start();

    this.engineOsc = osc;
    this.engineSub = sub;
    this.engineHarm = harm;
    this.engineGain = gain;
    this.engineFilter = filter;
    this.enginePanner = panner;
    this.exhaustSrc = exhaustSrc;
    this.exhaustFilter = exhaustFilter;
    this.exhaustGain = exhaustGain;
    this.roadFilter = roadFilter;
    this.roadGain = roadGain;
    this.lastThrottle = 0;
    this.popBudget = 0;
  }

  /** one exhaust pop / backfire crack */
  private exhaustPop(x: number, y: number, z: number, strength: number) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.25);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 380 + Math.random() * 900;
    f.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.16 * strength, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07 + Math.random() * 0.06);
    const p = this.makePanner(x, y, z, 10, 220);
    src.connect(f).connect(g).connect(p).connect(this.sfxBus);
    src.start(now);
    src.stop(now + 0.2);
  }

  /**
   * @param speed      m/s (signed)
   * @param throttle   true while the accelerator is held
   * @param amount     0..1 throttle strength (drives exhaust load)
   */
  updateEngine(
    speed: number,
    throttle: boolean,
    x: number,
    y: number,
    z: number,
    amount = throttle ? 1 : 0
  ) {
    if (!this.engineRunning || !this.ctx || !this.engineOsc || !this.engineGain) return;
    const t = this.ctx.currentTime;
    const abs = Math.abs(speed);
    const top = 38;

    /* five ratios: revs climb through each gear and drop on the shift */
    const ratios = [0, 0.16, 0.34, 0.56, 0.78, 1.02];
    let gear = 1;
    while (gear < 5 && abs > ratios[gear] * top) gear++;
    const lo = ratios[gear - 1] * top;
    const hi = ratios[gear] * top;
    const inGear = Math.min(1, Math.max(0, (abs - lo) / (hi - lo)));
    const rpm = Math.min(1, 0.24 + inGear * 0.62 + (throttle ? 0.08 : 0));

    const freq = 48 + rpm * 172 + (throttle ? 12 : 0);
    this.engineOsc.frequency.setTargetAtTime(freq, t, 0.07);
    this.engineSub?.frequency.setTargetAtTime(freq / 2, t, 0.07);
    this.engineHarm?.frequency.setTargetAtTime(freq * 2.01, t, 0.07);
    this.engineFilter?.frequency.setTargetAtTime(480 + rpm * 2300 + (throttle ? 320 : 0), t, 0.09);
    this.engineGain.gain.setTargetAtTime(0.045 + rpm * 0.15, t, 0.09);

    /* exhaust: louder and brighter under load */
    const load = Math.min(1, amount * 0.7 + rpm * 0.4);
    this.exhaustFilter?.frequency.setTargetAtTime(210 + rpm * 900 + load * 500, t, 0.08);
    this.exhaustGain?.gain.setTargetAtTime(0.05 + load * 0.34, t, 0.08);

    /* tyres */
    const speedFrac = Math.min(1, abs / top);
    this.roadFilter?.frequency.setTargetAtTime(240 + speedFrac * 1700, t, 0.1);
    this.roadGain?.gain.setTargetAtTime(speedFrac * 0.13, t, 0.1);

    /* lift-off crackle: fuel cut on a closed throttle at high revs */
    if (this.lastThrottle > 0.5 && amount < 0.2 && rpm > 0.45) {
      this.popBudget = 3 + Math.floor(Math.random() * 4);
    }
    if (this.popBudget > 0 && amount < 0.2 && Math.random() < 0.09) {
      this.popBudget--;
      this.exhaustPop(x, y, z, 0.5 + rpm * 0.8);
    }
    this.lastThrottle = amount;

    if (this.enginePanner) {
      this.enginePanner.positionX.setTargetAtTime(x, t, 0.05);
      this.enginePanner.positionY.setTargetAtTime(y, t, 0.05);
      this.enginePanner.positionZ.setTargetAtTime(z, t, 0.05);
    }
  }

  /** starter bark + exhaust flare when the ignition comes on */
  ignition(x: number, y: number, z: number) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(38, now);
    o.frequency.exponentialRampToValueAtTime(96, now + 0.22);
    o.frequency.exponentialRampToValueAtTime(52, now + 0.7);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.2, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    const p = this.makePanner(x, y, z, 10, 220);
    o.connect(f).connect(g).connect(p).connect(this.sfxBus);
    o.start(now);
    o.stop(now + 0.9);
    this.exhaustPop(x, y, z, 1.1);
  }

  stopEngine() {
    if (!this.ctx || !this.engineRunning) return;
    const t = this.ctx.currentTime;
    this.engineGain?.gain.setTargetAtTime(0, t, 0.1);
    this.exhaustGain?.gain.setTargetAtTime(0, t, 0.12);
    this.roadGain?.gain.setTargetAtTime(0, t, 0.12);
    const nodes = [
      this.engineOsc,
      this.engineSub,
      this.engineHarm,
      this.exhaustSrc,
    ];
    setTimeout(() => {
      for (const n of nodes) {
        try {
          n?.stop();
        } catch {
          /* already stopped */
        }
      }
    }, 500);
    this.engineRunning = false;
    this.engineOsc = null;
    this.engineSub = null;
    this.engineHarm = null;
    this.engineGain = null;
    this.exhaustSrc = null;
    this.exhaustGain = null;
    this.roadGain = null;
  }

  /* ---------------- one-shot SFX ---------------- */

  blip(freq = 660, dur = 0.09, type: OscillatorType = "sine", vol = 0.12) {
    if (!this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(now);
    o.stop(now + dur + 0.02);
  }

  /** cinematic bass impact for intro */
  impact() {
    if (!this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(120, now);
    o.frequency.exponentialRampToValueAtTime(32, now + 1.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.65, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    o.connect(g).connect(this.sfxBus);
    o.start(now);
    o.stop(now + 1.5);
  }

  /** wing shimmer for butterfly */
  shimmer() {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = 1400 + Math.random() * 1800;
      const g = ctx.createGain();
      const start = now + i * 0.14;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(0.05, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      o.connect(g).connect(this.musicBus);
      o.start(start);
      o.stop(start + 0.55);
    }
  }

  /** short noise burst — door open/close, footsteps */
  thud(freq = 200, vol = 0.15, dur = 0.12) {
    if (!this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.3);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(now);
    src.stop(now + dur + 0.05);
  }

  footstep() {
    this.thud(320, 0.045, 0.07);
  }

  dispose() {
    if (this.bellTimer !== null) window.clearInterval(this.bellTimer);
    this.stopEngine();
    this.started = false;
    this.ctx?.close();
    this.ctx = null;
  }
}

export const audio = new AudioEngine();
