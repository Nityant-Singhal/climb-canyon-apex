/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import './ui/styles.css';
import { printCreatorBanner } from './core/CreatorAttribution';
import { RunDirector } from './modes/RunDirector';
import { UIRouter } from './ui/UIRouter';

printCreatorBanner();

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const uiRoot = document.getElementById('ui-root')!;
const director = new RunDirector(canvas);
new UIRouter(uiRoot, director);
