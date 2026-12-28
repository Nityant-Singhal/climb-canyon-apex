/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export class PerformanceMonitor {
  private samples: number[] = [];
  particleScale = 1.0;

  record(rawDt: number): void {
    if (rawDt <= 0 || rawDt > 0.25) return;
    this.samples.push(rawDt);
    if (this.samples.length > 60) this.samples.shift();
    if (this.fps < 42) this.particleScale = 0.5;
    else if (this.fps > 54) this.particleScale = 1.0;
  }

  get fps(): number {
    if (this.samples.length === 0) return 60;
    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    return avg > 0 ? Math.round(1 / avg) : 60;
  }
}
