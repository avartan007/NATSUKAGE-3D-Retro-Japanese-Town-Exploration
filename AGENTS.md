# AGENTS.md — NATSUKAGE ’86

## Project Overview
NATSUKAGE ’86 is a 100% client-side 3D open-world browser game built with Three.js (r128 UMD global), TypeScript, and Vite, deployed statically on Vercel. It spans four connected towns (Mount Fuji/Fujiyoshida, Natsukage Central, Saitama Bay Metropolis, and Neon Coast Island) plus a prebuilt standalone **Neon Coast City** mode (`public/neon-coast/index.html`).

## Stack & Versions
- **Engine:** Three.js `^0.128.0` loaded as UMD global `THREE` via CDN script in `index.html` (with `src/systems/ThreeFallback.ts`)
- **Language / Bundler:** TypeScript `^5.3.0`, Vite `^5.0.0` (Node `>= 18`)
- **Deployment:** Static `dist/` on Vercel (`vercel.json`)
- **Embedded City Mode:** `public/neon-coast/index.html` (single-file Three.js r187 bundle served same-origin inside `#neon-coast-overlay`)

## Exact Commands
```bash
npm ci                 # Install pinned dependencies
npm run dev            # Start Vite dev server
npm run typecheck      # tsc --noEmit --allowUmdGlobalAccess
npm run build          # Production build to dist/
npm run preview        # Preview dist/ locally
```

## Directory Map
- `index.html` — App shell, Title Screen, HUD, modals, and `#neon-coast-overlay`
- `public/neon-coast/index.html` — Prebuilt standalone Neon Coast City static bundle
- `src/main.ts` — `NatsukageGame` bootstrap, `requestAnimationFrame` loop, autosave, and Neon Coast pause hook
- `src/types.ts` — Shared TypeScript types (`DistrictId`, `InteriorId`, `GameSaveData`, `VehicleType`, etc.)
- `src/data/worldData.ts` — `WORLD_BOUNDS`, `DISTRICTS`, `ROAD_SEGMENTS`, `CURVED_ROAD_ARCS`, `ELEVATED_FLYOVERS`, `STUNT_RAMPS`, `INTERIORS`, `LANDMARKS`, `NPCS`, `RADIO_TRACKS`
- `src/state/GameState.ts` — `localStorage` persistence (`natsukage_save_data_v2`) and `resolveDistrictForX()`
- `src/world/WorldBuilder.ts` — Procedural 3D city builders (all 4 towns, 20 interiors, vehicles, NPCs, traffic)
- `src/systems/AtmosphereSystem.ts` — 3-stop GLSL sky dome, striped synthwave sun, 700-star field, seasons, rain
- `src/systems/PlayerController.ts` — Movement, vehicle/flight/boat physics, stunt jump arcs, `computeGroundHeight()`
- `src/systems/ViceSystems.ts` — Weapons (`1–6`), 6-star NCPD chases, missions, carjacking, explosions
- `src/systems/AudioSystem.ts` — Web Audio procedural radio stations and SFX
- `src/systems/ProceduralTextures.ts` — Canvas-generated road, facade, neon sign, and interior floor textures
- `src/ui/UIManager.ts` — HUD updates, zoomed circular radar, `[M]` City Map, `[Tab]` drawer, cheats, Neon Coast toggle
- `src/styles/main.css` — All HUD, modal, title screen, and responsive styles

## Conventions
- **Global `THREE`:** Always use the global `THREE` namespace in `src/` and verify with `npm run typecheck` (`--allowUmdGlobalAccess`). Do not `import * as THREE from 'three'` in `src/` unless migrating away from the CDN UMD script.
- **Performance:** Use `THREE.InstancedMesh` for repeated props (trees, streetlamps) and keep distance culling active for pedestrians (`115m`) and traffic (`190m`).
- **Original IP:** Use original district, brand, and agency names (`NCPD`, `Neon Coast`, `Sunset Boulevard`); do not introduce trademarked names or copyrighted assets.
- **Keep `postcss.config.cjs`:** Prevents Vite from walking up parent directories on macOS for stray PostCSS configs.

## Common Recipes
- **Add a new district/landmark:** Add ID to `DistrictId` in `src/types.ts` → add bounds/roads/landmarks in `src/data/worldData.ts` → update `resolveDistrictForX()` in `src/state/GameState.ts` → build 3D geometry in `src/world/WorldBuilder.ts` → add map jump/label in `index.html` & `src/ui/UIManager.ts`.
- **Add a live cheat code:** Register keyword in `cheatMatches` and `executeCheatCode()` in `src/ui/UIManager.ts`.

## Do / Don't
- **Do** run `npm run typecheck && npm run build` before committing.
- **Do** keep `X-Frame-Options: SAMEORIGIN` in `vercel.json` so `/neon-coast/index.html` loads cleanly.
- **Don't** commit `dist/`, `node_modules/`, `.DS_Store`, or large nested reference repos into `main`.
- **Don't** add analytics, cookies, or external tracking scripts.
