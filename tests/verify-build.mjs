/*
 * Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.
 * Source: https://github.com/Nityant-Singhal/climb-canyon-apex
 */

import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const MAX_MB = 95.0;

function sumDirBytes(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += sumDirBytes(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

if (!fs.existsSync(distDir)) {
  console.error('ERROR: dist/ not found. Run npm run build first.');
  process.exit(1);
}

const bytes = sumDirBytes(distDir);
const mb = bytes / (1024 * 1024);
console.log(`Bundle size gate: ${mb.toFixed(2)} MB / ${MAX_MB.toFixed(2)} MB max`);

if (mb >= MAX_MB) {
  console.error(`FAIL: dist/ exceeds ${MAX_MB} MB ceiling!`);
  process.exit(1);
}
console.log('PASS: Bundle strictly inside sub-100 MB ceiling.');
