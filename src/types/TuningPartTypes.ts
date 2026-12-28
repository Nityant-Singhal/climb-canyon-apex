/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export type PartRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export type TuningPartId =
  | 'magnet' | 'heavyweight' | 'wings' | 'rollcage' | 'air_control' | 'winter_tires'
  | 'start_boost' | 'wheelie_boost' | 'fume_boost' | 'flip_boost' | 'jump_shocks'
  | 'landing_boost' | 'overcharged_turbo' | 'afterburner' | 'spoiler'
  | 'thrusters' | 'fuel_boost' | 'coin_boost' | 'nitro';

export interface TuningPartDef {
  id: TuningPartId;
  name: string;
  rarity: PartRarity;
  maxLevel: number;
  shortDesc: string;
  beyondDesc: string;
  color: string;
}

export interface ActivePartInstance {
  id: TuningPartId;
  level: number;        // 1..maxLevel
  beyondMax: boolean;   // True under Triple-O 1-hr Overdrive (Lv MAX+1)
}
