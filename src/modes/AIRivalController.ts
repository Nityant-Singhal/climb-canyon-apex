/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { InputFrame } from '../types/ModeTypes';
import type { VehicleAssembly } from '../physics/VehicleBuilder';

export class AIRivalController {
  constructor(private readonly difficulty = 0.78) {}

  compute(asm: VehicleAssembly, sampleSlope: (x: number) => number): InputFrame {
    const pos = asm.chassis.getPosition();
    const angle = asm.chassis.getAngle();
    const aheadSlope = sampleSlope(pos.x + 8);
    const gas = Math.random() < this.difficulty || aheadSlope > 0.12;
    const brake = angle > 0.65 || (angle < -0.55 ? false : false);
    return {
      gas: angle > 0.55 ? false : gas,
      brake,
      chordTap: false,
      chordHeld: false,
      nitroPressed: false,
      restartPressed: false,
      pausePressed: false,
      oPressedCount: 0,
      oCancelPressed: false,
    };
  }
}
