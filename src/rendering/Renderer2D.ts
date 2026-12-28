/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { CameraController } from './CameraController';
import type { BlendedZoneState } from '../world/ZoneEvolution';
import type { TerrainChunk } from '../world/ChunkManager';
import type { LandmarkInstance, PickupEntity } from '../types/WorldTypes';
import type { VehicleAssembly } from '../physics/VehicleBuilder';
import { renderContinuousParallax, renderForegroundEdge } from './ContinuousParallax';
import { renderTerrainAndWorld } from './TerrainRenderer';
import { renderVehicle } from './VehicleRenderer';
import type { ParticlePool } from './ParticlePool';

export const PIXELS_PER_METER = 48;

export class Renderer2D {
  private ctx: CanvasRenderingContext2D;
  private w = 1280;
  private h = 720;

  constructor(private readonly canvas: HTMLCanvasElement, private highDpi = true) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
  }

  setHighDpi(v: boolean): void { this.highDpi = v; this.resize(); }

  resize(): void {
    const dpr = this.highDpi ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  renderFrame(
    cam: CameraController,
    zone: BlendedZoneState,
    chunks: Iterable<TerrainChunk>,
    landmarks: LandmarkInstance[],
    pickups: PickupEntity[],
    player: VehicleAssembly | null,
    rivals: VehicleAssembly[],
    particles: ParticlePool,
    bodyColor: string,
    accentColor: string,
    hatColor: string,
    boostFlameColor: string | null,
    beyondMax: boolean,
    timeSec: number
  ): void {
    const scale = PIXELS_PER_METER * cam.zoom;
    const { sx, sy } = cam.getShakeOffset();
    const toScreenX = (wx: number) => this.w * 0.34 + (wx - cam.x) * scale + sx;
    const groundRatio = this.h < 500 ? 0.54 : 0.62;
    const toScreenY = (wy: number) => this.h * groundRatio - (wy - cam.y) * scale + sy;

    const showLights =
      zone.skyTop.startsWith('#0') ||
      zone.primary.id === 'neon_megacity' ||
      zone.primary.id === 'basalt_mines' ||
      zone.primary.id === 'lunar_ridge' ||
      zone.primary.id === 'monsoon_harbor';

    renderContinuousParallax(this.ctx, this.w, this.h, cam.x, zone, timeSec);
    renderTerrainAndWorld(this.ctx, chunks, landmarks, pickups, zone, toScreenX, toScreenY, this.w, this.h, scale, timeSec);

    for (const rv of rivals) {
      renderVehicle(this.ctx, rv, toScreenX, toScreenY, scale, rv.spec.color, rv.spec.accent, null, false, timeSec, '#ef4444', false, showLights);
    }

    if (player) {
      renderVehicle(this.ctx, player, toScreenX, toScreenY, scale, bodyColor, accentColor, boostFlameColor, beyondMax, timeSec, hatColor, false, showLights);
    }

    particles.render(this.ctx, toScreenX, toScreenY);

    // Complete atmospheric weather coverage (RAIN, SNOW, EMBERS, PETALS, DUST, floating sun motes)
    const wType = zone.primary.weather;
    if (wType === 'RAIN' || wType === 'SNOW' || wType === 'EMBERS' || wType === 'PETALS' || wType === 'DUST' || wType === 'NONE') {
      const col =
        wType === 'SNOW' ? 'rgba(255,255,255,0.68)'
        : wType === 'EMBERS' ? 'rgba(251,146,60,0.78)'
        : wType === 'PETALS' ? 'rgba(249,168,212,0.75)'
        : wType === 'DUST' ? 'rgba(253,186,116,0.42)'
        : wType === 'NONE' ? 'rgba(254,249,195,0.38)'
        : 'rgba(186,230,253,0.48)';
      this.ctx.fillStyle = col;
      const count = wType === 'NONE' ? 14 : 28;
      for (let i = 0; i < count; i++) {
        const vx = wType === 'DUST' ? 380 : wType === 'RAIN' ? 240 : 60;
        const vy = wType === 'RAIN' ? 480 : wType === 'EMBERS' ? -60 : wType === 'NONE' ? -12 : 85;
        const px = ((i * 97 - timeSec * vx - cam.x * 20) % this.w + this.w) % this.w;
        const py = ((i * 61 + timeSec * vy) % this.h + this.h) % this.h;
        if (wType === 'RAIN') this.ctx.fillRect(px, py, 2, 12);
        else if (wType === 'DUST') this.ctx.fillRect(px, py, 14, 1.8);
        else {
          this.ctx.beginPath();
          this.ctx.arc(px, py, wType === 'NONE' ? 1.8 : 2.4, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }

    // Layer 4: Foreground 1.18x speed silhouette vignette at bottom edge
    renderForegroundEdge(this.ctx, this.w, this.h, cam.x, zone);
  }
}
