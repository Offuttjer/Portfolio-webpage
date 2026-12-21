/**
 * Zero-asset Web Audio API synthesizer for WonderGrok Manor.
 * Generates warm parchment/wood UI ticks, modal thuds, discovery chimes,
 * room transition breezes, mechanical typewriter clacks, and brass wheel detents.
 * Safe no-op when AudioContext is unavailable or muted.
 */

export const SOUND_STORAGE_KEY = 'wondergrok_sound_enabled_v1';
const MASTER_GAIN_LEVEL = 0.55;
const HOVER_THROTTLE_MS = 55;

type AudioContextCtor = typeof AudioContext;

/**
 * Computes strictly increasing decelerating offsets (in seconds) for rotor ratchet ticks.
 */
export function computeDeceleratingTickOffsets(
  steps: number,
  minGapSec = 0.055,
  maxGapSec = 0.175
): number[] {
  const count = Math.max(0, Math.floor(steps));
  if (count === 0) return [];
  const offsets: number[] = [];
  let t = 0;
  for (let i = 0; i < count; i += 1) {
    offsets.push(Number(t.toFixed(4)));
    const progress = count === 1 ? 1 : i / (count - 1);
    const eased = progress * progress;
    t += minGapSec + (maxGapSec - minGapSec) * eased;
  }
  return offsets;
}

/**
 * Applies symmetric pitch randomization around a base frequency or multiplier.
 */
export function randomizePitch(
  base: number,
  spreadFraction: number,
  randomValue = Math.random()
): number {
  const clampedRand = Math.max(0, Math.min(1, randomValue));
  const factor = 1 + (clampedRand * 2 - 1) * Math.max(0, spreadFraction);
  return base * factor;
}

export function clampGain(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function readStoredSoundPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeStoredSoundPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage restrictions
  }
}

function resolveAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

class ManorSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private hasGesture = false;
  private lastHoverAt = 0;
  private activeSpinNodes: OscillatorNode[] = [];
  private activeSpinNoise: AudioBufferSourceNode[] = [];

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isSupported(): boolean {
    return resolveAudioContextCtor() !== null;
  }

  public setEnabled(next: boolean, playConfirm = false): void {
    this.enabled = Boolean(next);
    writeStoredSoundPreference(this.enabled);

    if (!this.enabled) {
      this.cancelRotorSpin();
      if (this.ctx && this.masterGain) {
        try {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(0, now, 0.015);
        } catch {
          // Ignore gain scheduling failures
        }
      }
      return;
    }

    if (playConfirm) {
      this.hasGesture = true;
    }

    if (!this.hasGesture) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    try {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(MASTER_GAIN_LEVEL, now, 0.02);
      if (playConfirm) {
        this.playToggleConfirm();
      }
    } catch {
      // Ignore audio errors
    }
  }

  public unlock(): void {
    this.hasGesture = true;
    if (!this.enabled) return;
    this.ensureContext();
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || !this.hasGesture) return null;
    const Ctor = resolveAudioContextCtor();
    if (!Ctor) return null;

    try {
      if (!this.ctx) {
        this.ctx = new Ctor();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = MASTER_GAIN_LEVEL;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this.createPinkTintedNoiseBuffer(this.ctx, 1.2);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createPinkTintedNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < sampleCount; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.14 * white) / 1.14;
      data[i] = Math.max(-1, Math.min(1, last * 1.9 + white * 0.28));
    }
    return buffer;
  }

  private playFilteredNoise(
    ctx: AudioContext,
    dest: AudioNode,
    options: {
      startAt: number;
      duration: number;
      filterType: BiquadFilterType;
      freqStart: number;
      freqEnd?: number;
      q?: number;
      peakGain: number;
      attack?: number;
    }
  ): AudioBufferSourceNode | null {
    if (!this.noiseBuffer) return null;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = options.filterType;
    filter.frequency.setValueAtTime(Math.max(40, options.freqStart), options.startAt);
    if (options.freqEnd && options.freqEnd !== options.freqStart) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, options.freqEnd),
        options.startAt + options.duration
      );
    }
    filter.Q.value = options.q ?? 1.2;

    const env = ctx.createGain();
    const attack = Math.min(options.attack ?? 0.004, options.duration * 0.45);
    const peak = clampGain(options.peakGain);
    env.gain.setValueAtTime(0.0001, options.startAt);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peak), options.startAt + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, options.startAt + options.duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);

    const maxStartOffset = Math.max(0, this.noiseBuffer.duration - options.duration - 0.05);
    const offset = Math.random() * maxStartOffset;
    src.start(options.startAt, offset, options.duration + 0.02);
    return src;
  }

  private playToggleConfirm(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.075);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.09, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Safe no-op
    }
  }

  /** Subtle parchment/wood hover tick with cooldown throttling. */
  public playHoverTick(): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastHoverAt < HOVER_THROTTLE_MS) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now,
        duration: 0.026,
        filterType: 'bandpass',
        freqStart: randomizePitch(1750, 0.14),
        q: 2.2,
        peakGain: 0.075,
        attack: 0.003,
      });

      const tap = ctx.createOscillator();
      const env = ctx.createGain();
      tap.type = 'sine';
      const base = randomizePitch(390, 0.08);
      tap.frequency.setValueAtTime(base, now);
      tap.frequency.exponentialRampToValueAtTime(base * 0.55, now + 0.024);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.04, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      tap.connect(env);
      env.connect(this.masterGain);
      tap.start(now);
      tap.stop(now + 0.035);
    } catch {
      // Safe no-op
    }
  }

  /** Warm wood & parchment folio opening thud. */
  public playModalOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const body = ctx.createOscillator();
      const env = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(randomizePitch(148, 0.06), now);
      body.frequency.exponentialRampToValueAtTime(64, now + 0.13);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.16, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      body.connect(env);
      env.connect(this.masterGain);
      body.start(now);
      body.stop(now + 0.18);

      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now + 0.01,
        duration: 0.095,
        filterType: 'bandpass',
        freqStart: randomizePitch(820, 0.1),
        freqEnd: 1280,
        q: 1.0,
        peakGain: 0.065,
        attack: 0.018,
      });
    } catch {
      // Safe no-op
    }
  }

  /** Softer muted wood closing thud. */
  public playModalClose(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const body = ctx.createOscillator();
      const env = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(randomizePitch(112, 0.06), now);
      body.frequency.exponentialRampToValueAtTime(52, now + 0.11);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.12, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      body.connect(env);
      env.connect(this.masterGain);
      body.start(now);
      body.stop(now + 0.15);

      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now,
        duration: 0.06,
        filterType: 'lowpass',
        freqStart: randomizePitch(640, 0.1),
        q: 0.9,
        peakGain: 0.05,
        attack: 0.008,
      });
    } catch {
      // Safe no-op
    }
  }

  /** Warm brass/celesta chime for clue, secret passage, or inventory unlocks. */
  public playDiscoveryChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const baseNotes = [587.33, 739.99, 880.0]; // D5, F#5, A5 warm manor chord
      const detune = randomizePitch(1, 0.02);

      baseNotes.forEach((freq, idx) => {
        const start = now + idx * 0.095;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const env = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * detune, start);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * detune * 2, start);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.value = 0.22;

        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.14 - idx * 0.02, start + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

        osc.connect(env);
        overtone.connect(overtoneGain);
        overtoneGain.connect(env);
        env.connect(this.masterGain!);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 0.75);
        overtone.stop(start + 0.75);
      });
    } catch {
      // Safe no-op
    }
  }

  /** Gentle low-volume filtered breeze + warm fifth pad crossfade between wings. */
  public playRoomTransition(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const dur = 0.56;

      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now,
        duration: dur,
        filterType: 'bandpass',
        freqStart: 220,
        freqEnd: 540,
        q: 0.7,
        peakGain: 0.085,
        attack: dur * 0.42,
      });

      const padFreqs = [146.83, 220.0]; // Soft D3 + A3 fifth
      padFreqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(randomizePitch(f, 0.01), now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(380, now);
        filter.frequency.exponentialRampToValueAtTime(520, now + dur * 0.45);
        filter.frequency.exponentialRampToValueAtTime(240, now + dur);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.042, now + dur * 0.38);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.08);

        osc.connect(filter);
        filter.connect(env);
        env.connect(this.masterGain!);
        osc.start(now);
        osc.stop(now + dur + 0.12);
      });
    } catch {
      // Safe no-op
    }
  }

  /** Mechanical bakelite/brass typewriter key-clack with randomized pitch. */
  public playTypewriterKey(isSpace = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const strikeFreq = isSpace ? randomizePitch(1150, 0.1) : randomizePitch(2450, 0.14);

      // Crisp mechanical strike transient
      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now,
        duration: isSpace ? 0.032 : 0.024,
        filterType: 'bandpass',
        freqStart: strikeFreq,
        q: isSpace ? 1.5 : 2.4,
        peakGain: isSpace ? 0.11 : 0.16,
        attack: 0.002,
      });

      // Woody key-cap thud / snap
      const body = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();
      body.type = 'triangle';
      const baseBody = isSpace ? randomizePitch(220, 0.08) : randomizePitch(390, 0.13);
      body.frequency.setValueAtTime(baseBody, now);
      body.frequency.exponentialRampToValueAtTime(baseBody * 0.34, now + 0.036);

      filter.type = 'lowpass';
      filter.frequency.value = isSpace ? 760 : 1650;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(isSpace ? 0.11 : 0.14, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      body.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);
      body.start(now);
      body.stop(now + 0.05);
    } catch {
      // Safe no-op
    }
  }

  /** Metallic brass ratchet detent tick for Enigma rotor wheels. */
  public playRotorTick(pitchScale = 1, startOffsetSec = 0, trackForCancel = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const start = ctx.currentTime + Math.max(0, startOffsetSec);
      const clickFreq = randomizePitch(1680 * pitchScale, 0.09);

      const noiseNode = this.playFilteredNoise(ctx, this.masterGain, {
        startAt: start,
        duration: 0.022,
        filterType: 'bandpass',
        freqStart: clickFreq,
        q: 3.1,
        peakGain: 0.13,
        attack: 0.0015,
      });

      const ping = ctx.createOscillator();
      const env = ctx.createGain();
      ping.type = 'triangle';
      const toneFreq = randomizePitch(920 * pitchScale, 0.06);
      ping.frequency.setValueAtTime(toneFreq, start);
      ping.frequency.exponentialRampToValueAtTime(toneFreq * 0.62, start + 0.032);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.075, start + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.038);

      ping.connect(env);
      env.connect(this.masterGain);
      ping.start(start);
      ping.stop(start + 0.044);

      if (trackForCancel) {
        this.activeSpinNodes.push(ping);
        if (noiseNode) this.activeSpinNoise.push(noiseNode);
      }
    } catch {
      // Safe no-op
    }
  }

  /** Decelerating ratchet-tick sequence matching Rotor I & II spinning into alignment. */
  public playRotorSpinSequence(steps = 12): void {
    this.cancelRotorSpin();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const offsets = computeDeceleratingTickOffsets(steps, 0.052, 0.155);
    offsets.forEach((offset, idx) => {
      const progress = offsets.length <= 1 ? 1 : idx / (offsets.length - 1);
      const scale = 1.14 - progress * 0.24;
      this.playRotorTick(scale, offset, true);
    });

    // Final heavier brass detent lock when wheels settle
    const finalOffset = (offsets[offsets.length - 1] ?? 0) + 0.095;
    this.playRotorTick(0.72, finalOffset, true);
  }

  public cancelRotorSpin(): void {
    for (const node of this.activeSpinNodes) {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
    }
    for (const src of this.activeSpinNoise) {
      try {
        src.stop();
      } catch {
        // Already stopped
      }
    }
    this.activeSpinNodes = [];
    this.activeSpinNoise = [];
  }

  /** Slightly heavier iron-and-brass tumbler tick for the Hidden Wall Safe dials. */
  public playSafeDialTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const env = ctx.createGain();
      thud.type = 'triangle';
      const base = randomizePitch(190, 0.07);
      thud.frequency.setValueAtTime(base, now);
      thud.frequency.exponentialRampToValueAtTime(base * 0.45, now + 0.042);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.14, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      thud.connect(env);
      env.connect(this.masterGain);
      thud.start(now);
      thud.stop(now + 0.06);

      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now,
        duration: 0.025,
        filterType: 'bandpass',
        freqStart: randomizePitch(1280, 0.1),
        q: 2.8,
        peakGain: 0.12,
        attack: 0.002,
      });
    } catch {
      // Safe no-op
    }
  }

  /** Heavy bolt slide + warm resonant chime when cracking the Hidden Safe. */
  public playSafeUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    try {
      const now = ctx.currentTime;
      this.playFilteredNoise(ctx, this.masterGain, {
        startAt: now,
        duration: 0.22,
        filterType: 'bandpass',
        freqStart: 420,
        freqEnd: 240,
        q: 1.6,
        peakGain: 0.15,
        attack: 0.02,
      });
      this.playDiscoveryChime();
    } catch {
      // Safe no-op
    }
  }
}

export const soundEngine = new ManorSoundEngine();
