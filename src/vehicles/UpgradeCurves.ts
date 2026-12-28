/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { EffectiveVehicleStats, UpgradeLevels, VehicleSpec } from '../types/VehicleTypes';
import { lerp } from '../core/MathUtils';

export function upgradeProgress(level: number): number {
  const l = Math.max(1, Math.min(20, level));
  return Math.pow((l - 1) / 19, 0.78);
}

export function getCoreUpgradeCost(spec: VehicleSpec, curLevel: number): number {
  if (curLevel >= 20) return 0;
  const base = Math.max(1200, spec.cost * 0.04 + 1200);
  return Math.round(base * Math.pow(1.17, curLevel - 1));
}

export function defaultUpgradeLevels(): UpgradeLevels {
  return {
    engine: 1, grip: 1, suspension: 1, special: 1,
    activeEngine: 1, activeGrip: 1, activeSuspension: 1, activeSpecial: 1,
  };
}

export function computeEffectiveVehicleStats(
  spec: VehicleSpec,
  levels: UpgradeLevels,
  masteryTier: number,
  beyondMax: boolean
): EffectiveVehicleStats {
  const pEng = upgradeProgress(levels.activeEngine);
  const pGrip = upgradeProgress(levels.activeGrip);
  const pSusp = upgradeProgress(levels.activeSuspension);
  const pSpec = upgradeProgress(levels.activeSpecial);

  const m1Top = masteryTier >= 1 ? 1.08 : 1.0;
  const m1Torq = masteryTier >= 1 ? 1.12 : 1.0;
  const m3Mass = masteryTier >= 3 ? 0.9 : 1.0;
  const m3Grip = masteryTier >= 3 ? 1.15 : 1.0;

  // Triple-O Beyond-Max Overdrive multipliers (Chapter 6.1)
  const oTop = beyondMax ? 1.22 : 1.0;
  const oTorq = beyondMax ? 1.28 : 1.0;
  const oGrip = beyondMax ? 1.25 : 1.0;
  const oFuel = beyondMax ? 1.35 : 1.0;
  const oAir = beyondMax ? 1.2 : 1.0;
  const oDown = beyondMax ? 1.25 : 1.0;

  const TORQUE_TO_BOX2D = 5.0;
  return {
    topSpeedMps: lerp(spec.topSpeedBase, spec.topSpeedMax, pEng) * m1Top * oTop,
    motorTorque: lerp(spec.torqueBase, spec.torqueMax, pEng) * TORQUE_TO_BOX2D * m1Torq * oTorq,
    wheelFriction: lerp(1.45, 2.45, pGrip) * m3Grip * oGrip,
    suspFreqHz: lerp(spec.suspFreqBase, spec.suspFreqMax, pSusp),
    suspDampRatio: lerp(spec.suspDampBase, spec.suspDampMax, pSusp),
    fuelCapacitySec: spec.fuelCapacitySec * oFuel * (spec.id === 'rally_car' && masteryTier >= 2 ? 1.18 : 1.0),
    fuelDrainMult: beyondMax ? 0.75 : 1.0,
    airTorqueAlpha: spec.airTorqueAlpha * oAir,
    downforceCoeff: lerp(spec.downforceBase, spec.downforceMax, pSpec) * oDown,
    driveFrontRatio: spec.drive === '4WD' ? lerp(0.22, 0.5, pSpec) : spec.drive === 'FWD' ? 1.0 : spec.drive === 'TREAD' ? 0.5 : 0.0,
    massScale: m3Mass,
    maxAirAngVel: beyondMax ? 14.5 : 8.5,
    beyondMax,
  };
}
