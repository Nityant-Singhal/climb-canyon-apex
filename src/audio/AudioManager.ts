/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { EngineKind } from '../types/VehicleTypes';
import { EngineAudio } from './EngineAudio';
import { SfxAudio } from './SfxAudio';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engine: EngineAudio | null = null;
  sfx: SfxAudio | null = null;
  sfxVol = 0.85;
  engineVol = 0.72;

  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);
      this.engine = new EngineAudio(this.ctx, this.master);
      this.sfx = new SfxAudio(this.ctx, this.master);
    } catch { /* ignore */ }
  }

  updateEngine(active: boolean, kind: EngineKind, rpmNorm: number, load: boolean, boost: number): void {
    this.engine?.update(active, kind, rpmNorm, load, boost, this.engineVol);
  }

  dispose(): void {
    try { void this.ctx?.close(); } catch { /* ignore */ }
    this.ctx = null;
  }
}
