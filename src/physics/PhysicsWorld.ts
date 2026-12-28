/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';

export const CAT = {
  TERRAIN: 0x0001,
  CHASSIS: 0x0002,
  WHEEL: 0x0004,
  DRIVER: 0x0008,
  PROP: 0x0010,
  PICKUP: 0x0020,
  ATTACHMENT: 0x0040,
  AI_RIVAL: 0x0080,
} as const;

export interface ContactCallbacks {
  onDriverHeadHit?: (impulse: number) => void;
  onAttachmentHit?: (kind: 'ROLLCAGE' | 'SPOILER', impulse: number) => void;
  onWheelGroundTouch?: (wheelIndex: number) => void;
  onWheelBottomOut?: (x: number, y: number) => void;
}

export class PhysicsWorld {
  readonly world: planck.World;
  readonly headFixtureSet = new Set<planck.Fixture>();
  readonly wheelFixtureMap = new Map<planck.Fixture, number>();
  readonly attachmentFixtureMap = new Map<planck.Fixture, 'ROLLCAGE' | 'SPOILER'>();
  readonly groundFixtures = new Set<planck.Fixture>();
  readonly wheelContactCounts = new Map<number, number>();
  headTouchingGround = false;
  callbacks: ContactCallbacks = {};

  constructor(gravityY = -9.81) {
    this.world = new planck.World({
      gravity: planck.Vec2(0, gravityY),
      allowSleep: true,
    });

    this.world.on('begin-contact', (c) => {
      const a = c.getFixtureA();
      const b = c.getFixtureB();
      const isGroundA = this.groundFixtures.has(a);
      const isGroundB = this.groundFixtures.has(b);

      if (isGroundA && this.wheelFixtureMap.has(b)) {
        const idx = this.wheelFixtureMap.get(b)!;
        this.wheelContactCounts.set(idx, (this.wheelContactCounts.get(idx) ?? 0) + 1);
        this.callbacks.onWheelGroundTouch?.(idx);
      } else if (isGroundB && this.wheelFixtureMap.has(a)) {
        const idx = this.wheelFixtureMap.get(a)!;
        this.wheelContactCounts.set(idx, (this.wheelContactCounts.get(idx) ?? 0) + 1);
        this.callbacks.onWheelGroundTouch?.(idx);
      }

      if ((isGroundA && this.headFixtureSet.has(b)) || (isGroundB && this.headFixtureSet.has(a))) {
        this.headTouchingGround = true;
      }
    });

    this.world.on('end-contact', (c) => {
      const a = c.getFixtureA();
      const b = c.getFixtureB();
      const isGroundA = this.groundFixtures.has(a);
      const isGroundB = this.groundFixtures.has(b);

      if (isGroundA && this.wheelFixtureMap.has(b)) {
        const idx = this.wheelFixtureMap.get(b)!;
        this.wheelContactCounts.set(idx, Math.max(0, (this.wheelContactCounts.get(idx) ?? 1) - 1));
      } else if (isGroundB && this.wheelFixtureMap.has(a)) {
        const idx = this.wheelFixtureMap.get(a)!;
        this.wheelContactCounts.set(idx, Math.max(0, (this.wheelContactCounts.get(idx) ?? 1) - 1));
      }

      if ((isGroundA && this.headFixtureSet.has(b)) || (isGroundB && this.headFixtureSet.has(a))) {
        this.headTouchingGround = false;
      }
    });

    this.world.on('post-solve', (c, impulse) => {
      const a = c.getFixtureA();
      const b = c.getFixtureB();
      const isGroundA = this.groundFixtures.has(a);
      const isGroundB = this.groundFixtures.has(b);
      if (!isGroundA && !isGroundB) return;

      const normalArr = impulse.normalImpulses;
      let maxJ = 0;
      for (let i = 0; i < normalArr.length; i++) if (normalArr[i] > maxJ) maxJ = normalArr[i];

      if ((isGroundA && this.headFixtureSet.has(b)) || (isGroundB && this.headFixtureSet.has(a))) {
        this.callbacks.onDriverHeadHit?.(maxJ);
      }

      const attA = this.attachmentFixtureMap.get(a);
      const attB = this.attachmentFixtureMap.get(b);
      if (attA && isGroundB) this.callbacks.onAttachmentHit?.(attA, maxJ);
      if (attB && isGroundA) this.callbacks.onAttachmentHit?.(attB, maxJ);
    });
  }

  setGravity(gy: number): void {
    this.world.setGravity(planck.Vec2(0, gy));
  }

  anyWheelGrounded(): boolean {
    for (const v of this.wheelContactCounts.values()) {
      if (v > 0) return true;
    }
    return false;
  }

  getWheelGroundedFlags(count: number): boolean[] {
    const arr: boolean[] = [];
    for (let i = 0; i < count; i++) arr.push((this.wheelContactCounts.get(i) ?? 0) > 0);
    return arr;
  }

  step(dt: number): void {
    this.world.step(dt, 8, 3);
  }

  getBodyCount(): number {
    let n = 0;
    for (let b = this.world.getBodyList(); b; b = b.getNext()) n += 1;
    return n;
  }
}
