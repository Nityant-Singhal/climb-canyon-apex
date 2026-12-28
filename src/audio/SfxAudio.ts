/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export class SfxAudio {
  private coinPitchIdx = 0;
  private lastCoinMs = 0;
  private readonly pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  constructor(private readonly ctx: AudioContext, private readonly dest: AudioNode) {}

  private tone(f0: number, f1: number, dur: number, type: OscillatorType, gainVal: number): void {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.dest);
    osc.start(now);
    osc.stop(now + dur);
  }

  playCoin(vol: number): void {
    const now = performance.now();
    if (now - this.lastCoinMs > 600) this.coinPitchIdx = 0;
    this.lastCoinMs = now;
    const f = this.pentatonic[this.coinPitchIdx % this.pentatonic.length];
    this.coinPitchIdx = Math.min(this.pentatonic.length - 1, this.coinPitchIdx + 1);
    this.tone(f, f * 1.25, 0.11, 'sine', 0.16 * vol);
  }

  playFuel(vol: number): void {
    this.tone(420, 840, 0.18, 'triangle', 0.2 * vol);
    this.tone(630, 1050, 0.22, 'sine', 0.14 * vol);
  }

  playLowFuelBeep(vol: number): void { this.tone(880, 660, 0.08, 'square', 0.07 * vol); }
  playJumpShock(vol: number): void { this.tone(180, 480, 0.14, 'sawtooth', 0.18 * vol); }
  playBoost(vol: number): void { this.tone(240, 720, 0.22, 'sawtooth', 0.16 * vol); }
  playFlip(vol: number): void { this.tone(520, 1040, 0.22, 'triangle', 0.18 * vol); }
  playNeckSnap(vol: number): void {
    this.tone(180, 38, 0.28, 'square', 0.3 * vol);
    this.tone(360, 120, 0.45, 'sawtooth', 0.16 * vol);
  }
  playOverdriveChime(triple: boolean, vol: number): void {
    this.tone(261.6, 523.25, 0.38, 'triangle', 0.22 * vol);
    this.tone(392.0, 784.0, 0.44, 'sine', 0.18 * vol);
    if (triple) this.tone(523.25, 1046.5, 0.65, 'sawtooth', 0.18 * vol);
  }
  playPerfectStart(vol: number): void { this.tone(587.3, 1174.6, 0.28, 'triangle', 0.22 * vol); }
}
