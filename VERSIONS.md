# Gully Cricket: Master Version Registry & Changelog

This document tracks the evolution of the **Office Gully Cricket** project across all past, present, and future releases. Each version folder inside `src/` also maintains its own detailed `VERSION.md`.

---

## 🧭 Semantic Versioning Guide for This Project

We use standard `MAJOR.MINOR.PATCH` versioning tailored for game development:

- **MAJOR (X.0.0)**: Big generational milestones (e.g. initial monolith -> modular engine -> online multiplayer).
- **MINOR (x.Y.0)**: Major feature releases (e.g. gameplay feel overhaul, new tournament mode, new arena).
- **PATCH (x.y.Z)**: Bug fixes, physics balance tweaks, new player additions, or stat adjustments.

---

## 📜 Version History & Roadmap

| Version | Status | Release / Target | Theme & Description |
| :--- | :--- | :--- | :--- |
| **`v1.0.0`** | **Completed** | Oct 2026 | **The Monolith Genesis**<br>The original proof-of-concept in a single 7,575-line HTML file. Fully playable with Three.js 3D engine, Boca de Vaca arena, 12-joint stick figures, underarm bowling physics, wall-bounce rules, and 16-player Mortal Kombat draft. |
| **`v2.0.0`** | **Completed** | Nov 2026 | **Modular Architecture, Web Audio & Night Mode**<br>Refactored into a modular TypeScript + Vite codebase with 16 styled players, procedural Web Audio sound synthesis, day/night floodlights, difficulty levels, and single-file bundle packaging. |
| **`v2.1.0`** | **In Progress** | Active | **Cricket 07 Play & Feel**<br>Brings EA Sports Cricket 07 style batting timing & footwork, color-coded bowling cursor & speed gun, active fielder chasing, ball-tracking follow cam, broadcast scorecards, Wagon Wheel, and tournament progression. See [src/2.1.0/PLAN.md](src/2.1.0/PLAN.md). |
| **`v2.2.0`** | *Planned* | Future | **New Venues & Weather**<br>Alternate street arenas (e.g., Office Parking Lot, Terrace) and additional time-of-day/weather conditions. |
| **`v3.0.0`** | *Planned* | Future | **Online 1v1 Multiplayer**<br>Peer-to-peer real-time matches over WebRTC / WebSockets so coworkers can play against each other from different computers. |

---

## 📁 Version Directory Map

- **[src/1.0.0/](src/1.0.0/)**
  - Read: [src/1.0.0/VERSION.md](src/1.0.0/VERSION.md)
  - Playable File: `gully_cricket.html`
- **[src/2.0.0/](src/2.0.0/)**
  - Read: [src/2.0.0/VERSION.md](src/2.0.0/VERSION.md)
  - Plan: [src/2.0.0/PLAN.md](src/2.0.0/PLAN.md)
- **[src/2.1.0/](src/2.1.0/)** *(Active)*
  - Read: [src/2.1.0/VERSION.md](src/2.1.0/VERSION.md)
  - Roadmap: [src/2.1.0/PLAN.md](src/2.1.0/PLAN.md)
