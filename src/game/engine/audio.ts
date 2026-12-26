/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Procedural Web Audio synthesizer — zero external audio files.
 * Provides crisp pitch-varied foley for break, place, step, jump, land,
 * splash, swim, bounce, teleport, checkpoint, hurt, and UI click.
 */

export class SoundEngine {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.08,
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private playNoiseBurst(dur: number, filterFreq: number, gainVal = 0.06): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  private materialPitch(mat = 'stone'): number {
    switch (mat) {
      case 'grass': return 0.92;
      case 'wood': return 0.78;
      case 'sand':
      case 'dirt': return 0.65;
      case 'glass':
      case 'crystal': return 1.55;
      case 'metal': return 1.25;
      case 'water': return 0.85;
      default: return 1.0;
    }
  }

  playBreak(mat = 'stone'): void {
    const p = this.materialPitch(mat) * (0.92 + Math.random() * 0.16);
    if (mat === 'glass' || mat === 'crystal') {
      this.playTone(980 * p, 420 * p, 0.12, 'sine', 0.08);
      this.playNoiseBurst(0.09, 3200, 0.05);
    } else {
      this.playNoiseBurst(0.09, 950 * p, 0.08);
      this.playTone(170 * p, 70 * p, 0.09, 'square', 0.035);
    }
  }

  playPlace(mat = 'stone'): void {
    const p = this.materialPitch(mat) * (0.92 + Math.random() * 0.16);
    this.playTone(210 * p, 140 * p, 0.07, 'triangle', 0.075);
    this.playNoiseBurst(0.05, 1100 * p, 0.045);
  }

  playStep(mat = 'grass'): void {
    const p = this.materialPitch(mat) * (0.88 + Math.random() * 0.24);
    this.playNoiseBurst(0.045, 700 * p, 0.025);
  }

  playJump(): void {
    this.playTone(185, 320, 0.11, 'sine', 0.05);
  }

  playLand(): void {
    this.playNoiseBurst(0.06, 480, 0.055);
  }

  playSplash(): void {
    this.playNoiseBurst(0.22, 1400, 0.075);
    this.playTone(260, 110, 0.18, 'sine', 0.04);
  }

  playBounce(): void {
    this.playTone(180, 560, 0.2, 'triangle', 0.09);
  }

  playTeleport(): void {
    this.playTone(320, 880, 0.22, 'sine', 0.07);
    this.playTone(640, 240, 0.25, 'triangle', 0.04);
  }

  playClick(): void {
    this.playTone(540, 460, 0.04, 'triangle', 0.035);
  }

  playHurt(): void {
    this.playTone(190, 75, 0.16, 'sawtooth', 0.07);
  }
}
