/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { VehicleSpec } from '../types/VehicleTypes';

export class VehicleSpecialState {
  burnoutCharge = 0;     // Muscle Car 0..1
  regenCharge = 0;       // CC-EV 0..1
  regenBoostTimer = 0;

  reset(): void {
    this.burnoutCharge = 0;
    this.regenCharge = 0;
    this.regenBoostTimer = 0;
  }

  step(spec: VehicleSpec, gas: boolean, brake: boolean, speed: number, flipping: boolean, dt: number): { launchImpulse: number; extraAccel: number } {
    let launchImpulse = 0;
    let extraAccel = 0;

    if (spec.specialKind === 'BURNOUT') {
      if (gas && brake && Math.abs(speed) < 2.2) {
        this.burnoutCharge = Math.min(1, this.burnoutCharge + dt * 0.75);
      } else if (this.burnoutCharge > 0.35 && gas && !brake) {
        launchImpulse = this.burnoutCharge * 11.5;
        this.burnoutCharge = 0;
      } else {
        this.burnoutCharge = Math.max(0, this.burnoutCharge - dt * 0.5);
      }
    }

    if (spec.specialKind === 'REGEN') {
      if (brake || flipping) {
        this.regenCharge = Math.min(1, this.regenCharge + dt * 0.42);
      }
      if (this.regenCharge >= 1.0 && this.regenBoostTimer <= 0) {
        this.regenCharge = 0;
        this.regenBoostTimer = 1.8;
      }
      if (this.regenBoostTimer > 0) {
        this.regenBoostTimer = Math.max(0, this.regenBoostTimer - dt);
        extraAccel = 12.0;
      }
    }

    return { launchImpulse, extraAccel };
  }
}
