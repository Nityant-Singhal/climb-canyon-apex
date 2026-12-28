/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import { describe, expect, it } from 'vitest';
import { PhysicsWorld } from '../src/physics/PhysicsWorld';
import { InfiniteWorldEngine } from '../src/world/InfiniteWorldEngine';
import { LandmarkGrammar } from '../src/world/LandmarkGrammar';

describe('Infinite Non-Repeating World Engine', () => {
  it('Streams 12,000 meters with bounded Box2D bodies (zero leak) and zero NaN vertices', () => {
    const pw = new PhysicsWorld(-9.81);
    const engine = new InfiniteWorldEngine(pw, 2026, 'ALL');

    const visitedZones = new Set<string>();
    let peakBodies = 0;

    for (let x = 0; x <= 12_000; x += 20) {
      const z = engine.update(x);
      visitedZones.add(z.primary.id);
      const bodies = pw.getBodyCount();
      if (bodies > peakBodies) peakBodies = bodies;

      for (const ch of engine.chunks.chunks.values()) {
        for (const pt of ch.points) {
          if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
            throw new Error(`Non-finite terrain vertex at chunk ${ch.index}: (${pt.x}, ${pt.y})`);
          }
        }
      }
    }

    expect(peakBodies).toBeLessThan(180);
    expect(engine.chunks.chunks.size).toBeLessThanOrEqual(8);
    expect(visitedZones.size).toBeGreaterThanOrEqual(7);
  });

  it('LandmarkGrammar enforces strict 8-slot no-repeat ring buffer across 200 spawns', () => {
    const grammar = new LandmarkGrammar();
    const recent: string[] = [];

    for (let i = 1; i <= 200; i++) {
      const tpl = grammar.nextTemplate(i);
      expect(recent.includes(tpl)).toBe(false);
      recent.push(tpl);
      if (recent.length > 8) recent.shift();
    }
  });
});
