/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { GeologicalZoneDef } from '../types/WorldTypes';
import { lerp, lerpHexColor, smoothstep } from '../core/MathUtils';
import { mulberry32 } from '../core/PRNG';

export const GEOLOGICAL_ZONES: GeologicalZoneDef[] = [
  { id: 'emerald_valley', name: 'Emerald Valley', surface: 'GRASS', friction: 1.0, gravity: -9.81, soilColor: '#5c3c24', crustColor: '#2e7d32', skyTop: '#1e4e79', skyMid: '#4c94bf', skyHorizon: '#cbe6f7', ridgeFar: '#3d637d', ridgeMid: '#2d5742', weather: 'NONE', accent: '#86efac' },
  { id: 'redrock_canyon', name: 'Redrock Canyon', surface: 'SAND', friction: 0.94, gravity: -9.81, soilColor: '#8c3f26', crustColor: '#c26b42', skyTop: '#3e5e87', skyMid: '#c48356', skyHorizon: '#f7d5a8', ridgeFar: '#94523a', ridgeMid: '#6e3824', weather: 'DUST', accent: '#fdba74' },
  { id: 'misty_pinewood', name: 'Misty Pinewood', surface: 'MUD', friction: 0.88, gravity: -9.81, soilColor: '#3f2e22', crustColor: '#3b593c', skyTop: '#243440', skyMid: '#4b6570', skyHorizon: '#a3b8bf', ridgeFar: '#364a4f', ridgeMid: '#253b31', weather: 'RAIN', accent: '#7dd3fc' },
  { id: 'monsoon_harbor', name: 'Monsoon Harbor', surface: 'CONCRETE', friction: 0.96, gravity: -9.81, soilColor: '#333b45', crustColor: '#526070', skyTop: '#1b2633', skyMid: '#37495e', skyHorizon: '#74889c', ridgeFar: '#263445', ridgeMid: '#1c2736', weather: 'RAIN', accent: '#38bdf8' },
  { id: 'neon_megacity', name: 'Neon Megacity', surface: 'TARMAC', friction: 1.1, gravity: -9.81, soilColor: '#1f2430', crustColor: '#3c4659', skyTop: '#0d1528', skyMid: '#1e3052', skyHorizon: '#426b94', ridgeFar: '#162238', ridgeMid: '#0f1829', weather: 'EMBERS', accent: '#2ec5ff' },
  { id: 'glacial_fjord', name: 'Glacial Fjord', surface: 'ICE', friction: 0.58, gravity: -9.81, soilColor: '#486078', crustColor: '#d4e9f7', skyTop: '#183654', skyMid: '#45769c', skyHorizon: '#d6ebf7', ridgeFar: '#597a94', ridgeMid: '#37556e', weather: 'SNOW', accent: '#bae6fd' },
  { id: 'basalt_mines', name: 'Basalt Mines', surface: 'GRAVEL', friction: 0.95, gravity: -9.81, soilColor: '#29292e', crustColor: '#52525c', skyTop: '#14131c', skyMid: '#2a2838', skyHorizon: '#564e6b', ridgeFar: '#211f2b', ridgeMid: '#17151f', weather: 'DUST', accent: '#a78bfa' },
  { id: 'golden_dunes', name: 'Golden Dunes', surface: 'SAND', friction: 0.84, gravity: -9.81, soilColor: '#a67638', crustColor: '#deb26a', skyTop: '#2c68a3', skyMid: '#d6ad78', skyHorizon: '#ffebd0', ridgeFar: '#b88c52', ridgeMid: '#8c6230', weather: 'DUST', accent: '#fde047' },
  { id: 'volcanic_caldera', name: 'Volcanic Caldera', surface: 'ASH', friction: 0.92, gravity: -9.81, soilColor: '#261e1d', crustColor: '#59332a', skyTop: '#1c1012', skyMid: '#4a211b', skyHorizon: '#a8472a', ridgeFar: '#3d1c19', ridgeMid: '#291311', weather: 'EMBERS', accent: '#fb7185' },
  { id: 'bamboo_highlands', name: 'Bamboo Highlands', surface: 'STONE', friction: 0.96, gravity: -9.81, soilColor: '#45473e', crustColor: '#4f7a4b', skyTop: '#2a3e54', skyMid: '#7d8fa3', skyHorizon: '#f2d9dc', ridgeFar: '#4c5f58', ridgeMid: '#314536', weather: 'PETALS', accent: '#f9a8d4' },
  { id: 'sunken_coast', name: 'Sunken Coast', surface: 'WATER', friction: 0.86, gravity: -9.81, soilColor: '#2b4f66', crustColor: '#b8a986', skyTop: '#173752', skyMid: '#30748f', skyHorizon: '#a5dce3', ridgeFar: '#27596e', ridgeMid: '#1b3f4f', weather: 'NONE', accent: '#5eead4' },
  { id: 'lunar_ridge', name: 'Lunar Ridge', surface: 'LUNAR', friction: 0.82, gravity: -1.95, soilColor: '#4b5059', crustColor: '#9ca3af', skyTop: '#03050a', skyMid: '#070b14', skyHorizon: '#141c2c', ridgeFar: '#292d36', ridgeMid: '#1a1d24', weather: 'STARS', accent: '#e2e8f0' },
];

export interface BlendedZoneState {
  primary: GeologicalZoneDef;
  gravity: number;
  friction: number;
  soilColor: string;
  crustColor: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  ridgeFar: string;
  ridgeMid: string;
  zoneChanged: boolean;
}

export class ZoneEvolution {
  private order: GeologicalZoneDef[] = [];
  private zoneSpans: Array<{ zone: GeologicalZoneDef; startX: number; endX: number }> = [];
  private rng: () => number;
  private lastZoneId = '';
  private pureZone: GeologicalZoneDef | null = null;

  constructor(seed = 1337, pureZoneId = 'ALL') {
    this.rng = mulberry32(seed);
    if (pureZoneId !== 'ALL') {
      this.pureZone = GEOLOGICAL_ZONES.find((z) => z.id === pureZoneId) ?? null;
    }
    this.refillOrder();
    this.ensureSpanUpTo(3000);
  }

  private refillOrder(): void {
    const rest = [...GEOLOGICAL_ZONES];
    if (this.zoneSpans.length === 0) {
      this.order.push(rest[0]);
      rest.shift();
    }
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    this.order.push(...rest);
  }

  private ensureSpanUpTo(x: number): void {
    while (this.zoneSpans.length === 0 || this.zoneSpans[this.zoneSpans.length - 1].endX < x) {
      if (this.order.length === 0) this.refillOrder();
      const z = this.order.shift()!;
      const startX = this.zoneSpans.length === 0 ? -200 : this.zoneSpans[this.zoneSpans.length - 1].endX;
      const span = 950 + Math.floor(this.rng() * 500);
      this.zoneSpans.push({ zone: z, startX, endX: startX + span });
    }
  }

  sampleAt(x: number): BlendedZoneState {
    if (this.pureZone) {
      const z = this.pureZone;
      return {
        primary: z, gravity: z.gravity, friction: z.friction,
        soilColor: z.soilColor, crustColor: z.crustColor,
        skyTop: z.skyTop, skyMid: z.skyMid, skyHorizon: z.skyHorizon,
        ridgeFar: z.ridgeFar, ridgeMid: z.ridgeMid,
        zoneChanged: false,
      };
    }

    this.ensureSpanUpTo(x + 400);
    let idx = 0;
    for (let i = 0; i < this.zoneSpans.length; i++) {
      if (x >= this.zoneSpans[i].startX && x < this.zoneSpans[i].endX) {
        idx = i;
        break;
      }
    }
    const cur = this.zoneSpans[idx];
    const next = this.zoneSpans[idx + 1] ?? cur;
    const blendDist = 140;
    const t = x > cur.endX - blendDist ? smoothstep((x - (cur.endX - blendDist)) / blendDist) : 0;

    // Independent celestial day-night tinting cycle (every 2,600m)
    const dayPhase = ((x % 2600) + 2600) % 2600 / 2600;
    const nightWeight = dayPhase > 0.6 && dayPhase < 0.9 ? Math.sin(((dayPhase - 0.6) / 0.3) * Math.PI) * 0.42 : 0;

    const a = cur.zone;
    const b = next.zone;
    const zoneChanged = a.id !== this.lastZoneId;
    this.lastZoneId = a.id;

    return {
      primary: t > 0.5 ? b : a,
      gravity: lerp(a.gravity, b.gravity, t),
      friction: lerp(a.friction, b.friction, t),
      soilColor: lerpHexColor(a.soilColor, b.soilColor, t),
      crustColor: lerpHexColor(a.crustColor, b.crustColor, t),
      skyTop: lerpHexColor(lerpHexColor(a.skyTop, b.skyTop, t), '#090d1a', nightWeight),
      skyMid: lerpHexColor(lerpHexColor(a.skyMid, b.skyMid, t), '#1a233d', nightWeight),
      skyHorizon: lerpHexColor(lerpHexColor(a.skyHorizon, b.skyHorizon, t), '#3a4c6e', nightWeight * 0.8),
      ridgeFar: lerpHexColor(a.ridgeFar, b.ridgeFar, t),
      ridgeMid: lerpHexColor(a.ridgeMid, b.ridgeMid, t),
      zoneChanged,
    };
  }
}
