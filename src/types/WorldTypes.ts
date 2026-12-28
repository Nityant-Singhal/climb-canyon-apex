/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export type SurfaceType = 'GRASS' | 'SAND' | 'MUD' | 'CONCRETE' | 'TARMAC' | 'ICE' | 'GRAVEL' | 'ASH' | 'STONE' | 'WATER' | 'LUNAR';

export type MacroArchetype =
  | 'ROLLING_VALLEY'
  | 'STEPPED_TERRACES'
  | 'STEEP_ALPINE_CLIMB'
  | 'DEEP_CHASM_JUMP'
  | 'RHYTHMIC_WHOOPS'
  | 'SUBTERRANEAN_CAVE'
  | 'BRIDGE_RAVINE'
  | 'WATER_BASIN_DIP';

export interface GeologicalZoneDef {
  id: string;
  name: string;
  surface: SurfaceType;
  friction: number;
  gravity: number;
  soilColor: string;
  crustColor: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  ridgeFar: string;
  ridgeMid: string;
  weather: 'NONE' | 'DUST' | 'RAIN' | 'SNOW' | 'EMBERS' | 'PETALS' | 'STARS';
  accent: string;
}

export interface LandmarkInstance {
  id: string;
  templateId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tilt: number;
  accent: string;
  playable: boolean;
}

export interface PickupEntity {
  id: number;
  x: number;
  y: number;
  baseY: number;
  kind: 'COIN' | 'FUEL';
  value: number;
  collected: boolean;
}
