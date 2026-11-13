# Gully Cricket 2.0: Modular Game Architecture & Migration Plan

> **Note for the Vibe Coder:** You do **not** need to learn JavaScript, Vite, npm, or terminal build tooling. Your role remains the creative director—setting the rules, player quirks, visual vibe, and game features. The AI handles 100% of the code, file modularization, build configurations, and technical plumbing.

---

## 1. Vision & Objectives

Version 1.0.0 (`src/1.0.0/gully_cricket.html`) is a working 7,575-line masterpiece. It proves that the physics, Goan venue storytelling, Mortal Kombat player draft, and house rules work together.

**The goal of Version 2.0.0:**
1. **Maintain 100% Zero-Regression**: Keep all existing physics, animations, camera angles, car alarms, and rules working exactly as they do now.
2. **Break the 7.5k Monolith into Neat "Departments"**: Organize code into clean, dedicated modules so adding a player, changing a sound, or tweaking bowling spin takes 10 seconds without risking breaking the rest of the game.
3. **Preserve Single-File Sharing**: Running a simple build command will automatically produce **one single self-contained `.html` file** in `dist/` that you can send over WhatsApp/Slack just like you do today.
4. **Unlock Future Superpowers**: Lay the technical groundwork for real audio (bat crack, crowd banter, car sirens), tournament cup modes, controller support, and instant web links (GitHub Pages / Vercel).

---

## 2. Project Layout (`src/2.0.0`)

Instead of one 7,500-line file, the new project is structured like a proper indie game studio repo:

```text
gully-cricket/
├── src/
│   ├── 1.0.0/                         # Preserved original version (never touched, safe backup)
│   └── 2.0.0/                         # The modern modular game engine
│       ├── index.html                 # Clean entry point (only ~30 lines)
│       ├── package.json               # Project manifest & build scripts
│       ├── vite.config.ts             # Bundler setup (includes single-file HTML generator)
│       ├── tsconfig.json              # TypeScript type configuration
│       │
│       ├── public/                    # Raw assets folder
│       │   ├── textures/              # Pavers, laterite stone, banners
│       │   ├── portraits/             # Player 160x160 pixel portraits (from /static/Pics)
│       │   └── audio/                 # Sound fx (bat hits, car alarms, crowd reactions)
│       │
│       └── app/                       # Source code organized by department
│           ├── main.ts                # Bootstrap & main game loop
│           │
│           ├── core/                  # Engine foundation
│           │   ├── GameState.ts       # Innings, score, wickets, chase target state machine
│           │   ├── EventBus.ts        # Signal bus (e.g. ball hit -> trigger car alarm)
│           │   └── Clock.ts           # Game loop tick & delta-time manager
│           │
│           ├── scene/                 # 3D visuals & camera
│           │   ├── World.ts           # Three.js scene, renderer, sunlight, and soft shadows
│           │   ├── CameraController.ts# Bat Cam, Bowl Cam, Side Cam, High Cam
│           │   └── arena/
│           │       ├── BocaDeVaca.ts  # Portuguese spring pavilion, Nandi medallion, fountain
│           │       ├── Environment.ts # Paver pitch, Goan colonial building, palm trees
│           │       ├── Vehicles.ts    # Ford Endeavour & Suzuki Baleno with alarm systems
│           │       └── Audience.ts    # Rock spectators & funny reactive emote animations
│           │
│           ├── entities/              # 3D objects
│           │   ├── Human.ts           # 12-joint skeletal stick figure rig & animation poses
│           │   ├── Ball.ts            # Ball 3D mesh, shadow projection, and motion trail
│           │   └── Stumps.ts          # Crease markings and neon plastic stumps
│           │
│           ├── physics/               # Ball dynamics & contact math
│           │   ├── Trajectory.ts      # Underarm release, gravity, and ground bounce physics
│           │   ├── SpinBreak.ts       # Leg-spin & off-spin pitch deflection math
│           │   ├── BatContact.ts      # Sweet-spot timing, contact angles, shot power
│           │   └── Collisions.ts      # Front wall (4), far wall (2), near wall (1), fielder catches
│           │
│           ├── gameplay/              # Rules & match logic
│           │   ├── BattingEngine.ts   # Stance, swing triggers, safe tap vs. lofted drives
│           │   ├── BowlingEngine.ts   # Paver aiming, oscillating needle slider, delivery release
│           │   ├── RulesEngine.ts     # Gully rules: direct hit OUT, one-drop catch, dead ball window
│           │   └── AI.ts              # CPU batting decisions & CPU bowler field setups
│           │
│           ├── data/                  # Game data & configs (easy for vibe coders to edit)
│           │   ├── players.ts         # 16 player roster: stats, taglines, batting/bowling styles
│           │   └── courtConfig.ts     # Boundary wall dimensions, pitch coordinates, run values
│           │
│           ├── audio/                 # Sound effects manager
│           │   └── SoundManager.ts    # Bat cracks, sirens, crowd laughter, umpire calls
│           │
│           └── ui/                    # Visual overlays & screens
│               ├── hud/               # TV broadcast top bar, ball dots, broadcast toasts
│               ├── draft/             # Mortal Kombat 4x4 draft grid & 3D character spotlight
│               └── modals/            # Match prep lineup modal & end-of-match summary
```

---

## 3. Step-by-Step Implementation Roadmap

### Step 1: Scaffolding & Build Pipeline ✅ (COMPLETED)
- [x] Initialize `package.json` with **Three.js**, **TypeScript**, and **Vite**.
- [x] Configure `vite-plugin-singlefile` so that running `npm run build` outputs a single, self-contained `dist/index.html` file.
- [x] Set up root workspace script delegation and `.gitignore` to protect raw photos.
- [x] Verify local build pipeline (`npm run build` generates single file in <1s).

### Step 2: Data & Configurations Extraction ✅ (COMPLETED)
- [x] Extract `PLAYERS` roster (Amrit, Darren, Maverick, Melroy, Neeraj, Nihal, Om, Prabhakar, Pradeep, Prasad, Ralph, Sahil, Shubham, Sweenal, Sweeten, Travis) with pixel portraits, stats, and taglines into `src/2.0.0/app/data/players.ts`.
- [x] Extract pitch dimensions, wall coordinates, and boundary run values into `src/2.0.0/app/data/courtConfig.ts`.
- [x] Extract match configuration types and initial state into `src/2.0.0/app/data/matchConfig.ts`.

### Step 3: 3D Environment & Static Arena ✅ (COMPLETED)
- [x] Port Three.js scene setup and 4 camera modes (`Bat Cam`, `Bowl Cam`, `Side Cam`, `High Cam`) in `CameraController.ts` & `World.ts`.
- [x] Port Boca De Vaca historic spring pavilion, fountain, Nandi medallion, iron gates, guard booth, and jungle hillside in `BocaDeVaca.ts`.
- [x] Port parked Ford Endeavour SUV & Suzuki Baleno with custom headlight LED glows and alarm colliders in `Vehicles.ts`.
- [x] Port terracotta paver pitch, laterite boundary walls, colonial building, and swaying palm trees in `Environment.ts`.
- [x] Port Goan boulder spectator stand with animated audience figures in `Audience.ts`.
- [x] Wire up 12-joint `Human` stick figure rig for active batsman and bowler on the pitch.
- [x] Interactive camera switching (`[C]`), vehicle toggle (`[V]`), and audience toggle (`[B]`).

### Step 4: Human Rig & Animation System ✅ (COMPLETED)
- [x] Port batting stances (righty/lefty) with forward defensive push in `AnimationSystem.ts`.
- [x] Port underarm bowling delivery action and directional swing arcs (cover drive, on-drive, late cut, fine leg glance, straight drive).
- [x] **Realistic Batting Animation Overhaul**:
  - [x] Added rhythmic stance idle bat-tap animation (`applyIdleBatTap`) between deliveries.
  - [x] Engineered 4-phase kinematic animation system: Backlift & Stride (0.00-0.22) -> Impact Acceleration (0.22-0.44) -> Flourish Follow-Through (0.44-0.74) -> Signature Pose Hold (0.74-0.86) -> Return (0.86-1.00).
  - [x] High-elbow Cover Drive with front-foot lunge and over-the-shoulder follow-through finish.
  - [x] Plumb vertical Straight Drive with high leading elbow and skyward vertical finish.
  - [x] Wrist-roll On-Drive / Mid-Wicket Flick with torso rotation across the chest.
  - [x] Rock-back Back-Foot Square Cut with horizontal slashing blade and arms extended through point.
  - [x] Soft wrist Leg Glance deflecting fine off the hip.
  - [x] Solid Rahul Dravid / Sachin Tendulkar Forward Defense with dead bat pressed against front pad.
  - [x] Full left-hand and right-hand skeletal mirroring and dynamic pelvis stride/crouch offsets.
  - [x] Integrated timing meter evaluation (Perfect Sweet Spot vs Early vs Late).
- [x] Port celebrations & emote reactions (Bhangra victory dance, bat-breaking frustration, fielder tantrums, catch badges).
- [x] Port 3D pitch-drop aiming marker with spin-break arrows (`PitchMarker.ts`) and contracting batting timing ring.
- [x] Port oscillating speed & timing needle slider (`BowlingMeter.ts`) with sweet-spot evaluation.
- [x] Interactive controls wired in: `[Space]` swing bat, `[D]` forward defense / stance, `[1]` Bhangra dance, `[2]` bat slam.

### Step 5: Physics, Bowling, Batting & Gully Rules ✅ (COMPLETED)
- [x] Port ball physics (gravity, underarm trajectory, pitch bounce, spin-break deflection) in `Ball.ts` & `Trajectory.ts`.
- [x] Port bat-ball collision contact math (sweet-spot timing window, safe ground push vs. lofted boundary drives) in `BatContact.ts` & `BattingEngine.ts`.
- [x] Port gully cricket rules engine (`RulesEngine.ts`):
  - [x] 1 bounce direct front wall = 4 runs
  - [x] 1 bounce far side wall = 2 runs
  - [x] 1 bounce near side wall = 1 run
  - [x] Direct hit wall without ground bounce = OUT (Direct Wall = Out)
  - [x] Direct catch or one-drop catch by fielders = OUT
  - [x] Underarm only, knee-height no-balls, wides, and 3-second Dead-Ball reaction privilege (`[D]` key).
- [x] Port Innings state machine, match scoring, over tracker, and target chase evaluator (`GameState.ts`).
- [x] Port neon yellow plastic gully stumps with knock-down rattle animation and crease lines (`Stumps.ts`).
- [x] Port 6-player fielding presets (balanced, close wall trap, deep defense) with interception and catch math (`FieldersManager.ts`).
- [x] Port broadcast toasts (`BroadcastToast.ts`) and dead-ball radial countdown timer alert.

### Step 6: TV Broadcast HUD & Mortal Kombat Draft Screen ✅ (COMPLETED)
- [x] Port the floating glassmorphic scoreboard, ball-tracker dots, broadcast toast notifications, and player mini-portraits.
- [x] Port the 4x4 Mortal Kombat fighter selection grid with real player pixel portraits and 3D preview spotlight.

### Step 7: Sound & Audio Upgrade ✅ (COMPLETED)
- [x] Zero-dependency procedural Web Audio API sound synthesis engine (`SoundManager.ts`):
  - [x] Willow wood bat cracks: high-frequency leather seam transient click + resonant body vibration + sub-bass punch for power drives (70%+ power).
  - [x] Soft defensive tap for Rahul Dravid style dead-bat blocks (`safe_recovery`).
  - [x] Concrete & terracotta paver stone ground bounce audio scaled dynamically by vertical impact velocity (`vy`).
  - [x] Sharmaji's Ford Endeavour & Suzuki Baleno body hits + alternating 940Hz/720Hz dual-tone car alarm siren.
  - [x] Neon yellow plastic gully wickets rattle & tumble clatter on clean bowled.
  - [x] Audience crowd roar & granular clapping bursts on 4-run boundaries and match victory.
  - [x] Collective crowd groan ("Ooooh!") + piercing two-tone umpire whistle blast on wickets (bowled, caught, direct-wall).
  - [x] Double-bounce dead-ball alert buzzer and arcade draft selection lock-in chimes.
  - [x] HUD sound toggle button (`🔊 [M] Sound`) and keyboard hotkey `[M]` with master gain control.

### Step 8: Build Verification & Single-File Test ✅ (COMPLETED)
- [x] Run `npm run build` to generate `dist/index.html` (and `src/2.0.0/dist/index.html`).
- [x] Verified single self-contained HTML file (743.92 kB, 232 kB gzip) with zero external script/asset dependencies (Three.js and 16 player portraits completely inlined).
- [x] Verified local execution from `file://` and HTTP server with 100% parity to version 1.0.0 (Boca De Vaca arena, Mortal Kombat draft, car alarms, gully rules, and sound effects).
- [x] Verified zero references to Cricket 07 or EA Sports across all code, comments, and UI strings.
- [x] Confirmed root build script (`npm run build`) automatically compiles and synchronizes `dist/index.html` for direct drag-and-drop sharing on Slack/WhatsApp.

---

## 4. How the Vibe Coder Uses This (Daily Workflow)

You never have to touch config files or terminal plumbing. You simply instruct the AI using your usual style:

1. **When you want to test the game locally:**
   - Command: `npm run dev`
   - You open `http://localhost:5173` in your browser. Any change made by the AI updates on your screen in real time without refreshing.

2. **When you want to share a playable file with friends/coworkers:**
   - Command: `npm run build`
   - A single file is created: `dist/index.html`. Send this file over Slack/WhatsApp—recipients just double-click to play!

3. **When you want to tweak gameplay (Vibe Prompts):**
   - *"Make Om bowl a vicious off-spinner that breaks sharply towards off-stump."*
   - *"Add an extra fielder near the red Endeavour car."*
   - *"Add a new sound effect when someone hits a direct-wall out."*
   - *"Add a 5-over tournament mode where players carry fatigue over."*

The AI will know exactly which modular file to edit without risk of corrupting other parts of the game.

---

## 5. Safety & Backups
- Your existing Version 1.0.0 is preserved intact at `src/1.0.0/gully_cricket.html`. It will remain completely untouched and runnable at any time.
- All new modular work lives exclusively in `src/2.0.0/`.

