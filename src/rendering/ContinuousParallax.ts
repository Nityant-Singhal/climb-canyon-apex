/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { BlendedZoneState } from '../world/ZoneEvolution';
import { hashInt, PHI, PI_F, simplex1D } from '../core/PRNG';

/**
 * 5-layer continuous NON-TILING mathematical vector parallax (Chapter 8.3).
 * Zero repeating fixed sprites; distinct lighting, sky mood & living details per zone.
 */
export function renderContinuousParallax(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  zone: BlendedZoneState,
  timeSec = 0
): void {
  const isLunar = zone.primary.id === 'lunar_ridge';
  const isGlacial = zone.primary.id === 'glacial_fjord';
  const isCity = zone.primary.id === 'neon_megacity' || zone.primary.id === 'monsoon_harbor';
  const isDesert = zone.primary.id === 'golden_dunes' || zone.primary.id === 'redrock_canyon';
  const isVolcano = zone.primary.id === 'volcanic_caldera';

  // Layer 0: Dynamic sky gradient + sun/moon halo + aurora + starfield
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.85);
  grad.addColorStop(0, zone.skyTop);
  grad.addColorStop(0.52, zone.skyMid);
  grad.addColorStop(1, zone.skyHorizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars on dark, lunar, volcanic & city night skies
  const darkSky = zone.primary.weather === 'STARS' || zone.skyTop === '#090d1a' || zone.skyTop.startsWith('#0') || isCity;
  if (darkSky) {
    for (let i = 0; i < 65; i++) {
      const sx = (hashInt(i, 11) * w * 1.4 - (camX * 0.35) % w + w) % w;
      const sy = hashInt(i, 29) * h * 0.48;
      const tw = 0.45 + 0.55 * Math.sin(timeSec * (1.2 + (i % 5) * 0.4) + i);
      ctx.fillStyle = `rgba(255,255,255,${(tw * 0.8).toFixed(2)})`;
      const s = i % 7 === 0 ? 2.6 : 1.5;
      ctx.fillRect(sx, sy, s, s);
    }
  }

  // Glacial / Arctic Northern Aurora ribbons
  if (isGlacial || (darkSky && !isLunar && !isVolcano && zone.primary.id === 'bamboo_highlands')) {
    ctx.save();
    for (let b = 0; b < 2; b++) {
      ctx.beginPath();
      const baseY = h * (0.16 + b * 0.08);
      ctx.moveTo(0, baseY);
      for (let sx = 0; sx <= w; sx += 36) {
        const wy = Math.sin(sx * 0.008 + timeSec * 0.35 + b * 2) * 18 + Math.cos(sx * 0.004 - timeSec * 0.2) * 12;
        ctx.lineTo(sx, baseY + wy);
      }
      ctx.lineTo(w, baseY + 52);
      ctx.lineTo(0, baseY + 52);
      ctx.closePath();
      const ag = ctx.createLinearGradient(0, baseY - 20, 0, baseY + 55);
      ag.addColorStop(0, 'rgba(56,189,248,0)');
      ag.addColorStop(0.45, b === 0 ? 'rgba(52,211,153,0.16)' : 'rgba(125,211,252,0.14)');
      ag.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = ag;
      ctx.fill();
    }
    ctx.restore();
  }

  // Sun / Moon / Earthrise disc with soft multi-ring atmospheric glow
  const celX = w * 0.72 - ((camX * 0.014) % (w * 0.5));
  const celY = h * 0.22;
  const celR = Math.min(w, h) * 0.068;
  const haloCol = isLunar ? '56,189,248' : isVolcano ? '251,113,133' : '255,244,200';
  const halo = ctx.createRadialGradient(celX, celY, celR * 0.7, celX, celY, celR * 3.1);
  halo.addColorStop(0, `rgba(${haloCol},0.28)`);
  halo.addColorStop(0.5, `rgba(${haloCol},0.09)`);
  halo.addColorStop(1, `rgba(${haloCol},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(celX, celY, celR * 3.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(celX, celY, celR, 0, Math.PI * 2);
  ctx.fillStyle = isLunar ? '#38bdf8' : isVolcano ? '#fdba74' : 'rgba(255, 246, 218, 0.92)';
  ctx.fill();
  if (isLunar) {
    // Stylized Earthrise cloud swirls
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(celX - celR * 0.2, celY - celR * 0.15, celR * 0.45, celR * 0.16, 0.2, 0, Math.PI * 2);
    ctx.ellipse(celX + celR * 0.25, celY + celR * 0.22, celR * 0.35, celR * 0.12, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft drifting multi-puff clouds (skip on airless Lunar Ridge)
  if (!isLunar) {
    const cloudSpan = 280;
    const cScroll = camX * 0.28 + timeSec * 6;
    const cFirst = Math.floor(cScroll / cloudSpan) - 1;
    const cCount = Math.ceil(w / cloudSpan) + 3;
    ctx.fillStyle = isVolcano ? 'rgba(120,60,50,0.22)' : isCity ? 'rgba(148,163,184,0.14)' : 'rgba(255,255,255,0.26)';
    for (let c = cFirst; c < cFirst + cCount; c++) {
      if (hashInt(c, 505) < 0.32) continue;
      const cx = c * cloudSpan - cScroll + hashInt(c, 606) * 90;
      const cy = h * (0.14 + hashInt(c, 707) * 0.22);
      const cw = 36 + hashInt(c, 808) * 30;
      ctx.beginPath();
      ctx.arc(cx, cy, cw * 0.45, 0, Math.PI * 2);
      ctx.arc(cx + cw * 0.42, cy - cw * 0.12, cw * 0.52, 0, Math.PI * 2);
      ctx.arc(cx + cw * 0.9, cy, cw * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Layer 1 (0.06x): Ultra-far continuous irrational-frequency mountain ridge
  ctx.fillStyle = zone.ridgeFar;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let sx = 0; sx <= w + 16; sx += 16) {
    const px = camX * 0.06 + sx * 0.012;
    const rh = 65 + 42 * simplex1D(px * 0.55, 11) + 22 * simplex1D(px * 0.55 * PHI, 23);
    ctx.lineTo(sx, h * 0.62 - rh);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Gentle atmospheric haze band separating far & mid ridges (depth cue!)
  const haze = ctx.createLinearGradient(0, h * 0.45, 0, h * 0.72);
  haze.addColorStop(0, 'rgba(255,255,255,0)');
  haze.addColorStop(1, isLunar ? 'rgba(20,28,44,0.22)' : 'rgba(255,248,235,0.12)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, h * 0.45, w, h * 0.27);

  // Layer 2 (0.16x): Mid continuous ridge
  ctx.fillStyle = zone.ridgeMid;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let sx = 0; sx <= w + 14; sx += 14) {
    const px = camX * 0.16 + sx * 0.018;
    const rh = 38 + 26 * simplex1D(px * 0.75, 37) + 14 * simplex1D(px * 0.75 * PI_F * 0.4, 59);
    ctx.lineTo(sx, h * 0.7 - rh);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Layer 3 (0.36x): Parameterized distant biome silhouettes keyed by unique cell ID
  const cellW = 140;
  const scroll3 = camX * 2.2;
  const firstCell = Math.floor(scroll3 / cellW) - 1;
  const count = Math.ceil(w / cellW) + 3;
  for (let c = firstCell; c < firstCell + count; c++) {
    const prob = hashInt(c, 101);
    if (prob < 0.35) continue;
    const screenX = c * cellW - scroll3 + hashInt(c, 202) * 40;
    const bh = 38 + hashInt(c, 303) * 84;
    const bw = 20 + hashInt(c, 404) * 32;
    const by = h * 0.72;
    ctx.fillStyle = isLunar ? '#1f242e' : 'rgba(15, 23, 36, 0.46)';
    if (isCity) {
      ctx.fillRect(screenX, by - bh, bw, bh + 180);
      // Warm glowing skyscraper window matrix
      ctx.fillStyle = zone.primary.id === 'neon_megacity' ? 'rgba(56,189,248,0.42)' : 'rgba(253,224,71,0.32)';
      for (let wy = by - bh + 8; wy < by + 10; wy += 12) {
        for (let wx = screenX + 4; wx < screenX + bw - 5; wx += 8) {
          if (hashInt(Math.floor(wx + wy), c) > 0.45) ctx.fillRect(wx, wy, 3.5, 5);
        }
      }
    } else if (isDesert) {
      // Stepped sandstone mesa / dune rock arch silhouette
      ctx.beginPath();
      ctx.moveTo(screenX - bw, by + 100);
      ctx.lineTo(screenX - bw * 0.4, by - bh * 0.85);
      ctx.lineTo(screenX + bw * 0.8, by - bh * 0.82);
      ctx.lineTo(screenX + bw * 1.4, by + 100);
      ctx.closePath();
      ctx.fill();
    } else if (isLunar) {
      // Crater rim silhouette
      ctx.beginPath();
      ctx.ellipse(screenX, by - 4, bw * 0.9, 10, 0, Math.PI, 0);
      ctx.fill();
    } else {
      // Single unified multi-tier evergreen silhouette (zero overlapping alpha seams!)
      ctx.beginPath();
      ctx.moveTo(screenX - 3, by + 60);
      ctx.lineTo(screenX - 3, by - bh * 0.14);
      ctx.lineTo(screenX - 24, by - bh * 0.14);
      ctx.lineTo(screenX - 11, by - bh * 0.42);
      ctx.lineTo(screenX - 19, by - bh * 0.42);
      ctx.lineTo(screenX - 7, by - bh * 0.68);
      ctx.lineTo(screenX - 13, by - bh * 0.68);
      ctx.lineTo(screenX + 1, by - bh * 0.96);
      ctx.lineTo(screenX + 15, by - bh * 0.68);
      ctx.lineTo(screenX + 9, by - bh * 0.68);
      ctx.lineTo(screenX + 21, by - bh * 0.42);
      ctx.lineTo(screenX + 13, by - bh * 0.42);
      ctx.lineTo(screenX + 26, by - bh * 0.14);
      ctx.lineTo(screenX + 5, by - bh * 0.14);
      ctx.lineTo(screenX + 5, by + 60);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/**
 * Layer 4 (1.18x): Crisp foreground vignette silhouettes zipping past the bottom edge for speed feel!
 */
export function renderForegroundEdge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  zone: BlendedZoneState
): void {
  const cellW = 240;
  const scroll = camX * 56; // > world pixels/m for dramatic foreground parallax
  const first = Math.floor(scroll / cellW) - 1;
  const count = Math.ceil(w / cellW) + 3;
  ctx.fillStyle = zone.primary.id === 'glacial_fjord' ? 'rgba(15,30,52,0.42)' : 'rgba(10,14,22,0.34)';
  for (let c = first; c < first + count; c++) {
    if (hashInt(c, 919) < 0.45) continue;
    const fx = c * cellW - scroll + hashInt(c, 818) * 60;
    const fh = 18 + hashInt(c, 717) * 24;
    ctx.beginPath();
    ctx.moveTo(fx - 12, h + 4);
    ctx.quadraticCurveTo(fx - 4, h - fh, fx + 2, h - fh * 1.1);
    ctx.quadraticCurveTo(fx + 8, h - fh * 0.6, fx + 18, h + 4);
    ctx.closePath();
    ctx.fill();
  }
}
