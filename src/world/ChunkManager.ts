/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import { CAT, type PhysicsWorld } from '../physics/PhysicsWorld';
import { TerrainGenerator } from './TerrainGenerator';

export interface TerrainChunk {
  index: number;
  startX: number;
  endX: number;
  points: Array<{ x: number; y: number }>;
  ceilingPoints: Array<{ x: number; y: number }> | null;
  groundBody: planck.Body;
  ceilingBody: planck.Body | null;
}

export const CHUNK_WIDTH_M = 40;
const STEP_X = 1.25;

export class ChunkManager {
  readonly chunks = new Map<number, TerrainChunk>();
  private heightFn: (x: number) => number;
  private ceilFn: (x: number) => number | null;

  constructor(private readonly pw: PhysicsWorld, gen: TerrainGenerator) {
    this.heightFn = (x) => gen.sampleHeight(x);
    this.ceilFn = (x) => gen.sampleCeilingY(x);
  }

  update(vehicleX: number, friction = 1.0): void {
    const minIdx = Math.floor((vehicleX - 80) / CHUNK_WIDTH_M);
    const maxIdx = Math.floor((vehicleX + 140) / CHUNK_WIDTH_M);

    // Destroy behind -80m (strict zero memory leak!)
    for (const [idx, ch] of this.chunks.entries()) {
      if (idx < minIdx) {
        const gf = ch.groundBody.getFixtureList();
        if (gf) this.pw.groundFixtures.delete(gf);
        this.pw.world.destroyBody(ch.groundBody);
        if (ch.ceilingBody) {
          const cf = ch.ceilingBody.getFixtureList();
          if (cf) this.pw.groundFixtures.delete(cf);
          this.pw.world.destroyBody(ch.ceilingBody);
        }
        this.chunks.delete(idx);
      }
    }

    // Spawn ahead up to +140m
    for (let idx = minIdx; idx <= maxIdx; idx++) {
      if (!this.chunks.has(idx)) {
        this.chunks.set(idx, this.buildChunk(idx, friction));
      }
    }
  }

  private buildChunk(index: number, friction: number): TerrainChunk {
    const startX = index * CHUNK_WIDTH_M;
    const endX = startX + CHUNK_WIDTH_M;
    const points: Array<{ x: number; y: number }> = [];
    const vecs: planck.Vec2[] = [];

    // Include one extra vertex on each end for smooth ghost-vertex transitions
    for (let x = startX; x <= endX + 0.001; x += STEP_X) {
      const y = this.heightFn(x);
      points.push({ x, y });
      vecs.push(planck.Vec2(x, y));
    }

    const groundBody = this.pw.world.createBody({ type: 'static' });
    const shape = planck.Chain(vecs, false);
    const f = groundBody.createFixture({
      shape,
      friction: Math.max(0.4, friction),
      restitution: 0.05,
      filterCategoryBits: CAT.TERRAIN,
      filterMaskBits: CAT.CHASSIS | CAT.WHEEL | CAT.DRIVER | CAT.PROP | CAT.ATTACHMENT | CAT.AI_RIVAL,
    });
    this.pw.groundFixtures.add(f);

    // Optional Cave Ceiling ChainShape
    let ceilingBody: planck.Body | null = null;
    let ceilingPoints: Array<{ x: number; y: number }> | null = null;
    const testCeil = this.ceilFn(startX + CHUNK_WIDTH_M * 0.5);
    if (testCeil !== null) {
      ceilingPoints = [];
      const cVecs: planck.Vec2[] = [];
      for (let x = startX; x <= endX + 0.001; x += STEP_X * 2) {
        const cy = this.ceilFn(x) ?? (this.heightFn(x) + 6.4);
        ceilingPoints.push({ x, y: cy });
        cVecs.push(planck.Vec2(x, cy));
      }
      ceilingBody = this.pw.world.createBody({ type: 'static' });
      const cf = ceilingBody.createFixture({
        shape: planck.Chain(cVecs, false),
        friction: 0.6,
        filterCategoryBits: CAT.TERRAIN,
        filterMaskBits: CAT.CHASSIS | CAT.WHEEL | CAT.DRIVER | CAT.ATTACHMENT,
      });
      this.pw.groundFixtures.add(cf);
    }

    return { index, startX, endX, points, ceilingPoints, groundBody, ceilingBody };
  }

  clear(): void {
    for (const ch of this.chunks.values()) {
      const gf = ch.groundBody.getFixtureList();
      if (gf) this.pw.groundFixtures.delete(gf);
      this.pw.world.destroyBody(ch.groundBody);
      if (ch.ceilingBody) {
        const cf = ch.ceilingBody.getFixtureList();
        if (cf) this.pw.groundFixtures.delete(cf);
        this.pw.world.destroyBody(ch.ceilingBody);
      }
    }
    this.chunks.clear();
  }
}
