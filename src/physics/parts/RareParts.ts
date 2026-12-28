/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { TuningPartDef } from '../../types/TuningPartTypes';

export const RARE_PARTS: TuningPartDef[] = [
  { id: 'start_boost', name: 'Start Boost', rarity: 'RARE', maxLevel: 10, shortDesc: 'Perfect Start rocket launch.', beyondDesc: '4.5s surge (+42 m/s²)!', color: '#38bdf8' },
  { id: 'wheelie_boost', name: 'Wheelie Boost', rarity: 'RARE', maxLevel: 10, shortDesc: 'Power burst after 0.8s wheelie.', beyondDesc: '0.45s trigger, +13.5 m/s²!', color: '#0ea5e9' },
  { id: 'fume_boost', name: 'Fume Boost', rarity: 'RARE', maxLevel: 10, shortDesc: 'Huge torque at ≤18% Fuel.', beyondDesc: '≤28% trigger, +21 m/s²!', color: '#ef4444' },
  { id: 'flip_boost', name: 'Flip Boost', rarity: 'RARE', maxLevel: 10, shortDesc: 'Surge on completed 360° flip.', beyondDesc: '3.5s burst, stacks to 5s!', color: '#38bdf8' },
  { id: 'jump_shocks', name: 'Jump Shocks', rarity: 'RARE', maxLevel: 10, shortDesc: 'Tap Gas+Brake (or W) to hop.', beyondDesc: '13.4 m/s leap, 0.25s cooldown!', color: '#22d3ee' },
];
