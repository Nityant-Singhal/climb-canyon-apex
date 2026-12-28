/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { PickupEntity } from '../types/WorldTypes';

export class PickupSpawner {
  pickups: PickupEntity[] = [];
  private nextId = 1;
  private nextFuelX = 72;
  private nextCoinArcX = 18;

  reset(): void {
    this.pickups = [];
    this.nextFuelX = 95;
    this.nextCoinArcX = 22;
  }

  update(vehicleX: number, sampleY: (x: number) => number): void {
    // Cleanup behind -60m
    this.pickups = this.pickups.filter((p) => !p.collected && p.x > vehicleX - 60);

    // Distance-paced Fuel Cans (escalates 120m -> 180m)
    while (this.nextFuelX < vehicleX + 140) {
      const fy = sampleY(this.nextFuelX) + 1.05;
      this.pickups.push({
        id: this.nextId++,
        x: this.nextFuelX,
        y: fy,
        baseY: fy,
        kind: 'FUEL',
        value: 100,
        collected: false,
      });
      const spacing = Math.min(180, 120 + this.nextFuelX / 120);
      this.nextFuelX += spacing;
    }

    // Parabolic Coin Arcs
    while (this.nextCoinArcX < vehicleX + 140) {
      const vals = [5, 25, 100, 500];
      for (let i = 0; i < 6; i++) {
        const cx = this.nextCoinArcX + i * 2.6;
        const arc = Math.sin((i / 5) * Math.PI) * 1.4;
        const cy = sampleY(cx) + 1.2 + arc;
        const v = vals[Math.min(vals.length - 1, Math.floor((cx / 1800) + (i === 3 ? 1 : 0)))];
        this.pickups.push({
          id: this.nextId++,
          x: cx,
          y: cy,
          baseY: cy,
          kind: 'COIN',
          value: v,
          collected: false,
        });
      }
      this.nextCoinArcX += 38;
    }
  }
}
