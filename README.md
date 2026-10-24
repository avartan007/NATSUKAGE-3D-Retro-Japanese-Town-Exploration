# NATSUKAGE (夏影)

*A playable 3D anime-style open world exploration game set in a nostalgic 1970s–1990s Japanese town.*

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://natsukage-3d-world.onrender.com)
[![Built with Three.js](https://img.shields.io/badge/Built%20with-Three.js-rgb(0%2C%20159%2C%20227)))](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)

## Overview

NATSUKAGE (夏影, "Summer Shadow") is a retro Japanese open-world exploration experience that captures the atmosphere of late Showa-era Japan. Explore a lovingly crafted 10x expanded world featuring multiple distinct towns, scenic countryside, and iconic landmarks including Mount Fuji.

## Features

- **Three Distinct Towns**: Explore Natsukage Old Town, Saitama-Shintoshin Vice Metropolis, and Fujiyoshida Lake Town
- **Iconic Landmarks**: Visit Mount Fuji, Chureito Pagoda, scenic lakes, shrines, and traditional Japanese architecture
- **Drivable Vehicles**: Summon and drive cars, bikes, military tanks, helicopters, and speedboats
- **Custom Railway System**: Build your own railway tracks and ride the commuter train
- **Living World**: Dynamic NPCs, ambient pedestrians, traffic, and day/night cycle
- **Atmospheric Audio**: 80s/90s Saitama Blues radio with ambient town sounds
- **Seasonal Variety**: Experience different seasons with appropriate visuals
- **Interactive Elements**: Collectibles, quests, destructible buildings, and interior spaces
- **Retro Aesthetic**: Authentic late 70s-90s Japanese town vibes with pixel-perfect nostalgia

## Tech Stack

- **[Three.js](https://threejs.org/)** (r128) - 3D rendering
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe development
- **[Vite](https://vitejs.dev/)** - Development server and bundling
- **Vanilla ES Modules** - No heavy framework dependencies

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/natsukage.git
cd natsukage
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

This will create optimized builds in the `dist/` directory. The build process also generates a standalone HTML bundle.

### Preview Production Build

```bash
npm run preview
```

## Controls

| Key | Action |
|---|---|
| `WASD` / Arrow Keys | Move |
| `Mouse` | Look around |
| `Space` | Jump / Interact |
| `E` | Interact with objects/NPCs |
| `Tab` / `M` | Open map/menu |
| `R` | Respawn vehicle |
| `V` | Switch vehicle/camera views |
| `F` | Enter/exit vehicle |

*Check the in-game Controls menu for the complete keybindings.*

## Project Structure

```
natsukage/
├── src/
│   ├── data/           # World data, NPCs, roads, collectibles
│   ├── state/          # Game state management
│   ├── systems/        # Core systems (Audio, Physics, Player, etc.)
│   ├── ui/             # UI management and menus
│   ├── world/          # World building and terrain generation
│   ├── styles/         # CSS styles
│   ├── main.ts         # Entry point
│   └── types.ts        # TypeScript type definitions
├── dist/               # Built output
├── index.html          # HTML entry point
└── build.mjs           # Custom build script
```

## Deployment

This project is configured for deployment on:
- [Vercel](https://vercel.com/) (see `vercel.json`)
- [Render](https://render.com/) (see `render.yaml`)

Simply connect your repository to either platform for automatic deployments.

## Credits

- Inspired by classic Japanese town exploration games and the nostalgic atmosphere of 70s-90s Japan
- Built with [Three.js](https://threejs.org/)
- All assets are procedurally generated

## License

This project is private and not licensed for redistribution.

---

*"夏の影が、まだどこかに残っている。"*
