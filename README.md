<p align="center">
  <img src="screenshots/banner.svg" alt="Climb Canyon Apex — 2D Box2D Physics Off-Road Climber PWA" width="100%" />
</p>

<p align="center">
  <a href="https://nityant-singhal.github.io/climb-canyon-apex/"><img src="https://img.shields.io/badge/▶_Play_Live-F59E0B?style=for-the-badge&logoColor=0F172A" alt="Play Live" /></a>
  <img src="https://img.shields.io/badge/TypeScript_5.8-0F172A?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/planck_Box2D-0F172A?style=for-the-badge" alt="Box2D" />
  <img src="https://img.shields.io/badge/Offline_PWA-22C55E?style=for-the-badge&logo=vite&logoColor=white" alt="Offline PWA" />
</p>

<p align="center">
  A high-skill <strong>2D rigid-body physics off-road climbing game</strong> built with <strong>TypeScript, <code>planck</code> (Box2D), Canvas2D, and procedural Web Audio</strong> featuring a never-ending, non-repeating <strong>12-zone world engine</strong>.
</p>

---

## Gallery

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/emerald-valley.png" alt="Emerald Valley Daytime Climb" width="100%" />
      <br/><sub><strong>Emerald Valley</strong> · Daytime Box2D suspension climb</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/neon-megacity.png" alt="Neon Megacity Night Climb" width="100%" />
      <br/><sub><strong>Neon Megacity</strong> · Night headlights &amp; parallax skyline</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/climb-home.png" alt="Climb Canyon Apex Main Menu & Garage" width="100%" />
      <br/><sub><strong>Main Menu &amp; Garage</strong> · Upgrades, mastery &amp; mode select</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/climb-vehicles.png" alt="Climb Canyon Apex Vehicles & Tuning Parts" width="100%" />
      <br/><sub><strong>Vehicles &amp; Tuning</strong> · 14 rides &amp; 19 stackable tuning parts</sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Exact 60 Hz Box2D Physics** — Multi-body chassis, live coil `WheelJoint` suspension, articulated driver ragdoll, breakable Rollcage &amp; Spoiler, and slope-catching physics.
- **14 Vehicles &amp; 19 Tuning Parts** — From *Hill Climber* &amp; *Motocross* to *Tank*, *Rally Car*, *Formula*, *Muscle Car*, *CC-EV* &amp; *Moonlander* — with 20-level downgradeable upgrades and 4-tier Mastery.
- **12-Zone Endless World** — Irrational-frequency domain-warped terrain (`Emerald Valley` → low-G `Lunar Ridge`), 5-layer non-tiling parallax, caves, day/night celestial cycle &amp; 24 landmarks.
- **5 Game Modes** — Endless Odyssey, 12 × 3-Race Cup Series, Time Attack (`IndexedDB` Ghost Replays), Stunt Events &amp; Custom Track Editor.
- **Procedural Web Audio &amp; Sub-2 MB PWA** — 6 engine synth profiles, zero external CDN dependencies, strict CI budget gate under `95 MB`.

---

## Controls

| Action | Laptop Keyboard | Mobile Touch |
| :--- | :--- | :--- |
| **Gas / Mid-Air Backflip** | `D` / `→` | Right `GAS` pedal |
| **Brake / Reverse / Frontflip** | `A` / `←` | Left `BRAKE` pedal |
| **Jump Shocks / Thrusters** | `A + D` or `W` / `↑` | Hold `BRAKE + GAS` |
| **Nitro Burst** | `Space` / `Shift` | Center `NITRO` pad |
| **Instant Restart** | `R` | Top-right `↻` icon |

```bash
npm install
npm run dev       # http://localhost:5175
npm test          # Vitest physics & endless-world suites
npm run build     # Type-check + production PWA into dist/
npm run verify    # Enforce bundle budget gate
```

---

<p align="center">
  <a href="https://github.com/Nityant-Singhal"><img src="https://img.shields.io/badge/GitHub-Nityant--Singhal-0F172A?style=flat-square&logo=github" alt="GitHub" /></a>
  <a href="https://instagram.com/nityant.singhal"><img src="https://img.shields.io/badge/Instagram-@nityant.singhal-0F172A?style=flat-square&logo=instagram&logoColor=F472B6" alt="Instagram" /></a>
</p>
<p align="center"><sub>Built by <strong>Nityant Singhal</strong> — © 2026 All Rights Reserved.</sub></p>
