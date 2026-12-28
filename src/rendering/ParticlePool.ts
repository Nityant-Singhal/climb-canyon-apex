/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

const MAX_P = 320;

interface PSlot {
  active: boolean;
  x: number; y: number; vx: number; vy: number;
  size: number; life: number; maxLife: number; color: string;
}

export class ParticlePool {
  private pool: PSlot[] = [];
  private cursor = 0;

  constructor() {
    for (let i = 0; i < MAX_P; i++) {
      this.pool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, size: 3, life: 0, maxLife: 1, color: '#fff' });
    }
  }

  emit(x: number, y: number, color: string, count = 4, speed = 4, size = 4): void {
    for (let i = 0; i < count; i++) {
      const p = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % MAX_P;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = (Math.random() - 0.5) * speed * 2;
      p.vy = Math.random() * speed * 1.4;
      p.size = size * (0.7 + Math.random() * 0.6);
      p.life = 0.45 + Math.random() * 0.35;
      p.maxLife = p.life;
      p.color = color;
    }
  }

  update(dt: number): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 9.5 * dt;
    }
  }

  render(ctx: CanvasRenderingContext2D, toScreenX: (wx: number) => number, toScreenY: (wy: number) => number): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      const t = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(toScreenX(p.x), toScreenY(p.y), Math.max(1.2, p.size * (0.45 + 0.55 * t)), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
