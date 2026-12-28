/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { CupSeriesDef } from '../types/ModeTypes';

export const CUP_SERIES: CupSeriesDef[] = [
  { id: 'cup_1', name: 'Valley Sprint', tier: 'BRONZE', zoneId: 'emerald_valley', lengths: [450, 520, 600], difficulty: 0.65, rewardCoins: 8000 },
  { id: 'cup_2', name: 'Canyon Dash', tier: 'BRONZE', zoneId: 'redrock_canyon', lengths: [480, 560, 620], difficulty: 0.7, rewardCoins: 11000 },
  { id: 'cup_3', name: 'Pinewood Mudder', tier: 'SILVER', zoneId: 'misty_pinewood', lengths: [520, 600, 680], difficulty: 0.74, rewardCoins: 16000 },
  { id: 'cup_4', name: 'Harbor Docks', tier: 'SILVER', zoneId: 'monsoon_harbor', lengths: [540, 620, 700], difficulty: 0.78, rewardCoins: 20000 },
  { id: 'cup_5', name: 'Neon Express', tier: 'GOLD', zoneId: 'neon_megacity', lengths: [580, 660, 740], difficulty: 0.82, rewardCoins: 28000 },
  { id: 'cup_6', name: 'Glacier Slip', tier: 'GOLD', zoneId: 'glacial_fjord', lengths: [600, 680, 760], difficulty: 0.85, rewardCoins: 34000 },
  { id: 'cup_7', name: 'Deep Mines', tier: 'PLATINUM', zoneId: 'basalt_mines', lengths: [620, 700, 780], difficulty: 0.88, rewardCoins: 42000 },
  { id: 'cup_8', name: 'Sahara Dunes', tier: 'PLATINUM', zoneId: 'golden_dunes', lengths: [640, 720, 820], difficulty: 0.91, rewardCoins: 50000 },
  { id: 'cup_9', name: 'Caldera Heat', tier: 'DIAMOND', zoneId: 'volcanic_caldera', lengths: [660, 760, 850], difficulty: 0.94, rewardCoins: 65000 },
  { id: 'cup_10', name: 'Shrine Peaks', tier: 'DIAMOND', zoneId: 'bamboo_highlands', lengths: [680, 780, 860], difficulty: 0.97, rewardCoins: 78000 },
  { id: 'cup_11', name: 'Ocean Break', tier: 'LEGEND', zoneId: 'sunken_coast', lengths: [700, 800, 880], difficulty: 1.0, rewardCoins: 95000 },
  { id: 'cup_12', name: 'Lunar Finals', tier: 'LEGEND', zoneId: 'lunar_ridge', lengths: [720, 820, 900], difficulty: 1.05, rewardCoins: 140000 },
];
