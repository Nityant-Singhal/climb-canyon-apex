/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { VehicleAssembly } from '../physics/VehicleBuilder';

export function renderDriver(
  ctx: CanvasRenderingContext2D,
  asm: VehicleAssembly,
  toScreenX: (wx: number) => number,
  toScreenY: (wy: number) => number,
  scale: number,
  hatColor: string,
  speedX: number,
  timeSec: number
): void {
  const tp = asm.driver.torso.getPosition();
  const ta = asm.driver.torso.getAngle();
  const hp = asm.driver.head.getPosition();
  const ha = asm.driver.head.getAngle();

  // Animated Dual-Tone Scarf trailing behind head!
  const hx = toScreenX(hp.x);
  const hy = toScreenY(hp.y);
  const wave = Math.sin(timeSec * 16) * Math.min(9, 2 + Math.abs(speedX) * 0.52);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx - 2, hy + scale * 0.14);
  ctx.quadraticCurveTo(hx - scale * 0.45, hy + scale * 0.12 + wave, hx - scale * 0.9, hy + scale * 0.24 - wave * 0.6);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = Math.max(3.5, scale * 0.13);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(hx - scale * 0.25, hy + scale * 0.14 + wave * 0.3);
  ctx.lineTo(hx - scale * 0.52, hy + scale * 0.17 + wave * 0.45);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = Math.max(2, scale * 0.08);
  ctx.stroke();

  // Torso + Driver Arm reaching forward toward steering wheel/handlebars!
  ctx.save();
  ctx.translate(toScreenX(tp.x), toScreenY(tp.y));
  ctx.rotate(-ta);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-0.16 * scale, -0.28 * scale, 0.32 * scale, 0.56 * scale);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = Math.max(3, scale * 0.11);
  ctx.beginPath();
  ctx.moveTo(0.06 * scale, -0.14 * scale);
  ctx.lineTo(0.38 * scale, -0.02 * scale);
  ctx.stroke();
  ctx.fillStyle = '#1e293b'; // Racing glove
  ctx.beginPath(); ctx.arc(0.4 * scale, -0.01 * scale, scale * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Head + Helmet/Cap + Glossy Visor Highlight
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(-ha);
  ctx.beginPath();
  ctx.arc(0, 0, 0.23 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#fbd38d';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -0.02 * scale, 0.24 * scale, Math.PI, 0);
  ctx.fillStyle = hatColor;
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0.06 * scale, -0.04 * scale, 0.16 * scale, 0.09 * scale);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(0.08 * scale, -0.03 * scale, 0.08 * scale, 0.028 * scale);
  ctx.restore();
}
