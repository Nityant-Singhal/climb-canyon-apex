/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { MacroArchetype } from '../types/WorldTypes';
import { E_F, mulberry32, PHI, PI_F, simplex1D, SQRT2 } from '../core/PRNG';
import { smoothstep } from '../core/MathUtils';

const ALL_MACROS: MacroArchetype[] = [
  'ROLLING_VALLEY', 'STEPPED_TERRACES', 'STEEP_ALPINE_CLIMB', 'DEEP_CHASM_JUMP',
  'RHYTHMIC_WHOOPS', 'SUBTERRANEAN_CAVE', 'BRIDGE_RAVINE', 'WATER_BASIN_DIP',
];

export class TerrainGenerator {
  private s0: number;
  private s1: number;
  private s2: number;
  private s3: number;
  private macroSpans: Array<{ arch: MacroArchetype; startX: number; endX: number }> = [];
  private bag: MacroArchetype[] = [];
  private lastArch: MacroArchetype | null = null;
  private rng: () => number;

  constructor(seed = 2026) {
    this.rng = mulberry32(seed);
    this.s0 = Math.floor(this.rng() * 10000);
    this.s1 = Math.floor(this.rng() * 10000);
    this.s2 = Math.floor(this.rng() * 10000);
    this.s3 = Math.floor(this.rng() * 10000);
    this.ensureMacro(4000);
  }

  private drawArch(): MacroArchetype {
    if (this.bag.length === 0) {
      this.bag = [...ALL_MACROS];
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
      if (this.lastArch && this.bag[this.bag.length - 1] === this.lastArch) {
        [this.bag[0], this.bag[this.bag.length - 1]] = [this.bag[this.bag.length - 1], this.bag[0]];
      }
    }
    const next = this.bag.pop()!;
    this.lastArch = next;
    return next;
  }

  private ensureMacro(x: number): void {
    while (this.macroSpans.length === 0 || this.macroSpans[this.macroSpans.length - 1].endX < x) {
      const startX = this.macroSpans.length === 0 ? 40 : this.macroSpans[this.macroSpans.length - 1].endX;
      const len = 220 + this.rng() * 200;
      const arch = this.macroSpans.length === 0 ? 'ROLLING_VALLEY' : this.drawArch();
      this.macroSpans.push({ arch, startX, endX: startX + len });
    }
  }

  getMacroAt(x: number): MacroArchetype {
    if (x < 40) return 'ROLLING_VALLEY';
    this.ensureMacro(x + 200);
    for (const s of this.macroSpans) {
      if (x >= s.startX && x < s.endX) return s.arch;
    }
    return 'ROLLING_VALLEY';
  }

  /**
   * Irrational-frequency domain-warped non-periodic heightfield (Chapter 8.1).
   */
  sampleHeight(x: number): number {
    // Flat smooth starting pad for clean spawns & Cup countdowns
    if (x <= 18) return 0;
    const rampIn = smoothstep((x - 18) / 42);

    const diffScale = 1 + Math.min(1.65, x / 5500);
    const u = x + 22.0 * simplex1D(0.0037 * x, this.s0);

    let y =
      2.6 * diffScale * simplex1D(0.0173 * u, this.s0) +
      1.45 * diffScale * simplex1D(0.0173 * PHI * u, this.s1) +
      0.72 * diffScale * simplex1D(0.0173 * PI_F * u, this.s2) +
      0.34 * simplex1D(0.0173 * E_F * SQRT2 * u, this.s3);

    const macro = this.getMacroAt(x);
    if (macro === 'RHYTHMIC_WHOOPS') {
      y += Math.sin(u * 0.14) * 1.45;
    } else if (macro === 'STEEP_ALPINE_CLIMB') {
      y += Math.sin(u * 0.032) * 3.8 + 0.035 * (x % 180);
    } else if (macro === 'WATER_BASIN_DIP') {
      y -= 2.2 * Math.max(0, Math.sin(u * 0.045));
    } else if (macro === 'STEPPED_TERRACES') {
      y = Math.round(y * 0.85) / 0.85 * 0.35 + y * 0.65;
    }

    return y * rampIn;
  }

  sampleSlopeRad(x: number): number {
    const h0 = this.sampleHeight(x - 1.25);
    const h1 = this.sampleHeight(x + 1.25);
    return Math.atan2(h1 - h0, 2.5);
  }

  sampleCeilingY(x: number): number | null {
    if (this.getMacroAt(x) !== 'SUBTERRANEAN_CAVE') return null;
    const base = this.sampleHeight(x);
    return base + 6.2 + simplex1D(0.03 * x, this.s2) * 1.4;
  }
}
