/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { EngineKind } from '../types/VehicleTypes';

export class EngineAudio {
  private osc1: OscillatorNode;
  private osc2: OscillatorNode;
  private whine: OscillatorNode;
  private filter: BiquadFilterNode;
  private gain: GainNode;
  private whineGain: GainNode;

  constructor(private readonly ctx: AudioContext, dest: AudioNode) {
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 420;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.whineGain = ctx.createGain();
    this.whineGain.gain.value = 0;

    this.osc1 = ctx.createOscillator();
    this.osc2 = ctx.createOscillator();
    this.whine = ctx.createOscillator();
    this.whine.type = 'sine';

    this.osc1.connect(this.gain);
    this.osc2.connect(this.gain);
    this.whine.connect(this.whineGain);
    this.gain.connect(this.filter);
    this.whineGain.connect(this.filter);
    this.filter.connect(dest);
    this.osc1.start();
    this.osc2.start();
    this.whine.start();
  }

  update(active: boolean, kind: EngineKind, rpmNorm: number, load: boolean, boost: number, vol: number): void {
    const now = this.ctx.currentTime;
    if (!active) {
      this.gain.gain.setTargetAtTime(0, now, 0.06);
      this.whineGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    let base = 55;
    let t1: OscillatorType = 'sawtooth';
    let t2: OscillatorType = 'triangle';
    if (kind === 'TWO_STROKE') { base = 88; t1 = 'square'; t2 = 'sawtooth'; }
    else if (kind === 'V8_MUSCLE') { base = 46; t1 = 'sawtooth'; t2 = 'sawtooth'; }
    else if (kind === 'TURBO_DIESEL') { base = 36; t1 = 'sawtooth'; t2 = 'triangle'; }
    else if (kind === 'FORMULA_V10') { base = 135; t1 = 'sawtooth'; t2 = 'square'; }
    else if (kind === 'ELECTRIC_JET') { base = 110; t1 = 'sine'; t2 = 'triangle'; }

    if (this.osc1.type !== t1) this.osc1.type = t1;
    if (this.osc2.type !== t2) this.osc2.type = t2;

    const f = base * (0.85 + rpmNorm * 2.4 + boost * 0.45);
    this.osc1.frequency.setTargetAtTime(f, now, 0.04);
    this.osc2.frequency.setTargetAtTime(kind === 'TURBO_DIESEL' ? f * 0.5 : f * 1.01, now, 0.04);
    this.whine.frequency.setTargetAtTime(750 + rpmNorm * 2200, now, 0.05);

    this.filter.frequency.setTargetAtTime(280 + rpmNorm * 1900 + (load ? 600 : 0), now, 0.05);
    this.gain.gain.setTargetAtTime(vol * 0.13 * (load ? 1.0 : 0.55), now, 0.05);
    this.whineGain.gain.setTargetAtTime(
      kind === 'TURBO_DIESEL' || kind === 'ELECTRIC_JET' || boost > 0.1 ? vol * (0.04 + boost * 0.06) : 0,
      now, 0.05
    );
  }
}
