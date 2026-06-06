# GKW RoomTour

A browser-based first-person 3D room tour that renders photorealistic Gaussian Splatting scans of Geekerwan's office spaces. Includes multi-room exploration, exhibit inspection, and a "Pig King Chase" minigame.

[中文文档](README_CN.md)

---

## Features

- **Multi-room tour**: 10 rooms with low/medium/high quality Gaussian Splat tiers
- **Data-driven**: Rooms, doors, colliders, spawns, and exhibits configured via JSON
- **Desktop controls**: WASD, mouse look, pointer lock, `E` to interact, `Shift` to crouch
- **Mobile controls**: Virtual joystick, touch look, crouch button, combat fire button
- **WebXR VR**: Immersive VR mode for Apple Vision Pro and controller-based headsets
- **Room transitions**: Seamless switching via door trigger zones
- **Exhibit system**: Click-to-inspect panels with descriptions and images
- **Pig King Chase minigame**: Boss fight with weapon/ammo/medkit pickups and enemy AI
- **Settings panel**: Render quality, look sensitivity, muzzle flash, center dot, debug mode
- **PWA support**: Installable fullscreen landscape web app with iOS home screen support
- **Debug tools**: Wireframe overlays for colliders, doors, bounds, exhibits, and live coordinates

---

## Prerequisites

- [Node.js](https://nodejs.org/) 22 or higher

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (listens on all network interfaces)
npm run dev

# Start local HTTPS server for WebXR headsets
npm run dev:https
```

Open the URL printed by Vite in your browser (default `http://127.0.0.1:5173/`).

For Apple Vision Pro or other WebXR headsets on the same network, use `npm run dev:https`, open the `https://<your-computer-ip>:5173/` URL in the headset browser, trust the self-signed certificate if prompted, then tap `Enter VR`. WebXR immersive VR requires HTTPS or another secure context.

On Windows you can also double-click `Start Local Server.cmd`. For headset testing, use `Start Local HTTPS Server.cmd`.

> **Note**: Do not open `index.html` directly. The app requires an HTTP server to load ES modules, JSON configs, and splat assets. A warning will be shown if opened via `file://`.

---

## Production Build

```bash
npm run build        # Build to dist/ directory
npm run preview      # Preview production build
npm run preview:https # Preview over local HTTPS for headset testing
```

The output in `dist/` can be deployed to any static file server.

---

## Controls

### Desktop

| Key | Action |
|---|---|
| `W` `A` `S` `D` | Move |
| Mouse | Look around |
| `Shift` | Crouch |
| `E` | Interact (open door / view exhibit) |

Pointer lock activates after clicking the "Enter Scene" button.

### Mobile

| Control | Action |
|---|---|
| Bottom-left virtual stick | Move |
| Drag on empty screen area | Look around |
| Bottom-right button | Crouch |
| Right-side button (combat) | Fire |

### WebXR VR

| Device | Action |
|---|---|
| Apple Vision Pro | Gaze + pinch to select doors/exhibits or teleport |
| Quest/Pico/PC VR controllers | Left stick moves relative to headset direction |
| VR button | Enter or exit immersive VR |

---

## Project Structure

```
├── index.html                     # HTML entry point
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript config
├── vite.config.ts                 # Vite config
├── MiSans-*.woff2                 # Local font files
├── Start Local Server.cmd         # Windows one-click launcher
│
├── public/                        # Static assets (copied as-is to build output)
│   ├── manifest.webmanifest       # PWA manifest
│   ├── apple-touch-icon.*         # iOS home screen icons
│   ├── icon-192.png / icon-512.png
│   ├── THIRD_PARTY_NOTICES.md     # Third-party license notices
│   ├── content/
│   │   ├── rooms.json             # Room/door/minigame config
│   │   ├── exhibits.json          # Exhibit descriptions and images
│   │   ├── asset-register.json    # Asset provenance tracking
│   │   ├── unreal-layout.json     # Layout data exported from Unreal Engine
│   │   └── splats/                # Published .sog splat files (low/medium/high)
│   ├── exhibits/                  # Exhibit images
│   ├── images/                    # Game sprites (Pig King, etc.)
│   └── music/                     # Background music
│
├── src/
│   ├── main.ts                    # Vue app entry point
│   ├── App.vue                    # Root component (Canvas + UI layer)
│   ├── style.css                  # Global styles
│   ├── env.d.ts                   # TypeScript declarations
│   ├── components/                # Vue UI components
│   │   ├── HudBar.vue             # Room title and status
│   │   ├── SettingsDrawer.vue     # Settings panel
│   │   ├── StartPrompt.vue        # Enter Scene button
│   │   ├── InteractPrompt.vue     # Door interaction prompt
│   │   ├── DesktopHelp.vue        # Desktop key hints
│   │   ├── TouchControls.vue      # Mobile touch controls
│   │   ├── MinigameOverlay.vue    # Minigame overlay (crosshair, boss HP, timer)
│   │   ├── ExhibitDesc.vue        # Exhibit description panel
│   │   ├── FadeOverlay.vue        # Loading/fade transition
│   │   ├── ToastMessage.vue       # Toast notifications
│   │   ├── AssetNotice.vue        # Asset status notice
│   │   ├── DebugStats.vue         # FPS/MS performance stats
│   │   └── DebugCoordinate.vue    # Live coordinate display
│   ├── composables/
│   │   └── useGame.ts             # Core game logic
│   └── types/
│       └── game.ts                # TypeScript type definitions
│
└── scripts/
    └── convert-splats.ps1         # PLY → SOG batch conversion script
```

---

## Room List

There are 10 rooms, starting from the Public Area. Each room has `low` / `medium` / `high` quality splat tiers.

| Room ID | Name |
|---|---|
| `public-area` | Public Area (initial room) |
| `gkw-lab` | GKW Lab |
| `gkw-studio` | GKW Studio |
| `biba-anechoic-chamber` | BiBa Anechoic Chamber |
| `biba-office` | BiBa Office |
| `biba-studio` | BiBa Studio |
| `piao-office` | Piao Office |
| `yunfei-office` | Yunfei Office |
| `zhuwang-office` | Zhuwang Office |
| `server-room` | Server Room |

---

## Room Configuration

`public/content/rooms.json` is the core configuration file. Each room includes:

```jsonc
{
  "id": "public-area",
  "title": { "zh": "Public Area" },
  "splat": {
    "low": "/content/splats/public-area.low.sog",
    "medium": "/content/splats/public-area.medium.sog",
    "high": "/content/splats/public-area.high.sog"
  },
  "spawn": { "position": [0, 0, 0], "target": [0, 0, -1] },
  "bounds": { "center": [0, 0, 0], "halfExtents": [10, 3, 10] },
  "colliders": [
    { "center": [0, 0, 0], "halfExtents": [2, 1, 0.5] }
  ],
  "doors": [
    { "id": "to-room2", "title": { "zh": "Enter Room 2" }, "center": [3, 0, 0], "halfExtents": [0.5, 1, 0.3], "target": { "room": "room2", "spawn": "from-public-area" } }
  ],
  "minigame": { /* Optional minigame config */ }
}
```

## Pig King Chase Minigame

- **Trigger**: Approach the trigger point after entering the scene to reveal the START marker
- **Boss**: Pig King (1000 HP) with walk/windup/attack sprite animations
- **Weapons**: Pistol (default, infinite ammo), Rifle (3-round burst), Shotgun (6-pellet spread)
- **Pickups**: Weapons, ammo, medkits (+5 HP); respawn when player leaves the supply area
- **Enemies**: NavMesh BFS pathfinding, windup-attack cycle, separated from other enemies
- **Player**: 20 HP, 5 damage per hit
- **Win/Loss**: Defeat the boss or the player dies
- **Mobile**: Dedicated fire button and combat UI

Original Pig King sprites are kept in `public/images/sprite/zw/`; the runtime uses downscaled versions from `optimized/` to reduce frame drops.

---

## Modified VR Build Notes

This modified build is published by Eden Li under the same LGPL-2.1 license as
the original project. It adds experimental WebXR / Apple Vision Pro support on
top of the original Geekerwan RoomTour codebase.

Apple Vision Pro testing status:

- Tested on the M2 Apple Vision Pro.
- Medium render quality can run, but only barely. The experience is usable, not
  yet polished.
- High render quality crashes directly and can trigger strange runtime bugs.
- Low render quality has not been tested.

This VR mode still needs tuning. If time allows, I will keep improving the
Apple Vision Pro performance and interaction details. Geeks, especially people
from Geekerwan, are very welcome to contact me about testing, tuning, or taking
this further.

---

## License

LGPL-2.1 license

For third-party dependency license information, see `public/THIRD_PARTY_NOTICES.md`.
