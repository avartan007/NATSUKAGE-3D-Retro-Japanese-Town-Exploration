# Third-Party Notices & Asset Provenance

NATSUKAGE ’86 is an original open-world browser game. All 3D geometry, procedural canvas textures, synthesized Web Audio radio tracks, sound effects, and dialogue are generated in code with no third-party copyrighted media, music recordings, or brand trademarks.

## Core App Open-Source Dependencies

| Package | Version | License | Usage |
|---|---|---|---|
| [three](https://github.com/mrdoob/three.js) | `^0.128.0` | MIT | 3D WebGL scene, geometry, lighting, and rendering (loaded via cdnjs r128 UMD build) |
| [vite](https://github.com/vitejs/vite) | `^5.0.0` | MIT | Local dev server and production bundler |
| [typescript](https://github.com/microsoft/TypeScript) | `^5.3.0` | Apache-2.0 | Static type checking |
| [@types/three](https://github.com/DefinitelyTyped/DefinitelyTyped) | `^0.128.0` | MIT | TypeScript definitions for Three.js |

## Embedded Neon Coast City Bundle (`public/neon-coast/index.html`)

The standalone Neon Coast City mode is bundled as a single static HTML file built from the following open-source libraries:

| Package | Version | License |
|---|---|---|
| [three](https://github.com/mrdoob/three.js) | `^0.187.0` | MIT |
| [react](https://github.com/facebook/react) / `react-dom` | `19.2.6` | MIT |
| [gsap](https://gsap.com/) | `^3.15.1` | Standard GSAP License (No-Charge) |
| [tailwindcss](https://github.com/tailwindlabs/tailwindcss) | `4.1.17` | MIT |

## Privacy & Data Notice

- **Zero Analytics / Zero Cookies:** This application sends no telemetry, analytics, or advertising requests and sets no browser cookies.
- **Local Storage Only:** Game progress and settings are saved exclusively in your browser's `localStorage` (`natsukage_save_data_v2`) and never leave your device.
