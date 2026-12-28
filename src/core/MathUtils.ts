/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export const TAU = Math.PI * 2;
export function clamp(v: number, lo: number, hi: number): number { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
export function smoothstep(t: number): number { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); }
export function smoothDamp(cur: number, target: number, lambda: number, dt: number): number { return lerp(cur, target, 1 - Math.exp(-lambda * dt)); }
export function wrapAngle(a: number): number { let r = a % TAU; if (r > Math.PI) r -= TAU; if (r < -Math.PI) r += TAU; return r; }
export function degToRad(d: number): number { return (d * Math.PI) / 180; }
export function radToDeg(r: number): number { return (r * 180) / Math.PI; }

export function lerpHexColor(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = clamp(t, 0, 1);
  const r = Math.round(((pa >> 16) & 255) * (1 - c) + ((pb >> 16) & 255) * c);
  const g = Math.round(((pa >> 8) & 255) * (1 - c) + ((pb >> 8) & 255) * c);
  const bl = Math.round((pa & 255) * (1 - c) + (pb & 255) * c);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}
