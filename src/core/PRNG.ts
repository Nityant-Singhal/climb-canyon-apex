/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export const PHI = 1.6180339887;
export const PI_F = 3.1415926535;
export const E_F = 2.7182818284;
export const SQRT2 = 1.4142135623;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashInt(n: number, seed = 0): number {
  let x = (Math.floor(n) ^ (seed * 374761393)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** Smooth continuous 1D gradient/value noise in [-1, 1] */
export function simplex1D(x: number, seed = 0): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hashInt(i, seed) * 2 - 1;
  const b = hashInt(i + 1, seed) * 2 - 1;
  return a + (b - a) * u;
}
