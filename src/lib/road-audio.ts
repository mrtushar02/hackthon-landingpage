"use client";

/**
 * Road audio for the Run of Show Mustang.
 *
 * The primary sound is a real Mustang recording — engine start, acceleration
 * and gear shifts — loaded from /audio and decoded into WebAudio. It loops
 * seamlessly (the clip fades in and out on its own) and its level and
 * playback rate follow how hard the car is being driven by scroll.
 *
 * A small synthesized V8 remains as a fallback if the asset can't be loaded,
 * so the section is never silent because of a network hiccup. WebAudio may
 * only be created from a user gesture, so `start()` is called from the sound
 * toggle / first pointer or key interaction.
 */

type Ctx = AudioContext;

const AUDIO_URL = "/audio/mustang-engine.wav";

class RoadAudio {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;

  // real recording
  private buffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private fileGain: GainNode | null = null;
  private fileFilter: BiquadFilterNode | null = null;

  // synth fallback
  private bankA: OscillatorNode | null = null;
  private bankB: OscillatorNode | null = null;
  private sub: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private tremolo: GainNode | null = null;
  private burbleOsc: OscillatorNode | null = null;
  private burbleDepth: GainNode | null = null;
  private exhaustSrc: AudioBufferSourceNode | null = null;
  private exhaustFilter: BiquadFilterNode | null = null;
  private exhaustGain: GainNode | null = null;

  private running = false;
  private muted = false;
  private usingFile = false;
  private loading: Promise<void> | null = null;

  get isRunning() {
    return this.running;
  }

  get isMuted() {
    return this.muted;
  }

  /** QA snapshot of the live graph — used to verify the engine follows the scroll. */
  get debug() {
    const ctx = this.ctx;
    return {
      running: this.running,
      muted: this.muted,
      state: ctx?.state ?? "none",
      source: this.usingFile ? "file" : "synth",
      clipSeconds: this.buffer ? Math.round(this.buffer.duration * 10) / 10 : 0,
      playbackRate: this.source ? Math.round(this.source.playbackRate.value * 100) / 100 : 0,
      engineGain: (this.usingFile ? this.fileGain?.gain.value : this.engineGain?.gain.value) ?? 0,
      exhaustGain: this.exhaustGain?.gain.value ?? 0,
      engineHz: this.bankA?.frequency.value ?? 0,
      burbleHz: this.burbleOsc?.frequency.value ?? 0,
    };
  }

  /** must be called from a user gesture */
  start() {
    if (this.running) {
      void this.ctx?.resume();
      return;
    }
    try {
      const ctx = new AudioContext();
      this.ctx = ctx;
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.55;
      master.connect(ctx.destination);
      this.master = master;
      this.running = true;
      void ctx.resume();

      // Load the real Mustang recording. If it fails, fall back to the
      // synthesized V8 so the section still has an engine note.
      this.loading = this.loadRecording().catch(() => {
        this.usingFile = false;
        this.buildSynth();
      });
    } catch {
      // audio unavailable — the section stays silent
    }
  }

  /** Fetch + decode the WAV, then start it looping with a gentle tone filter. */
  private async loadRecording() {
    if (!this.ctx || !this.master) return;
    const res = await fetch(AUDIO_URL);
    if (!res.ok) throw new Error(`audio ${res.status}`);
    const bytes = await res.arrayBuffer();
    // decodeAudioData detaches the buffer, so decode a copy.
    const buffer = await this.ctx.decodeAudioData(bytes.slice(0));
    if (!this.ctx || !this.master) return;
    this.buffer = buffer;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    // The recording's last ~5s are a wind-down to near silence. Looping the
    // whole file would drop the engine out for those seconds every cycle, so
    // play the real start/acceleration/shifts once, then loop only the loud
    // middle of the clip. This keeps a continuous note while scrolling.
    src.loop = true;
    src.loopStart = 1.6;
    src.loopEnd = Math.min(11.6, buffer.duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 3200;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter).connect(gain).connect(this.master);
    // First pass starts at 0 (engine start), then WebAudio loops 1.6–11.6s.
    src.start(0, 0);

    this.source = src;
    this.fileFilter = filter;
    this.fileGain = gain;
    this.usingFile = true;
  }

  /** A cross-plane V8 used only when the recording can't be loaded. */
  private buildSynth() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 460;
    filter.Q.value = 3;

    const bankMix = ctx.createGain();
    bankMix.gain.value = 0.4;

    const bankA = ctx.createOscillator();
    bankA.type = "sawtooth";
    bankA.frequency.value = 41;
    const bankB = ctx.createOscillator();
    bankB.type = "sawtooth";
    bankB.frequency.value = 41.6;

    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = 20.5;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.7;

    bankA.connect(bankMix);
    bankB.connect(bankMix);
    bankMix.connect(filter);
    sub.connect(subGain).connect(filter);

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    filter.connect(engineGain);

    const tremolo = ctx.createGain();
    tremolo.gain.value = 1;
    engineGain.connect(tremolo).connect(master);

    const burbleOsc = ctx.createOscillator();
    burbleOsc.type = "sine";
    burbleOsc.frequency.value = 11;
    const burbleDepth = ctx.createGain();
    burbleDepth.gain.value = 0.4;
    burbleOsc.connect(burbleDepth).connect(tremolo.gain);

    const src = ctx.createBufferSource();
    src.buffer = this.noise(3);
    src.loop = true;
    const exFilter = ctx.createBiquadFilter();
    exFilter.type = "bandpass";
    exFilter.frequency.value = 180;
    exFilter.Q.value = 1.1;
    const exGain = ctx.createGain();
    exGain.gain.value = 0;
    src.connect(exFilter).connect(exGain).connect(master);

    bankA.start();
    bankB.start();
    sub.start();
    burbleOsc.start();
    src.start();

    this.bankA = bankA;
    this.bankB = bankB;
    this.sub = sub;
    this.filter = filter;
    this.engineGain = engineGain;
    this.tremolo = tremolo;
    this.burbleOsc = burbleOsc;
    this.burbleDepth = burbleDepth;
    this.exhaustSrc = src;
    this.exhaustFilter = exFilter;
    this.exhaustGain = exGain;
  }

  private noise(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + 0.029 * white;
      b1 = 0.985 * b1 + 0.032 * white;
      b2 = 0.95 * b2 + 0.048 * white;
      d[i] = (b0 + b1 + b2 + white * 0.06) * 0.3;
    }
    return buf;
  }

  /**
   * @param intensity 0..1 — how hard the car is being driven right now
   * @param active    false when the car is at rest (engine winds down to silence)
   */
  update(intensity: number, active: boolean) {
    if (!this.running || !this.ctx) return;
    const t = this.ctx.currentTime;
    const v = active ? Math.min(1, Math.max(0, intensity)) : 0;

    if (this.usingFile && this.fileGain && this.source) {
      // Real recording: let the clip carry the sound, but rev it slightly
      // with speed and open the tone so acceleration reads under load.
      this.source.playbackRate.setTargetAtTime(0.9 + v * 0.35, t, 0.09);
      this.fileFilter?.frequency.setTargetAtTime(1800 + v * 3600, t, 0.12);
      this.fileGain.gain.setTargetAtTime(active ? 0.25 + v * 0.7 : 0, t, 0.12);
      return;
    }

    if (!this.engineGain) return;

    // Synth fallback — firing fundamental ~41Hz at idle to ~153Hz under load.
    const freq = 41 + v * 112;
    this.bankA?.frequency.setTargetAtTime(freq, t, 0.06);
    this.bankB?.frequency.setTargetAtTime(freq * 1.014, t, 0.06);
    this.sub?.frequency.setTargetAtTime(freq / 2, t, 0.06);

    this.filter?.frequency.setTargetAtTime(340 + v * 2100, t, 0.08);
    this.engineGain.gain.setTargetAtTime(active ? 0.05 + v * 0.2 : 0, t, 0.12);

    this.burbleOsc?.frequency.setTargetAtTime(10 + v * 22, t, 0.12);
    this.burbleDepth?.gain.setTargetAtTime(active ? 0.4 * (1 - v * 0.92) : 0, t, 0.12);

    this.exhaustFilter?.frequency.setTargetAtTime(150 + v * 900, t, 0.08);
    this.exhaustGain?.gain.setTargetAtTime(active ? 0.05 + v * 0.26 : 0, t, 0.1);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.55, this.ctx.currentTime, 0.05);
    }
  }

  dispose() {
    this.running = false;
    this.loading = null;
    this.buffer = null;
    this.ctx?.close();
    this.ctx = null;
  }
}

export const roadAudio = new RoadAudio();
