/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ONE_HOUR_MS, OVERDRIVE_STORAGE_KEY, SecretOverdrive } from '../src/progression/SecretOverdrive';
import { createDefaultProfile } from '../src/progression/SaveManager';
import { VEHICLE_CATALOG, getVehicleSpec } from '../src/vehicles/VehicleCatalog';
import { ALL_TUNING_PARTS, computePartModifiers } from '../src/physics/TuningPartEngine';
import { computeEffectiveVehicleStats } from '../src/vehicles/UpgradeCurves';

describe('Secret O-Key Overdrive System', () => {
  const memStore = new Map<string, string>();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
    memStore.clear();
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => memStore.get(k) ?? null,
        setItem: (k: string, v: string) => { memStore.set(k, v); },
        removeItem: (k: string) => { memStore.delete(k); },
      },
    };
  });

  afterEach(() => {
    vi.useRealTimers();
    delete (globalThis as { window?: unknown }).window;
  });

  it('Single O in-game activates temporary Run-Max without mutating base profile', () => {
    const od = new SecretOverdrive();
    const real = createDefaultProfile();
    const snapBefore = JSON.stringify(real);

    expect(od.registerOTap(false)).toBe('NONE'); // Menu single O does nothing
    expect(od.registerOTap(true, Date.now() + 5000)).toBe('RUN_MAX');
    expect(od.state.runMaxActive).toBe(true);

    const runUp = od.resolveRunUpgrades(real.upgrades.hill_climber);
    expect(runUp.activeEngine).toBe(20);
    expect(runUp.activeGrip).toBe(20);

    const activeParts = od.resolveActiveParts(real, 'hill_climber', 3);
    expect(activeParts.every((p) => !p.beyondMax)).toBe(true);
    expect(activeParts.find((p) => p.id === 'wings')?.level).toBe(15);

    od.clearRunMax();
    expect(od.state.runMaxActive).toBe(false);
    expect(JSON.stringify(real)).toBe(snapBefore);
  });

  it('Triple O within 1.2s engages 1-Hour Beyond-Max overlay, persists timer, and restores cleanly on expiry', () => {
    const od = new SecretOverdrive();
    const real = createDefaultProfile();
    const snapBefore = JSON.stringify(real);

    const t0 = Date.now();
    od.registerOTap(false, t0);
    od.registerOTap(false, t0 + 350);
    const res = od.registerOTap(false, t0 + 800);

    expect(res).toBe('BEYOND_MAX');
    expect(od.isBeyondMaxActive).toBe(true);
    expect(memStore.get(OVERDRIVE_STORAGE_KEY)).toBe(String(t0 + 800 + ONE_HOUR_MS));

    // Virtual projection unlocks all 14 cars & 19 parts without touching real save!
    const eff = od.getEffectiveProfile(real);
    expect(eff.unlockedVehicles.length).toBe(VEHICLE_CATALOG.length);
    expect(Object.keys(eff.ownedParts.moonlander).length).toBe(ALL_TUNING_PARTS.length);
    expect(JSON.stringify(real)).toBe(snapBefore);

    // Beyond-Max multipliers exceed normal Lv 20 max!
    const spec = getVehicleSpec('rally_car');
    const maxUp = od.resolveRunUpgrades(real.upgrades.hill_climber);
    const normalMax = computeEffectiveVehicleStats(spec, maxUp, 4, false);
    const beyondMax = computeEffectiveVehicleStats(spec, maxUp, 4, true);
    expect(beyondMax.topSpeedMps).toBeCloseTo(normalMax.topSpeedMps * 1.22, 4);
    expect(beyondMax.motorTorque).toBeCloseTo(normalMax.motorTorque * 1.28, 4);
    expect(beyondMax.wheelFriction).toBeCloseTo(normalMax.wheelFriction * 1.25, 4);

    // 4 tuning slots auto-filled & scaled to Beyond-Max (e.g. 13.4 m/s Jump Shocks!)
    const partsInst = od.resolveActiveParts(eff, 'hill_climber', 4);
    expect(partsInst.length).toBe(4);
    expect(partsInst.every((p) => p.beyondMax)).toBe(true);
    const mods = computePartModifiers(partsInst);
    expect(mods.jumpShockImpulse).toBeCloseTo(13.4, 2);

    // Persists across fresh SecretOverdrive instantiation
    const odReload = new SecretOverdrive();
    expect(odReload.isBeyondMaxActive).toBe(true);

    // Expires cleanly right after 1 hour
    vi.advanceTimersByTime(ONE_HOUR_MS + 1000);
    expect(odReload.tickExpiry()).toBe(true);
    expect(odReload.isBeyondMaxActive).toBe(false);
    expect(memStore.has(OVERDRIVE_STORAGE_KEY)).toBe(false);
    expect(JSON.stringify(real)).toBe(snapBefore);
  });

  it('Manual Shift+O cancel clears Overdrive immediately', () => {
    const od = new SecretOverdrive();
    const t0 = Date.now();
    od.registerOTap(false, t0);
    od.registerOTap(false, t0 + 200);
    od.registerOTap(false, t0 + 400);
    expect(od.isBeyondMaxActive).toBe(true);

    od.cancelBeyondMax();
    expect(od.isBeyondMaxActive).toBe(false);
    expect(memStore.has(OVERDRIVE_STORAGE_KEY)).toBe(false);
  });
});
