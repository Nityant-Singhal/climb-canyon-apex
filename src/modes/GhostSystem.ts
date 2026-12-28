/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { GhostSample } from '../types/ModeTypes';

const DB_NAME = 'cca_ghosts_v1';
const STORE = 'ghosts';
const INTERVAL = 1 / 20; // 20 Hz quantized Int16 (12 bytes/frame)

export class GhostSystem {
  private buf: number[] = [];
  private acc = 0;

  reset(): void { this.buf = []; this.acc = 0; }

  sample(x: number, y: number, angle: number, boostFlags: number, dt: number): void {
    this.acc += dt;
    if (this.acc < INTERVAL) return;
    this.acc -= INTERVAL;
    this.buf.push(
      Math.round(x * 20), Math.round(y * 20), Math.round(angle * 4000),
      0, 0, boostFlags
    );
  }

  exportPacked(): Int16Array { return new Int16Array(this.buf); }

  static interpolate(packed: Int16Array | null, timeSec: number): GhostSample | null {
    if (!packed || packed.length < 12) return null;
    const total = Math.floor(packed.length / 6);
    const f = timeSec * 20;
    const i0 = Math.min(total - 1, Math.floor(f));
    const i1 = Math.min(total - 1, i0 + 1);
    const t = f - Math.floor(f);
    const a = i0 * 6, b = i1 * 6;
    const l = (u: number, v: number) => u + (v - u) * t;
    return {
      x: l(packed[a], packed[b]) / 20,
      y: l(packed[a + 1], packed[b + 1]) / 20,
      angle: l(packed[a + 2], packed[b + 2]) / 4000,
      boostFlags: packed[a + 5],
    };
  }
}

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') { resolve(null); return; }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export async function saveGhost(key: string, data: Int16Array): Promise<void> {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(data.buffer, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function loadGhost(key: string): Promise<Int16Array | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result instanceof ArrayBuffer ? new Int16Array(req.result) : null);
    req.onerror = () => resolve(null);
  });
}
