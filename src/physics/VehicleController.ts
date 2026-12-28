/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import type { EffectiveVehicleStats } from '../types/VehicleTypes';
import type { InputFrame } from '../types/ModeTypes';
import { clamp, wrapAngle } from '../core/MathUtils';
import type { PartComputedModifiers } from './TuningPartEngine';
import type { PhysicsWorld } from './PhysicsWorld';
import type { VehicleAssembly } from './VehicleBuilder';
import { VehicleSpecialState } from '../vehicles/VehicleSpecials';

export interface ControllerStepEvents {
  flipped?: 'BACKFLIP' | 'FRONTFLIP';
  airCompleted?: number;
  wheelieCompleted?: number;
  landingBoost?: boolean;
  jumpShock?: boolean;
  neckSnap?: boolean;
  outOfFuel?: boolean;
  rollcageBroke?: boolean;
}

export class VehicleController {
  fuelPct = 100;
  nitroPct = 100;
  rpmNorm = 0.1;
  boostPressure = 0;

  // Timers & state
  wasAirborne = false;
  airTimer = 0;
  airAngleAccum = 0;
  flipsTotal = 0;
  wheelieTimer = 0;
  wheelieDistM = 0;
  maxWheelieDistM = 0;
  maxAirTimeS = 0;
  lastWheelieStartX = 0;
  chordHoldTimer = 0;
  jumpShockCooldown = 0;
  emptyFuelStopTimer = 0;
  emptyFuelGraceTimer = 0;

  // Active boost timers
  startBoostTimer = 0;
  flipBoostTimer = 0;
  landingBoostTimer = 0;
  turboChargeTimer = 0;
  turboBoostTimer = 0;
  fuelBoostTimer = 0;
  coinBoostTimer = 0;
  nitroActiveTimer = 0;
  wheelieBoostActive = false;
  fumeBoostActive = false;
  thrustersFiring = false;
  afterburnerFiring = false;
  special = new VehicleSpecialState();

  reset(): void {
    this.fuelPct = 100;
    this.nitroPct = 100;
    this.rpmNorm = 0.1;
    this.boostPressure = 0;
    this.wasAirborne = false;
    this.airTimer = 0;
    this.airAngleAccum = 0;
    this.flipsTotal = 0;
    this.wheelieTimer = 0;
    this.wheelieDistM = 0;
    this.maxWheelieDistM = 0;
    this.maxAirTimeS = 0;
    this.chordHoldTimer = 0;
    this.jumpShockCooldown = 0;
    this.emptyFuelStopTimer = 0;
    this.emptyFuelGraceTimer = 0;
    this.startBoostTimer = 0;
    this.flipBoostTimer = 0;
    this.landingBoostTimer = 0;
    this.turboChargeTimer = 0;
    this.turboBoostTimer = 0;
    this.fuelBoostTimer = 0;
    this.coinBoostTimer = 0;
    this.nitroActiveTimer = 0;
    this.wheelieBoostActive = false;
    this.fumeBoostActive = false;
    this.thrustersFiring = false;
    this.afterburnerFiring = false;
    this.special.reset();
  }

  onPerfectStart(parts: PartComputedModifiers): void {
    this.startBoostTimer = Math.max(1.2, parts.startBoostDur);
    this.nitroPct = Math.min(100, this.nitroPct + 35);
  }

  onPickupCoin(parts: PartComputedModifiers): void {
    if (parts.coinBoostDur > 0) {
      this.coinBoostTimer = Math.min(parts.coinBoostMaxStack, this.coinBoostTimer + parts.coinBoostDur);
    }
    this.nitroPct = Math.min(100, this.nitroPct + 3 * parts.nitroRechargeMult);
  }

  onPickupFuel(parts: PartComputedModifiers): void {
    this.fuelPct = 100;
    this.emptyFuelGraceTimer = 0;
    this.emptyFuelStopTimer = 0;
    if (parts.fuelBoostDur > 0) {
      this.fuelBoostTimer = Math.max(this.fuelBoostTimer, parts.fuelBoostDur);
    }
  }

  step(
    pw: PhysicsWorld,
    asm: VehicleAssembly,
    stats: EffectiveVehicleStats,
    parts: PartComputedModifiers,
    input: InputFrame,
    slopeAngleRad: number,
    gravityY: number,
    surfaceFrictionMult: number,
    dt: number
  ): ControllerStepEvents {
    const ev: ControllerStepEvents = {};
    const c = asm.chassis;
    const pos = c.getPosition();
    const vel = c.getLinearVelocity();
    const groundedFlags = pw.getWheelGroundedFlags(asm.wheels.length);
    const anyGrounded = groundedFlags.some(Boolean);
    const rearGrounded = groundedFlags[0] ?? false;
    const frontGrounded = groundedFlags[groundedFlags.length - 1] ?? false;

    if (this.jumpShockCooldown > 0) this.jumpShockCooldown = Math.max(0, this.jumpShockCooldown - dt);
    if (this.startBoostTimer > 0) this.startBoostTimer = Math.max(0, this.startBoostTimer - dt);
    if (this.flipBoostTimer > 0) this.flipBoostTimer = Math.max(0, this.flipBoostTimer - dt);
    if (this.landingBoostTimer > 0) this.landingBoostTimer = Math.max(0, this.landingBoostTimer - dt);
    if (this.turboBoostTimer > 0) this.turboBoostTimer = Math.max(0, this.turboBoostTimer - dt);
    if (this.fuelBoostTimer > 0) this.fuelBoostTimer = Math.max(0, this.fuelBoostTimer - dt);
    if (this.coinBoostTimer > 0) this.coinBoostTimer = Math.max(0, this.coinBoostTimer - dt);
    if (this.nitroActiveTimer > 0) this.nitroActiveTimer = Math.max(0, this.nitroActiveTimer - dt);

    // 1. Nitro Button
    if (input.nitroPressed && (parts.hasNitro || this.nitroPct >= 25)) {
      if (this.nitroPct >= 20) {
        this.nitroPct = Math.max(0, this.nitroPct - 35);
        this.nitroActiveTimer = 1.1;
      }
    }
    this.nitroPct = Math.min(100, this.nitroPct + 4 * parts.nitroRechargeMult * dt);

    // 2. Fuel Drain & Grace Period (Chapter 4.3)
    const hasFuel = this.fuelPct > 0;
    const drainMult = (this.afterburnerFiring ? parts.afterburnerDrainMult : 1.0) * stats.fuelDrainMult;
    const throttleNum = hasFuel ? (input.gas ? 1 : input.brake ? 0.5 : 0) : 0;
    const baseDrainPct = (100 / Math.max(12, stats.fuelCapacitySec)) * (0.28 + 0.72 * throttleNum) * drainMult;
    this.fuelPct = Math.max(0, this.fuelPct - baseDrainPct * dt);

    if (this.fuelPct <= 0) {
      this.emptyFuelGraceTimer += dt;
      if (Math.hypot(vel.x, vel.y) < 0.65) {
        this.emptyFuelStopTimer += dt;
        if (this.emptyFuelStopTimer > 2.2) {
          ev.outOfFuel = true;
        }
      } else {
        this.emptyFuelStopTimer = 0;
      }
    }

    // 3. Fume Boost (fuel <= 18% or 28% in Beyond-Max)
    this.fumeBoostActive = parts.fumeThresholdPct > 0 && this.fuelPct > 0 && this.fuelPct <= parts.fumeThresholdPct;

    // 4. Simultaneous Pedal Chord: Jump Shocks (tap) & Thrusters (hold >120ms / air)
    if (input.chordTap && anyGrounded && parts.hasJumpShocks && this.jumpShockCooldown <= 0) {
      c.applyLinearImpulse(planck.Vec2(0, c.getMass() * parts.jumpShockImpulse), c.getWorldCenter(), true);
      this.jumpShockCooldown = parts.jumpShockCooldown;
      ev.jumpShock = true;
    }

    if (input.chordHeld) {
      this.chordHoldTimer += dt;
    } else {
      this.chordHoldTimer = 0;
    }

    const canThrust = (parts.hasThrusters || asm.spec.hasBuiltInThrusters) && hasFuel;
    this.thrustersFiring = canThrust && input.chordHeld && (this.chordHoldTimer > 0.12 || !anyGrounded);
    if (this.thrustersFiring) {
      const mult = parts.hasThrusters ? parts.thrusterForceMult : 1.45;
      const gMag = Math.abs(gravityY);
      const angle = c.getAngle();
      const fx = -Math.sin(angle) * c.getMass() * gMag * mult;
      const fy = Math.cos(angle) * c.getMass() * gMag * mult;
      c.applyForceToCenter(planck.Vec2(fx * 0.45, fy), true);
      this.fuelPct = Math.max(0, this.fuelPct - (parts.thrusterFuelPerSec * 1.4) * dt);
    }

    // 5. Overcharged Turbo
    if (parts.hasOverchargedTurbo && input.gas && hasFuel && this.turboBoostTimer <= 0) {
      this.turboChargeTimer += dt;
      if (this.turboChargeTimer >= parts.turboChargeSec) {
        this.turboBoostTimer = parts.turboDur;
        this.turboChargeTimer = 0;
      }
    } else {
      this.turboChargeTimer = Math.max(0, this.turboChargeTimer - dt * 1.8);
    }

    // 6. Vehicle Specials (Muscle Burnout / CC-EV Regen)
    const specOut = this.special.step(asm.spec, input.gas, input.brake, vel.x, Math.abs(c.getAngularVelocity()) > 3.2 && !anyGrounded, dt);
    if (specOut.launchImpulse > 0) {
      c.applyLinearImpulse(planck.Vec2(c.getMass() * specOut.launchImpulse, 0), c.getWorldCenter(), true);
    }

    // 7. Wheelie & Air Tracking (Flips + Landing Boost!)
    if (anyGrounded) {
      if (this.wasAirborne) {
        // Touchdown!
        if (this.airTimer >= 0.45) {
          this.maxAirTimeS = Math.max(this.maxAirTimeS, this.airTimer);
          ev.airCompleted = this.airTimer;
        }
        const pitchErr = Math.abs(wrapAngle(c.getAngle() - slopeAngleRad));
        if (parts.hasLandingBoost && this.airTimer >= 0.35 && pitchErr < (24 * Math.PI) / 180) {
          this.landingBoostTimer = parts.landingBoostDur;
          this.nitroPct = Math.min(100, this.nitroPct + 18 * parts.nitroRechargeMult);
          ev.landingBoost = true;
        }
        this.wasAirborne = false;
        this.airTimer = 0;
        this.airAngleAccum = 0;
      }

      if (rearGrounded && !frontGrounded && vel.x > 1.5) {
        if (this.wheelieTimer === 0) this.lastWheelieStartX = pos.x;
        this.wheelieTimer += dt;
        this.wheelieDistM = Math.max(0, pos.x - this.lastWheelieStartX);
        this.maxWheelieDistM = Math.max(this.maxWheelieDistM, this.wheelieDistM);
        this.wheelieBoostActive = this.wheelieTimer >= parts.wheelieTriggerS;
      } else {
        if (this.wheelieDistM >= 12) ev.wheelieCompleted = Math.round(this.wheelieDistM);
        this.wheelieTimer = 0;
        this.wheelieDistM = 0;
        this.wheelieBoostActive = false;
      }
    } else {
      this.wasAirborne = true;
      this.wheelieBoostActive = false;
      this.airTimer += dt;
      this.airAngleAccum += c.getAngularVelocity() * dt;
      if (this.airAngleAccum >= Math.PI * 1.82) {
        this.airAngleAccum -= Math.PI * 2;
        this.flipsTotal += 1;
        if (parts.flipBoostDur > 0) this.flipBoostTimer = Math.min(5.0, this.flipBoostTimer + parts.flipBoostDur);
        this.nitroPct = Math.min(100, this.nitroPct + 25 * parts.nitroRechargeMult);
        ev.flipped = 'BACKFLIP';
      } else if (this.airAngleAccum <= -Math.PI * 1.82) {
        this.airAngleAccum += Math.PI * 2;
        this.flipsTotal += 1;
        if (parts.flipBoostDur > 0) this.flipBoostTimer = Math.min(5.0, this.flipBoostTimer + parts.flipBoostDur);
        this.nitroPct = Math.min(100, this.nitroPct + 25 * parts.nitroRechargeMult);
        ev.flipped = 'FRONTFLIP';
      }

      // Wings Glide Lift while falling!
      if (parts.wingLift > 0 && vel.y < 0) {
        c.applyForceToCenter(planck.Vec2(vel.x * parts.wingLift * 3.5, -vel.y * c.getMass() * parts.wingLift * 0.48), true);
      }

      // Mid-air pitch control (Gas = CCW backflip, Brake = CW frontflip)
      const cap = Math.max(stats.maxAirAngVel, parts.airAngVelCap);
      const alpha = stats.airTorqueAlpha * parts.airPitchMult;
      if (input.gas && !input.brake && c.getAngularVelocity() < cap) {
        c.applyTorque(c.getInertia() * alpha, true);
      } else if (input.brake && !input.gas && c.getAngularVelocity() > -cap) {
        c.applyTorque(-c.getInertia() * alpha, true);
      }
    }

    // 8. Combined Boost Acceleration & Speed Ceiling
    let boostAccel = specOut.extraAccel;
    let capBonus = 0;
    if (this.startBoostTimer > 0) { boostAccel += Math.max(16, parts.startBoostAccel); capBonus += 0.28; }
    if (this.flipBoostTimer > 0) { boostAccel += parts.flipBoostAccel; capBonus += 0.2; }
    if (this.landingBoostTimer > 0) { boostAccel += parts.landingBoostAccel; capBonus += 0.24; }
    if (this.turboBoostTimer > 0) { boostAccel += parts.turboAccel; capBonus += 0.3; }
    if (this.fuelBoostTimer > 0) { boostAccel += parts.fuelBoostAccel; capBonus += 0.35; }
    if (this.coinBoostTimer > 0) { boostAccel += parts.coinBoostAccel; capBonus += 0.16; }
    if (this.wheelieBoostActive) { boostAccel += parts.wheelieAccel; capBonus += parts.wheelieCapBonus; }
    if (this.fumeBoostActive) { boostAccel += parts.fumeAccel; capBonus += parts.fumeCapBonus; }
    if (this.nitroActiveTimer > 0) { boostAccel += Math.max(24, parts.nitroAccel); capBonus += Math.max(0.4, parts.nitroCapBonus); }

    this.afterburnerFiring = parts.hasAfterburner && input.gas && hasFuel && this.rpmNorm > 0.65;
    if (this.afterburnerFiring) { boostAccel += parts.afterburnerAccel; capBonus += 0.22; }

    this.boostPressure = clamp(boostAccel / 45, 0, 1);

    if (boostAccel > 0 && anyGrounded && !asm.driver.neckSnapped) {
      const ang = c.getAngle();
      c.applyForceToCenter(planck.Vec2(Math.cos(ang) * c.getMass() * boostAccel * 0.42, Math.sin(ang) * c.getMass() * boostAccel * 0.22), true);
    }

    // 9. Wheel Motor Torque & RPM Curve (Chapter 4.1)
    const omegaMax = (stats.topSpeedMps * (1 + capBonus)) / asm.spec.wheelRadius;
    let avgOmega = 0;
    for (const wb of asm.wheels) avgOmega += Math.abs(wb.getAngularVelocity());
    avgOmega /= Math.max(1, asm.wheels.length);
    this.rpmNorm = clamp(avgOmega / Math.max(1, omegaMax), 0.08, 1.15);

    const curve = this.rpmNorm < 0.55 ? 1.15 : this.rpmNorm < 0.95 ? 1.15 - ((this.rpmNorm - 0.55) / 0.4) * 0.5 : 0.65;
    const iceEffect = surfaceFrictionMult < 0.7 ? Math.max(surfaceFrictionMult, 1 - parts.iceSlipNeutralize) : surfaceFrictionMult;
    const totalTorque = stats.motorTorque * curve * (this.fumeBoostActive ? 1.25 : 1.0) * (this.nitroActiveTimer > 0 ? 1.35 : 1.0) * (0.7 + iceEffect * 0.3);

    for (let i = 0; i < asm.wheelJoints.length; i++) {
      const j = asm.wheelJoints[i];
      const isFront = i === asm.wheelJoints.length - 1;
      const share = asm.wheelJoints.length === 1 ? 1 : isFront ? stats.driveFrontRatio : (1 - stats.driveFrontRatio) / Math.max(1, asm.wheelJoints.length - 1);
      if (share <= 0.01 && !input.brake) {
        j.enableMotor(false);
        continue;
      }
      j.enableMotor(true);
      if (hasFuel && input.gas && !input.brake) {
        j.setMotorSpeed(-omegaMax); // Negative Box2D angular vel rolls wheel right (+X)!
        j.setMaxMotorTorque(Math.max(4, totalTorque * share));
        if (anyGrounded && i === 0) {
          c.applyTorque(c.getMass() * 0.08 * (1 - stats.driveFrontRatio * 0.6), true); // Lively wheelie reaction torque!
        }
      } else if (input.brake && !input.gas) {
        if (vel.x > 1.5) {
          j.setMotorSpeed(0);
          j.setMaxMotorTorque(totalTorque * 0.9);
        } else {
          j.setMotorSpeed(omegaMax * 0.45);
          j.setMaxMotorTorque(Math.max(6, totalTorque * share * 0.8));
        }
      } else {
        j.setMotorSpeed(0);
        j.setMaxMotorTorque(1.5);
      }
    }

    // 10. Downforce & Aero Drag
    const spd2 = vel.x * vel.x + vel.y * vel.y;
    const spMult = asm.spoilerHp > 0 ? parts.spoilerDownforceMult : 1.0;
    if (anyGrounded && vel.x > 4) {
      c.applyForceToCenter(planck.Vec2(0, -stats.downforceCoeff * spMult * vel.x * vel.x * 12), true);
    }
    if (spd2 > 1) {
      const drag = -0.01 * Math.sqrt(spd2);
      c.applyForceToCenter(planck.Vec2(vel.x * drag, vel.y * drag), true);
    }

    // 11. Driver ragdoll & upside-down neck snap check
    asm.driver.updateSpring(input.gas && hasFuel, input.brake);
    const upsideDown = Math.abs(wrapAngle(c.getAngle())) > Math.PI * 0.62;
    if (upsideDown && pw.headTouchingGround && Math.abs(vel.x) < 1.2) {
      asm.driver.upsideDownTimer += dt;
      if (asm.driver.upsideDownTimer > 0.35 && asm.rollcageHp <= 0) {
        asm.driver.snapNeck(pw);
        ev.neckSnap = true;
      }
    } else {
      asm.driver.upsideDownTimer = 0;
    }

    return ev;
  }
}
