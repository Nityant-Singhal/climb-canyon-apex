/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { PlayerProfile } from '../types/SaveTypes';
import type { TuningPartId } from '../types/TuningPartTypes';
import { getPartDef, getPartUpgradeCost } from '../physics/TuningPartEngine';
import { defaultUpgradeLevels, getCoreUpgradeCost } from '../vehicles/UpgradeCurves';
import { getVehicleSpec, VEHICLE_CATALOG } from '../vehicles/VehicleCatalog';

const SAVE_KEY = 'climb_canyon_apex_v1';

export function createDefaultProfile(): PlayerProfile {
  return {
    schemaVersion: 1,
    coins: 15000,
    scrap: 500,
    unlockedVehicles: ['hill_climber'],
    selectedVehicleId: 'hill_climber',
    selectedZoneId: 'ALL',
    upgrades: { hill_climber: defaultUpgradeLevels() },
    masteryXp: {},
    ownedParts: {
      hill_climber: {
        magnet: { unlockedLv: 1, activeLv: 1 },
        wings: { unlockedLv: 1, activeLv: 1 },
        jump_shocks: { unlockedLv: 1, activeLv: 1 },
      },
    },
    equippedParts: {
      hill_climber: ['jump_shocks', 'wings', 'magnet', null],
    },
    paintByVehicle: {},
    bestDistances: {},
    cupMedals: {},
    customTracks: [],
    hasSeenGuide: false,
    settings: {
      sfxVolume: 0.85,
      engineVolume: 0.72,
      highDpi: true,
      particles: 'HIGH',
      chaosRivalCollisions: false,
    },
  };
}

export class SaveManager {
  profile: PlayerProfile;

  constructor() {
    this.profile = this.load();
  }

  private load(): PlayerProfile {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(SAVE_KEY) : null;
      if (!raw) return createDefaultProfile();
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      if (parsed.schemaVersion !== 1) return createDefaultProfile();
      const def = createDefaultProfile();
      return { ...def, ...parsed, settings: { ...def.settings, ...(parsed.settings ?? {}) } };
    } catch {
      return createDefaultProfile();
    }
  }

  save(): void {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.profile));
    } catch { /* ignore */ }
  }

  getUpgrades(vehicleId: string) {
    if (!this.profile.upgrades[vehicleId]) this.profile.upgrades[vehicleId] = defaultUpgradeLevels();
    return this.profile.upgrades[vehicleId];
  }

  buyVehicle(id: string): boolean {
    if (this.profile.unlockedVehicles.includes(id)) return false;
    const spec = VEHICLE_CATALOG.find((v) => v.id === id);
    if (!spec || this.profile.coins < spec.cost) return false;
    this.profile.coins -= spec.cost;
    this.profile.unlockedVehicles.push(id);
    this.profile.selectedVehicleId = id;
    this.profile.upgrades[id] = defaultUpgradeLevels();
    this.save();
    return true;
  }

  upgradeCore(vehicleId: string, stat: 'engine' | 'grip' | 'suspension' | 'special'): boolean {
    const spec = getVehicleSpec(vehicleId);
    const up = this.getUpgrades(vehicleId);
    if (up[stat] >= 20) return false;
    const cost = getCoreUpgradeCost(spec, up[stat]);
    if (this.profile.coins < cost) return false;
    this.profile.coins -= cost;
    up[stat] += 1;
    const actKey = stat === 'engine' ? 'activeEngine' : stat === 'grip' ? 'activeGrip' : stat === 'suspension' ? 'activeSuspension' : 'activeSpecial';
    up[actKey] = up[stat];
    this.save();
    return true;
  }

  setActiveCoreLevel(vehicleId: string, stat: 'engine' | 'grip' | 'suspension' | 'special', val: number): void {
    const up = this.getUpgrades(vehicleId);
    const maxUnlocked = up[stat];
    const actKey = stat === 'engine' ? 'activeEngine' : stat === 'grip' ? 'activeGrip' : stat === 'suspension' ? 'activeSuspension' : 'activeSpecial';
    up[actKey] = Math.max(1, Math.min(maxUnlocked, val));
    this.save();
  }

  upgradePart(vehicleId: string, partId: TuningPartId): boolean {
    const def = getPartDef(partId);
    if (!this.profile.ownedParts[vehicleId]) this.profile.ownedParts[vehicleId] = {};
    const cur = this.profile.ownedParts[vehicleId][partId];
    if (!cur) {
      const unlockCost = getPartUpgradeCost(def, 1);
      if (this.profile.coins < unlockCost) return false;
      this.profile.coins -= unlockCost;
      this.profile.ownedParts[vehicleId][partId] = { unlockedLv: 1, activeLv: 1 };
      this.save();
      return true;
    }
    if (cur.unlockedLv >= def.maxLevel) return false;
    const cost = getPartUpgradeCost(def, cur.unlockedLv);
    if (this.profile.coins < cost) return false;
    this.profile.coins -= cost;
    cur.unlockedLv += 1;
    cur.activeLv = cur.unlockedLv;
    this.save();
    return true;
  }

  equipPart(vehicleId: string, slot: number, partId: TuningPartId | null): void {
    if (!this.profile.equippedParts[vehicleId]) {
      this.profile.equippedParts[vehicleId] = [null, null, null, null];
    }
    const arr = this.profile.equippedParts[vehicleId];
    while (arr.length < 4) arr.push(null);
    arr[slot] = partId;
    this.save();
  }

  exportCode(): string {
    return btoa(unescape(encodeURIComponent(JSON.stringify(this.profile))));
  }

  importCode(code: string): boolean {
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as Partial<PlayerProfile>;
      if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.unlockedVehicles)) return false;
      const def = createDefaultProfile();
      this.profile = { ...def, ...parsed, settings: { ...def.settings, ...(parsed.settings ?? {}) } };
      this.save();
      return true;
    } catch {
      return false;
    }
  }
}
