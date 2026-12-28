/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import type { InputFrame } from '../types/ModeTypes';

export class InputManager {
  private keys = new Set<string>();
  touchGas = false;
  touchBrake = false;
  touchNitro = false;
  private prevChord = false;
  private nitroQueued = false;
  private restartQueued = false;
  private pauseQueued = false;
  private oCountQueued = 0;
  private oCancelQueued = false;

  private onDown = (e: KeyboardEvent) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    this.keys.add(e.code);
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.nitroQueued = true;
    if (e.code === 'KeyR') this.restartQueued = true;
    if (e.code === 'Escape' || e.code === 'KeyP') this.pauseQueued = true;
    if (e.code === 'KeyO') {
      if (e.shiftKey) this.oCancelQueued = true;
      else this.oCountQueued += 1;
    }
  };

  private onUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private onBlur = () => { this.keys.clear(); this.touchGas = false; this.touchBrake = false; };

  constructor() {
    window.addEventListener('keydown', this.onDown);
    window.addEventListener('keyup', this.onUp);
    window.addEventListener('blur', this.onBlur);
  }

  queueNitro(): void { this.nitroQueued = true; }
  queueRestart(): void { this.restartQueued = true; }
  queuePause(): void { this.pauseQueued = true; }

  sample(): InputFrame {
    let gas = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchGas;
    let brake = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchBrake;
    const singleChordKey = this.keys.has('KeyW') || this.keys.has('ArrowUp');

    const pads = navigator.getGamepads?.() ?? [];
    for (const gp of pads) {
      if (!gp) continue;
      if (gp.buttons[7]?.value > 0.2 || gp.buttons[0]?.pressed) gas = true;
      if (gp.buttons[6]?.value > 0.2 || gp.buttons[2]?.pressed) brake = true;
      if (gp.buttons[5]?.pressed) this.nitroQueued = true;
    }

    const chordHeld = (gas && brake) || singleChordKey;
    const chordTap = chordHeld && !this.prevChord;
    this.prevChord = chordHeld;

    const frame: InputFrame = {
      gas,
      brake,
      chordTap,
      chordHeld,
      nitroPressed: this.nitroQueued || this.touchNitro,
      restartPressed: this.restartQueued,
      pausePressed: this.pauseQueued,
      oPressedCount: this.oCountQueued,
      oCancelPressed: this.oCancelQueued,
    };

    this.nitroQueued = false;
    this.touchNitro = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.oCountQueued = 0;
    this.oCancelQueued = false;
    return frame;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onDown);
    window.removeEventListener('keyup', this.onUp);
    window.removeEventListener('blur', this.onBlur);
  }
}
