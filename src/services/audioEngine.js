import { surpriseConfig } from '../config/surpriseConfig';

/**
 * Hybrid Audio Engine for The Golden Journey
 * -----------------------------------------------------------------------------
 * - Synthesizes warm, luxury sounds via Web Audio API out of the box (no broken
 *   MP3 links or external CDN failures).
 * - If `surpriseConfig.audio.useCustomFiles` is true, attempts to play matching
 *   files from `/audio/*.mp3` and smoothly falls back to synth if missing.
 * - Strictly respects browser autoplay restrictions by unlocking on first gesture.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = Boolean(surpriseConfig.audio?.defaultMuted);
    this.bgMusicActive = false;
    this.bgLoopTimer = null;
    this.bgMasterGain = null;
    this.bgReverbInput = null;
    this.bgCustomAudio = null;
    this.lastScratchAt = 0;
    this.noiseBuffer = null;
    this.customAudioCache = new Map();
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const state = { muted: this.muted, bgMusicActive: this.bgMusicActive };
    this.listeners.forEach((fn) => fn(state));
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.4);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft pink-ish noise
        data[i] = (lastOut + 0.06 * white) / 1.06;
        lastOut = data[i];
        data[i] *= 2.4;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  unlock() {
    this.ensureContext();
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    if (this.muted) {
      this.pauseBgMusicInternal();
    } else if (this.bgMusicActive) {
      this.startBgMusicInternal();
    }
    this.emit();
  }

  toggleMute() {
    this.unlock();
    this.setMuted(!this.muted);
  }

  toggleBgMusic() {
    this.unlock();
    if (this.bgMusicActive) {
      this.bgMusicActive = false;
      this.pauseBgMusicInternal();
    } else {
      this.bgMusicActive = true;
      if (this.muted) this.muted = false;
      this.startBgMusicInternal();
    }
    this.emit();
  }

  tryPlayCustom(key, volume = 0.5) {
    if (!surpriseConfig.audio?.useCustomFiles) return false;
    const src = surpriseConfig.audio?.paths?.[key];
    if (!src) return false;
    try {
      let el = this.customAudioCache.get(key);
      if (!el) {
        el = new Audio(src);
        this.customAudioCache.set(key, el);
      }
      el.currentTime = 0;
      el.volume = volume;
      el.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  /** Soft felt-key / music-box tick synchronized with typewriter characters */
  playTypeTick() {
    if (this.muted) return;
    if (this.tryPlayCustom('typing', 0.22)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 760 + Math.random() * 160;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.62, now + 0.032);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.048);
  }

  /** Crystalline ascending golden sparkle chime */
  playSparkle(pitchScale = 1) {
    if (this.muted) return;
    if (this.tryPlayCustom('sparkle', 0.45)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98].map((n) => n * pitchScale);
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.62);
    });
  }

  /** Warm triumphant romantic chord */
  playSuccessChord() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9
    chord.forEach((freq, i) => {
      const start = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.5);
    });
  }

  /** Crisp iPhone-inspired soft tactile click for keypad digit taps */
  playKeypadTap() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Ultra-short warm micro-body click
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    const base = 1120 + Math.random() * 60;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.052, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);

    // Subtle glass-tap transient
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3400, now);
      filter.Q.setValueAtTime(1.8, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.exponentialRampToValueAtTime(0.028, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now, Math.random() * 0.5, 0.016);
    }
  }

  /** Slightly deeper, softer tactile click for keypad backspace */
  playKeypadBackspace() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.026);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.0025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /** Subtle disappointed low thud on wrong password */
  playError() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.085, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Metallic scratch burst modulated by pointer velocity */
  playScratch(intensity = 0.6) {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScratchAt < 48) return;
    this.lastScratchAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200 + Math.random() * 1400, now);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    const peak = Math.min(0.11, 0.025 + intensity * 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    const offset = Math.random() * 0.8;
    source.start(now, offset, 0.085);
  }

  /** Rocket launch whoosh with customizable pitch signature */
  playRocketLaunch(pitchOffset = 0) {
    if (this.muted) return;
    if (this.tryPlayCustom('rocket', 0.5)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    // Air rush
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340 + pitchOffset * 0.4, now);
    filter.frequency.exponentialRampToValueAtTime(2100 + pitchOffset * 1.2, now + 0.72);
    filter.Q.setValueAtTime(1.4, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.14);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now, 0, 0.9);

    // Subtle rising whistle
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 + pitchOffset, now);
    osc.frequency.exponentialRampToValueAtTime(1280 + pitchOffset * 1.4, now + 0.7);
    oGain.gain.setValueAtTime(0.0001, now);
    oGain.gain.exponentialRampToValueAtTime(0.025, now + 0.12);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  /** Warm firework boom + shimmering crackle */
  playFireworkBurst(pitchOffset = 0) {
    if (this.muted) return;
    if (this.tryPlayCustom('firework', 0.52)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    // Deep muffled boom
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.42);
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);

    // Shimmer burst noise
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(900 + Math.max(0, pitchOffset), now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.exponentialRampToValueAtTime(0.085, now + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now, 0.1, 1.0);

    // Delicate trailing sparkle pops
    for (let i = 0; i < 4; i++) {
      const t = now + 0.16 + i * 0.11 + Math.random() * 0.06;
      const pop = ctx.createOscillator();
      const pGain = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(1100 + pitchOffset + Math.random() * 900, t);
      pGain.gain.setValueAtTime(0.0001, t);
      pGain.gain.exponentialRampToValueAtTime(0.026, t + 0.008);
      pGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      pop.connect(pGain);
      pGain.connect(ctx.destination);
      pop.start(t);
      pop.stop(t + 0.25);
    }
  }

  /** Build warm felt-piano bus with gentle lowpass room ambience */
  ensurePianoBus(ctx) {
    if (this.bgMasterGain && this.bgReverbInput) return this.bgReverbInput;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // Subtle soft damped delay network for intimate room reverb
    const input = ctx.createGain();
    input.gain.setValueAtTime(1, ctx.currentTime);
    input.connect(master);

    const delayA = ctx.createDelay(1.0);
    delayA.delayTime.setValueAtTime(0.32, ctx.currentTime);
    const delayB = ctx.createDelay(1.0);
    delayB.delayTime.setValueAtTime(0.49, ctx.currentTime);

    const dampA = ctx.createBiquadFilter();
    dampA.type = 'lowpass';
    dampA.frequency.setValueAtTime(1450, ctx.currentTime);
    const dampB = ctx.createBiquadFilter();
    dampB.type = 'lowpass';
    dampB.frequency.setValueAtTime(1180, ctx.currentTime);

    const fbA = ctx.createGain();
    fbA.gain.setValueAtTime(0.34, ctx.currentTime);
    const fbB = ctx.createGain();
    fbB.gain.setValueAtTime(0.3, ctx.currentTime);

    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.38, ctx.currentTime);

    input.connect(delayA);
    delayA.connect(dampA);
    dampA.connect(fbA);
    fbA.connect(delayB);

    input.connect(delayB);
    delayB.connect(dampB);
    dampB.connect(fbB);
    fbB.connect(delayA);

    dampA.connect(wet);
    dampB.connect(wet);
    wet.connect(master);

    this.bgMasterGain = master;
    this.bgReverbInput = input;
    return input;
  }

  /** Play one soft, warm upright felt-piano note */
  playFeltPianoNote(ctx, dest, freq, startTime, duration = 2.6, velocity = 0.055) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const brightness = 760 + Math.min(1800, freq * 2.15) * (0.65 + velocity * 3.5);
    filter.frequency.setValueAtTime(brightness, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, brightness * 0.48), startTime + duration * 0.72);
    filter.Q.setValueAtTime(0.55, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(velocity, startTime + 0.022);
    env.gain.exponentialRampToValueAtTime(velocity * 0.56, startTime + 0.24);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    // Warm fundamental body
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Subtle detuned sine shimmer (acoustic piano unison string warmth)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.0018, startTime);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.45, startTime);

    // Gentle decaying 2nd harmonic
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2, startTime);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.0001, startTime);
    g3.gain.exponentialRampToValueAtTime(0.18, startTime + 0.015);
    g3.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.42);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);
    filter.connect(env);
    env.connect(dest);

    const stopAt = startTime + duration + 0.08;
    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  /** Romantic felt-piano ballad background music */
  startBgMusicInternal() {
    this.pauseBgMusicInternal();
    if (surpriseConfig.audio?.useCustomFiles && surpriseConfig.audio?.paths?.bgMusic) {
      if (!this.bgCustomAudio) {
        this.bgCustomAudio = new Audio(surpriseConfig.audio.paths.bgMusic);
        this.bgCustomAudio.loop = true;
        this.bgCustomAudio.volume = 0.28;
      }
      this.bgCustomAudio.play().catch(() => this.startSynthBgLoop());
      return;
    }
    this.startSynthBgLoop();
  }

  startSynthBgLoop() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bus = this.ensurePianoBus(ctx);
    this.bgMasterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.bgMasterGain.gain.setTargetAtTime(1, ctx.currentTime, 0.28);

    // 8-bar romantic ballad in F Major (~68 BPM, 1 beat = 0.88s, 1 bar = 3.52s)
    const beat = 0.88;
    const barMs = beat * 4 * 1000;

    // Each bar has soft left-hand broken chord (lh) + emotional right-hand melody (rh)
    const bars = [
      // Bar 1: Fmaj7 — tender opening
      {
        lh: [[0, 174.61, 3.2], [0.5, 220.0, 2.7], [1.0, 261.63, 2.5], [2.0, 329.63, 2.0]],
        rh: [[0.0, 440.0, 2.2, 0.056], [1.5, 523.25, 1.5, 0.05], [2.5, 440.0, 1.6, 0.046]],
      },
      // Bar 2: C/E — warm descending bass
      {
        lh: [[0, 164.81, 3.2], [0.5, 196.0, 2.7], [1.0, 261.63, 2.5], [2.0, 329.63, 2.0]],
        rh: [[0.0, 392.0, 2.3, 0.054], [2.0, 440.0, 1.1, 0.048], [3.0, 392.0, 1.2, 0.042]],
      },
      // Bar 3: Dm7 — gentle longing
      {
        lh: [[0, 146.83, 3.2], [0.5, 220.0, 2.7], [1.0, 261.63, 2.5], [2.0, 349.23, 2.0]],
        rh: [[0.0, 523.25, 2.0, 0.058], [1.5, 587.33, 1.4, 0.056], [2.5, 523.25, 1.6, 0.05]],
      },
      // Bar 4: Bbmaj7 — heartfelt swell
      {
        lh: [[0, 116.54, 3.2], [0.5, 174.61, 2.7], [1.0, 220.0, 2.5], [2.0, 293.66, 2.0]],
        rh: [[0.0, 440.0, 2.6, 0.054], [2.5, 392.0, 1.1, 0.046], [3.25, 349.23, 1.2, 0.044]],
      },
      // Bar 5: Gm7 — intimate softness
      {
        lh: [[0, 196.0, 3.2], [0.5, 233.08, 2.7], [1.0, 293.66, 2.5], [2.0, 349.23, 2.0]],
        rh: [[0.0, 466.16, 2.0, 0.054], [1.5, 440.0, 1.4, 0.05], [2.5, 392.0, 1.6, 0.048]],
      },
      // Bar 6: F/A — warm sigh
      {
        lh: [[0, 110.0, 3.2], [0.5, 174.61, 2.7], [1.0, 261.63, 2.5], [2.0, 349.23, 2.0]],
        rh: [[0.0, 440.0, 1.9, 0.054], [1.5, 523.25, 1.6, 0.056], [3.0, 587.33, 1.3, 0.052]],
      },
      // Bar 7: Bbadd9 — hopeful rise
      {
        lh: [[0, 116.54, 3.2], [0.5, 174.61, 2.7], [1.0, 233.08, 2.5], [2.0, 261.63, 2.0]],
        rh: [[0.0, 659.25, 2.1, 0.058], [1.5, 587.33, 1.4, 0.054], [2.5, 523.25, 1.6, 0.05]],
      },
      // Bar 8: Csus4 → C — romantic resolve back home
      {
        lh: [[0, 130.81, 3.2], [0.5, 196.0, 2.7], [1.0, 261.63, 2.5], [2.0, 329.63, 2.2]],
        rh: [[0.0, 466.16, 1.8, 0.052], [1.8, 440.0, 1.1, 0.048], [2.8, 392.0, 1.8, 0.044]],
      },
    ];

    let barIndex = 0;

    const scheduleBar = () => {
      if (this.muted || !this.bgMusicActive) return;
      const activeCtx = this.ensureContext();
      if (!activeCtx) return;

      const bar = bars[barIndex % bars.length];
      barIndex += 1;
      const baseTime = activeCtx.currentTime + 0.04;

      // Left-hand warm arpeggio
      for (const [offset, freq, dur] of bar.lh) {
        const vel = offset === 0 ? 0.044 : 0.031;
        this.playFeltPianoNote(activeCtx, bus, freq, baseTime + offset * beat, dur, vel);
      }
      // Right-hand expressive singing melody (slightly softer touch variation)
      for (const [offset, freq, dur, vel] of bar.rh) {
        this.playFeltPianoNote(activeCtx, bus, freq, baseTime + offset * beat, dur, vel);
      }
    };

    scheduleBar();
    this.bgLoopTimer = setInterval(scheduleBar, barMs);
  }

  pauseBgMusicInternal() {
    if (this.bgLoopTimer) {
      clearInterval(this.bgLoopTimer);
      this.bgLoopTimer = null;
    }
    if (this.bgMasterGain && this.ctx) {
      this.bgMasterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bgMasterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
    }
    if (this.bgCustomAudio) {
      this.bgCustomAudio.pause();
    }
  }
}

export const audioEngine = new AudioEngine();
