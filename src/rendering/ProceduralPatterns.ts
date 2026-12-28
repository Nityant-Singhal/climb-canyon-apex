/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export function createGlowSprite(colorHex: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, colorHex);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}

export function createSoilPattern(ctx: CanvasRenderingContext2D, baseHex: string): CanvasPattern | null {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 65; i++) {
    g.fillRect((i * 37) % 128, (i * 73) % 128, 5 + (i % 6), 4 + (i % 5));
  }
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 40; i++) {
    g.fillRect((i * 53) % 128, (i * 29) % 128, 4, 3);
  }
  return ctx.createPattern(c, 'repeat');
}
