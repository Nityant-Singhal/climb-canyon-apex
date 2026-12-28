/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import * as planck from 'planck';
import type { VehicleAssembly } from '../physics/VehicleBuilder';
import { renderDriver } from './DriverRenderer';

function traceChassisHull(ctx: CanvasRenderingContext2D, id: string, hw: number, hh: number, s: number): void {
  ctx.beginPath();
  if (id === 'formula') {
    ctx.moveTo(-hw * s, hh * s);
    ctx.lineTo(-hw * s, -hh * 0.9 * s);
    ctx.lineTo(-hw * 0.2 * s, -hh * 1.15 * s);
    ctx.lineTo(hw * 0.55 * s, -hh * 0.45 * s);
    ctx.lineTo(hw * 1.18 * s, hh * 0.2 * s);
    ctx.lineTo(hw * 1.12 * s, hh * s);
  } else if (id === 'motocross' || id === 'scooter') {
    ctx.moveTo(-hw * 0.92 * s, hh * 0.55 * s);
    ctx.lineTo(-hw * 0.72 * s, -hh * 0.95 * s);
    ctx.lineTo(hw * 0.05 * s, -hh * 0.72 * s);
    ctx.lineTo(hw * 0.65 * s, -hh * 1.05 * s);
    ctx.lineTo(hw * 0.98 * s, -hh * 0.2 * s);
    ctx.lineTo(hw * 0.52 * s, hh * 0.65 * s);
  } else if (id === 'tank') {
    ctx.moveTo(-hw * 1.06 * s, hh * s);
    ctx.lineTo(-hw * 0.95 * s, -hh * 0.65 * s);
    ctx.lineTo(hw * 0.85 * s, -hh * 0.65 * s);
    ctx.lineTo(hw * 1.08 * s, hh * s);
  } else if (id === 'super_diesel' || id === 'monster_truck') {
    ctx.moveTo(-hw * s, hh * s);
    ctx.lineTo(-hw * s, -hh * 0.65 * s);
    ctx.lineTo(-hw * 0.1 * s, -hh * 0.65 * s);
    ctx.lineTo(0, -hh * 1.35 * s);
    ctx.lineTo(hw * 0.55 * s, -hh * 1.35 * s);
    ctx.lineTo(hw * 0.95 * s, -hh * 0.45 * s);
    ctx.lineTo(hw * s, hh * s);
  } else if (id === 'sports_car' || id === 'cc_ev' || id === 'rally_car') {
    ctx.moveTo(-hw * s, hh * s);
    ctx.lineTo(-hw * 0.95 * s, -hh * 0.65 * s);
    ctx.lineTo(-hw * 0.35 * s, -hh * 1.25 * s);
    ctx.lineTo(hw * 0.35 * s, -hh * 1.1 * s);
    ctx.lineTo(hw * 0.98 * s, -hh * 0.18 * s);
    ctx.lineTo(hw * s, hh * s);
  } else if (id === 'moonlander') {
    ctx.moveTo(-hw * 0.92 * s, hh * s);
    ctx.lineTo(-hw * 0.78 * s, -hh * 0.95 * s);
    ctx.lineTo(hw * 0.78 * s, -hh * 0.95 * s);
    ctx.lineTo(hw * 0.92 * s, hh * s);
  } else {
    // Classic Jeep / Super Jeep / Dune Buggy / Muscle Car
    ctx.moveTo(-hw * s, hh * s);
    ctx.lineTo(-hw * s, -hh * 0.8 * s);
    ctx.lineTo(-hw * 0.45 * s, -hh * 1.1 * s);
    ctx.lineTo(hw * 0.52 * s, -hh * 0.85 * s);
    ctx.lineTo(hw * s, -hh * 0.15 * s);
    ctx.lineTo(hw * s, hh * s);
  }
  ctx.closePath();
}

export function renderVehicle(
  ctx: CanvasRenderingContext2D,
  asm: VehicleAssembly,
  toScreenX: (wx: number) => number,
  toScreenY: (wy: number) => number,
  scale: number,
  bodyColor: string,
  accentColor: string,
  boostFlameColor: string | null,
  beyondMax: boolean,
  timeSec: number,
  hatColor: string,
  isGhost = false,
  showHeadlightCone = false
): void {
  if (isGhost) ctx.globalAlpha = 0.38;

  // 1. Live Zigzag Suspension Coil Springs
  for (let i = 0; i < asm.wheels.length; i++) {
    const anchorW = asm.chassis.getWorldPoint(planck.Vec2(asm.wheelAnchorLocal[i].x, asm.wheelAnchorLocal[i].y + 0.35));
    const wp = asm.wheels[i].getPosition();
    const x1 = toScreenX(anchorW.x), y1 = toScreenY(anchorW.y);
    const x2 = toScreenX(wp.x), y2 = toScreenY(wp.y);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let s = 1; s <= 4; s++) {
      const t = s / 5;
      const off = (s % 2 === 0 ? -1 : 1) * 4;
      ctx.lineTo(x1 + (x2 - x1) * t + off, y1 + (y2 - y1) * t);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = beyondMax ? '#fde047' : '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // 2. Driver Ragdoll
  if (!isGhost) {
    renderDriver(ctx, asm, toScreenX, toScreenY, scale, hatColor, asm.chassis.getLinearVelocity().x, timeSec);
  }

  // 3. Vehicle Chassis Body
  const cp = asm.chassis.getPosition();
  const ca = asm.chassis.getAngle();
  const hw = asm.spec.wheelbase * 0.5 + 0.22;
  const hh = asm.spec.chassisHeight * 0.45;
  const id = asm.spec.id;

  ctx.save();
  ctx.translate(toScreenX(cp.x), toScreenY(cp.y));
  ctx.rotate(-ca);

  // Subtle headlight atmospheric beam cone in dark/night/lunar/city zones
  if (showHeadlightCone && !isGhost) {
    const bg = ctx.createLinearGradient(hw * scale, 0, hw * scale + scale * 6.5, 0);
    bg.addColorStop(0, 'rgba(254,240,138,0.28)');
    bg.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(hw * 0.9 * scale, -hh * 0.1 * scale);
    ctx.lineTo(hw * scale + scale * 6.5, -scale * 1.4);
    ctx.lineTo(hw * scale + scale * 6.5, scale * 1.15);
    ctx.lineTo(hw * 0.9 * scale, hh * 0.3 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Steel tailpipe stub + tapered layered thruster plume anchored directly to hull!
  ctx.fillStyle = '#334155';
  ctx.fillRect(-hw * scale - 4, -0.09 * scale, 8, 0.18 * scale);
  if (boostFlameColor) {
    const fl = (1.1 + Math.sin(timeSec * 45) * 0.22) * scale;
    const ox = -hw * scale - 2;
    const fg = ctx.createLinearGradient(ox, 0, ox - fl * 1.25, 0);
    fg.addColorStop(0, boostFlameColor);
    fg.addColorStop(0.65, boostFlameColor);
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(ox, -0.14 * scale);
    ctx.quadraticCurveTo(ox - fl * 0.65, -0.3 * scale, ox - fl * 1.28, 0);
    ctx.quadraticCurveTo(ox - fl * 0.65, 0.3 * scale, ox, 0.14 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(ox, -0.07 * scale);
    ctx.quadraticCurveTo(ox - fl * 0.35, -0.12 * scale, ox - fl * 0.68, 0);
    ctx.quadraticCurveTo(ox - fl * 0.35, 0.12 * scale, ox, 0.07 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Sculpted Chassis Hull per Vehicle ID
  traceChassisHull(ctx, id, hw, hh, scale);
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = beyondMax ? '#facc15' : '#0f172a';
  ctx.lineWidth = beyondMax ? 3 : 2;
  ctx.fill();
  ctx.stroke();

  // Signature archetype accents
  if (id === 'tank') {
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(-hw * 0.45 * scale, -hh * 1.38 * scale, hw * 0.95 * scale, hh * 0.78 * scale);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(hw * 0.45 * scale, -hh * 1.15 * scale, hw * 0.85 * scale, hh * 0.28 * scale);
  } else if (id === 'muscle_car') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(hw * 0.1 * scale, -hh * 1.15 * scale, hw * 0.45 * scale, hh * 0.34 * scale); // Blower hood scoop
  } else if (id === 'moonlander') {
    ctx.fillStyle = 'rgba(186,230,253,0.75)';
    ctx.beginPath(); ctx.arc(0, -hh * 0.95 * scale, hw * 0.42 * scale, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-hw * 0.98 * scale, -hh * 0.3 * scale, hw * 0.28 * scale, hh * 0.65 * scale);
    ctx.fillRect(hw * 0.7 * scale, -hh * 0.3 * scale, hw * 0.28 * scale, hh * 0.65 * scale);
  } else if (id === 'hill_climber' || id === 'super_jeep') {
    // Angled translucent glass windshield pane + bright aluminum frame!
    ctx.fillStyle = 'rgba(186,230,253,0.42)';
    ctx.beginPath();
    ctx.moveTo(hw * 0.24 * scale, -hh * 0.8 * scale);
    ctx.lineTo(hw * 0.06 * scale, -hh * 1.8 * scale);
    ctx.lineTo(hw * 0.16 * scale, -hh * 1.8 * scale);
    ctx.lineTo(hw * 0.34 * scale, -hh * 0.8 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(hw * 0.29 * scale, -hh * 0.8 * scale);
    ctx.lineTo(hw * 0.11 * scale, -hh * 1.82 * scale);
    ctx.stroke();
  }

  // Accent Racing Stripe
  ctx.fillStyle = id === 'cc_ev' ? '#38bdf8' : accentColor;
  ctx.fillRect(-hw * 0.72 * scale, -hh * 0.12 * scale, hw * 1.44 * scale, hh * 0.28 * scale);

  // Headlight glow
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(hw * 0.86 * scale, -hh * 0.08 * scale, hw * 0.16 * scale, hh * 0.32 * scale);

  // Rollcage visual
  if (asm.rollcageHp > 0 && asm.rollcageFixture) {
    ctx.beginPath();
    ctx.moveTo(-hw * 0.65 * scale, -hh * 0.8 * scale);
    ctx.lineTo(-hw * 0.45 * scale, -(hh + 1.05) * scale);
    ctx.lineTo(hw * 0.25 * scale, -(hh + 1.05) * scale);
    ctx.lineTo(hw * 0.45 * scale, -hh * 0.75 * scale);
    ctx.strokeStyle = beyondMax ? '#facc15' : '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Spoiler visual
  if (asm.spoilerHp > 0 && asm.spoilerFixture) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.9 * scale, -hh * 0.7 * scale);
    ctx.lineTo(-hw * 1.05 * scale, -(hh + 0.55) * scale);
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.fillRect(-hw * 1.25 * scale, -(hh + 0.65) * scale, hw * 0.42 * scale, 0.12 * scale);
  }
  ctx.restore();

  // 4. Tank Tread Belt (wraps top & bottom around road wheels!)
  if (asm.spec.specialKind === 'TREAD' && asm.wheels.length >= 2) {
    const w0 = asm.wheels[0].getPosition();
    const wN = asm.wheels[asm.wheels.length - 1].getPosition();
    const off = asm.spec.wheelRadius * scale;
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(toScreenX(w0.x), toScreenY(w0.y) - off);
    ctx.lineTo(toScreenX(wN.x), toScreenY(wN.y) - off);
    ctx.moveTo(toScreenX(w0.x), toScreenY(w0.y) + off * 0.92);
    ctx.lineTo(toScreenX(wN.x), toScreenY(wN.y) + off * 0.92);
    ctx.stroke();
  }

  // 5. Rotating Multi-Spoke Wheels with tread ring highlight
  const rPx = asm.spec.wheelRadius * scale;
  for (const wb of asm.wheels) {
    const wp = wb.getPosition();
    const wa = wb.getAngle();
    ctx.save();
    ctx.translate(toScreenX(wp.x), toScreenY(wp.y));
    ctx.rotate(-wa);
    ctx.beginPath();
    ctx.arc(0, 0, rPx, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, rPx * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-rPx * 0.52, 0); ctx.lineTo(rPx * 0.52, 0);
    ctx.moveTo(0, -rPx * 0.52); ctx.lineTo(0, rPx * 0.52);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, rPx * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();
  }

  if (isGhost) ctx.globalAlpha = 1.0;
}
