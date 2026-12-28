/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export interface GameEventMap {
  COIN: { x: number; y: number; value: number };
  FUEL: { x: number; y: number };
  FLIP: { dir: 'BACKFLIP' | 'FRONTFLIP'; count: number; reward: number };
  AIR: { duration: number; reward: number };
  WHEELIE: { duration: number; reward: number };
  NECK_SNAP: { x: number; y: number };
  OUT_OF_FUEL: void;
  LANDING_BOOST: void;
  JUMP_SHOCK: void;
  ZONE_ENTER: { name: string };
  OVERDRIVE_RUN_MAX: void;
  OVERDRIVE_BEYOND: { expiresAt: number };
  OVERDRIVE_CANCEL: void;
  ROLLCAGE_BREAK: void;
  SPOILER_BREAK: void;
  MILESTONE: { dist: number; coins: number };
  PERFECT_START: void;
}

type Fn<T> = (payload: T) => void;

export class EventBus {
  private map = new Map<keyof GameEventMap, Set<Fn<never>>>();

  on<K extends keyof GameEventMap>(ev: K, fn: Fn<GameEventMap[K]>): () => void {
    let set = this.map.get(ev);
    if (!set) { set = new Set(); this.map.set(ev, set); }
    set.add(fn as Fn<never>);
    return () => set?.delete(fn as Fn<never>);
  }

  emit<K extends keyof GameEventMap>(ev: K, payload: GameEventMap[K]): void {
    const set = this.map.get(ev);
    if (!set) return;
    for (const fn of set) (fn as Fn<GameEventMap[K]>)(payload);
  }

  clear(): void { this.map.clear(); }
}
