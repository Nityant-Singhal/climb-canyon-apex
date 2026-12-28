/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export class CameraController {
  x = 0;
  y = 1.5;
  zoom = 1.0;
  shakeTimer = 0;
  shakeAmp = 0;

  addShake(amp: number, dur = 0.2): void {
    this.shakeAmp = Math.max(this.shakeAmp, amp);
    this.shakeTimer = Math.max(this.shakeTimer, dur);
  }

  reset(px: number, py: number): void {
    this.x = px + 3;
    this.y = py + 1.5;
    this.zoom = 1.0;
    this.shakeTimer = 0;
  }

  update(px: number, py: number, vx: number, groundY: number, dt: number): void {
    const lookAhead = Math.max(1.2, Math.min(4.8, vx * 0.2));
    const targetX = px + lookAhead;
    const targetY = py + 1.45;
    const alt = Math.max(0, py - groundY);
    const targetZoom = Math.max(0.56, Math.min(1.0, 1.0 - alt * 0.032 - Math.max(0, Math.abs(vx) - 16) * 0.009));

    const k = 1 - Math.exp(-7.5 * dt);
    this.x += (targetX - this.x) * k;
    this.y += (targetY - this.y) * (1 - Math.exp(-5.5 * dt));
    this.zoom += (targetZoom - this.zoom) * (1 - Math.exp(-4.0 * dt));

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
  }

  getShakeOffset(): { sx: number; sy: number } {
    if (this.shakeTimer <= 0) return { sx: 0, sy: 0 };
    const s = this.shakeAmp * Math.min(1, this.shakeTimer * 6);
    return { sx: (Math.random() - 0.5) * s, sy: (Math.random() - 0.5) * s };
  }
}
