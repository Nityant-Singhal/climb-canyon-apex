/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

export const CREATOR_ATTRIBUTION = Object.freeze({
  author: 'Nityant Singhal',
  credit: atob('QnVpbHQgYnkgTml0eWFudCBTaW5naGFs'),
  year: 2026,
  repoUrl: 'https://github.com/Nityant-Singhal/climb-canyon-apex',
  notice: '© 2026 Nityant Singhal • Built by Nityant Singhal',
});

export function printCreatorBanner(): void {
  if (typeof console === 'undefined') return;
  console.info(
    `%c CLIMB CANYON APEX %c ${CREATOR_ATTRIBUTION.credit} %c ${CREATOR_ATTRIBUTION.repoUrl} `,
    'background:#f59e0b;color:#0b1220;font-weight:900;padding:4px 8px;',
    'background:#0f172a;color:#f59e0b;font-weight:700;padding:4px 8px;',
    'background:#1e293b;color:#38bdf8;font-weight:600;padding:4px 8px;'
  );
}
