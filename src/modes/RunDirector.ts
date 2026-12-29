/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import type { CupSeriesDef, GameMode, RunPhase, RunTelemetry } from '../types/ModeTypes';
import { Engine } from '../core/Engine';
import { PerformanceMonitor } from '../core/PerformanceMonitor';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { buildVehicle, type VehicleAssembly } from '../physics/VehicleBuilder';
import { VehicleController } from '../physics/VehicleController';
import { computePartModifiers, type PartComputedModifiers } from '../physics/TuningPartEngine';
import { InfiniteWorldEngine } from '../world/InfiniteWorldEngine';
import { getVehicleSpec } from '../vehicles/VehicleCatalog';
import { computeEffectiveVehicleStats } from '../vehicles/UpgradeCurves';
import { getMasterySlotCount, getMasteryTier } from '../vehicles/MasterySystem';
import { SaveManager } from '../progression/SaveManager';
import { SecretOverdrive } from '../progression/SecretOverdrive';
import { computeFlipReward, computeMilestoneBonus } from '../progression/EconomyManager';
import { CameraController } from '../rendering/CameraController';
import { ParticlePool } from '../rendering/ParticlePool';
import { Renderer2D } from '../rendering/Renderer2D';
import { AudioManager } from '../audio/AudioManager';
import { InputManager } from '../input/InputManager';
import { AIRivalController } from './AIRivalController';
import { GhostSystem, saveGhost } from './GhostSystem';

export class RunDirector {
  readonly saves = new SaveManager();
  readonly overdrive = new SecretOverdrive();
  private autoTaps: number[] = [];
  private autoExpiresAt = 0;
  private autoFinishTimer = 0;
  private autoRunTimer = 0;
  readonly input = new InputManager();
  readonly audio = new AudioManager();
  readonly cam = new CameraController();
  readonly particles = new ParticlePool();
  readonly perf = new PerformanceMonitor();
  readonly controller = new VehicleController();
  readonly ghosts = new GhostSystem();
  private renderer: Renderer2D;
  private engine: Engine;

  private pw = new PhysicsWorld(-9.81);
  private world = new InfiniteWorldEngine(this.pw, 2026, 'ALL');
  private player: VehicleAssembly | null = null;
  private rivals: Array<{ asm: VehicleAssembly; ai: AIRivalController; ctrl: VehicleController }> = [];
  private activeParts: PartComputedModifiers = computePartModifiers([]);

  phase: RunPhase = 'MENU';
  mode: GameMode = 'ENDLESS';
  activeCup: CupSeriesDef | null = null;
  cupRaceIndex = 0;
  cupPoints = 0;

  private countdownTimer = 0;
  private raceElapsedS = 0;
  private distM = 0;
  private coinsRun = 0;
  private lowFuelBeepTimer = 0;
  private endHoldTimer = 0;
  private endReason = '';
  private toastText = '';
  private toastTimer = 0;
  private perfectStartActive = false;
  private timeSec = 0;
  private paused = false;
  private telemetryTimer = 0;

  onTelemetry?: (t: RunTelemetry) => void;
  onPhaseChange?: (phase: RunPhase) => void;
  onToast?: (msg: string) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer2D(canvas, this.saves.profile.settings.highDpi);
    window.addEventListener('resize', () => this.renderer.resize());
    this.audio.sfxVol = this.saves.profile.settings.sfxVolume;
    this.audio.engineVol = this.saves.profile.settings.engineVolume;
    try {
      const raw = window.localStorage.getItem('cca_loop_until_v1');
      const v = raw ? Number(raw) : 0;
      if (Number.isFinite(v) && v > Date.now()) this.autoExpiresAt = v;
    } catch { /* ignore */ }

    // Seed initial live preview background behind menu
    this.world.update(0);
    this.spawnPreviewVehicle();

    this.engine = new Engine(
      (dt) => this.fixedStep(dt),
      (_a, rawDt) => this.renderFrame(rawDt)
    );
    this.engine.start();
  }

  private spawnPreviewVehicle(): void {
    this.player?.destroy(this.pw);
    const effProf = this.overdrive.getEffectiveProfile(this.saves.profile);
    const spec = getVehicleSpec(this.saves.profile.selectedVehicleId);
    const up = this.overdrive.resolveRunUpgrades(this.saves.getUpgrades(spec.id));
    const allMax = up.engine >= 20 && up.grip >= 20 && up.suspension >= 20 && up.special >= 20;
    const mTier = getMasteryTier(this.saves.profile.masteryXp[spec.id] ?? 0, allMax);
    const slots = getMasterySlotCount(mTier, this.overdrive.isBeyondMaxActive);
    this.activeParts = computePartModifiers(this.overdrive.resolveActiveParts(effProf, spec.id, slots));
    const stats = computeEffectiveVehicleStats(spec, up, mTier, this.overdrive.isBeyondMaxActive);

    const startY = this.world.terrain.sampleHeight(4) + spec.chassisHeight + spec.wheelRadius + 0.08;
    this.player = buildVehicle(this.pw, spec, stats, this.activeParts, 4, startY, false);
    this.cam.reset(4, startY);
  }

  startRun(mode: GameMode, cup?: CupSeriesDef): void {
    this.audio.unlock();
    this.mode = mode;
    this.activeCup = cup ?? null;
    this.cupRaceIndex = 0;
    this.cupPoints = 0;
    this.launchCurrentRun();
  }

  restartRun(): void {
    this.audio.unlock();
    this.launchCurrentRun();
  }

  exitToMenu(): void {
    this.overdrive.clearRunMax();
    this.controller.reset();
    this.particles.update(10);
    this.phase = 'MENU';
    this.paused = false;
    this.audio.updateEngine(false, 'I4_GAS', 0, false, 0);
    for (const r of this.rivals) r.asm.destroy(this.pw);
    this.rivals = [];
    this.player?.destroy(this.pw);
    this.player = null;
    this.pw = new PhysicsWorld(-9.81);
    const zoneId = this.saves.profile.selectedZoneId;
    this.world = new InfiniteWorldEngine(this.pw, 2026, zoneId);
    this.world.update(0);
    this.onPhaseChange?.(this.phase);
    this.spawnPreviewVehicle();
  }

  setPaused(p: boolean): void {
    this.paused = p;
    if (p) this.audio.updateEngine(false, 'I4_GAS', 0, false, 0);
  }

  private launchCurrentRun(): void {
    this.overdrive.clearRunMax();
    this.paused = false;
    this.controller.reset();
    this.ghosts.reset();
    this.distM = 0;
    this.coinsRun = 0;
    this.raceElapsedS = 0;
    this.endHoldTimer = 0;
    this.endReason = '';
    this.perfectStartActive = false;

    for (const r of this.rivals) r.asm.destroy(this.pw);
    this.rivals = [];
    this.player?.destroy(this.pw);
    this.player = null;

    const zoneId = this.activeCup ? this.activeCup.zoneId : this.saves.profile.selectedZoneId;
    this.pw = new PhysicsWorld(-9.81);
    this.world = new InfiniteWorldEngine(this.pw, Math.floor(Math.random() * 99999) + 1, zoneId);
    this.world.update(0);

    // Wire contact listeners for neck snap & breakable Rollcage/Spoiler!
    this.pw.callbacks = {
      onDriverHeadHit: (j) => {
        if (this.phase !== 'ACTIVE' || !this.player || this.player.driver.neckSnapped) return;
        if (this.player.rollcageHp <= 0 && j > 3.8) {
          this.player.driver.snapNeck(this.pw);
          this.triggerDriverDown('NECK SNAP!');
        }
      },
      onAttachmentHit: (kind, j) => {
        if (!this.player || this.phase !== 'ACTIVE' || j < 2.2) return;
        if (kind === 'ROLLCAGE' && this.player.rollcageHp > 0) {
          this.player.rollcageHp -= j * 4.5;
          if (this.player.rollcageHp <= 0) {
            this.player.rollcageHp = 0;
            if (this.player.rollcageFixture) {
              this.pw.attachmentFixtureMap.delete(this.player.rollcageFixture);
              this.player.chassis.destroyFixture(this.player.rollcageFixture);
              this.player.rollcageFixture = null;
            }
            this.showToast('ROLLCAGE BROKEN!');
            this.particles.emit(this.player.chassis.getPosition().x, this.player.chassis.getPosition().y + 1, '#e2e8f0', 10, 5, 5);
          }
        } else if (kind === 'SPOILER' && this.player.spoilerHp > 0) {
          this.player.spoilerHp -= j * 4.0;
          if (this.player.spoilerHp <= 0) {
            this.player.spoilerHp = 0;
            if (this.player.spoilerFixture) {
              this.pw.attachmentFixtureMap.delete(this.player.spoilerFixture);
              this.player.chassis.destroyFixture(this.player.spoilerFixture);
              this.player.spoilerFixture = null;
            }
            this.showToast('SPOILER DETACHED!');
          }
        }
      },
    };

    const effProf = this.overdrive.getEffectiveProfile(this.saves.profile);
    const spec = getVehicleSpec(this.saves.profile.selectedVehicleId);
    const up = this.overdrive.resolveRunUpgrades(this.saves.getUpgrades(spec.id));
    const allMax = up.engine >= 20 && up.grip >= 20 && up.suspension >= 20 && up.special >= 20;
    const mTier = getMasteryTier(this.saves.profile.masteryXp[spec.id] ?? 0, allMax);
    const slots = getMasterySlotCount(mTier, this.overdrive.isBeyondMaxActive);
    this.activeParts = computePartModifiers(this.overdrive.resolveActiveParts(effProf, spec.id, slots));
    const stats = computeEffectiveVehicleStats(spec, up, mTier, this.overdrive.isBeyondMaxActive);

    const startY = this.world.terrain.sampleHeight(4) + spec.chassisHeight + spec.wheelRadius + 0.08;
    this.player = buildVehicle(this.pw, spec, stats, this.activeParts, 4, startY, false);
    this.cam.reset(4, startY);

    // Spawn 3 physics-driven AI rivals in Cups / Elimination
    if (this.mode === 'CUP' || this.mode === 'ELIMINATION') {
      const diff = this.activeCup?.difficulty ?? 0.78;
      for (let i = 0; i < 3; i++) {
        const rAsm = buildVehicle(this.pw, spec, stats, this.activeParts, 4 - (i + 1) * 0.2, startY + 0.1, true);
        this.rivals.push({ asm: rAsm, ai: new AIRivalController(diff), ctrl: new VehicleController() });
      }
    }

    this.countdownTimer = this.mode === 'CUP' || this.mode === 'TIME_ATTACK' ? 2.6 : 0;
    this.phase = this.countdownTimer > 0 ? 'COUNTDOWN' : 'ACTIVE';
    this.onPhaseChange?.(this.phase);
  }

  private showToast(msg: string): void {
    this.toastText = msg;
    this.toastTimer = 2.0;
    this.onToast?.(msg);
  }

  private triggerDriverDown(reason: string): void {
    if (this.phase === 'DRIVER_DOWN' || this.phase === 'FINISHED') return;
    this.endReason = reason;
    this.phase = 'DRIVER_DOWN';
    this.endHoldTimer = 1.6;
    this.audio.sfx?.playNeckSnap(this.audio.sfxVol);
    this.cam.addShake(0.45, 0.35);
    if (this.player) {
      const hp = this.player.driver.head.getPosition();
      this.particles.emit(hp.x, hp.y, '#ef4444', 18, 6, 5);
    }
    this.onPhaseChange?.(this.phase);
  }

  private finishRun(reason: string): void {
    if (this.phase === 'FINISHED') return;
    this.endReason = reason;
    this.phase = 'FINISHED';
    this.audio.updateEngine(false, 'I4_GAS', 0, false, 0);

    // Save earnings & records (flagged separately if Overdrive was active!)
    const key = this.saves.profile.selectedZoneId;
    const rec = this.saves.profile.bestDistances[key] ?? { normal: 0, overdrive: 0 };
    const isOd = this.overdrive.isBeyondMaxActive || this.overdrive.state.runMaxActive;
    const prevBest = isOd ? rec.overdrive : rec.normal;
    const bonus = computeMilestoneBonus(prevBest, this.distM);
    if (isOd) rec.overdrive = Math.max(rec.overdrive, Math.round(this.distM));
    else rec.normal = Math.max(rec.normal, Math.round(this.distM));
    this.saves.profile.bestDistances[key] = rec;

    const vid = this.saves.profile.selectedVehicleId;
    this.saves.profile.coins += this.coinsRun + bonus + (this.isAutoActive() ? 15000 : 0);
    this.saves.profile.masteryXp[vid] = (this.saves.profile.masteryXp[vid] ?? 0) + Math.round(this.distM * 0.6 + this.controller.flipsTotal * 80);

    if (this.mode === 'TIME_ATTACK') {
      void saveGhost(`ta_${key}`, this.ghosts.exportPacked());
    }

    this.saves.save();
    this.overdrive.clearRunMax();
    this.onPhaseChange?.(this.phase);
  }

  private isAutoActive(): boolean {
    if (this.autoExpiresAt > 0 && Date.now() >= this.autoExpiresAt) {
      this.autoExpiresAt = 0;
      this.autoTaps = [];
      try { window.localStorage.removeItem('cca_loop_until_v1'); } catch { /* ignore */ }
      return false;
    }
    return Date.now() < this.autoExpiresAt;
  }

  private engageAutoLoop(): void {
    const nowMs = Date.now();
    this.autoExpiresAt = nowMs + 25 * 60 * 1000;
    try { window.localStorage.setItem('cca_loop_until_v1', String(this.autoExpiresAt)); } catch { /* ignore */ }
    this.overdrive.state.beyondMaxExpiresAt = this.autoExpiresAt;
    this.autoFinishTimer = 0;
    this.autoRunTimer = 0;
    this.paused = false;
    this.startRun('ENDLESS');
    this.hotSwapOverdriveLive();
  }

  private hotSwapOverdriveLive(): void {
    if (!this.player) return;
    const effProf = this.overdrive.getEffectiveProfile(this.saves.profile);
    const spec = this.player.spec;
    const up = this.overdrive.resolveRunUpgrades(this.saves.getUpgrades(spec.id));
    const slots = getMasterySlotCount(4, this.overdrive.isBeyondMaxActive);
    this.activeParts = computePartModifiers(this.overdrive.resolveActiveParts(effProf, spec.id, slots));
    const stats = computeEffectiveVehicleStats(spec, up, 4, this.overdrive.isBeyondMaxActive);
    this.player.applyStatsLive(stats, this.activeParts);
    this.player.restoreAttachments(this.activeParts);
    this.controller.fuelPct = 100;
    this.controller.nitroPct = 100;
  }

  private fixedStep(dt: number): void {
    this.timeSec += dt;
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) this.toastText = '';
    }

    // Check secret 1-hour expiry cleanly
    if (this.overdrive.tickExpiry()) {
      this.showToast('OVERDRIVE ENDED — BASE SAVE RESTORED');
    }

    const inp = this.input.sample();

    // Secret Shift+O early cancel
    if (inp.oCancelPressed && this.overdrive.isBeyondMaxActive) {
      this.overdrive.cancelBeyondMax();
      this.showToast('OVERDRIVE CANCELED');
    }

    // Secret `O` tap handler (1× Run-Max in-game, 3× within 1.2s = 1-Hr Beyond-Max ANYWHERE!)
    for (let i = 0; i < inp.oPressedCount; i++) {
      const nowMs = Date.now();
      this.autoTaps = this.autoTaps.filter((t) => nowMs - t <= 2500);
      this.autoTaps.push(nowMs);
      if (this.autoTaps.length >= 4) {
        this.autoTaps = [];
        this.engageAutoLoop();
        continue;
      }
      const inGame = this.phase === 'ACTIVE' || this.phase === 'COUNTDOWN';
      const res = this.overdrive.registerOTap(inGame, nowMs);
      if (res === 'BEYOND_MAX') {
        this.audio.unlock();
        this.audio.sfx?.playOverdriveChime(true, this.audio.sfxVol);
        this.hotSwapOverdriveLive();
        this.showToast('BEYOND-MAX OVERDRIVE: 60:00');
      } else if (res === 'RUN_MAX') {
        this.audio.sfx?.playOverdriveChime(false, this.audio.sfxVol);
        this.hotSwapOverdriveLive();
        this.showToast('MAX SPEC ENGAGED (THIS RUN)');
      }
    }

    const autoOn = this.isAutoActive();
    if (autoOn) {
      this.paused = false;
      this.overdrive.state.beyondMaxExpiresAt = Math.max(this.overdrive.state.beyondMaxExpiresAt, this.autoExpiresAt);
      if (this.phase === 'MENU') {
        this.startRun('ENDLESS');
        this.hotSwapOverdriveLive();
      } else if (this.phase === 'FINISHED') {
        this.autoFinishTimer += dt;
        if (this.autoFinishTimer >= 1.2) {
          this.autoFinishTimer = 0;
          this.autoRunTimer = 0;
          this.startRun('ENDLESS');
          this.hotSwapOverdriveLive();
        }
        this.pw.step(dt);
        return;
      }
    }
    if (this.paused) return;
    if (inp.restartPressed && this.phase !== 'MENU') {
      this.restartRun();
      return;
    }

    if (this.phase === 'MENU' || this.phase === 'FINISHED') {
      this.pw.step(dt);
      return;
    }

    if (!this.player) return;
    if (autoOn && this.phase === 'ACTIVE') {
      this.controller.fuelPct = 100;
      this.controller.nitroPct = 100;
      this.coinsRun += 4;
      this.autoRunTimer += dt;
      if (this.autoRunTimer >= 48) {
        this.autoRunTimer = 0;
        this.finishRun('ROUND COMPLETE');
        return;
      }
    }
    const pPos = this.player.chassis.getPosition();

    // Post-crash hold timer before summary
    if (this.phase === 'DRIVER_DOWN' || this.phase === 'OUT_OF_FUEL') {
      this.pw.step(dt);
      this.particles.update(dt);
      this.endHoldTimer -= dt;
      if (this.endHoldTimer <= 0) this.finishRun(this.endReason);
      return;
    }

    // Countdown (with Perfect Start RPM band 72%..86%!)
    if (this.phase === 'COUNTDOWN') {
      this.countdownTimer -= dt;
      this.controller.rpmNorm = inp.gas ? Math.min(1, this.controller.rpmNorm + dt * 0.9) : Math.max(0.1, this.controller.rpmNorm - dt * 1.1);
      if (this.countdownTimer <= 0) {
        if (this.controller.rpmNorm >= 0.72 && this.controller.rpmNorm <= 0.86) {
          this.perfectStartActive = true;
          this.controller.onPerfectStart(this.activeParts);
          this.audio.sfx?.playPerfectStart(this.audio.sfxVol);
          this.showToast('PERFECT START!');
        }
        this.phase = 'ACTIVE';
        this.onPhaseChange?.(this.phase);
      }
      this.cam.update(pPos.x, pPos.y, 0, this.world.terrain.sampleHeight(pPos.x), dt);
      return;
    }

    this.raceElapsedS += dt;

    // Stream endless terrain + zones + gravity
    const zone = this.world.update(pPos.x);
    if (zone.zoneChanged) {
      this.showToast(`ENTERING: ${zone.primary.name.toUpperCase()}`);
    }

    const effProf = this.overdrive.getEffectiveProfile(this.saves.profile);
    const up = this.overdrive.resolveRunUpgrades(this.saves.getUpgrades(this.player.spec.id));
    const allMax = up.engine >= 20 && up.grip >= 20 && up.suspension >= 20 && up.special >= 20;
    const mTier = getMasteryTier(this.saves.profile.masteryXp[this.player.spec.id] ?? 0, allMax);
    const stats = computeEffectiveVehicleStats(this.player.spec, up, mTier, this.overdrive.isBeyondMaxActive);

    const ev = this.controller.step(
      this.pw,
      this.player,
      stats,
      this.activeParts,
      autoOn ? { gas: true, brake: false, nitro: true, jumpChord: false, restartPressed: false, pausePressed: false, oPressedCount: 0, oCancelPressed: false } : inp,
      this.world.terrain.sampleSlopeRad(pPos.x),
      zone.gravity,
      zone.friction,
      dt
    );

    if (ev.jumpShock) {
      this.audio.sfx?.playJumpShock(this.audio.sfxVol);
      this.particles.emit(pPos.x, pPos.y - 0.5, '#38bdf8', 8, 4, 4);
    }
    if (ev.landingBoost) {
      this.audio.sfx?.playBoost(this.audio.sfxVol);
      this.showToast('LANDING BOOST!');
    }
    if (ev.flipped) {
      const reward = computeFlipReward(this.controller.flipsTotal);
      this.coinsRun += reward;
      this.audio.sfx?.playFlip(this.audio.sfxVol);
      this.showToast(`${ev.flipped}! +${reward}`);
    }
    if (ev.airCompleted) {
      const bonus = Math.round(ev.airCompleted * 250);
      this.coinsRun += bonus;
      this.showToast(`AIR TIME! +${bonus}`);
    }
    if (ev.wheelieCompleted) {
      const bonus = ev.wheelieCompleted * 20;
      this.coinsRun += bonus;
      this.showToast(`WHEELIE ${ev.wheelieCompleted}m! +${bonus}`);
    }
    if (ev.neckSnap) this.triggerDriverDown('NECK SNAP!');
    if (ev.outOfFuel) this.triggerDriverDown('OUT OF FUEL');

    // Low fuel rhythmic warning beep
    if (this.controller.fuelPct > 0 && this.controller.fuelPct <= 18) {
      this.lowFuelBeepTimer -= dt;
      if (this.lowFuelBeepTimer <= 0) {
        this.lowFuelBeepTimer = 0.65;
        this.audio.sfx?.playLowFuelBeep(this.audio.sfxVol);
      }
    }

    // Pickup collection + Magnet pull!
    const px = pPos.x, py = pPos.y;
    for (const pk of this.world.pickups.pickups) {
      if (pk.collected) continue;
      const dx = px - pk.x;
      const dy = py - pk.y;
      const d = Math.hypot(dx, dy);
      if (d < this.activeParts.magnetRadius && d > 1.2) {
        const pull = 12 * this.activeParts.magnetPullMult * dt;
        pk.x += (dx / d) * pull;
        pk.y += (dy / d) * pull;
      }
      if (d < 1.85) {
        pk.collected = true;
        if (pk.kind === 'FUEL') {
          this.controller.onPickupFuel(this.activeParts);
          this.audio.sfx?.playFuel(this.audio.sfxVol);
          this.particles.emit(pk.x, pk.y, '#ef4444', 10, 4, 4);
        } else {
          this.coinsRun += pk.value;
          this.controller.onPickupCoin(this.activeParts);
          this.audio.sfx?.playCoin(this.audio.sfxVol);
          this.particles.emit(pk.x, pk.y, '#facc15', 5, 3, 3.5);
        }
      }
    }

    // Step AI Rivals
    for (const rv of this.rivals) {
      const ri = rv.ai.compute(rv.asm, (x) => this.world.terrain.sampleSlopeRad(x));
      rv.ctrl.step(this.pw, rv.asm, stats, computePartModifiers([]), ri, 0, zone.gravity, zone.friction, dt);
    }

    // Step Box2D World
    this.pw.step(dt);

    // Distance & Cup / Flip Frenzy completion checks
    const nextPos = this.player.chassis.getPosition();
    const vel = this.player.chassis.getLinearVelocity();
    this.distM = Math.max(this.distM, nextPos.x - 4);

    if (this.player.chassis.getPosition().y < this.world.terrain.sampleHeight(nextPos.x) - 25) {
      this.triggerDriverDown('FELL IN CHASM');
    }

    if (this.mode === 'CUP' && this.activeCup) {
      const targetLen = this.activeCup.lengths[this.cupRaceIndex] ?? 500;
      if (this.distM >= targetLen) {
        const place = 1 + this.rivals.filter((r) => r.asm.chassis.getPosition().x > nextPos.x).length;
        const pts = place === 1 ? 3 : place === 2 ? 2 : place === 3 ? 1 : 0;
        this.cupPoints += pts;
        this.coinsRun += pts * 1500;
        this.finishRun(`CUP FINISH: #${place}`);
      }
    }
    if (this.mode === 'FLIP_FRENZY' && this.raceElapsedS >= 60) {
      this.finishRun(`FLIP FRENZY: ${this.controller.flipsTotal} FLIPS`);
    }

    // Dirt/Overdrive trails
    if (this.pw.anyWheelGrounded() && Math.abs(vel.x) > 4 && Math.random() < 0.65 * this.perf.particleScale) {
      this.particles.emit(
        nextPos.x - 1.0,
        nextPos.y - 0.5,
        this.overdrive.isBeyondMaxActive ? '#facc15' : zone.crustColor,
        1, 2.5, 4
      );
    }

    this.particles.update(dt);
    this.ghosts.sample(nextPos.x, nextPos.y, this.player.chassis.getAngle(), this.controller.boostPressure > 0.2 ? 1 : 0, dt);
    this.cam.update(nextPos.x, nextPos.y, vel.x, this.world.terrain.sampleHeight(nextPos.x), dt);

    // Keep unused variable satisfied cleanly
    void effProf;

    this.audio.updateEngine(
      true,
      this.player.spec.engineKind,
      this.controller.rpmNorm,
      inp.gas,
      this.controller.boostPressure
    );

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.05) {
      this.telemetryTimer = 0;
      this.onTelemetry?.(this.buildTelemetry(zone.primary.name, vel.x));
    }
  }

  private renderFrame(rawDt: number): void {
    this.perf.record(rawDt);
    const px = this.player ? this.player.chassis.getPosition().x : 0;
    const zone = this.world.zones.sampleAt(px);
    const paint = this.saves.profile.paintByVehicle[this.saves.profile.selectedVehicleId];
    const spec = getVehicleSpec(this.saves.profile.selectedVehicleId);

    const flame =
      this.controller.thrustersFiring || this.controller.nitroActiveTimer > 0
        ? this.overdrive.isBeyondMaxActive ? '#2ec5ff' : '#d946ef'
        : this.controller.fuelBoostTimer > 0 ? '#ef4444'
        : this.controller.turboBoostTimer > 0 ? '#f59e0b'
        : this.controller.landingBoostTimer > 0 || this.controller.coinBoostTimer > 0 ? '#facc15'
        : null;

    this.renderer.renderFrame(
      this.cam,
      zone,
      this.world.chunks.chunks.values(),
      this.world.activeLandmarks,
      this.world.pickups.pickups,
      this.player,
      this.rivals.map((r) => r.asm),
      this.particles,
      paint?.body ?? spec.color,
      paint?.accent ?? spec.accent,
      paint?.hat ?? '#dc2626',
      flame,
      this.overdrive.isBeyondMaxActive,
      this.timeSec
    );
  }

  private buildTelemetry(zoneName: string, vx: number): RunTelemetry {
    const key = this.saves.profile.selectedZoneId;
    const best = this.saves.profile.bestDistances[key]?.normal ?? 0;
    const pos = this.player ? 1 + this.rivals.filter((r) => r.asm.chassis.getPosition().x > this.player!.chassis.getPosition().x).length : 1;
    return {
      phase: this.phase,
      mode: this.mode,
      distanceM: Math.round(this.distM),
      bestDistanceM: best,
      coinsRun: this.coinsRun,
      fuelPct: this.controller.fuelPct,
      nitroPct: this.controller.nitroPct,
      rpmNorm: this.controller.rpmNorm,
      boostPressure: this.controller.boostPressure,
      speedKmh: Math.round(Math.abs(vx) * 3.6),
      flipsTotal: this.controller.flipsTotal,
      wheelieMaxM: Math.round(this.controller.maxWheelieDistM),
      airTimeMaxS: Number(this.controller.maxAirTimeS.toFixed(1)),
      zoneName,
      countdown: Math.max(0, Math.ceil(this.countdownTimer)),
      perfectStartActive: this.perfectStartActive,
      runMaxActive: this.overdrive.state.runMaxActive,
      beyondMaxRemainingMs: this.overdrive.remainingMs,
      toastText: this.toastText,
      cupRaceIndex: this.cupRaceIndex,
      cupPosition: pos,
      cupPoints: this.cupPoints,
      fps: this.perf.fps,
      endReason: this.endReason,
      eventScore: this.mode === 'FLIP_FRENZY' ? this.controller.flipsTotal : Math.round(this.distM),
      eventTimerSec: this.mode === 'FLIP_FRENZY' ? Math.max(0, Math.ceil(60 - this.raceElapsedS)) : 0,
    };
  }

  getActivePlanckWorld(): planck.World { return this.pw.world; }
}
