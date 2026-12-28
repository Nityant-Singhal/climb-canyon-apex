/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { TuningPartId } from './TuningPartTypes';
import type { UpgradeLevels } from './VehicleTypes';

export interface CustomTrackNode {
  x: number;
  y: number;
  surface: string;
}

export interface CustomTrackData {
  id: string;
  name: string;
  zoneId: string;
  nodes: CustomTrackNode[];
  fuelPositions: number[];
  coinArcs: number[];
  bridges: number[];
}

export interface PlayerProfile {
  schemaVersion: 1;
  coins: number;
  scrap: number;
  unlockedVehicles: string[];
  selectedVehicleId: string;
  selectedZoneId: string; // 'ALL' = Endless Odyssey 12-zone morph
  upgrades: Record<string, UpgradeLevels>;
  masteryXp: Record<string, number>;
  ownedParts: Record<string, Partial<Record<TuningPartId, { unlockedLv: number; activeLv: number }>>>;
  equippedParts: Record<string, (TuningPartId | null)[]>;
  paintByVehicle: Record<string, { body: string; accent: string; hat: string }>;
  bestDistances: Record<string, { normal: number; overdrive: number }>;
  cupMedals: Record<string, 'NONE' | 'BRONZE' | 'SILVER' | 'GOLD'>;
  customTracks: CustomTrackData[];
  hasSeenGuide: boolean;
  settings: {
    sfxVolume: number;
    engineVolume: number;
    highDpi: boolean;
    particles: 'HIGH' | 'MED' | 'LOW';
    chaosRivalCollisions: boolean;
  };
}
