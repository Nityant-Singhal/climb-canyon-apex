/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import { describe, expect, it } from 'vitest';
import { CAT, PhysicsWorld } from '../src/physics/PhysicsWorld';
import { buildVehicle } from '../src/physics/VehicleBuilder';
import { VehicleController } from '../src/physics/VehicleController';
import { computePartModifiers } from '../src/physics/TuningPartEngine';
import { getVehicleSpec } from '../src/vehicles/VehicleCatalog';
import { computeEffectiveVehicleStats, defaultUpgradeLevels } from '../src/vehicles/UpgradeCurves';
import type { InputFrame } from '../src/types/ModeTypes';

const idleInput = (): InputFrame => ({
  gas: false,
  brake: false,
  chordTap: false,
  chordHeld: false,
  nitroPressed: false,
  restartPressed: false,
  oPressedCount: 0,
  oCancelPressed: false,
  pausePressed: false,
});

function createSlope(pw: PhysicsWorld, angleDeg: number): void {
  const rad = (angleDeg * Math.PI) / 180;
  const body = pw.world.createBody({ type: 'static' });
  const vecs: planck.Vec2[] = [];
  for (let x = -15; x <= 90; x += 2) {
    const y = x <= 6 ? 0 : (x - 6) * Math.tan(rad);
    vecs.push(planck.Vec2(x, y));
  }
  const f = body.createFixture({
    shape: planck.Chain(vecs, false),
    friction: 1.5,
    filterCategoryBits: CAT.TERRAIN,
    filterMaskBits: CAT.CHASSIS | CAT.WHEEL | CAT.DRIVER | CAT.PROP | CAT.ATTACHMENT,
  });
  pw.groundFixtures.add(f);
}

describe('Climb Canyon Apex — 2D Physics Engine', () => {
  it('Hill Climber climbs a steady 26-degree dirt grade under Gas', () => {
    const pw = new PhysicsWorld(-9.81);
    createSlope(pw, 26);
    const spec = getVehicleSpec('hill_climber');
    const up = defaultUpgradeLevels();
    up.activeEngine = 12;
    up.activeGrip = 12;
    up.activeSuspension = 10;
    const stats = computeEffectiveVehicleStats(spec, up, 0, false);
    const parts = computePartModifiers([]);
    const asm = buildVehicle(pw, spec, stats, parts, 0, spec.chassisHeight + spec.wheelRadius + 0.35);
    const ctrl = new VehicleController();

    const dt = 1 / 60;
    const gasInp = { ...idleInput(), gas: true };
    for (let i = 0; i < 60 * 5; i++) {
      ctrl.step(pw, asm, stats, parts, gasInp, (26 * Math.PI) / 180, -9.81, 1.0, dt);
      pw.step(dt);
    }

    expect(asm.chassis.getPosition().x).toBeGreaterThan(10);
    expect(asm.chassis.getPosition().y).toBeGreaterThan(2);
    expect(asm.driver.neckSnapped).toBe(false);
  });

  it('Mid-air Gas rotates CCW (backflip) and Brake rotates CW (frontflip)', () => {
    const runAirSpin = (gas: boolean, brake: boolean): number => {
      const pw = new PhysicsWorld(-9.81);
      const spec = getVehicleSpec('motocross');
      const stats = computeEffectiveVehicleStats(spec, defaultUpgradeLevels(), 0, false);
      const parts = computePartModifiers([{ id: 'air_control', level: 10, beyondMax: false }]);
      const asm = buildVehicle(pw, spec, stats, parts, 0, 50);
      const ctrl = new VehicleController();
      const dt = 1 / 60;
      const inp = { ...idleInput(), gas, brake };
      for (let i = 0; i < 45; i++) {
        ctrl.step(pw, asm, stats, parts, inp, 0, -9.81, 1.0, dt);
        pw.step(dt);
      }
      return asm.chassis.getAngle();
    };

    expect(runAirSpin(true, false)).toBeGreaterThan(0.5);
    expect(runAirSpin(false, true)).toBeLessThan(-0.5);
  });

  it('Driver neck snaps when inverted head slams terrain without Rollcage', () => {
    const pw = new PhysicsWorld(-9.81);
    createSlope(pw, 0);
    const spec = getVehicleSpec('hill_climber');
    const stats = computeEffectiveVehicleStats(spec, defaultUpgradeLevels(), 0, false);
    const parts = computePartModifiers([]);
    const asm = buildVehicle(pw, spec, stats, parts, 0, 4.5);
    const ctrl = new VehicleController();

    pw.callbacks.onDriverHeadHit = (j) => {
      if (asm.rollcageHp <= 0 && j > 3.8) asm.driver.snapNeck(pw);
    };

    // Flip chassis upside down and drive head into flat floor
    asm.chassis.setTransform(planck.Vec2(0, 3.0), Math.PI);
    asm.driver.torso.setTransform(planck.Vec2(0, 2.3), Math.PI);
    asm.driver.head.setTransform(planck.Vec2(0, 1.8), Math.PI);

    const dt = 1 / 60;
    for (let i = 0; i < 90; i++) {
      ctrl.step(pw, asm, stats, parts, idleInput(), 0, -9.81, 1.0, dt);
      pw.step(dt);
    }

    expect(asm.driver.neckSnapped).toBe(true);
    expect(asm.driver.neckJoint).toBeNull();
  });

  it('Jump Shocks + Wings + Landing Boost triggers Kangaroo leap and slope-catch boost', () => {
    const pw = new PhysicsWorld(-9.81);
    createSlope(pw, 0);
    const spec = getVehicleSpec('rally_car');
    const stats = computeEffectiveVehicleStats(spec, defaultUpgradeLevels(), 0, false);
    const parts = computePartModifiers([
      { id: 'jump_shocks', level: 10, beyondMax: false },
      { id: 'wings', level: 15, beyondMax: false },
      { id: 'landing_boost', level: 7, beyondMax: false },
    ]);
    const asm = buildVehicle(pw, spec, stats, parts, 0, spec.chassisHeight + spec.wheelRadius + 0.2);
    const ctrl = new VehicleController();

    const dt = 1 / 60;
    // Settle on flat ground first
    for (let i = 0; i < 30; i++) {
      ctrl.step(pw, asm, stats, parts, idleInput(), 0, -9.81, 1.0, dt);
      pw.step(dt);
    }

    // Fire Jump Shocks via simultaneous pedal chord tap!
    const ev = ctrl.step(pw, asm, stats, parts, { ...idleInput(), chordTap: true, chordHeld: true }, 0, -9.81, 1.0, dt);
    pw.step(dt);
    expect(ev.jumpShock).toBe(true);
    expect(asm.chassis.getLinearVelocity().y).toBeGreaterThan(5);

    let gotLandingBoost = false;
    for (let i = 0; i < 180; i++) {
      const stepEv = ctrl.step(pw, asm, stats, parts, idleInput(), 0, -9.81, 1.0, dt);
      if (stepEv.landingBoost) gotLandingBoost = true;
      pw.step(dt);
    }
    expect(gotLandingBoost).toBe(true);
  });

  it('Fuel at 0% coasts briefly and accepts fuel pickup before stopping', () => {
    const pw = new PhysicsWorld(-9.81);
    createSlope(pw, 0);
    const spec = getVehicleSpec('hill_climber');
    const stats = computeEffectiveVehicleStats(spec, defaultUpgradeLevels(), 0, false);
    const parts = computePartModifiers([{ id: 'fuel_boost', level: 4, beyondMax: false }]);
    const asm = buildVehicle(pw, spec, stats, parts, 0, spec.chassisHeight + spec.wheelRadius + 0.2);
    const ctrl = new VehicleController();

    asm.chassis.setLinearVelocity(planck.Vec2(6.0, 0));
    ctrl.fuelPct = 0;
    const dt = 1 / 60;
    let outOfFuel = false;
    for (let i = 0; i < 30; i++) {
      const ev = ctrl.step(pw, asm, stats, parts, idleInput(), 0, -9.81, 1.0, dt);
      if (ev.outOfFuel) outOfFuel = true;
      pw.step(dt);
    }
    expect(outOfFuel).toBe(false);

    ctrl.onPickupFuel(parts);
    expect(ctrl.fuelPct).toBe(100);
    expect(ctrl.fuelBoostTimer).toBeGreaterThan(1.0);
  });
});
