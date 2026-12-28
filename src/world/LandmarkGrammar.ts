/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { LandmarkInstance } from '../types/WorldTypes';
import { hashInt } from '../core/PRNG';

export const LANDMARK_TEMPLATES = [
  // 10 Playable / Structural
  'suspension_bridge', 'breakable_bridge', 'steel_viaduct', 'launch_barn', 'container_stack',
  'stone_aqueduct', 'minecart_trestle', 'boulder_ramp', 'flooded_causeway', 'crystal_vault',
  // 14 Unique Scenic
  'wind_turbine', 'lighthouse', 'stone_obelisk', 'gantry_crane', 'sky_billboard',
  'crashed_wing', 'pagoda_tower', 'cable_pylon', 'lava_geyser', 'freighter_bow',
  'radio_dish', 'lunar_lander', 'iceberg_arch', 'old_watermill',
] as const;

export type LandmarkTemplateId = (typeof LANDMARK_TEMPLATES)[number];

/**
 * 24-piece parametric Landmark Grammar with strict 8-slot no-repeat ring buffer (Chapter 8.4).
 */
export class LandmarkGrammar {
  private ringBuffer: string[] = [];

  nextTemplate(worldIndex: number): LandmarkTemplateId {
    const startIdx = Math.floor(hashInt(worldIndex, 991) * LANDMARK_TEMPLATES.length);
    for (let attempt = 0; attempt < LANDMARK_TEMPLATES.length; attempt++) {
      const candidate = LANDMARK_TEMPLATES[(startIdx + attempt) % LANDMARK_TEMPLATES.length];
      if (!this.ringBuffer.includes(candidate)) {
        this.ringBuffer.push(candidate);
        if (this.ringBuffer.length > 8) this.ringBuffer.shift();
        return candidate;
      }
    }
    return LANDMARK_TEMPLATES[startIdx];
  }

  spawnAt(chunkIdx: number, x: number, groundY: number, accent: string): LandmarkInstance {
    const tpl = this.nextTemplate(chunkIdx);
    const h1 = hashInt(chunkIdx, 17);
    const h2 = hashInt(chunkIdx, 31);
    const h3 = hashInt(chunkIdx, 53);
    const playable = LANDMARK_TEMPLATES.indexOf(tpl) < 10;
    return {
      id: `lm_${chunkIdx}_${tpl}`,
      templateId: tpl,
      x,
      y: groundY,
      width: 6 * (0.75 + h1 * 0.55),
      height: 8 * (0.75 + h2 * 0.5),
      tilt: (h3 - 0.5) * 0.14,
      accent,
      playable,
    };
  }
}
