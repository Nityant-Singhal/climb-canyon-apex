/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export type GameMode = 'ENDLESS' | 'CUP' | 'TIME_ATTACK' | 'LONG_JUMP' | 'WHEELIE' | 'FLIP_FRENZY' | 'ELIMINATION' | 'CUSTOM';

export type RunPhase = 'MENU' | 'COUNTDOWN' | 'ACTIVE' | 'GRACE' | 'DRIVER_DOWN' | 'OUT_OF_FUEL' | 'FINISHED';

export interface CupSeriesDef {
  id: string;
  name: string;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND' | 'LEGEND';
  zoneId: string;
  lengths: [number, number, number];
  difficulty: number; // 0.65 .. 1.05
  rewardCoins: number;
}

export interface RunTelemetry {
  phase: RunPhase;
  mode: GameMode;
  distanceM: number;
  bestDistanceM: number;
  coinsRun: number;
  fuelPct: number;        // 0..100
  nitroPct: number;       // 0..100
  rpmNorm: number;        // 0..1.15
  boostPressure: number;  // 0..1
  speedKmh: number;
  flipsTotal: number;
  wheelieMaxM: number;
  airTimeMaxS: number;
  zoneName: string;
  countdown: number;
  perfectStartActive: boolean;
  runMaxActive: boolean;
  beyondMaxRemainingMs: number;
  toastText: string;
  cupRaceIndex: number;
  cupPosition: number;
  cupPoints: number;
  fps: number;
  endReason: string;
  eventScore: number;
  eventTimerSec: number;
}

export interface GhostSample {
  x: number;
  y: number;
  angle: number;
  boostFlags: number;
}

export interface InputFrame {
  gas: boolean;
  brake: boolean;
  chordTap: boolean;      // Rising edge Gas+Brake or W/Up
  chordHeld: boolean;     // Held Gas+Brake or W/Up
  nitroPressed: boolean;
  restartPressed: boolean;
  pausePressed: boolean;
  oPressedCount: number;  // Number of O presses this tick
  oCancelPressed: boolean;// Shift+O cancels 1-hr Overdrive
}
