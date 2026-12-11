"use client";

/**
 * Scratch-card audio — synthesized with WebAudio, no external assets.
 *
 * `start()` must be called from a user gesture (pointer down / click) because
 * browsers block audio contexts created outside one. `scratch()` lays down a
 * short band-passed noise burst per brush stroke and is throttled so a fast
 * drag sounds like continuous friction instead of a machine gun. `reveal()`
 * plays a gentle three-note shimmer once the card is mostly cleared.
 */

type Ctx = AudioContext;

class ScratchAudio {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private muted = false;
  private lastBurst = 0;
  private bursts = 0;
  private reveals = 0;

  get isRunning() {
    return this.ctx !== null;
  }

  /** QA snapshot of the live audio graph. */
  get debug() {
    return {
      running: this.ctx !== null,
      state: this.ctx?.state ?? "none",
      muted: this.muted,
      bursts: this.bursts,
      reveals: this.reveals,
    };
  }

  /** Must be called from a user gesture. */
  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    try {
      const Ctor: typeof AudioContext | undefined =
        typeof window !== "undefined"
          ? window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
          : undefined;
      if (!Ctor) return;

      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.5;
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.master = master;
      this.noise = this.makeNoise(ctx, 1);
      void ctx.resume();
    } catch {
      // Audio unavailable — the card stays silent, interaction still works.
    }
  }

  private makeNoise(ctx: Ctx, seconds: number) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.02 * white) / 1.02;
      data[i] = (white * 0.65 + brown * 3.5) * 0.45;
    }
    return buffer;
  }

  /** A short friction burst. `intensity` 0..1 follows brush speed. */
  scratch(intensity = 1) {
    const ctx = this.ctx;
    const master = this.master;
    const noise = this.noise;
    if (!ctx || !master || !noise || this.muted) return;

    const now = ctx.currentTime;
    if (now - this.lastBurst < 0.045) return;
    this.lastBurst = now;
    this.bursts++;

    const source = ctx.createBufferSource();
    source.buffer = noise;
    const maxOffset = Math.max(0, noise.duration - 0.2);
    const offset = Math.random() * maxOffset;
    const duration = 0.085 + Math.random() * 0.045;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100 + Math.random() * 1100;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    const level = 0.07 + Math.min(1, Math.max(0, intensity)) * 0.16;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter).connect(gain).connect(master);
    source.start(now, offset, duration);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  /** Gentle three-note shimmer when the reveal is complete. */
  reveal() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || this.muted) return;
    const now = ctx.currentTime;
    this.reveals++;

    [659.25, 880, 1318.5].forEach((frequency, i) => {
      const at = now + i * 0.075;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = frequency;

      const shimmer = ctx.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.value = frequency * 2.01;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.09 - i * 0.015, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);

      osc.connect(gain);
      shimmer.connect(gain);
      gain.connect(master);

      osc.start(at);
      shimmer.start(at);
      osc.stop(at + 0.6);
      shimmer.stop(at + 0.6);
      osc.onended = () => {
        osc.disconnect();
        shimmer.disconnect();
        gain.disconnect();
      };
    });
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.04);
    }
  }

  dispose() {
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
    this.noise = null;
    this.lastBurst = 0;
  }
}

export const scratchAudio = new ScratchAudio();
