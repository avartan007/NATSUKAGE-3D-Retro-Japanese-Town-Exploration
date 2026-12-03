# NATSUKAGE ’86 — Sunset Boulevard

A playable 3D open-world browser game built with Three.js, TypeScript, and Vite—featuring four connected coastal towns, drivable vehicles, 20 enterable building floors, 6-star NCPD chases, a 3D railway track builder, and a full embedded **Neon Coast City** mode.

<!-- TODO: add demo.gif (capture a short 10-15s gameplay loop under docs/assets/demo.gif) -->

## Features

- **4 Connected Towns:** Seamless open world spanning **Mount Fuji & Fujiyoshida** (west), **Natsukage Central Town** (center), **Saitama Bay Metropolis** (east), and **Neon Coast Island & International Airport** (far east across twin pink-railed ocean causeway bridges).
- **Embedded Neon Coast City (Full Game Mode):** Launch the standalone Three.js r187 **Neon Coast City** experience directly from the Title Screen, `[Tab]` Menu Drawer, `[M]` City Map, or by typing `NEONCITY`—Natsukage pauses cleanly at 0% GPU/CPU load until you return.
- **1986 Synthwave Atmosphere:** 3-stop GLSL gradient sky dome (`afternoon`, `sunset`, `evening`, `night`), horizontally-striped retro horizon sun, 700-star night sky field, and seasonal weather (`summer`, `spring` sakura, `winter` snow, rain).
- **Vehicles, Stunts & Combat:** Drive sports coupes, bicycles, Type-74 battle tanks (105mm cannon with 30s self-restoring building fires), helicopters, and speedboats across curved coastal loops, 2 elevated highway flyovers, and 9 playable stunt ramps. Switch between 6 weapons (`1–6`), carjack 4-way street traffic (`G`), and evade 6-star NCPD patrols.
- **20 Enterable Building Floors & Elevators:** Step inside cafés, ramen shops, arcades, homes, schools, shrines, and multi-floor high-rise towers with working elevators and interior service bars.
- **3D Railway Track Builder (`B` / `T`):** Lay custom straight, curved, and elevated viaduct railway tracks and ride the commuter train along them.
- **100% Client-Side & Privacy-Safe:** Synthesized Web Audio radio and `localStorage` saves (`natsukage_save_data_v2`)—zero backend, zero cookies, and zero tracking. See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).

## Quick Start

Requires Node.js `>= 18`.

```bash
npm ci
npm run dev
```

Verify types and build the static Vercel-ready `dist/` bundle:

```bash
npm run typecheck
npm run build
npm run preview
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start local Vite development server |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit --allowUmdGlobalAccess`) |
| `npm run build` | Build production static site into `dist/` (copies `public/neon-coast/index.html`) |
| `npm run preview` | Preview the production `dist/` build locally |

## Controls

| Key | Action |
|---|---|
| `W / A / S / D` or Arrows | Move, drive, fly, or sail |
| `E` | Enter/exit buildings, vehicles, trains, seats, and talk to NPCs |
| `F` or Right-Click | Fire equipped weapon or Tank 105mm cannon |
| `1 – 6` | Switch weapons |
| `G` | Commandeer nearest street traffic car |
| `Space` / `Shift` | Handbrake (car), sprint (on foot), ascend/descend (helicopter) |
| `Tab` | Open Missions, Sandbox Codes, Weather & World Menus |
| `B` / `T` | Toggle 3D Track Builder / Place rail segment |
| `M` / `C` / `J` / `I` | City Map, Wardrobe, Quests, Inventory |
| Live Codes | Type `CAR`, `BIKE`, `TANK`, `HELI`, `BOAT`, `NEON`, `NEONCITY`, `WEAPONS`, `NOCOPS`, `CASH`, `SPEED` |

## Project Structure

```text
├── index.html                   # App shell, HUD & Neon Coast City overlay
├── public/neon-coast/           # Prebuilt single-file Neon Coast City mode
├── src/
│   ├── main.ts                  # Game loop, renderer, input & autosave wiring
│   ├── types.ts                 # Shared TypeScript interfaces & unions
│   ├── data/worldData.ts        # 4-town districts, roads, flyovers, ramps & NPCs
│   ├── state/GameState.ts       # LocalStorage persistence & district resolution
│   ├── systems/                 # Atmosphere, Audio, Player, ViceSystems, Textures
│   ├── world/WorldBuilder.ts    # Procedural 3D towns, Neon Coast Island & interiors
│   ├── ui/UIManager.ts          # HUD, circular radar, speedometer, modals & map
│   └── styles/main.css          # Interface styling & responsive layout
├── .github/workflows/ci.yml     # CI workflow (typecheck + production build)
├── AGENTS.md                    # Context guide for AI coding sessions
├── THIRD-PARTY-NOTICES.md       # OSS licenses & privacy notice
└── vercel.json                  # Static Vercel deployment & security headers
```

## Deployment

Configured for static deployment on Vercel (`vercel.json`) with `outputDirectory: "dist"`, 1-year immutable caching for `/assets/*`, and `X-Frame-Options: SAMEORIGIN` to support the embedded `/neon-coast/index.html` viewport.
