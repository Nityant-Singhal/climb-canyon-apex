/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import { CAT, type PhysicsWorld } from './PhysicsWorld';

export interface DriverAssembly {
  torso: planck.Body;
  head: planck.Body;
  torsoJoint: planck.RevoluteJoint;
  neckJoint: planck.RevoluteJoint | null;
  headFixture: planck.Fixture;
  neckSnapped: boolean;
  upsideDownTimer: number;
  resetNeck: () => void;
  updateSpring: (throttle: boolean, brake: boolean) => void;
  snapNeck: (pw: PhysicsWorld) => void;
}

export function buildDriverRagdoll(
  pw: PhysicsWorld,
  chassis: planck.Body,
  seatX: number,
  seatY: number
): DriverAssembly {
  const w = pw.world;

  const torso = w.createBody({
    type: 'dynamic',
    position: chassis.getWorldPoint(planck.Vec2(seatX, seatY + 0.36)),
    angularDamping: 2.5,
  });
  torso.createFixture({
    shape: planck.Box(0.16, 0.28),
    density: 22,
    friction: 0.4,
    filterCategoryBits: CAT.DRIVER,
    filterMaskBits: CAT.TERRAIN | CAT.PROP,
  });

  const torsoJoint = w.createJoint(
    planck.RevoluteJoint(
      {
        enableLimit: true,
        lowerAngle: -0.22,
        upperAngle: 0.22,
      },
      chassis,
      torso,
      chassis.getWorldPoint(planck.Vec2(seatX, seatY))
    )
  )!;

  const head = w.createBody({
    type: 'dynamic',
    position: chassis.getWorldPoint(planck.Vec2(seatX, seatY + 0.88)),
    angularDamping: 1.5,
  });
  const headFixture = head.createFixture({
    shape: planck.Circle(0.22),
    density: 12,
    friction: 0.5,
    restitution: 0.22,
    filterCategoryBits: CAT.DRIVER,
    filterMaskBits: CAT.TERRAIN | CAT.PROP,
  });
  pw.headFixtureSet.add(headFixture);

  let neckJoint: planck.RevoluteJoint | null = w.createJoint(
    planck.RevoluteJoint(
      {
        enableLimit: true,
        lowerAngle: -0.42,
        upperAngle: 0.42,
      },
      torso,
      head,
      chassis.getWorldPoint(planck.Vec2(seatX, seatY + 0.64))
    )
  )!;

  const asm: DriverAssembly = {
    torso,
    head,
    torsoJoint,
    neckJoint,
    headFixture,
    neckSnapped: false,
    upsideDownTimer: 0,
    updateSpring: (throttle, brake) => {
      if (asm.neckSnapped) return;
      const targetAngle = (throttle ? 0.14 : 0) + (brake ? -0.16 : 0);
      const tDiff = targetAngle - torsoJoint.getJointAngle();
      torso.applyTorque(tDiff * 65 - torso.getAngularVelocity() * 6, true);
      if (neckJoint) {
        const hDiff = -neckJoint.getJointAngle();
        head.applyTorque(hDiff * 24 - head.getAngularVelocity() * 3, true);
      }
    },
    snapNeck: (phys) => {
      if (asm.neckSnapped) return;
      asm.neckSnapped = true;
      if (neckJoint) {
        phys.world.destroyJoint(neckJoint);
        neckJoint = null;
        asm.neckJoint = null;
      }
      head.applyLinearImpulse(planck.Vec2((Math.random() - 0.5) * 4, 3.2), head.getWorldCenter(), true);
    },
    resetNeck: () => {
      asm.neckSnapped = false;
      asm.upsideDownTimer = 0;
    },
  };

  return asm;
}
