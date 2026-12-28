/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export type DriveType = 'FWD' | 'RWD' | '4WD' | 'TREAD';
export type EngineKind = 'I4_GAS' | 'TWO_STROKE' | 'V8_MUSCLE' | 'TURBO_DIESEL' | 'FORMULA_V10' | 'ELECTRIC_JET';

export interface VehicleSpec {
  id: string;
  name: string;
  drive: DriveType;
  wheelCount: number;
  wheelRadius: number;
  wheelbase: number;
  massKg: number;
  topSpeedBase: number;
  topSpeedMax: number;
  torqueBase: number;
  torqueMax: number;
  suspFreqBase: number;
  suspFreqMax: number;
  suspDampBase: number;
  suspDampMax: number;
  suspTravel: number;
  comOffsetX: number;
  comOffsetY: number;
  airTorqueAlpha: number;
  fuelCapacitySec: number;
  downforceBase: number;
  downforceMax: number;
  hasBuiltInRollcage: boolean;
  hasBuiltInSpoiler: boolean;
  hasBuiltInThrusters: boolean;
  specialKind: 'NONE' | 'BURNOUT' | 'REGEN' | 'TREAD' | 'THRUSTERS';
  specialLabel: string;
  engineKind: EngineKind;
  color: string;
  accent: string;
  cost: number;
  chassisHeight: number;
  description: string;
}

export interface UpgradeLevels {
  engine: number;           // 1..20 unlocked
  grip: number;             // 1..20 unlocked
  suspension: number;       // 1..20 unlocked
  special: number;          // 1..20 unlocked
  activeEngine: number;     // downgrade slider
  activeGrip: number;
  activeSuspension: number;
  activeSpecial: number;
}

export interface EffectiveVehicleStats {
  topSpeedMps: number;
  motorTorque: number;
  wheelFriction: number;
  suspFreqHz: number;
  suspDampRatio: number;
  fuelCapacitySec: number;
  fuelDrainMult: number;
  airTorqueAlpha: number;
  downforceCoeff: number;
  driveFrontRatio: number;
  massScale: number;
  maxAirAngVel: number;
  beyondMax: boolean;
}
