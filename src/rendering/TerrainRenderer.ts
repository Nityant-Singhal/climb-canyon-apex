/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { TerrainChunk } from '../world/ChunkManager';
import type { BlendedZoneState } from '../world/ZoneEvolution';
import type { LandmarkInstance, PickupEntity } from '../types/WorldTypes';
import { hashInt } from '../core/PRNG';

function drawLandmark(
  ctx: CanvasRenderingContext2D,
  lm: LandmarkInstance,
  sx: number,
  sy: number,
  scale: number,
  timeSec: number
): void {
  const s = scale * 0.65;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(lm.tilt);

  switch (lm.templateId) {
    case 'wind_turbine': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-s * 0.16, -s * 5.2, s * 0.32, s * 5.3);
      ctx.translate(0, -s * 5.1);
      ctx.rotate(timeSec * 1.4 + lm.x);
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-s * 0.14, -s * 2.1);
        ctx.lineTo(s * 0.1, -s * 2.15);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'lighthouse': {
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, s * 0.4); ctx.lineTo(-s * 0.45, -s * 4.4);
      ctx.lineTo(s * 0.45, -s * 4.4); ctx.lineTo(s * 0.85, s * 0.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-s * 0.68, -s * 1.6, s * 1.36, s * 0.9);
      ctx.fillRect(-s * 0.54, -s * 3.2, s * 1.08, s * 0.75);
      // Sweeping beacon beam
      const sweep = Math.sin(timeSec * 1.1 + lm.x) * 0.5;
      ctx.fillStyle = 'rgba(254,240,138,0.22)';
      ctx.beginPath();
      ctx.moveTo(0, -s * 4.55);
      ctx.lineTo(Math.cos(sweep) * s * 6.5, -s * 4.55 + Math.sin(sweep) * s * 2.2 - s * 0.8);
      ctx.lineTo(Math.cos(sweep) * s * 6.5, -s * 4.55 + Math.sin(sweep) * s * 2.2 + s * 0.8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-s * 0.35, -s * 4.85, s * 0.7, s * 0.45);
      break;
    }
    case 'pagoda_tower': {
      for (let tier = 0; tier < 3; tier++) {
        const y = -tier * s * 1.45;
        const w = (1.6 - tier * 0.32) * s;
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(-w * 0.65, y - s * 1.1, w * 1.3, s * 1.2);
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.moveTo(-w * 1.15, y - s * 0.95);
        ctx.lineTo(-w * 0.65, y - s * 1.35);
        ctx.lineTo(w * 0.65, y - s * 1.35);
        ctx.lineTo(w * 1.15, y - s * 0.95);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-w * 0.16, y - s * 0.75, w * 0.32, s * 0.42);
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-s * 0.08, -s * 5.2, s * 0.16, s * 0.9);
      break;
    }
    case 'old_watermill': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-s * 1.5, -s * 2.6, s * 3.0, s * 2.9);
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(-s * 1.85, -s * 2.55); ctx.lineTo(0, -s * 3.7); ctx.lineTo(s * 1.85, -s * 2.55);
      ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.translate(-s * 0.4, -s * 0.7);
      ctx.rotate(timeSec * 0.9);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = Math.max(2, s * 0.18);
      ctx.beginPath(); ctx.arc(0, 0, s * 1.05, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 1.1, Math.sin(a) * s * 1.1); ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'lunar_lander': {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(2, s * 0.14);
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, -s * 1.1); ctx.lineTo(-s * 1.35, s * 0.2);
      ctx.moveTo(s * 0.65, -s * 1.1); ctx.lineTo(s * 1.35, s * 0.2);
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-s * 0.8, -s * 2.0, s * 1.6, s * 1.05);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(0, -s * 2.35, s * 0.68, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-s * 0.28, -s * 2.55, s * 0.56, s * 0.22);
      break;
    }
    case 'radio_dish': {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-s * 0.35, -s * 2.6, s * 0.7, s * 2.9);
      ctx.save();
      ctx.translate(0, -s * 2.6);
      ctx.rotate(-0.55 + Math.sin(timeSec * 0.45) * 0.18);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(0, 0, s * 1.45, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 1.1); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, -s * 1.1, s * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'gantry_crane': {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = Math.max(3, s * 0.22);
      ctx.beginPath();
      ctx.moveTo(-s * 1.4, s * 0.3); ctx.lineTo(-s * 0.7, -s * 4.9);
      ctx.moveTo(s * 0.2, s * 0.3); ctx.lineTo(-s * 0.3, -s * 4.9);
      ctx.moveTo(-s * 1.8, -s * 4.6); ctx.lineTo(s * 2.8, -s * 4.6);
      ctx.stroke();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s * 2.1, -s * 4.6); ctx.lineTo(s * 2.1, -s * 2.2); ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(s * 1.5, -s * 2.2, s * 1.2, s * 0.65);
      break;
    }
    case 'iceberg_arch':
    case 'crystal_vault': {
      ctx.fillStyle = lm.templateId === 'iceberg_arch' ? 'rgba(186,230,253,0.72)' : 'rgba(167,139,250,0.68)';
      ctx.beginPath();
      ctx.moveTo(-s * 2.0, s * 0.4); ctx.lineTo(-s * 1.3, -s * 3.4);
      ctx.lineTo(0, -s * 4.1); ctx.lineTo(s * 1.4, -s * 3.2); ctx.lineTo(s * 2.0, s * 0.4);
      ctx.lineTo(s * 1.0, s * 0.4); ctx.lineTo(s * 0.65, -s * 2.0);
      ctx.lineTo(-s * 0.65, -s * 2.0); ctx.lineTo(-s * 1.0, s * 0.4);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'lava_geyser': {
      ctx.fillStyle = '#3f2723';
      ctx.beginPath();
      ctx.moveTo(-s * 1.3, s * 0.4); ctx.lineTo(-s * 0.45, -s * 1.6);
      ctx.lineTo(s * 0.45, -s * 1.6); ctx.lineTo(s * 1.3, s * 0.4);
      ctx.closePath(); ctx.fill();
      const pulse = 1 + Math.sin(timeSec * 8 + lm.x) * 0.25;
      ctx.fillStyle = 'rgba(249,115,22,0.7)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, -s * 1.55);
      ctx.lineTo(0, -s * (3.6 * pulse));
      ctx.lineTo(s * 0.28, -s * 1.55);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'launch_barn': {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-s * 1.8, -s * 2.2, s * 3.6, s * 2.5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-s * 0.9, -s * 1.6, s * 1.8, s * 1.9);
      ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, -s * 1.6); ctx.lineTo(s * 0.9, s * 0.3);
      ctx.moveTo(s * 0.9, -s * 1.6); ctx.lineTo(-s * 0.9, s * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(-s * 2.1, -s * 2.15); ctx.lineTo(0, -s * 3.35); ctx.lineTo(s * 2.1, -s * 2.15);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'sky_billboard': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(-s * 1.0, -s * 2.4, s * 0.22, s * 2.7);
      ctx.fillRect(s * 0.78, -s * 2.4, s * 0.22, s * 2.7);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = lm.accent;
      ctx.lineWidth = 2.5;
      ctx.fillRect(-s * 1.7, -s * 3.9, s * 3.4, s * 1.65);
      ctx.strokeRect(-s * 1.7, -s * 3.9, s * 3.4, s * 1.65);
      ctx.fillStyle = lm.accent;
      ctx.fillRect(-s * 1.25, -s * 3.3, s * 2.5, s * 0.35);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-s * 1.25, -s * 2.78, s * 1.6, s * 0.2);
      break;
    }
    case 'stone_obelisk': {
      ctx.fillStyle = '#a8a29e';
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, s * 0.4); ctx.lineTo(-s * 0.36, -s * 4.2);
      ctx.lineTo(0, -s * 4.95); ctx.lineTo(s * 0.36, -s * 4.2); ctx.lineTo(s * 0.65, s * 0.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = lm.accent;
      ctx.fillRect(-s * 0.14, -s * 3.7, s * 0.28, s * 2.8);
      break;
    }
    case 'freighter_bow': {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-s * 2.2, s * 0.4); ctx.lineTo(-s * 1.2, -s * 2.4);
      ctx.lineTo(s * 2.1, -s * 1.7); ctx.lineTo(s * 1.7, s * 0.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-s * 1.7, -s * 0.6, s * 3.5, s * 1.0);
      break;
    }
    case 'container_stack': {
      const cols = ['#dc2626', '#0284c7', '#d97706'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = cols[i];
        ctx.fillRect(-s * 1.4 + (i === 2 ? s * 0.2 : 0), -s * (i + 1) * 0.95, s * 2.8, s * 0.92);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-s * 1.4 + (i === 2 ? s * 0.2 : 0), -s * (i + 1) * 0.95, s * 2.8, s * 0.92);
      }
      break;
    }
    case 'suspension_bridge':
    case 'steel_viaduct':
    case 'cable_pylon': {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(2.5, s * 0.2);
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, s * 0.4); ctx.lineTo(-s * 0.35, -s * 4.5);
      ctx.moveTo(s * 0.85, s * 0.4); ctx.lineTo(s * 0.35, -s * 4.5);
      ctx.moveTo(-s * 0.65, -s * 2.0); ctx.lineTo(s * 0.65, -s * 2.0);
      ctx.moveTo(-s * 0.5, -s * 3.4); ctx.lineTo(s * 0.5, -s * 3.4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-s * 2.8, -s * 1.6); ctx.quadraticCurveTo(0, -s * 4.9, s * 2.8, -s * 1.6);
      ctx.stroke();
      break;
    }
    default: {
      // Distinct arch/trestle/wreck/ramp silhouette
      ctx.fillStyle = 'rgba(30,41,59,0.78)';
      ctx.fillRect(-s * 1.2, -s * 2.4, s * 0.55, s * 2.8);
      ctx.fillRect(s * 0.65, -s * 2.4, s * 0.55, s * 2.8);
      ctx.fillRect(-s * 1.35, -s * 2.65, s * 2.7, s * 0.5);
      ctx.fillStyle = lm.accent;
      ctx.fillRect(-s * 1.15, -s * 2.65, s * 2.3, s * 0.16);
      break;
    }
  }
  ctx.restore();
}

export function renderTerrainAndWorld(
  ctx: CanvasRenderingContext2D,
  chunks: Iterable<TerrainChunk>,
  landmarks: LandmarkInstance[],
  pickups: PickupEntity[],
  zone: BlendedZoneState,
  toScreenX: (wx: number) => number,
  toScreenY: (wy: number) => number,
  canvasW: number,
  canvasH: number,
  scale: number,
  timeSec: number
): void {
  // Frustum-culled animated Landmarks behind terrain crust
  for (const lm of landmarks) {
    const sx = toScreenX(lm.x);
    if (sx < -220 || sx > canvasW + 220) continue;
    drawLandmark(ctx, lm, sx, toScreenY(lm.y), scale, timeSec);
  }

  // Terrain Chunks sorted and stitched into ONE continuous polygon (zero 1px seams!)
  const sorted = Array.from(chunks).sort((a, b) => a.index - b.index);
  const allPts: Array<{ x: number; y: number }> = [];
  for (const ch of sorted) {
    for (let i = 0; i < ch.points.length; i++) {
      const pt = ch.points[i];
      if (allPts.length === 0 || pt.x > allPts[allPts.length - 1].x + 0.01) {
        allPts.push(pt);
      }
    }
  }

  if (allPts.length >= 2) {
    // Base soil polygon
    ctx.beginPath();
    ctx.moveTo(toScreenX(allPts[0].x), toScreenY(allPts[0].y));
    for (let i = 1; i < allPts.length; i++) {
      ctx.lineTo(toScreenX(allPts[i].x), toScreenY(allPts[i].y));
    }
    ctx.lineTo(toScreenX(allPts[allPts.length - 1].x), canvasH + 160);
    ctx.lineTo(toScreenX(allPts[0].x), canvasH + 160);
    ctx.closePath();
    ctx.fillStyle = zone.soilColor;
    ctx.fill();

    // Subsurface geological strata bands (2-tier depth!)
    ctx.beginPath();
    ctx.moveTo(toScreenX(allPts[0].x), toScreenY(allPts[0].y) + 26);
    for (let i = 1; i < allPts.length; i++) {
      ctx.lineTo(toScreenX(allPts[i].x), toScreenY(allPts[i].y) + 26 + Math.sin(allPts[i].x * 0.25) * 6);
    }
    ctx.lineTo(toScreenX(allPts[allPts.length - 1].x), canvasH + 160);
    ctx.lineTo(toScreenX(allPts[0].x), canvasH + 160);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fill();

    // Deterministic buried boulders & pebbles inside the soil cross-section
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < allPts.length; i += 4) {
      const pt = allPts[i];
      const sx = toScreenX(pt.x);
      if (sx < -40 || sx > canvasW + 40) continue;
      const cell = Math.floor(pt.x);
      if (hashInt(cell, 41) < 0.35) continue;
      const sy = toScreenY(pt.y) + 34 + hashInt(cell, 73) * 85;
      const rx = 5 + hashInt(cell, 19) * 11;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, rx * 0.62, hashInt(cell, 97) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Continuous thick top surface crust (grass / snow / sandstone / lunar dust!)
    ctx.beginPath();
    ctx.moveTo(toScreenX(allPts[0].x), toScreenY(allPts[0].y));
    for (let i = 1; i < allPts.length; i++) {
      ctx.lineTo(toScreenX(allPts[i].x), toScreenY(allPts[i].y));
    }
    ctx.strokeStyle = zone.crustColor;
    ctx.lineWidth = Math.max(7, scale * 0.36);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Zone-specific living surface crust micro-details (grass blades / flowers / ice crystals / lava glow)
    for (let i = 0; i < allPts.length; i += 2) {
      const pt = allPts[i];
      const sx = toScreenX(pt.x);
      if (sx < -20 || sx > canvasW + 20) continue;
      const sy = toScreenY(pt.y);
      const cell = Math.floor(pt.x);
      const h = hashInt(cell, 131);
      if (h < 0.42) continue;

      if (zone.primary.surface === 'GRASS') {
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 2); ctx.lineTo(sx - 3, sy - 9 - h * 5);
        ctx.moveTo(sx, sy - 2); ctx.lineTo(sx + 4, sy - 8 - h * 4);
        ctx.stroke();
        if (h > 0.86) {
          ctx.fillStyle = cell % 2 === 0 ? '#fef08a' : '#f9a8d4';
          ctx.beginPath(); ctx.arc(sx + 2, sy - 11, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (zone.primary.surface === 'ICE') {
        ctx.fillStyle = 'rgba(224,242,254,0.8)';
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy); ctx.lineTo(sx, sy - 8 - h * 6); ctx.lineTo(sx + 4, sy);
        ctx.closePath(); ctx.fill();
      } else if (zone.primary.surface === 'ASH') {
        if (h > 0.72) {
          ctx.fillStyle = 'rgba(249,115,22,0.8)';
          ctx.fillRect(sx - 6, sy - 1, 12, 3);
        }
      } else if (zone.primary.surface === 'LUNAR') {
        if (h > 0.75) {
          ctx.fillStyle = 'rgba(15,23,42,0.45)';
          ctx.beginPath(); ctx.ellipse(sx, sy + 2, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Subtle dark rim line for crisp hill silhouette readability
    ctx.beginPath();
    ctx.moveTo(toScreenX(allPts[0].x), toScreenY(allPts[0].y));
    for (let i = 1; i < allPts.length; i++) {
      ctx.lineTo(toScreenX(allPts[i].x), toScreenY(allPts[i].y));
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Optional Cave Ceilings per chunk
  for (const ch of sorted) {
    if (ch.ceilingPoints && ch.ceilingPoints.length >= 2) {
      const cp = ch.ceilingPoints;
      ctx.beginPath();
      ctx.moveTo(toScreenX(cp[0].x), toScreenY(cp[0].y));
      for (let i = 1; i < cp.length; i++) ctx.lineTo(toScreenX(cp[i].x), toScreenY(cp[i].y));
      ctx.lineTo(toScreenX(cp[cp.length - 1].x), -100);
      ctx.lineTo(toScreenX(cp[0].x), -100);
      ctx.closePath();
      ctx.fillStyle = '#1f242e';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }

  // Frustum-culled Pickups: Coins & Fuel Cans
  const bob = Math.sin(timeSec * 4.2) * 3.5;
  for (const p of pickups) {
    if (p.collected) continue;
    const sx = toScreenX(p.x);
    if (sx < -60 || sx > canvasW + 60) continue;
    const sy = toScreenY(p.y) + bob;
    if (p.kind === 'FUEL') {
      const fw = Math.max(16, scale * 0.72);
      const fh = Math.max(20, scale * 0.92);
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fillRect(sx - fw * 0.5, sy - fh * 0.5, fw, fh);
      ctx.strokeRect(sx - fw * 0.5, sy - fh * 0.5, fw, fh);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(sx - fw * 0.28, sy - fh * 0.65, fw * 0.56, fh * 0.16);
      ctx.fillStyle = '#fef08a';
      ctx.font = `900 ${Math.max(10, Math.round(fw * 0.52))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('F', sx, sy + 1);
    } else {
      const r = Math.max(7.5, scale * 0.35);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = p.value >= 100 ? '#f59e0b' : '#facc15';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fef9c3';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - r * 0.2, sy - r * 0.2, r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.fill();
    }
  }
}
