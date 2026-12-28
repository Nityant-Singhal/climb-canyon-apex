/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export const MASTERY_XP_THRESHOLDS = [1000, 3000, 6500, 12000];

export function getMasteryTier(xp: number, allMaxed: boolean): number {
  if (!allMaxed) return 0;
  let tier = 0;
  for (const th of MASTERY_XP_THRESHOLDS) {
    if (xp >= th) tier += 1;
  }
  return tier;
}

export function getMasterySlotCount(tier: number, beyondMax: boolean): number {
  return beyondMax || tier >= 4 ? 4 : 3;
}
