/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export function computeMilestoneBonus(prevBest: number, newDist: number): number {
  const milestones = [500, 1000, 2000, 4000, 6500, 10000];
  let total = 0;
  for (const m of milestones) {
    if (prevBest < m && newDist >= m) {
      total += m * 6;
    }
  }
  return total;
}

export function computeFlipReward(count: number): number {
  return 1000 + Math.max(0, count - 1) * 500;
}
