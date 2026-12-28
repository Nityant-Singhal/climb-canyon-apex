/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import type { EffectiveVehicleStats, VehicleSpec } from '../types/VehicleTypes';
import type { PartComputedModifiers } from './TuningPartEngine';
import { CAT, type PhysicsWorld } from './PhysicsWorld';
import { buildDriverRagdoll, type DriverAssembly } from './DriverRagdoll';

export interface VehicleAssembly {
  spec: VehicleSpec;
  chassis: planck.Body;
  wheels: planck.Body[];
  wheelJoints: planck.WheelJoint[];
  wheelAnchorLocal: Array<{ x: number; y: number }>;
  driver: DriverAssembly;
  rollcageHp: number;
  rollcageMaxHp: number;
  rollcageFixture: planck.Fixture | null;
  spoilerHp: number;
  spoilerFixture: planck.Fixture | null;
  destroy: (pw: PhysicsWorld) => void;
  applyStatsLive: (stats: EffectiveVehicleStats, parts: PartComputedModifiers) => void;
  restoreAttachments: (parts: PartComputedModifiers) => void;
}

export function buildVehicle(
  pw: PhysicsWorld,
  spec: VehicleSpec,
  stats: EffectiveVehicleStats,
  parts: PartComputedModifiers,
  startX: number,
  startY: number,
  isAI = false
): VehicleAssembly {
  const w = pw.world;
  const cat = isAI ? CAT.AI_RIVAL : CAT.CHASSIS;
  const wheelCat = isAI ? CAT.AI_RIVAL : CAT.WHEEL;
  const halfWb = spec.wheelbase * 0.5;
  const cH = spec.chassisHeight;

  const chassis = w.createBody({
    type: 'dynamic',
    position: planck.Vec2(startX, startY),
    linearDamping: 0.05,
    angularDamping: 0.45,
  });

  // Main convex lower body + upper sculpted nose/tail deck
  chassis.createFixture({
    shape: planck.Box(halfWb + 0.16, cH * 0.42, planck.Vec2(0, 0)),
    density: Math.max(8, (spec.massKg * stats.massScale * parts.massBonusMult) / 16),
    friction: 0.45,
    restitution: 0.08,
    filterCategoryBits: cat,
    filterMaskBits: CAT.TERRAIN | CAT.PROP,
  });

  // Apply custom CoM bias for authentic wheelie feel
  const md: planck.MassData = { mass: 0, center: planck.Vec2(0, 0), I: 0 };
  chassis.getMassData(md);
  chassis.setMassData({
    mass: md.mass,
    center: planck.Vec2(spec.comOffsetX, spec.comOffsetY),
    I: md.I * 1.15,
  });

  // Build wheels (2, 4, or 5 road wheels for Tank!)
  const wheels: planck.Body[] = [];
  const wheelJoints: planck.WheelJoint[] = [];
  const wheelAnchorLocal: Array<{ x: number; y: number }> = [];

  const nW = spec.wheelCount;
  for (let i = 0; i < nW; i++) {
    const frac = nW === 1 ? 0 : i / (nW - 1);
    const wx = -halfWb + frac * spec.wheelbase;
    const wy = -cH * 0.45 - 0.14;
    wheelAnchorLocal.push({ x: wx, y: wy });

    const wb = w.createBody({
      type: 'dynamic',
      position: planck.Vec2(startX + wx, startY + wy),
      angularDamping: 0.25,
    });
    const wf = wb.createFixture({
      shape: planck.Circle(spec.wheelRadius),
      density: Math.max(6, (spec.massKg * 0.09) / nW),
      friction: stats.wheelFriction * parts.gripMult,
      restitution: 0.06,
      filterCategoryBits: wheelCat,
      filterMaskBits: CAT.TERRAIN | CAT.PROP,
    });
    if (!isAI) pw.wheelFixtureMap.set(wf, i);

    const joint = w.createJoint(
      planck.WheelJoint(
        {
          motorSpeed: 0,
          maxMotorTorque: stats.motorTorque,
          enableMotor: true,
          frequencyHz: stats.suspFreqHz,
          dampingRatio: stats.suspDampRatio,
        },
        chassis,
        wb,
        planck.Vec2(startX + wx, startY + wy),
        planck.Vec2(0, 1)
      )
    )!;
    wheels.push(wb);
    wheelJoints.push(joint);
  }

  // Optional Rollcage fixture (built-in or Tuning Part)
  const rcMax = Math.max(spec.hasBuiltInRollcage ? 260 : 0, parts.rollcageHp);
  let rollcageFixture: planck.Fixture | null = null;
  if (rcMax > 0 && !isAI) {
    rollcageFixture = chassis.createFixture({
      shape: planck.Box(halfWb * 0.65, 0.12, planck.Vec2(-0.08, cH * 0.42 + 0.96)),
      density: 0.5,
      friction: 0.35,
      filterCategoryBits: CAT.ATTACHMENT,
      filterMaskBits: CAT.TERRAIN | CAT.PROP,
    });
    pw.attachmentFixtureMap.set(rollcageFixture, 'ROLLCAGE');
  }

  // Optional Spoiler fixture
  const spMax = Math.max(spec.hasBuiltInSpoiler ? 160 : 0, parts.spoilerHp);
  let spoilerFixture: planck.Fixture | null = null;
  if (spMax > 0 && !isAI) {
    spoilerFixture = chassis.createFixture({
      shape: planck.Box(0.32, 0.1, planck.Vec2(-halfWb - 0.08, cH * 0.42 + 0.55)),
      density: 0.2,
      friction: 0.3,
      filterCategoryBits: CAT.ATTACHMENT,
      filterMaskBits: CAT.TERRAIN,
    });
    pw.attachmentFixtureMap.set(spoilerFixture, 'SPOILER');
  }

  const driver = buildDriverRagdoll(pw, chassis, -0.06, cH * 0.32);

  const asm: VehicleAssembly = {
    spec,
    chassis,
    wheels,
    wheelJoints,
    wheelAnchorLocal,
    driver,
    rollcageHp: rcMax,
    rollcageMaxHp: rcMax,
    rollcageFixture,
    spoilerHp: spMax,
    spoilerFixture,
    applyStatsLive: (nextStats, nextParts) => {
      for (const wb of wheels) {
        const f = wb.getFixtureList();
        if (f) f.setFriction(nextStats.wheelFriction * nextParts.gripMult);
      }
      for (const j of wheelJoints) {
        j.setSpringFrequencyHz(nextStats.suspFreqHz);
        j.setSpringDampingRatio(nextStats.suspDampRatio);
      }
    },
    restoreAttachments: (nextParts) => {
      const targetRc = Math.max(spec.hasBuiltInRollcage ? 260 : 0, nextParts.rollcageHp, 260);
      asm.rollcageMaxHp = targetRc;
      asm.rollcageHp = targetRc;
      if (!asm.rollcageFixture && !isAI) {
        asm.rollcageFixture = chassis.createFixture({
          shape: planck.Box(halfWb * 0.65, 0.12, planck.Vec2(-0.08, cH * 0.42 + 0.96)),
          density: 0.5,
          friction: 0.35,
          filterCategoryBits: CAT.ATTACHMENT,
          filterMaskBits: CAT.TERRAIN | CAT.PROP,
        });
        pw.attachmentFixtureMap.set(asm.rollcageFixture, 'ROLLCAGE');
      }
      asm.spoilerHp = Math.max(spec.hasBuiltInSpoiler ? 160 : 0, nextParts.spoilerHp, 180);
    },
    destroy: (phys) => {
      for (const wb of wheels) {
        const f = wb.getFixtureList();
        if (f) phys.wheelFixtureMap.delete(f);
        phys.world.destroyBody(wb);
      }
      phys.headFixtureSet.delete(driver.headFixture);
      if (asm.rollcageFixture) phys.attachmentFixtureMap.delete(asm.rollcageFixture);
      if (asm.spoilerFixture) phys.attachmentFixtureMap.delete(asm.spoilerFixture);
      phys.world.destroyBody(driver.head);
      phys.world.destroyBody(driver.torso);
      phys.world.destroyBody(chassis);
    },
  };

  return asm;
}
