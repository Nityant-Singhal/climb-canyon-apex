/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import { CREATOR_ATTRIBUTION } from '../core/CreatorAttribution';
import { VEHICLE_CATALOG, getVehicleSpec } from '../vehicles/VehicleCatalog';
import { getCoreUpgradeCost } from '../vehicles/UpgradeCurves';
import { ALL_TUNING_PARTS, getPartUpgradeCost } from '../physics/TuningPartEngine';
import { GEOLOGICAL_ZONES } from '../world/ZoneEvolution';
import { CUP_SERIES } from '../world/CupTrackRegistry';
import type { RunDirector } from '../modes/RunDirector';
import type { RunTelemetry } from '../types/ModeTypes';
import type { TuningPartId } from '../types/TuningPartTypes';

type View = 'MENU' | 'GARAGE' | 'ZONES' | 'CUPS' | 'EVENTS' | 'EDITOR' | 'SETTINGS' | 'HUD' | 'POST_RUN';

export class UIRouter {
  private view: View = 'MENU';
  private garageTab: 'UPGRADES' | 'PARTS' | 'VEHICLES' | 'STYLE' = 'UPGRADES';
  private lastTelem: RunTelemetry | null = null;
  private get showTouchControls(): boolean {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || (window.innerWidth <= 900 && window.innerHeight <= 520);
  }
  private hudRoot: HTMLElement;
  private screenRoot: HTMLElement;
  private paused = false;

  constructor(private readonly root: HTMLElement, private readonly dir: RunDirector) {
    this.screenRoot = document.createElement('div');
    this.hudRoot = document.createElement('div');
    this.root.appendChild(this.screenRoot);
    this.root.appendChild(this.hudRoot);

    this.dir.onPhaseChange = (p) => {
      if (p === 'ACTIVE' || p === 'COUNTDOWN') {
        this.view = 'HUD';
        this.screenRoot.innerHTML = '';
        this.renderHudBase();
      } else if (p === 'FINISHED') {
        this.view = 'POST_RUN';
        this.hudRoot.innerHTML = '';
        this.render();
      } else if (p === 'MENU') {
        this.view = 'MENU';
        this.hudRoot.innerHTML = '';
        this.render();
      }
    };

    this.dir.onTelemetry = (t) => {
      this.lastTelem = t;
      if (this.view === 'HUD') this.updateHud(t);
    };

    this.dir.onToast = (msg) => {
      if (this.view !== 'HUD') {
        this.render();
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = msg;
        this.screenRoot.appendChild(toast);
        setTimeout(() => toast.remove(), 1800);
      }
    };

    this.render();
  }

  private odPillHtml(): string {
    if (!this.dir.overdrive.isBeyondMaxActive) return '';
    return `<span class="od-pill">Ω ${this.dir.overdrive.remainingFormatted}</span>`;
  }

  private render(): void {
    this.screenRoot.innerHTML = '';
    switch (this.view) {
      case 'MENU': return this.renderMenu();
      case 'GARAGE': return this.renderGarage();
      case 'ZONES': return this.renderZones();
      case 'CUPS': return this.renderCups();
      case 'EVENTS': return this.renderEvents();
      case 'EDITOR': return this.renderEditor();
      case 'SETTINGS': return this.renderSettings();
      case 'POST_RUN': return this.renderPostRun();
      case 'HUD': return this.renderHudBase();
    }
  }

  private renderMenu(): void {
    const p = this.dir.saves.profile;
    const spec = getVehicleSpec(p.selectedVehicleId);
    const zoneLabel = p.selectedZoneId === 'ALL' ? '12-Zone Endless Odyssey' : (GEOLOGICAL_ZONES.find((z) => z.id === p.selectedZoneId)?.name ?? p.selectedZoneId);
    this.screenRoot.innerHTML = `
      <div class="overlay">
        <div class="row pointer">
          <div class="glass" style="padding:8px 14px;display:flex;gap:10px;align-items:center;">
            <strong style="color:#f59e0b;letter-spacing:0.14em;">CLIMB CANYON APEX</strong>
            <span style="opacity:0.4">|</span>
            <span style="font-size:11px;opacity:0.85;">${CREATOR_ATTRIBUTION.credit.toUpperCase()}</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            ${this.odPillHtml()}
            <div class="glass" style="padding:8px 12px;font-weight:900;color:#facc15;"><span class="coin-ico"></span>${p.coins.toLocaleString()}</div>
            <button class="btn glass" id="m-set">SETTINGS</button>
          </div>
        </div>

        <div class="menu-bottom pointer">
          <div class="glass menu-hero-card" style="padding:14px 18px;">
            <div style="font-size:10px;letter-spacing:0.22em;color:#f59e0b;font-weight:800;">${zoneLabel.toUpperCase()}</div>
            <div class="menu-hero-title" style="font-size:28px;font-weight:900;font-style:italic;line-height:1.05;">${spec.name}</div>
            <div class="menu-hero-keys" style="font-size:11px;color:#cbd5e1;margin-top:4px;">Keys: D/→ Gas • A/← Brake • A+D or W Jump/Fly • Space Nitro • R Restart</div>
          </div>

          <div class="menu-actions">
            <button class="btn btn-gold" id="m-play" style="padding:12px 22px;font-size:15px;">PLAY ENDLESS ODYSSEY ▶</button>
            <div class="menu-grid">
              <button class="btn glass" id="m-gar">GARAGE (14)</button>
              <button class="btn glass" id="m-zone">BIOMES (12)</button>
              <button class="btn glass" id="m-cup">CUPS (12)</button>
              <button class="btn glass" id="m-evt">EVENTS</button>
            </div>
            <button class="btn glass" id="m-ed">TRACK EDITOR</button>
          </div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#m-play')?.addEventListener('click', () => this.dir.startRun('ENDLESS'));
    this.screenRoot.querySelector('#m-gar')?.addEventListener('click', () => { this.view = 'GARAGE'; this.render(); });
    this.screenRoot.querySelector('#m-zone')?.addEventListener('click', () => { this.view = 'ZONES'; this.render(); });
    this.screenRoot.querySelector('#m-cup')?.addEventListener('click', () => { this.view = 'CUPS'; this.render(); });
    this.screenRoot.querySelector('#m-evt')?.addEventListener('click', () => { this.view = 'EVENTS'; this.render(); });
    this.screenRoot.querySelector('#m-ed')?.addEventListener('click', () => { this.view = 'EDITOR'; this.render(); });
    this.screenRoot.querySelector('#m-set')?.addEventListener('click', () => { this.view = 'SETTINGS'; this.render(); });
  }

  private renderGarage(): void {
    const real = this.dir.saves.profile;
    const eff = this.dir.overdrive.getEffectiveProfile(real);
    const spec = getVehicleSpec(real.selectedVehicleId);
    const up = eff.upgrades[spec.id] ?? this.dir.saves.getUpgrades(spec.id);
    const eq = real.equippedParts[spec.id] ?? [null, null, null, null];
    const beyond = this.dir.overdrive.isBeyondMaxActive;

    const body =
      this.garageTab === 'UPGRADES'
        ? (['engine', 'grip', 'suspension', 'special'] as const).map((k) => {
            const label = k === 'special' ? spec.specialLabel.toUpperCase() : k.toUpperCase();
            const actKey = k === 'engine' ? 'activeEngine' : k === 'grip' ? 'activeGrip' : k === 'suspension' ? 'activeSuspension' : 'activeSpecial';
            const unlocked = up[k];
            const active = up[actKey];
            const cost = getCoreUpgradeCost(spec, unlocked);
            return `
              <div class="card">
                <div class="row"><strong>${label}</strong><span style="color:#f59e0b;font-weight:900;">${beyond ? 'LV 20+ Ω' : `LV ${active}/${unlocked} (Max 20)`}</span></div>
                <input type="range" min="1" max="${unlocked}" value="${active}" data-slider="${k}" ${beyond ? 'disabled' : ''}/>
                ${!beyond && unlocked < 20 ? `<button class="btn btn-gold" data-up="${k}" ${real.coins < cost ? 'disabled' : ''}>UPGRADE • <span class="coin-ico"></span>${cost.toLocaleString()}</button>` : `<span style="font-size:11px;color:#22c55e;font-weight:800;">${beyond ? 'BEYOND-MAX ACTIVE' : 'MAXED'}</span>`}
              </div>`;
          }).join('')
        : this.garageTab === 'PARTS'
        ? `<div class="grid-auto">${ALL_TUNING_PARTS.map((pt) => {
            const owned = eff.ownedParts[spec.id]?.[pt.id];
            const cost = getPartUpgradeCost(pt, owned?.unlockedLv ?? 1);
            const slotIdx = eq.indexOf(pt.id);
            return `<div class="card" style="border-top:3px solid ${pt.color}">
              <div class="row"><strong>${pt.name}</strong><span style="font-size:10px;color:${pt.color}">${pt.rarity}</span></div>
              <div style="font-size:11px;color:#cbd5e1;">${beyond ? pt.beyondDesc : pt.shortDesc}</div>
              <div style="display:flex;gap:4px;margin-top:4px;">
                ${!beyond ? `<button class="btn" data-pup="${pt.id}" ${real.coins < cost ? 'disabled' : ''} style="flex:1;padding:6px;font-size:10px;">${owned ? `LV ${owned.unlockedLv}/${pt.maxLevel} UP` : `UNLOCK ${cost}`}</button>` : ''}
                ${owned ? `<button class="btn ${slotIdx >= 0 ? 'btn-cyan' : ''}" data-peq="${pt.id}" style="padding:6px 10px;font-size:10px;">${slotIdx >= 0 ? `SLOT ${slotIdx + 1}` : 'EQUIP'}</button>` : ''}
              </div>
            </div>`;
          }).join('')}</div>`
        : this.garageTab === 'VEHICLES'
        ? `<div class="grid-auto">${VEHICLE_CATALOG.map((v) => {
            const owned = eff.unlockedVehicles.includes(v.id);
            const sel = real.selectedVehicleId === v.id;
            return `<div class="card" style="border-top:3px solid ${v.color}">
              <div class="row"><strong>${v.name}</strong><span style="font-size:10px;color:#f59e0b">${v.drive}</span></div>
              <div style="font-size:11px;color:#cbd5e1;">${v.description}</div>
              <div style="font-size:10px;color:#94a3b8;">${v.wheelCount}W • ${v.massKg}kg • ${v.fuelCapacitySec}s fuel</div>
              <button class="btn ${sel ? 'btn-cyan' : owned ? '' : 'btn-gold'}" data-vsel="${v.id}" ${!owned && real.coins < v.cost ? 'disabled' : ''}>
                ${sel ? 'SELECTED' : owned ? 'SELECT' : `BUY <span class="coin-ico"></span>${v.cost.toLocaleString()}`}
              </button>
            </div>`;
          }).join('')}</div>`
        : `<div class="card">
            <strong>Vehicle Paint & Driver Helmet</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              ${['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#06b6d4', '#e2e8f0', '#111827'].map((c) => `<button data-pcol="${c}" style="width:36px;height:36px;border-radius:8px;border:2px solid #fff;background:${c};cursor:pointer;"></button>`).join('')}
            </div>
          </div>`;

    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal">
          <div class="row" style="margin-bottom:12px;">
            <div>
              <strong style="color:#f59e0b;font-size:11px;letter-spacing:0.2em;">GARAGE • ${spec.name.toUpperCase()}</strong>
              <h2 style="margin:2px 0;">${this.odPillHtml()} <span class="coin-ico"></span>${real.coins.toLocaleString()}</h2>
            </div>
            <button class="btn" id="g-back">◀ MENU</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
            ${(['UPGRADES', 'PARTS', 'VEHICLES', 'STYLE'] as const).map((t) => `<button class="btn ${this.garageTab === t ? 'btn-gold' : ''}" data-gtab="${t}">${t}</button>`).join('')}
          </div>
          ${body}
        </div>
      </div>
    `;

    this.screenRoot.querySelector('#g-back')?.addEventListener('click', () => { this.view = 'MENU'; this.dir.exitToMenu(); });
    this.screenRoot.querySelectorAll('[data-gtab]').forEach((el) => el.addEventListener('click', () => { this.garageTab = (el as HTMLElement).dataset.gtab as typeof this.garageTab; this.render(); }));
    this.screenRoot.querySelectorAll('[data-up]').forEach((el) => el.addEventListener('click', () => { this.dir.saves.upgradeCore(spec.id, (el as HTMLElement).dataset.up as 'engine' | 'grip' | 'suspension' | 'special'); this.render(); }));
    this.screenRoot.querySelectorAll('[data-slider]').forEach((el) => el.addEventListener('change', (e) => {
      const k = (el as HTMLElement).dataset.slider as 'engine' | 'grip' | 'suspension' | 'special';
      this.dir.saves.setActiveCoreLevel(spec.id, k, Number((e.target as HTMLInputElement).value));
      this.render();
    }));
    this.screenRoot.querySelectorAll('[data-pup]').forEach((el) => el.addEventListener('click', () => { this.dir.saves.upgradePart(spec.id, (el as HTMLElement).dataset.pup as TuningPartId); this.render(); }));
    this.screenRoot.querySelectorAll('[data-peq]').forEach((el) => el.addEventListener('click', () => {
      const pid = (el as HTMLElement).dataset.peq as TuningPartId;
      const cur = eq.indexOf(pid);
      if (cur >= 0) this.dir.saves.equipPart(spec.id, cur, null);
      else {
        const empty = eq.findIndex((s, i) => !s && i < (beyond ? 4 : 3));
        this.dir.saves.equipPart(spec.id, empty >= 0 ? empty : 0, pid);
      }
      this.render();
    }));
    this.screenRoot.querySelectorAll('[data-vsel]').forEach((el) => el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.vsel!;
      if (eff.unlockedVehicles.includes(id)) {
        this.dir.saves.profile.selectedVehicleId = id;
        this.dir.saves.save();
      } else {
        this.dir.saves.buyVehicle(id);
      }
      this.render();
    }));
    this.screenRoot.querySelectorAll('[data-pcol]').forEach((el) => el.addEventListener('click', () => {
      const col = (el as HTMLElement).dataset.pcol!;
      this.dir.saves.profile.paintByVehicle[spec.id] = { body: col, accent: '#f8fafc', hat: col };
      this.dir.saves.save();
      this.render();
    }));
  }

  private renderZones(): void {
    const p = this.dir.saves.profile;
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal">
          <div class="row" style="margin-bottom:12px;">
            <h2 style="margin:0;">12 EVOLVING GEOLOGICAL ZONES</h2>
            <button class="btn" id="z-back">◀ BACK</button>
          </div>
          <button class="btn ${p.selectedZoneId === 'ALL' ? 'btn-gold' : ''}" id="z-all" style="width:100%;margin-bottom:12px;">ENDLESS ODYSSEY — ALL 12 ZONES NON-REPEATING</button>
          <div class="grid-auto">
            ${GEOLOGICAL_ZONES.map((z) => `<div class="card" style="border-top:3px solid ${z.crustColor}">
              <strong>${z.name}</strong>
              <span style="font-size:11px;color:#cbd5e1;">Surface: ${z.surface} • g=${z.gravity}</span>
              <button class="btn ${p.selectedZoneId === z.id ? 'btn-cyan' : ''}" data-z="${z.id}">SELECT</button>
            </div>`).join('')}
          </div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#z-back')?.addEventListener('click', () => { this.view = 'MENU'; this.render(); });
    this.screenRoot.querySelector('#z-all')?.addEventListener('click', () => { p.selectedZoneId = 'ALL'; this.dir.saves.save(); this.view = 'MENU'; this.render(); });
    this.screenRoot.querySelectorAll('[data-z]').forEach((el) => el.addEventListener('click', () => { p.selectedZoneId = (el as HTMLElement).dataset.z!; this.dir.saves.save(); this.view = 'MENU'; this.render(); }));
  }

  private renderCups(): void {
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal">
          <div class="row" style="margin-bottom:12px;">
            <h2 style="margin:0;">12 CUP SERIES (4-RACER PHYSICS AI)</h2>
            <button class="btn" id="c-back">◀ BACK</button>
          </div>
          <div class="grid-auto">
            ${CUP_SERIES.map((c) => `<div class="card">
              <div class="row"><strong>${c.name}</strong><span style="color:#f59e0b;font-size:10px;font-weight:900;">${c.tier}</span></div>
              <span style="font-size:11px;color:#cbd5e1;">${c.lengths.join('m / ')}m • Reward ${c.rewardCoins.toLocaleString()}</span>
              <button class="btn btn-gold" data-cup="${c.id}">RACE CUP ▶</button>
            </div>`).join('')}
          </div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#c-back')?.addEventListener('click', () => { this.view = 'MENU'; this.render(); });
    this.screenRoot.querySelectorAll('[data-cup]').forEach((el) => el.addEventListener('click', () => {
      const cup = CUP_SERIES.find((c) => c.id === (el as HTMLElement).dataset.cup);
      if (cup) this.dir.startRun('CUP', cup);
    }));
  }

  private renderEvents(): void {
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal" style="max-width:660px;">
          <div class="row" style="margin-bottom:12px;"><h2 style="margin:0;">SPECIAL EVENTS</h2><button class="btn" id="e-back">◀ BACK</button></div>
          <div class="grid-auto">
            <div class="card"><strong>TIME ATTACK</strong><span style="font-size:11px;">Solo sprint with 20 Hz Ghost replay!</span><button class="btn btn-gold" data-ev="TIME_ATTACK">PLAY</button></div>
            <div class="card"><strong>LONG JUMP</strong><span style="font-size:11px;">Soar with Wings & Thrusters!</span><button class="btn btn-gold" data-ev="LONG_JUMP">PLAY</button></div>
            <div class="card"><strong>WHEELIE</strong><span style="font-size:11px;">Max rear-wheel balance distance!</span><button class="btn btn-gold" data-ev="WHEELIE">PLAY</button></div>
            <div class="card"><strong>FLIP FRENZY</strong><span style="font-size:11px;">60s stunt flip challenge!</span><button class="btn btn-gold" data-ev="FLIP_FRENZY">PLAY</button></div>
            <div class="card"><strong>ELIMINATION</strong><span style="font-size:11px;">Outlast 3 AI rivals!</span><button class="btn btn-gold" data-ev="ELIMINATION">PLAY</button></div>
          </div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#e-back')?.addEventListener('click', () => { this.view = 'MENU'; this.render(); });
    this.screenRoot.querySelectorAll('[data-ev]').forEach((el) => el.addEventListener('click', () => this.dir.startRun((el as HTMLElement).dataset.ev as 'TIME_ATTACK' | 'LONG_JUMP' | 'WHEELIE' | 'FLIP_FRENZY' | 'ELIMINATION')));
  }

  private renderEditor(): void {
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal" style="max-width:620px;">
          <div class="row" style="margin-bottom:12px;"><h2 style="margin:0;">CUSTOM TRACK EDITOR</h2><button class="btn" id="ed-back">◀ BACK</button></div>
          <p style="font-size:12px;color:#cbd5e1;">Create, share & test custom Base64 JSON tracks across any zone!</p>
          <textarea id="ed-json" style="width:100%;height:110px;background:#0f172a;color:#e2e8f0;border:1px solid var(--border);padding:8px;font-size:11px;">${JSON.stringify({ name: 'My Canyon Run', zoneId: this.dir.saves.profile.selectedZoneId, seed: 42 }, null, 2)}</textarea>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button class="btn btn-gold" id="ed-test">TEST DRIVE ▶</button>
          </div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#ed-back')?.addEventListener('click', () => { this.view = 'MENU'; this.render(); });
    this.screenRoot.querySelector('#ed-test')?.addEventListener('click', () => this.dir.startRun('CUSTOM'));
  }

  private renderSettings(): void {
    const s = this.dir.saves.profile.settings;
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal" style="max-width:560px;">
          <div class="row" style="margin-bottom:10px;"><h2 style="margin:0;">SETTINGS</h2><button class="btn" id="s-back">DONE</button></div>
          <div class="card" style="gap:10px;">
            <div class="row"><span>Engine Volume</span><input type="range" id="sv-eng" min="0" max="1" step="0.05" value="${s.engineVolume}"/></div>
            <div class="row"><span>SFX Volume</span><input type="range" id="sv-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}"/></div>
            <div class="row"><span>Cross-Device Save Transfer</span><div style="display:flex;gap:6px;"><button class="btn" id="sv-exp">EXPORT</button><button class="btn" id="sv-imp">IMPORT</button></div></div>
            <textarea id="sv-code" style="width:100%;height:60px;background:#0f172a;color:#e2e8f0;border:1px solid var(--border);font-size:10px;"></textarea>
          </div>
          <div style="text-align:center;font-size:11px;color:#94a3b8;margin-top:12px;">${CREATOR_ATTRIBUTION.notice}</div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#s-back')?.addEventListener('click', () => { this.view = 'MENU'; this.render(); });
    this.screenRoot.querySelector('#sv-eng')?.addEventListener('input', (e) => { s.engineVolume = parseFloat((e.target as HTMLInputElement).value); this.dir.audio.engineVol = s.engineVolume; this.dir.saves.save(); });
    this.screenRoot.querySelector('#sv-sfx')?.addEventListener('input', (e) => { s.sfxVolume = parseFloat((e.target as HTMLInputElement).value); this.dir.audio.sfxVol = s.sfxVolume; this.dir.saves.save(); });
    this.screenRoot.querySelector('#sv-exp')?.addEventListener('click', () => { (this.screenRoot.querySelector('#sv-code') as HTMLTextAreaElement).value = this.dir.saves.exportCode(); });
    this.screenRoot.querySelector('#sv-imp')?.addEventListener('click', () => { this.dir.saves.importCode((this.screenRoot.querySelector('#sv-code') as HTMLTextAreaElement).value); });
  }

  private renderHudBase(): void {
    this.hudRoot.innerHTML = `
      <div class="hud">
        <div class="overlay" style="justify-content:flex-start;gap:10px;">
          <div class="row">
            <div class="glass" style="padding:7px 12px;display:flex;gap:12px;font-weight:900;">
              <span id="h-dist">0 m</span>
              <span style="color:#facc15;" id="h-coins"><span class="coin-ico"></span>0</span>
              <span style="color:#38bdf8;font-size:11px;" id="h-zone">Emerald Valley</span>
              <span class="flip-badge hidden" id="h-flips">0 FLIPS</span>
            </div>
            <div class="bars-stack">
              <div class="fuel-wrap" id="h-fuel-wrap"><div class="fuel-fill" id="h-fuel" style="width:100%;background:#22c55e;"></div></div>
              <div class="nitro-wrap"><div class="nitro-fill" id="h-nitro" style="width:100%;"></div></div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;" class="pointer">
              <span id="h-od"></span>
              <button class="btn glass" id="h-rst" style="padding:6px 10px;">↻</button>
              <button class="btn glass" id="h-pause" style="padding:6px 10px;">||</button>
            </div>
          </div>
        </div>
        <div class="toast hidden" id="h-toast"></div>
        <div class="hud-countdown hidden" id="h-cd" style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:96px;font-weight:900;text-shadow:0 8px 30px #000;"></div>
        <div class="dials">
          <div class="dial" id="h-rpm-dial"><div style="font-size:15px;" id="h-rpm">0%</div><div style="font-size:9px;opacity:0.7;">RPM</div></div>
          <div class="dial" id="h-bst-dial"><div style="font-size:15px;" id="h-spd">0</div><div style="font-size:9px;opacity:0.7;">KM/H</div></div>
        </div>
        <div style="position:fixed;bottom:4px;left:12px;font-size:9px;letter-spacing:0.18em;color:rgba(255,255,255,0.4);font-weight:700;">${CREATOR_ATTRIBUTION.credit.toUpperCase()}</div>
        ${this.showTouchControls ? `<div class="pedals"><button class="pedal brake" id="p-brk">BRAKE</button><div class="pedal-right-group"><button class="pedal nitro-pad" id="p-nit">NITRO</button><button class="pedal gas" id="p-gas">GAS</button></div></div>` : ''}
      </div>
    `;

    this.hudRoot.querySelector('#h-rst')?.addEventListener('click', () => this.dir.restartRun());
    this.hudRoot.querySelector('#h-pause')?.addEventListener('click', () => {
      this.paused = !this.paused;
      this.dir.setPaused(this.paused);
      if (this.paused) this.showPauseModal();
      else this.screenRoot.innerHTML = '';
    });

    const hold = (sel: string, fn: (v: boolean) => void) => {
      const el = this.hudRoot.querySelector(sel);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(true); });
      el.addEventListener('pointerup', () => fn(false));
      el.addEventListener('pointerleave', () => fn(false));
    };
    hold('#p-gas', (v) => { this.dir.input.touchGas = v; });
    hold('#p-brk', (v) => { this.dir.input.touchBrake = v; });
    this.hudRoot.querySelector('#p-nit')?.addEventListener('pointerdown', (e) => { e.preventDefault(); this.dir.input.queueNitro(); });
  }

  private updateHud(t: RunTelemetry): void {
    const d = this.hudRoot.querySelector('#h-dist');
    if (d) d.textContent = `${t.distanceM} m`;
    const c = this.hudRoot.querySelector('#h-coins');
    if (c) c.innerHTML = `<span class="coin-ico"></span>${t.coinsRun.toLocaleString()}`;
    const z = this.hudRoot.querySelector('#h-zone');
    if (z) z.textContent = t.zoneName;
    const f = this.hudRoot.querySelector('#h-fuel') as HTMLElement | null;
    if (f) {
      f.style.width = `${t.fuelPct.toFixed(1)}%`;
      f.style.background = t.fuelPct <= 18 ? '#ef4444' : t.fuelPct <= 40 ? '#f59e0b' : '#22c55e';
    }
    const fw = this.hudRoot.querySelector('#h-fuel-wrap');
    if (fw) fw.classList.toggle('low-fuel', t.fuelPct <= 18);
    const nit = this.hudRoot.querySelector('#h-nitro') as HTMLElement | null;
    if (nit) nit.style.width = `${t.nitroPct.toFixed(1)}%`;
    const fl = this.hudRoot.querySelector('#h-flips');
    if (fl) {
      if (t.flipsTotal > 0) { fl.textContent = `${t.flipsTotal} FLIP${t.flipsTotal === 1 ? '' : 'S'}`; fl.classList.remove('hidden'); }
      else fl.classList.add('hidden');
    }
    const bstDial = this.hudRoot.querySelector('#h-bst-dial') as HTMLElement | null;
    if (bstDial) bstDial.style.borderColor = t.boostPressure > 0.25 ? '#38bdf8' : 'rgba(255,255,255,0.28)';
    const rpm = this.hudRoot.querySelector('#h-rpm');
    if (rpm) rpm.textContent = `${Math.round(t.rpmNorm * 100)}%`;
    const spd = this.hudRoot.querySelector('#h-spd');
    if (spd) spd.textContent = `${t.speedKmh}`;
    const od = this.hudRoot.querySelector('#h-od');
    if (od) od.innerHTML = t.beyondMaxRemainingMs > 0 ? `<span class="od-pill">Ω ${this.dir.overdrive.remainingFormatted}</span>` : t.runMaxActive ? `<span class="od-pill">MAX</span>` : '';
    const rpmDial = this.hudRoot.querySelector('#h-rpm-dial');
    if (rpmDial) rpmDial.classList.toggle('overdrive', t.runMaxActive || t.beyondMaxRemainingMs > 0);
    const toast = this.hudRoot.querySelector('#h-toast') as HTMLElement | null;
    if (toast) {
      if (t.toastText) { toast.textContent = t.toastText; toast.classList.remove('hidden'); }
      else toast.classList.add('hidden');
    }
    const cd = this.hudRoot.querySelector('#h-cd') as HTMLElement | null;
    if (cd) {
      if (t.countdown > 0) { cd.textContent = String(t.countdown); cd.classList.remove('hidden'); }
      else cd.classList.add('hidden');
    }
  }

  private showPauseModal(): void {
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal" style="max-width:340px;text-align:center;">
          <h2 style="margin:0 0 12px 0;color:#f59e0b;letter-spacing:0.12em;">PAUSED</h2>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn btn-gold" id="pm-res">RESUME ▶</button>
            <button class="btn" id="pm-rst">RESTART</button>
            <button class="btn" id="pm-gar">GARAGE</button>
            <button class="btn" id="pm-menu">MAIN MENU</button>
          </div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#pm-res')?.addEventListener('click', () => {
      this.paused = false;
      this.dir.setPaused(false);
      this.screenRoot.innerHTML = '';
    });
    this.screenRoot.querySelector('#pm-rst')?.addEventListener('click', () => {
      this.paused = false;
      this.screenRoot.innerHTML = '';
      this.dir.restartRun();
    });
    this.screenRoot.querySelector('#pm-gar')?.addEventListener('click', () => {
      this.paused = false;
      this.dir.setPaused(false);
      this.dir.exitToMenu();
      this.view = 'GARAGE';
      this.render();
    });
    this.screenRoot.querySelector('#pm-menu')?.addEventListener('click', () => {
      this.paused = false;
      this.dir.setPaused(false);
      this.dir.exitToMenu();
    });
  }

  private renderPostRun(): void {
    const t = this.lastTelem;
    this.screenRoot.innerHTML = `
      <div class="modal-bg">
        <div class="glass modal" style="max-width:480px;text-align:center;">
          <div style="color:#ef4444;font-size:12px;font-weight:900;letter-spacing:0.2em;">${t?.endReason ?? 'RUN COMPLETE'}</div>
          <h2 style="font-size:40px;margin:6px 0;">${t?.distanceM ?? 0} m</h2>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0;">
            <div class="card"><strong>${t?.coinsRun.toLocaleString() ?? 0}</strong><span style="font-size:10px;">COINS</span></div>
            <div class="card"><strong>${t?.flipsTotal ?? 0}</strong><span style="font-size:10px;">FLIPS</span></div>
            <div class="card"><strong>${t?.wheelieMaxM ?? 0} m</strong><span style="font-size:10px;">BEST WHEELIE</span></div>
            <div class="card"><strong>${t?.airTimeMaxS ?? 0} s</strong><span style="font-size:10px;">MAX AIR</span></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-gold" id="pr-rst" style="flex:1;">RETRY ▶</button>
            <button class="btn" id="pr-gar" style="flex:1;">GARAGE</button>
            <button class="btn" id="pr-menu" style="flex:1;">MENU</button>
          </div>
          <div style="font-size:10px;color:#94a3b8;margin-top:12px;">${CREATOR_ATTRIBUTION.notice}</div>
        </div>
      </div>
    `;
    this.screenRoot.querySelector('#pr-rst')?.addEventListener('click', () => this.dir.restartRun());
    this.screenRoot.querySelector('#pr-gar')?.addEventListener('click', () => { this.view = 'GARAGE'; this.render(); });
    this.screenRoot.querySelector('#pr-menu')?.addEventListener('click', () => this.dir.exitToMenu());
  }
}
