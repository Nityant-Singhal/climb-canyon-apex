/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { SurfaceType } from '../types/WorldTypes';

export interface SurfacePhysInfo {
  frictionMult: number;
  linearDrag: number;
  slipReductionCap: number;
}

export const SURFACE_PHYS: Record<SurfaceType, SurfacePhysInfo> = {
  GRASS: { frictionMult: 1.0, linearDrag: 0.01, slipReductionCap: 0 },
  SAND: { frictionMult: 0.84, linearDrag: 0.024, slipReductionCap: 0.85 },
  MUD: { frictionMult: 0.78, linearDrag: 0.036, slipReductionCap: 0.92 },
  CONCRETE: { frictionMult: 0.96, linearDrag: 0.01, slipReductionCap: 0 },
  TARMAC: { frictionMult: 1.1, linearDrag: 0.009, slipReductionCap: 0 },
  ICE: { frictionMult: 0.56, linearDrag: 0.006, slipReductionCap: 0.92 },
  GRAVEL: { frictionMult: 0.92, linearDrag: 0.014, slipReductionCap: 0.5 },
  ASH: { frictionMult: 0.9, linearDrag: 0.016, slipReductionCap: 0.5 },
  STONE: { frictionMult: 0.96, linearDrag: 0.01, slipReductionCap: 0 },
  WATER: { frictionMult: 0.82, linearDrag: 0.048, slipReductionCap: 0.8 },
  LUNAR: { frictionMult: 0.82, linearDrag: 0.002, slipReductionCap: 0.6 },
};
