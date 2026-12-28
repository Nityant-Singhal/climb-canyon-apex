# CLAUDE.md — Climb Canyon Apex Project Playbook

*Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.*

## Testing & Verification Boundaries
- Run the tests for what you changed, once. Run the full suite (`npm.cmd test`, `npm.cmd run build`, `npm.cmd run verify`) once at the end.
- Do not benchmark, compare old and new, or re-run passing tests unless asked.
- Do what was asked. If you notice unrelated work worth doing, list it briefly at the end and leave it alone.
- Do independent thinking: verify claims against live command output and screenshots instead of rubber-stamping reports.

## Hard Project Rules
- **Sub-100 MB Offline PWA:** Keep `dist/` strictly below `95 MB` (`npm.cmd run verify`). Zero external CDNs, fonts, or remote assets.
- **60 FPS Laptop Target:** Pure zero-GC Canvas2D rendering. Never use `ctx.shadowBlur` inside per-frame loops; frustum-cull off-screen landmarks and pickups.
- **Physics Isolation:** Keep `src/physics/` free of DOM/Canvas imports so Vitest runs cleanly in Node.
- **Trademark Hygiene:** Zero mentions of third-party racing game titles or competing road-surface franchise names anywhere in code, docs, manifests, or comments (use `TARMAC` for road surfaces).
- **Creator Attribution:** Preserve `Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.` headers across all source/test/config files.
- **Visual Craft Standard:** Give every geological zone distinct light, mood, and micro-details. When polishing visuals, inspect the live result like a picky player (up to 2 rounds max) and report anything still weak honestly.
- **Non-Destructive Secret Mode:** Keep `SecretOverdrive` (`1× O` Run-Max, `3× O` 1-Hr Beyond-Max) strictly as a virtual overlay without mutating `PlayerProfile`. Leave it undocumented in `README.md`.
