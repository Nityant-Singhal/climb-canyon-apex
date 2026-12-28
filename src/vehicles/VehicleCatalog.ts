/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { VehicleSpec } from '../types/VehicleTypes';

export const VEHICLE_CATALOG: VehicleSpec[] = [
  {
    id: 'hill_climber', name: 'Hill Climber', drive: '4WD', wheelCount: 2, wheelRadius: 0.42, wheelbase: 2.15,
    massKg: 380, topSpeedBase: 15.5, topSpeedMax: 22.0, torqueBase: 28, torqueMax: 48,
    suspFreqBase: 3.4, suspFreqMax: 4.8, suspDampBase: 0.44, suspDampMax: 0.68, suspTravel: 0.4,
    comOffsetX: -0.18, comOffsetY: -0.2, airTorqueAlpha: 5.8, fuelCapacitySec: 32,
    downforceBase: 0.02, downforceMax: 0.08, hasBuiltInRollcage: false, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: '4WD Split', engineKind: 'I4_GAS',
    color: '#dc2626', accent: '#f8fafc', cost: 0, chassisHeight: 0.68, description: 'Classic bouncy starter with lively wheelies.',
  },
  {
    id: 'scooter', name: 'Scooter', drive: 'RWD', wheelCount: 2, wheelRadius: 0.3, wheelbase: 1.55,
    massKg: 210, topSpeedBase: 14.5, topSpeedMax: 21.5, torqueBase: 17, torqueMax: 32,
    suspFreqBase: 4.0, suspFreqMax: 5.4, suspDampBase: 0.5, suspDampMax: 0.7, suspTravel: 0.32,
    comOffsetX: -0.22, comOffsetY: -0.16, airTorqueAlpha: 8.2, fuelCapacitySec: 34,
    downforceBase: 0.01, downforceMax: 0.04, hasBuiltInRollcage: false, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Air Agility', engineKind: 'TWO_STROKE',
    color: '#06b6d4', accent: '#fef08a', cost: 4000, chassisHeight: 0.62, description: 'Featherweight jumper with effortless backflips.',
  },
  {
    id: 'super_jeep', name: 'Super Jeep', drive: '4WD', wheelCount: 2, wheelRadius: 0.46, wheelbase: 2.35,
    massKg: 460, topSpeedBase: 17.0, topSpeedMax: 24.5, torqueBase: 36, torqueMax: 62,
    suspFreqBase: 3.3, suspFreqMax: 4.9, suspDampBase: 0.48, suspDampMax: 0.72, suspTravel: 0.46,
    comOffsetX: -0.08, comOffsetY: -0.22, airTorqueAlpha: 5.4, fuelCapacitySec: 38,
    downforceBase: 0.03, downforceMax: 0.1, hasBuiltInRollcage: true, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: '4WD Split', engineKind: 'I4_GAS',
    color: '#16a34a', accent: '#facc15', cost: 12000, chassisHeight: 0.72, description: 'Built-in detachable Rollcage + long travel shocks.',
  },
  {
    id: 'motocross', name: 'Motocross', drive: 'RWD', wheelCount: 2, wheelRadius: 0.4, wheelbase: 1.75,
    massKg: 245, topSpeedBase: 17.5, topSpeedMax: 25.0, torqueBase: 23, torqueMax: 42,
    suspFreqBase: 4.2, suspFreqMax: 5.8, suspDampBase: 0.52, suspDampMax: 0.72, suspTravel: 0.44,
    comOffsetX: -0.14, comOffsetY: -0.14, airTorqueAlpha: 9.5, fuelCapacitySec: 35,
    downforceBase: 0.01, downforceMax: 0.05, hasBuiltInRollcage: false, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Flip Torque', engineKind: 'TWO_STROKE',
    color: '#f97316', accent: '#0f172a', cost: 22000, chassisHeight: 0.6, description: 'Fastest mid-air spin in the garage. Flip Frenzy king.',
  },
  {
    id: 'dune_buggy', name: 'Dune Buggy', drive: 'RWD', wheelCount: 2, wheelRadius: 0.48, wheelbase: 2.45,
    massKg: 390, topSpeedBase: 18.5, topSpeedMax: 26.5, torqueBase: 38, torqueMax: 65,
    suspFreqBase: 3.2, suspFreqMax: 4.8, suspDampBase: 0.48, suspDampMax: 0.74, suspTravel: 0.5,
    comOffsetX: -0.18, comOffsetY: -0.26, airTorqueAlpha: 6.4, fuelCapacitySec: 42,
    downforceBase: 0.03, downforceMax: 0.12, hasBuiltInRollcage: true, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Rear Grip', engineKind: 'I4_GAS',
    color: '#eab308', accent: '#1e293b', cost: 36000, chassisHeight: 0.66, description: 'Huge rear traction + full cage; conquers steep cliffs.',
  },
  {
    id: 'sports_car', name: 'Sports Car', drive: 'RWD', wheelCount: 2, wheelRadius: 0.38, wheelbase: 2.55,
    massKg: 420, topSpeedBase: 20.5, topSpeedMax: 29.5, torqueBase: 40, torqueMax: 68,
    suspFreqBase: 5.2, suspFreqMax: 6.5, suspDampBase: 0.64, suspDampMax: 0.8, suspTravel: 0.3,
    comOffsetX: 0.02, comOffsetY: -0.32, airTorqueAlpha: 5.6, fuelCapacitySec: 32,
    downforceBase: 0.12, downforceMax: 0.32, hasBuiltInRollcage: false, hasBuiltInSpoiler: true,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Downforce', engineKind: 'V8_MUSCLE',
    color: '#ef4444', accent: '#111827', cost: 55000, chassisHeight: 0.5, description: 'Low-slung active aero rocket built for Cups.',
  },
  {
    id: 'monster_truck', name: 'Monster Truck', drive: '4WD', wheelCount: 2, wheelRadius: 0.72, wheelbase: 2.6,
    massKg: 680, topSpeedBase: 18.0, topSpeedMax: 25.5, torqueBase: 64, torqueMax: 108,
    suspFreqBase: 3.1, suspFreqMax: 4.4, suspDampBase: 0.45, suspDampMax: 0.68, suspTravel: 0.52,
    comOffsetX: -0.05, comOffsetY: -0.2, airTorqueAlpha: 4.6, fuelCapacitySec: 40,
    downforceBase: 0.02, downforceMax: 0.08, hasBuiltInRollcage: false, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Torque Bias', engineKind: 'TURBO_DIESEL',
    color: '#7c3aed', accent: '#fde047', cost: 75000, chassisHeight: 0.8, description: 'Giant tires roll effortlessly over ledges and mud pits.',
  },
  {
    id: 'super_diesel', name: 'Super Diesel', drive: '4WD', wheelCount: 2, wheelRadius: 0.6, wheelbase: 2.95,
    massKg: 620, topSpeedBase: 19.5, topSpeedMax: 28.0, torqueBase: 62, torqueMax: 104,
    suspFreqBase: 3.4, suspFreqMax: 4.9, suspDampBase: 0.54, suspDampMax: 0.76, suspTravel: 0.48,
    comOffsetX: 0.0, comOffsetY: -0.26, airTorqueAlpha: 4.8, fuelCapacitySec: 48,
    downforceBase: 0.04, downforceMax: 0.14, hasBuiltInRollcage: true, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Turbo Fuel', engineKind: 'TURBO_DIESEL',
    color: '#0284c7', accent: '#f8fafc', cost: 100000, chassisHeight: 0.78, description: 'Massive tank & long wheelbase. Endless Odyssey icon.',
  },
  {
    id: 'tank', name: 'Tank', drive: 'TREAD', wheelCount: 5, wheelRadius: 0.34, wheelbase: 3.1,
    massKg: 1150, topSpeedBase: 16.5, topSpeedMax: 23.5, torqueBase: 92, torqueMax: 152,
    suspFreqBase: 4.5, suspFreqMax: 6.0, suspDampBase: 0.72, suspDampMax: 0.85, suspTravel: 0.28,
    comOffsetX: 0.0, comOffsetY: -0.24, airTorqueAlpha: 4.2, fuelCapacitySec: 55,
    downforceBase: 0.05, downforceMax: 0.15, hasBuiltInRollcage: true, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'TREAD', specialLabel: 'Tread Grip', engineKind: 'TURBO_DIESEL',
    color: '#4d7c0f', accent: '#d4d4d8', cost: 135000, chassisHeight: 0.78, description: '5 linked road wheels with armored cab and cliff grip.',
  },
  {
    id: 'rally_car', name: 'Rally Car', drive: '4WD', wheelCount: 2, wheelRadius: 0.44, wheelbase: 2.5,
    massKg: 470, topSpeedBase: 21.5, topSpeedMax: 31.0, torqueBase: 48, torqueMax: 80,
    suspFreqBase: 4.4, suspFreqMax: 5.9, suspDampBase: 0.62, suspDampMax: 0.78, suspTravel: 0.4,
    comOffsetX: 0.0, comOffsetY: -0.28, airTorqueAlpha: 6.0, fuelCapacitySec: 42,
    downforceBase: 0.1, downforceMax: 0.28, hasBuiltInRollcage: true, hasBuiltInSpoiler: true,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: '4WD Split', engineKind: 'V8_MUSCLE',
    color: '#2563eb', accent: '#fbbf24', cost: 175000, chassisHeight: 0.6, description: 'Supreme all-rounder: hardtop cage, grip & blistering pace.',
  },
  {
    id: 'formula', name: 'Formula', drive: 'RWD', wheelCount: 2, wheelRadius: 0.37, wheelbase: 2.85,
    massKg: 410, topSpeedBase: 23.5, topSpeedMax: 34.5, torqueBase: 46, torqueMax: 78,
    suspFreqBase: 5.8, suspFreqMax: 6.8, suspDampBase: 0.72, suspDampMax: 0.84, suspTravel: 0.28,
    comOffsetX: 0.04, comOffsetY: -0.35, airTorqueAlpha: 5.5, fuelCapacitySec: 30,
    downforceBase: 0.24, downforceMax: 0.56, hasBuiltInRollcage: false, hasBuiltInSpoiler: true,
    hasBuiltInThrusters: false, specialKind: 'NONE', specialLabel: 'Downforce', engineKind: 'FORMULA_V10',
    color: '#e11d48', accent: '#f8fafc', cost: 230000, chassisHeight: 0.44, description: 'Extreme v² downforce glues you to hills and ceilings.',
  },
  {
    id: 'muscle_car', name: 'Muscle Car', drive: 'RWD', wheelCount: 2, wheelRadius: 0.45, wheelbase: 2.65,
    massKg: 540, topSpeedBase: 22.0, topSpeedMax: 32.5, torqueBase: 54, torqueMax: 92,
    suspFreqBase: 4.0, suspFreqMax: 5.5, suspDampBase: 0.56, suspDampMax: 0.74, suspTravel: 0.36,
    comOffsetX: -0.06, comOffsetY: -0.26, airTorqueAlpha: 5.4, fuelCapacitySec: 38,
    downforceBase: 0.08, downforceMax: 0.22, hasBuiltInRollcage: false, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'BURNOUT', specialLabel: 'Burnout Heat', engineKind: 'V8_MUSCLE',
    color: '#f59e0b', accent: '#0f172a', cost: 290000, chassisHeight: 0.6, description: 'Hold Gas+Brake stopped to charge explosive Burnout launch!',
  },
  {
    id: 'cc_ev', name: 'CC-EV', drive: '4WD', wheelCount: 2, wheelRadius: 0.43, wheelbase: 2.55,
    massKg: 495, topSpeedBase: 21.0, topSpeedMax: 30.5, torqueBase: 52, torqueMax: 88,
    suspFreqBase: 4.5, suspFreqMax: 6.0, suspDampBase: 0.62, suspDampMax: 0.78, suspTravel: 0.38,
    comOffsetX: 0.0, comOffsetY: -0.32, airTorqueAlpha: 6.2, fuelCapacitySec: 46,
    downforceBase: 0.12, downforceMax: 0.28, hasBuiltInRollcage: true, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: false, specialKind: 'REGEN', specialLabel: 'Regen Cap', engineKind: 'ELECTRIC_JET',
    color: '#0ea5e9', accent: '#e2e8f0', cost: 340000, chassisHeight: 0.58, description: 'Braking & flips charge a self-firing boost capacitor.',
  },
  {
    id: 'moonlander', name: 'Moonlander', drive: '4WD', wheelCount: 4, wheelRadius: 0.35, wheelbase: 2.7,
    massKg: 510, topSpeedBase: 15.0, topSpeedMax: 22.5, torqueBase: 42, torqueMax: 72,
    suspFreqBase: 3.6, suspFreqMax: 5.0, suspDampBase: 0.58, suspDampMax: 0.76, suspTravel: 0.42,
    comOffsetX: 0.0, comOffsetY: -0.25, airTorqueAlpha: 6.5, fuelCapacitySec: 44,
    downforceBase: 0.01, downforceMax: 0.05, hasBuiltInRollcage: true, hasBuiltInSpoiler: false,
    hasBuiltInThrusters: true, specialKind: 'THRUSTERS', specialLabel: 'Dual Jets', engineKind: 'ELECTRIC_JET',
    color: '#e2e8f0', accent: '#f59e0b', cost: 420000, chassisHeight: 0.76, description: 'Native Dual Thrusters fly without using a Tuning Part slot!',
  },
];

export function getVehicleSpec(id: string): VehicleSpec {
  return VEHICLE_CATALOG.find((v) => v.id === id) ?? VEHICLE_CATALOG[0];
}
