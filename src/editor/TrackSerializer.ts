/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { CustomTrackData } from '../types/SaveTypes';

export function exportTrackCode(t: CustomTrackData): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(t))));
}

export function importTrackCode(code: string): CustomTrackData | null {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as Partial<CustomTrackData>;
    if (!d.name || !Array.isArray(d.nodes) || d.nodes.length < 3) return null;
    return {
      id: d.id ?? `ct_${Date.now()}`,
      name: String(d.name),
      zoneId: d.zoneId ?? 'emerald_valley',
      nodes: d.nodes,
      fuelPositions: d.fuelPositions ?? [110, 220],
      coinArcs: d.coinArcs ?? [40, 140],
      bridges: d.bridges ?? [],
    };
  } catch {
    return null;
  }
}
