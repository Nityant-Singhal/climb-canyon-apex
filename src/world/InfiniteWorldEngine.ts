/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { LandmarkInstance } from '../types/WorldTypes';
import type { PhysicsWorld } from '../physics/PhysicsWorld';
import { TerrainGenerator } from './TerrainGenerator';
import { ZoneEvolution, type BlendedZoneState } from './ZoneEvolution';
import { LandmarkGrammar } from './LandmarkGrammar';
import { ChunkManager } from './ChunkManager';
import { PickupSpawner } from './PickupSpawner';

export class InfiniteWorldEngine {
  readonly terrain: TerrainGenerator;
  readonly zones: ZoneEvolution;
  readonly landmarks = new LandmarkGrammar();
  readonly chunks: ChunkManager;
  readonly pickups = new PickupSpawner();
  activeLandmarks: LandmarkInstance[] = [];
  private nextLandmarkX = 28;
  private landmarkIdx = 1;

  constructor(private readonly pw: PhysicsWorld, seed = 2026, pureZoneId = 'ALL') {
    this.terrain = new TerrainGenerator(seed);
    this.zones = new ZoneEvolution(seed + 77, pureZoneId);
    this.chunks = new ChunkManager(pw, this.terrain);
  }

  reset(seed = 2026, pureZoneId = 'ALL'): void {
    this.chunks.clear();
    this.pickups.reset();
    this.activeLandmarks = [];
    this.nextLandmarkX = 120;
    this.landmarkIdx = 1;
    // Re-seed cleanly via fresh instances where needed
    (this as { terrain: TerrainGenerator }).terrain = new TerrainGenerator(seed);
    (this as { zones: ZoneEvolution }).zones = new ZoneEvolution(seed + 77, pureZoneId);
    (this as { chunks: ChunkManager }).chunks = new ChunkManager(this.pw, this.terrain);
  }

  update(vehicleX: number): BlendedZoneState {
    const z = this.zones.sampleAt(vehicleX);
    this.pw.setGravity(z.gravity);
    this.chunks.update(vehicleX, z.friction);
    this.pickups.update(vehicleX, (x) => this.terrain.sampleHeight(x));

    // Cull passed landmarks (< -90m)
    this.activeLandmarks = this.activeLandmarks.filter((lm) => lm.x > vehicleX - 90);
    while (this.nextLandmarkX < vehicleX + 190) {
      const ly = this.terrain.sampleHeight(this.nextLandmarkX);
      this.activeLandmarks.push(this.landmarks.spawnAt(this.landmarkIdx++, this.nextLandmarkX, ly, z.primary.accent));
      this.nextLandmarkX += 58 + (this.landmarkIdx % 3) * 16;
    }

    return z;
  }
}
