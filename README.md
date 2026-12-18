# 🏏 Office Gully Cricket

A 3D browser-based street cricket game set in the **Boca De Vaca** lane in Panaji, Goa. Built with TypeScript, Three.js, Vite, and a zero-dependency procedural Web Audio synthesizer, the active version compiles into a single self-contained HTML bundle.

> **Version Registry & Roadmap:** See [VERSIONS.md](VERSIONS.md) for version history (`v1.0.0` → `v2.0.0` → `v2.1.0`) and [src/2.1.0/PLAN.md](src/2.1.0/PLAN.md) for the active **`v2.1.0` Cricket 07 Play & Feel** task checklist.

---

## ✨ Features

- **Authentic Boca De Vaca 3D Arena**
  - Terracotta & buff interlocking paver court bounded by waist-high Goan red laterite walls.
  - Historic **Boca De Vaca Spring Tunnel** monument with owl-eye circular portals, water basin, Nandi pediment, iron gates, security booth, colonial building, and swaying palm trees.
  - Fluorescent neon-yellow plastic gully stumps with rattle animations on clean bowled deliveries.
- **Interactive Hazards & Crowd**
  - Parked **Ford Endeavour** and **Suzuki Baleno** behind the front boundary—smashing a ball into them triggers metallic impact audio, flashing hazard lights, and a dual-tone car alarm.
  - Animated spectators perched on side rocks reacting with cheers, fights, tantrums, and car-hit emotes.
- **Day & Night Floodlight Modes**
  - Switch dynamically between sunny Goan daytime and floodlit night matches featuring 4 halogen floodlight towers, glowing building windows, street lanterns, vehicle headlight beams, a moon, and twinkling stars.
- **16-Player Roster & 3D Draft**
  - Choose match overs (`2`–`5`), team size (`2v2`–`6v6`), toss (`Bat` / `Bowl`), AI difficulty (`Easy` / `Medium` / `Hard`), lighting, and optional **Trial Ball**.
  - Draft squads in a 3D turntable showcase with retro pixel portraits, player-specific accessories/outfits, left/right-handed stances, stats (`Bat`, `Bowl`, `Field`, `Confidence`), and **Rage Mode**.
- **Authentic Gully Cricket Rules**
  - **Wall Boundaries**: Ground-bounce into the Front Wall = **4 Runs**, Far Side Wall = **2 Runs**, Near Side Wall = **1 Run**. Gap hits that settle on the pavers also score **1 Run**.
  - **Gully Dismissals**: Clean Bowled, Direct Catch, **One-Drop Catch** (one-tip one-hand), **Direct Wall Hit = OUT** (hitting any wall on the full without bouncing), and **Over the Wall = OUT**.
  - **Underarm Bowling & Extras**: `Flat Skid`, `Floater`, `Leg Spin`, and `Off Spin` deliveries with oscillating speed/timing lock; **Wides** (`+1` & rebowl) and **Above-Knee No-Balls** (`+1` & rebowl).
  - **3-Second Dead-Ball Privilege**: Batting teams get a 3-second reaction window (`[D]` or on-screen button) to cancel and rebowl double-bounce deliveries.
  - **Fatigue & Rage**: Repeated spin tires bowlers (increasing wide/no-ball risk); excessive power swings tire batters; Rage-capable players activate **Rage Mode** after consecutive missed hits.
- **Procedural Web Audio Engine**
  - Locally synthesized bat cracks, defensive taps, paver bounces, plastic stump rattles, metallic car hits, car alarms, crowd cheers/groans, umpire whistles, and UI clicks—no external audio files required.
- **5 Camera Modes**
  - `Bat Cam`, `Bowl Cam`, `Side Cam`, `High Cam`, and an orbital `Cinematic Cam` on the title screen.

---

## 🎮 Controls

### Global Shortcuts

| Key | Action |
| :--- | :--- |
| `C` | Cycle camera (`Bat` → `Bowl` → `Side` → `High`) |
| `N` | Toggle Day / Night floodlight mode |
| `V` | Toggle parked vehicles |
| `B` | Toggle audience visibility |
| `M` | Mute / unmute audio |
| `R` | Open Match Setup & Roster Draft |
| `D` | Call Dead Ball (during the 3s batting window) |

### Batting Controls

| Input | Action |
| :--- | :--- |
| `W` `A` `S` `D` | Move feet / adjust position in the crease |
| `↑` or `1` | Straight Drive (aims for the 4-run front wall) |
| `↑`+`←` or `2` | Cover Drive (off-side diagonal) |
| `↑`+`→` or `3` | On-Drive (leg-side diagonal) |
| `←` or `4` | Off-Side Cut (ground deflection) |
| `→` or `5` | Leg-Side Flick (ground deflection) |
| `↓` / `F` / `6` | Toggle Defensive Block (`-25%` fatigue recovery) |
| `Space` / `Enter` / Click | Skip 5s prep countdown or swing bat |
| `Shift` | Max Power Swing (`100%` power) |
| Power Slider (`20%`–`100%`) | Adjust shot power in the bottom HUD |

### Bowling Controls

| Input | Action |
| :--- | :--- |
| `1` – `4` (or HUD buttons) | Select delivery: `1` Flat Skid, `2` Floater, `3` Leg Spin, `4` Off Spin |
| `W` `A` `S` `D` / `Arrow Keys` | Aim pitch drop marker |
| `Space` / `Enter` / Click | Start run-up, then press again to lock the speed & timing slider |

---

## 👥 Player Roster

All 16 players feature custom 3D builds, hair, outfits/accessories, handedness, and stats (`1`–`10`):

| Player | Role | Hand | Bat | Bowl | Field | Conf | Rage |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Amrit** | Opening Blaster | Right | 8 | 5 | 7 | 10 | Yes |
| **Darren** | Power Enforcer | Left | 9 | 7 | 6 | 9 | Yes |
| **Maverick** | Chaos All-Rounder | Right | 8 | 8 | 7 | 8 | — |
| **Melroy** | Beach Striker | Right | 8 | 6 | 8 | 8 | — |
| **Neeraj** | Portuguese Slinger | Left | 9 | 6 | 9 | 8 | — |
| **Nihal** | Gear 5 Hitter | Right | 7 | 8 | 7 | 7 | — |
| **Om** | The Mastermind | Right | 8 | 8 | 8 | 9 | Yes |
| **Prabhakar** | Executive Anchor | Right | 7 | 7 | 9 | 6 | — |
| **Pradeep** | Classic Gentleman | Right | 8 | 6 | 8 | 6 | — |
| **Prasad** | Agile Wall | Left | 7 | 9 | 8 | 7 | — |
| **Ralph** | Palm Tree Finisher | Right | 8 | 7 | 7 | 8 | — |
| **Sahil** | Racing Striker | Right | 9 | 5 | 8 | 7 | — |
| **Shubham** | Speed Machine | Right | 7 | 10 | 8 | 9 | Yes |
| **Sweenal** | Lionheart Anchor | Right | 8 | 6 | 9 | 7 | — |
| **Sweeten** | Kurta Magician | Right | 7 | 8 | 8 | 6 | — |
| **Travis** | Precision Sniper | Left | 8 | 8 | 8 | 8 | — |

---

## 🛠️ Tech Stack

- **Language:** TypeScript (`ES2022`, `ESNext` modules)
- **3D Engine:** Three.js (`^0.160.0`)
- **Audio:** Web Audio API (procedural synthesis in `SoundManager.ts`)
- **Bundler:** Vite (`^5.1.0`) + `vite-plugin-singlefile` (outputs a single standalone `dist/index.html`)

---

## 📁 Project Structure

```text
Gully-Cricket/
├── README.md                     # Project overview & guide
├── VERSIONS.md                   # Master version registry & changelog
├── package.json                  # Workspace scripts (targets active version)
├── dist/
│   └── index.html                # Single-file production bundle
├── static/
│   └── Pics/                     # Reference photos (Arena, Cars, Players)
└── src/
    ├── 1.0.0/                    # Original monolithic HTML prototype (archived)
    ├── 2.0.0/                    # Modular TypeScript + Vite foundation (completed)
    └── 2.1.0/                    # Active version: Cricket 07 Play & Feel
        ├── PLAN.md               # Active v2.1.0 Cricket 07 roadmap
        ├── VERSION.md            # Version 2.1.0 goals & notes
        ├── index.html            # App entry HTML
        ├── package.json          # App dependencies & Vite scripts
        ├── tsconfig.json         # TypeScript configuration
        ├── vite.config.ts        # Vite + singlefile bundler config
        └── app/
            ├── main.ts           # Game initialization, input bindings & 60 FPS loop
            ├── audio/
            │   └── SoundManager.ts
            ├── core/
            │   └── GameState.ts
            ├── data/
            │   ├── courtConfig.ts
            │   ├── matchConfig.ts
            │   └── players.ts
            ├── entities/
            │   ├── AnimationSystem.ts
            │   ├── Human.ts
            │   ├── PlayerAccessories.ts
            │   └── Stumps.ts
            ├── gameplay/
            │   ├── BatContact.ts
            │   ├── BattingEngine.ts
            │   ├── BowlingEngine.ts
            │   ├── BowlingMeter.ts
            │   ├── FieldersManager.ts
            │   ├── PitchMarker.ts
            │   └── RulesEngine.ts
            ├── physics/
            │   ├── Ball.ts
            │   ├── Collisions.ts
            │   └── Trajectory.ts
            ├── scene/
            │   ├── CameraController.ts
            │   ├── NightMode.ts
            │   ├── World.ts
            │   ├── textures.ts
            │   └── arena/
            │       ├── Audience.ts
            │       ├── BocaDeVaca.ts
            │       ├── Environment.ts
            │       └── Vehicles.ts
            └── ui/
                ├── BottomControlsHUD.ts
                ├── BroadcastToast.ts
                ├── DraftScreen.ts
                ├── SetupScreen.ts
                ├── TitleScreen.ts
                └── TvScoreboardHUD.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**

### Install Dependencies

```bash
npm --prefix src/2.1.0 install
```

### Run Development Server

```bash
npm run dev
```

Vite serves the active version (`src/2.1.0`) on `http://localhost:5173` (with network host enabled).

### Build Standalone Production Bundle

```bash
npm run build
```

This builds `src/2.1.0/dist/index.html` and copies it to `dist/index.html` as a single self-contained HTML file you can open or host anywhere.

### Preview Production Build

```bash
npm run preview
```
