# 🏔️ Climb Canyon Apex

![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Box2D Physics](https://img.shields.io/badge/Physics-planck_Box2D-F59E0B?style=for-the-badge)
![Vite PWA](https://img.shields.io/badge/PWA-Offline_Ready-22C55E?style=for-the-badge&logo=vite&logoColor=white)
![Creator](https://img.shields.io/badge/Built_by-Nityant_Singhal-DC2626?style=for-the-badge)

**▶ [Play Live on GitHub Pages](https://nityant-singhal.github.io/climb-canyon-apex/)**

> **A high-skill 2D rigid-body physics off-road climbing game engineered with TypeScript, `planck` (Box2D), HTML5 Canvas2D, procedural Web Audio, and a never-ending non-repeating 12-zone world engine — built for laptop & mobile offline PWA play.**

---

## 📸 Screenshots

| Emerald Valley (Daytime Climb) | Neon Megacity (Night Headlights & Skyline) |
| :---: | :---: |
| ![Emerald Valley Gameplay](screenshots/emerald-valley.png) | ![Neon Megacity Gameplay](screenshots/neon-megacity.png) |

---

## ⚡ Key Features

- **Exact 60 Hz 2D Rigid-Body Physics (`planck` Box2D):** Multi-body chassis, live coil `WheelJoint` suspension, articulated driver torso/head ragdoll, breakable Rollcage & Spoiler, slope-catching physics, and realistic fuel/coasting grace.
- **14 Distinct Vehicles:** From the starter **Hill Climber** and nimble **Motocross** up through **Tank** (5 linked road wheels), **Rally Car**, **Formula** (aero downforce), **Muscle Car** (burnout charge), **CC-EV** (regen capacitor), and **Moonlander** (built-in dual jets).
- **20-Level Downgradeable Upgrades & 4-Tier Mastery:** Fine-tune Engine, Grip, Suspension, and vehicle specialist stats (and freely slide levels down to master tricky hills).
- **19 Tuning Parts (3 Slots → 4 Slots at Mastery Lv 4):** Magnet, Heavyweight, Wings, Rollcage, Air Control, Winter Tires, Start Boost, Wheelie Boost, Fume Boost, Flip Boost, Jump Shocks, Landing Boost, Overcharged Turbo, Afterburner, Spoiler, Thrusters, Fuel Boost, Coin Boost, and Nitro.
- **Never-Ending, Zero-Repetition Landscape Engine:**
  - Irrational-frequency ($\phi, \pi, e, \sqrt{2}$) domain-warped heightfield with 8-card shuffled macro-geology (including subterranean caves with overhead ceilings).
  - **12 seamless geological zones** (`Emerald Valley` → `Lunar Ridge` low-G `-1.95 m/s²`) with independent day-night celestial cycling.
  - **5-layer mathematical non-tiling parallax** + **24 parametric landmarks** guarded by an 8-slot no-repeat ring buffer.
  - Zero memory leaks: terrain chunks destroy cleanly past `-80 m`.
- **5 Complete Game Modes:** Endless Odyssey, 12 × 3-Race Cup Series (4-racer physics AI), Time Attack (20 Hz quantized Ghost replays in `IndexedDB`), Special Stunt Events (Long Jump, Wheelie, Flip Frenzy, Elimination), and Custom Track Editor.
- **Procedural Web Audio:** 6 distinct synthesized engine audio profiles, ascending coin chimes, low-fuel warnings, jump shocks, and boost surges — zero bloated audio downloads.
- **Tiny Sub-2 MB Offline PWA:** Installs cleanly on desktop or mobile landscape with zero external CDN dependencies and a strict CI gate under `95 MB`.

---

## 🎮 Controls

| Action | Laptop Keyboard | Mobile Touch |
| --- | --- | --- |
| **Gas / Mid-Air Backflip** | `D` / `→` | Right `GAS` pedal |
| **Brake / Reverse / Frontflip** | `A` / `←` | Left `BRAKE` pedal |
| **Jump Shocks / Thrusters** | `A + D` chord or `W` / `↑` | Hold `BRAKE + GAS` |
| **Nitro Burst** | `Space` / `Shift` | Center `NITRO` pad |
| **Instant Restart** | `R` | Top-right `↻` icon |

---

## 🚀 Run Locally

```bash
npm install
npm run dev       # Dev server on http://localhost:5175
npm test          # Run Vitest physics, overdrive & endless-world test suites
npm run build     # Type-check & compile production PWA into dist/
npm run verify    # Enforce sub-95 MB bundle budget gate
```

---

## 👤 Connect with the Creator

- **GitHub:** [github.com/Nityant-Singhal](https://github.com/Nityant-Singhal)
- **Instagram:** [@nityant.singhal](https://instagram.com/nityant.singhal)

---

*Built by Nityant Singhal — © 2026 Nityant Singhal. All Rights Reserved.*
