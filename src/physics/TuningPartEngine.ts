/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { ActivePartInstance, TuningPartDef, TuningPartId } from '../types/TuningPartTypes';
import { lerp } from '../core/MathUtils';
import { COMMON_PARTS } from './parts/CommonParts';
import { RARE_PARTS } from './parts/RareParts';
import { EPIC_PARTS } from './parts/EpicParts';
import { LEGENDARY_PARTS } from './parts/LegendaryParts';

export const ALL_TUNING_PARTS: TuningPartDef[] = [
  ...COMMON_PARTS,
  ...RARE_PARTS,
  ...EPIC_PARTS,
  ...LEGENDARY_PARTS,
];

export function getPartDef(id: TuningPartId): TuningPartDef {
  return ALL_TUNING_PARTS.find((p) => p.id === id) ?? ALL_TUNING_PARTS[0];
}

export function getPartUpgradeCost(def: TuningPartDef, curLv: number): number {
  if (curLv >= def.maxLevel) return 0;
  const base = def.rarity === 'COMMON' ? 2000 : def.rarity === 'RARE' ? 6000 : def.rarity === 'EPIC' ? 14000 : 28000;
  return Math.round(base * Math.pow(1.28, curLv - 1));
}

export interface PartComputedModifiers {
  magnetRadius: number;
  magnetPullMult: number;
  massBonusMult: number;
  wingLift: number;
  rollcageHp: number;
  airPitchMult: number;
  airAngVelCap: number;
  gripMult: number;
  iceSlipNeutralize: number;
  startBoostDur: number;
  startBoostAccel: number;
  wheelieTriggerS: number;
  wheelieAccel: number;
  wheelieCapBonus: number;
  fumeThresholdPct: number;
  fumeAccel: number;
  fumeCapBonus: number;
  flipBoostDur: number;
  flipBoostAccel: number;
  hasJumpShocks: boolean;
  jumpShockImpulse: number;
  jumpShockCooldown: number;
  hasLandingBoost: boolean;
  landingBoostDur: number;
  landingBoostAccel: number;
  hasOverchargedTurbo: boolean;
  turboChargeSec: number;
  turboDur: number;
  turboAccel: number;
  hasAfterburner: boolean;
  afterburnerAccel: number;
  afterburnerDrainMult: number;
  spoilerDownforceMult: number;
  spoilerHp: number;
  hasThrusters: boolean;
  thrusterForceMult: number;
  thrusterFuelPerSec: number;
  fuelBoostDur: number;
  fuelBoostAccel: number;
  coinBoostDur: number;
  coinBoostAccel: number;
  coinBoostMaxStack: number;
  hasNitro: boolean;
  nitroAccel: number;
  nitroCapBonus: number;
  nitroRechargeMult: number;
}

export function computePartModifiers(active: ActivePartInstance[]): PartComputedModifiers {
  const m: PartComputedModifiers = {
    magnetRadius: 1.5, magnetPullMult: 1, massBonusMult: 1, wingLift: 0, rollcageHp: 0,
    airPitchMult: 1, airAngVelCap: 8.5, gripMult: 1, iceSlipNeutralize: 0,
    startBoostDur: 0, startBoostAccel: 0, wheelieTriggerS: 99, wheelieAccel: 0, wheelieCapBonus: 0,
    fumeThresholdPct: 0, fumeAccel: 0, fumeCapBonus: 0, flipBoostDur: 0, flipBoostAccel: 0,
    hasJumpShocks: false, jumpShockImpulse: 0, jumpShockCooldown: 0.45,
    hasLandingBoost: false, landingBoostDur: 0, landingBoostAccel: 0,
    hasOverchargedTurbo: false, turboChargeSec: 2.6, turboDur: 0, turboAccel: 0,
    hasAfterburner: false, afterburnerAccel: 0, afterburnerDrainMult: 1,
    spoilerDownforceMult: 1, spoilerHp: 0,
    hasThrusters: false, thrusterForceMult: 0, thrusterFuelPerSec: 4.2,
    fuelBoostDur: 0, fuelBoostAccel: 0, coinBoostDur: 0, coinBoostAccel: 0, coinBoostMaxStack: 1.8,
    hasNitro: false, nitroAccel: 0, nitroCapBonus: 0, nitroRechargeMult: 1,
  };

  for (const inst of active) {
    const def = getPartDef(inst.id);
    const t = def.maxLevel <= 1 ? 1 : (Math.max(1, Math.min(def.maxLevel, inst.level)) - 1) / (def.maxLevel - 1);
    const bm = inst.beyondMax;

    switch (inst.id) {
      case 'magnet':
        m.magnetRadius = bm ? 10.8 : lerp(2.8, 7.6, t);
        m.magnetPullMult = bm ? 2.0 : 1.0;
        break;
      case 'heavyweight':
        m.massBonusMult = bm ? 1.0 : lerp(1.08, 1.4, t);
        break;
      case 'wings':
        m.wingLift = bm ? 2.15 : lerp(0.45, 1.65, t);
        break;
      case 'rollcage':
        m.rollcageHp = bm ? 950 : lerp(60, 420, t);
        break;
      case 'air_control':
        m.airPitchMult = bm ? 2.95 : lerp(1.25, 2.4, t);
        m.airAngVelCap = bm ? 15.0 : 13.0;
        break;
      case 'winter_tires':
        m.gripMult = bm ? 1.75 : lerp(1.18, 1.55, t);
        m.iceSlipNeutralize = bm ? 1.0 : 0.92;
        break;
      case 'start_boost':
        m.startBoostDur = bm ? 4.5 : lerp(1.2, 3.4, t);
        m.startBoostAccel = bm ? 42 : lerp(14, 32, t);
        break;
      case 'wheelie_boost':
        m.wheelieTriggerS = bm ? 0.45 : 0.8;
        m.wheelieAccel = bm ? 13.5 : lerp(3.5, 9.5, t);
        m.wheelieCapBonus = bm ? 0.28 : 0.18;
        break;
      case 'fume_boost':
        m.fumeThresholdPct = bm ? 28 : 18;
        m.fumeAccel = bm ? 21 : lerp(6, 15, t);
        m.fumeCapBonus = bm ? 0.42 : 0.3;
        break;
      case 'flip_boost':
        m.flipBoostDur = bm ? 3.5 : lerp(1.0, 2.6, t);
        m.flipBoostAccel = bm ? 23 : lerp(8, 17, t);
        break;
      case 'jump_shocks':
        m.hasJumpShocks = true;
        m.jumpShockImpulse = bm ? 13.4 : lerp(4.8, 10.6, t);
        m.jumpShockCooldown = bm ? 0.25 : 0.45;
        break;
      case 'landing_boost':
        m.hasLandingBoost = true;
        m.landingBoostDur = bm ? 2.4 : lerp(0.9, 1.7, t);
        m.landingBoostAccel = bm ? 24 : lerp(9, 18, t);
        break;
      case 'overcharged_turbo':
        m.hasOverchargedTurbo = true;
        m.turboChargeSec = bm ? 0.95 : lerp(2.6, 1.4, t);
        m.turboDur = bm ? 3.2 : lerp(1.1, 2.4, t);
        m.turboAccel = bm ? 36 : lerp(14, 28, t);
        break;
      case 'afterburner':
        m.hasAfterburner = true;
        m.afterburnerAccel = bm ? 22 : lerp(7.5, 16.5, t);
        m.afterburnerDrainMult = bm ? 1.15 : 3.0;
        break;
      case 'spoiler':
        m.spoilerDownforceMult = bm ? 6.0 : lerp(1.8, 4.5, t);
        m.spoilerHp = bm ? 500 : 180;
        break;
      case 'thrusters':
        m.hasThrusters = true;
        m.thrusterForceMult = bm ? 2.45 : lerp(1.25, 1.95, t);
        m.thrusterFuelPerSec = bm ? 1.6 : 4.2;
        break;
      case 'fuel_boost':
        m.fuelBoostDur = bm ? 3.8 : lerp(1.4, 2.8, t);
        m.fuelBoostAccel = bm ? 34 : lerp(14, 26, t);
        break;
      case 'coin_boost':
        m.coinBoostDur = bm ? 1.35 : lerp(0.45, 0.95, t);
        m.coinBoostAccel = bm ? 22 : lerp(8, 16, t);
        m.coinBoostMaxStack = bm ? 3.2 : 1.8;
        break;
      case 'nitro':
        m.hasNitro = true;
        m.nitroAccel = bm ? 46 : lerp(22, 36, t);
        m.nitroCapBonus = bm ? 0.6 : 0.45;
        m.nitroRechargeMult = bm ? 2.0 : 1.0;
        break;
    }
  }
  return m;
}
