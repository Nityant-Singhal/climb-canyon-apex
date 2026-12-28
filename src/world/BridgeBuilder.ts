/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import { CAT, type PhysicsWorld } from '../physics/PhysicsWorld';

export interface BridgeBodySet {
  bodies: planck.Body[];
  destroy: (pw: PhysicsWorld) => void;
}

export function buildPlankBridge(pw: PhysicsWorld, startX: number, startY: number, spanM = 16, planks = 8): BridgeBodySet {
  const bodies: planck.Body[] = [];
  const plankLen = spanM / planks;
  const anchorL = pw.world.createBody({ type: 'static', position: planck.Vec2(startX, startY) });
  const anchorR = pw.world.createBody({ type: 'static', position: planck.Vec2(startX + spanM, startY) });
  bodies.push(anchorL, anchorR);

  let prev = anchorL;
  for (let i = 0; i < planks; i++) {
    const px = startX + (i + 0.5) * plankLen;
    const b = pw.world.createBody({ type: 'dynamic', position: planck.Vec2(px, startY) });
    const f = b.createFixture({
      shape: planck.Box(plankLen * 0.48, 0.16),
      density: 12,
      friction: 1.5,
      filterCategoryBits: CAT.PROP,
      filterMaskBits: CAT.CHASSIS | CAT.WHEEL | CAT.DRIVER | CAT.AI_RIVAL,
    });
    pw.groundFixtures.add(f);
    pw.world.createJoint(planck.RevoluteJoint({}, prev, b, planck.Vec2(startX + i * plankLen, startY)));
    prev = b;
    bodies.push(b);
  }
  pw.world.createJoint(planck.RevoluteJoint({}, prev, anchorR, planck.Vec2(startX + spanM, startY)));

  return {
    bodies,
    destroy: (phys) => {
      for (const b of bodies) {
        const f = b.getFixtureList();
        if (f) phys.groundFixtures.delete(f);
        phys.world.destroyBody(b);
      }
    },
  };
}
