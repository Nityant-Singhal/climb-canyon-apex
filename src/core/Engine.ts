/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export const FIXED_DT = 1 / 60;

export class Engine {
  private rafId: number | null = null;
  private lastMs = 0;
  private accumulator = 0;
  private running = false;

  constructor(
    private readonly onFixed: (dt: number) => void,
    private readonly onRender: (alpha: number, rawDt: number) => void
  ) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastMs = performance.now();
    this.tick(this.lastMs);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  }

  private tick = (nowMs: number): void => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.tick);
    const rawDt = Math.min(0.05, Math.max(0, (nowMs - this.lastMs) / 1000));
    this.lastMs = nowMs;
    this.accumulator += rawDt;

    let steps = 0;
    while (this.accumulator >= FIXED_DT && steps < 3) {
      this.onFixed(FIXED_DT);
      this.accumulator -= FIXED_DT;
      steps += 1;
    }
    if (steps === 3) this.accumulator = 0;

    this.onRender(this.accumulator / FIXED_DT, rawDt);
  };
}
