# NATSUKAGE ’86 — Sunset Boulevard

A playable 3D open-world browser game built with Three.js, TypeScript, and Vite. Explore three connected towns spanning snow-capped Mount Fuji, Natsukage Old Town, and Saitama Bay Metropolis—complete with curved coastal loops, drivable elevated highway flyovers, stunt jump ramps, 20 enterable building floors, 6-star NCPD chases, custom 3D railway track building, and synthesized 1980s/90s radio stations.

## Highlights

- **Connected 3-Town Open World:** Drive across Natsukage Central Town, Saitama Bay Metropolis, and Fujiyoshida / Mount Fuji via sweeping curved coastal loops, 2 drivable elevated highway overpasses, and 8 playable stunt ramps with air-time cash bonuses.
- **Vehicles & Combat:** Drive sports coupes, bicycles, Type-74 battle tanks (with 105mm smart-lock cannon and 30-second self-restoring building fires), helicopters, and bay speedboats. Switch between 6 weapons (`1–6`), carjack 4-way street traffic (`G`), and evade 6-star NCPD patrols.
- **20 Enterable Building Floors & Elevators:** Step inside cafés, ramen shops, arcades, apartments, schools, shrines, and multi-floor high-rise towers with working elevators and interior service bars.
- **3D Railway Track Builder (`B` / `T`):** Build custom straight, curved, and elevated viaduct railway tracks and ride the commuter train along them.
- **100% Client-Side & Privacy-Safe:** Runs directly in the browser with Web Audio synthesis and `localStorage` saves—zero backend, zero cookies, and zero tracking. See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).

## Quick Start

```bash
npm install
npm run dev
```

Build for production (Vercel-ready `dist/` output):

```bash
npm run build
npm run preview
```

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
| Live Codes | Type `CAR`, `BIKE`, `TANK`, `HELI`, `BOAT`, `WEAPONS`, `NOCOPS`, `CASH`, `SPEED` |

## Project Structure

```text
├── index.html                   # App shell & HUD layout
├── src/
│   ├── main.ts                  # Game loop, renderer & input wiring
│   ├── data/worldData.ts        # Districts, roads, curved loops, flyovers, ramps & NPCs
│   ├── systems/                 # PlayerController, ViceSystems, Audio, Atmosphere, Textures
│   ├── world/WorldBuilder.ts    # Procedural 3D city, interiors, vehicles & landmarks
│   ├── ui/UIManager.ts          # HUD, circular radar, speedometer, modals & map
│   └── styles/main.css          # Interface styling & responsive layout
├── THIRD-PARTY-NOTICES.md       # OSS licenses & privacy notice
└── vercel.json                  # Static Vercel deployment config
```
