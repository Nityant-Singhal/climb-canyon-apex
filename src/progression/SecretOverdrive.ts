/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { ActivePartInstance, TuningPartId } from '../types/TuningPartTypes';
import type { PlayerProfile } from '../types/SaveTypes';
import type { UpgradeLevels } from '../types/VehicleTypes';
import { ALL_TUNING_PARTS, getPartDef } from '../physics/TuningPartEngine';
import { VEHICLE_CATALOG } from '../vehicles/VehicleCatalog';

export const OVERDRIVE_STORAGE_KEY = 'cca_overdrive_until';
export const ONE_HOUR_MS = 3_600_000;
const TRIPLE_O_WINDOW_MS = 1200;

export interface OverdriveState {
  runMaxActive: boolean;
  beyondMaxExpiresAt: number;
  oTapTimestamps: number[];
}

export class SecretOverdrive {
  state: OverdriveState;

  constructor() {
    let persisted = 0;
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(OVERDRIVE_STORAGE_KEY) : null;
      if (raw) persisted = Number(raw) || 0;
    } catch { /* ignore */ }
    this.state = {
      runMaxActive: false,
      beyondMaxExpiresAt: persisted > Date.now() ? persisted : 0,
      oTapTimestamps: [],
    };
  }

  get isBeyondMaxActive(): boolean {
    return Date.now() < this.state.beyondMaxExpiresAt;
  }

  get remainingMs(): number {
    return Math.max(0, this.state.beyondMaxExpiresAt - Date.now());
  }

  get remainingFormatted(): string {
    const sec = Math.ceil(this.remainingMs / 1000);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /**
   * Handles pressing `O` (single tap = Run-Max if in-game; triple tap within 1.2s = 1-Hr Beyond-Max anywhere).
   */
  registerOTap(inGame: boolean, nowMs = Date.now()): 'NONE' | 'RUN_MAX' | 'BEYOND_MAX' {
    this.state.oTapTimestamps = this.state.oTapTimestamps.filter((t) => nowMs - t <= TRIPLE_O_WINDOW_MS);
    this.state.oTapTimestamps.push(nowMs);

    if (this.state.oTapTimestamps.length >= 3) {
      this.state.oTapTimestamps = [];
      this.state.beyondMaxExpiresAt = nowMs + ONE_HOUR_MS;
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(OVERDRIVE_STORAGE_KEY, String(this.state.beyondMaxExpiresAt));
        }
      } catch { /* ignore */ }
      return 'BEYOND_MAX';
    }

    if (inGame && !this.state.runMaxActive) {
      this.state.runMaxActive = true;
      return 'RUN_MAX';
    }

    return 'NONE';
  }

  clearRunMax(): void {
    this.state.runMaxActive = false;
  }

  cancelBeyondMax(): void {
    this.state.beyondMaxExpiresAt = 0;
    this.state.oTapTimestamps = [];
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem(OVERDRIVE_STORAGE_KEY);
    } catch { /* ignore */ }
  }

  tickExpiry(): boolean {
    if (this.state.beyondMaxExpiresAt > 0 && Date.now() >= this.state.beyondMaxExpiresAt) {
      this.cancelBeyondMax();
      return true;
    }
    return false;
  }

  /**
   * Non-destructive profile projection: NEVER mutates `realProfile`!
   */
  getEffectiveProfile(realProfile: PlayerProfile): PlayerProfile {
    if (!this.isBeyondMaxActive) return realProfile;

    const allIds = VEHICLE_CATALOG.map((v) => v.id);
    const maxUp: Record<string, UpgradeLevels> = {};
    const allOwnedParts: PlayerProfile['ownedParts'] = {};
    for (const vid of allIds) {
      maxUp[vid] = {
        engine: 20, grip: 20, suspension: 20, special: 20,
        activeEngine: 20, activeGrip: 20, activeSuspension: 20, activeSpecial: 20,
      };
      allOwnedParts[vid] = {};
      for (const p of ALL_TUNING_PARTS) {
        allOwnedParts[vid][p.id] = { unlockedLv: p.maxLevel, activeLv: p.maxLevel };
      }
    }

    return {
      ...realProfile,
      unlockedVehicles: allIds,
      upgrades: maxUp,
      ownedParts: allOwnedParts,
    };
  }

  resolveRunUpgrades(realUp: UpgradeLevels): UpgradeLevels {
    if (this.isBeyondMaxActive || this.state.runMaxActive) {
      return {
        engine: 20, grip: 20, suspension: 20, special: 20,
        activeEngine: 20, activeGrip: 20, activeSuspension: 20, activeSpecial: 20,
      };
    }
    return realUp;
  }

  resolveActiveParts(realProfile: PlayerProfile, vehicleId: string, slotsAllowed: number): ActivePartInstance[] {
    const beyond = this.isBeyondMaxActive;
    const runMax = this.state.runMaxActive;
    const rawSlots = [...(realProfile.equippedParts[vehicleId] ?? [])];

    // If Beyond-Max Overdrive is active and user has fewer than 4 equipped, auto-fill an elite Kangaroo combo!
    if (beyond) {
      const defaults: TuningPartId[] = ['jump_shocks', 'wings', 'landing_boost', 'coin_boost'];
      for (let i = 0; i < 4; i++) {
        if (!rawSlots[i]) rawSlots[i] = defaults[i];
      }
    }

    const out: ActivePartInstance[] = [];
    for (let i = 0; i < Math.min(beyond ? 4 : slotsAllowed, rawSlots.length); i++) {
      const pid = rawSlots[i];
      if (!pid) continue;
      const def = getPartDef(pid);
      const owned = realProfile.ownedParts[vehicleId]?.[pid];
      if (beyond) {
        out.push({ id: pid, level: def.maxLevel, beyondMax: true });
      } else if (runMax && owned) {
        out.push({ id: pid, level: def.maxLevel, beyondMax: false });
      } else if (owned) {
        out.push({ id: pid, level: owned.activeLv, beyondMax: false });
      }
    }
    return out;
  }
}
