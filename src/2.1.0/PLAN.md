# 🏏 Gully Cricket (`v2.1.0`) — Cricket 07 Play & Feel Roadmap

A living task checklist for **[src/2.1.0/](src/2.1.0/)** to evolve **Office Gully Cricket** into a fast, responsive, broadcast-authentic browser cricket experience inspired by **EA Sports Cricket 07**, while keeping its **Boca De Vaca** street-cricket soul.

> **How we'll work through this:** We'll tackle tasks phase by phase (or pick specific items) and check off `[x]` as each feature is implemented and verified.

---

## Phase 1: Core Cricket 07 Batting & Bowling Feel

### 1.1 Batting Mechanics (Timing, Footwork & Shot Physics)
- [ ] **Length-aware footwork & timing window** (`BattingEngine.ts`, `BatContact.ts`)
  - Reward matching shot choice/footwork to ball length (e.g., driving full deliveries, cutting/pulling short ones, blocking yorkers) with cleaner sweet-spot multipliers.
  - Penalize mismatched shots (e.g., mistimed lofted drives against yorkers or wild swings against sharp spin) with higher edge/pop-up risk.
- [ ] **Visible Batting Timing Meter & Feedback** (`BottomControlsHUD.ts`, `PitchMarker.ts`)
  - Upgrade the timing indicator to show Cricket 07-style feedback (`TOO EARLY`, `EARLY`, `IDEAL / SWEET SPOT`, `LATE`, `TOO LATE`).
  - Surface a clear shot-power & confidence/momentum bar on the batting HUD.
- [ ] **On-the-fly Loft Modifier & Leave Action** (`main.ts`, `BattingEngine.ts`)
  - Holding `Shift` acts as a true **Loft / Six-Risk Modifier** on *any* directional shot (rather than forcing a single 100%-power swing key), while unshifted swings play controlled ground strokes along the pavers.
  - Add a **Leave / Watch** action (`E` or `Q`) so batters can safely let wides and dangerous turners go past the stumps.
- [ ] **Bat Edges & Splices** (`BatContact.ts`, `SoundManager.ts`)
  - Add inside-edge and outside-edge physics on near-miss timing so balls can deflect onto stumps, squirt past fielders, or loop up for close-in catches, paired with a distinct wooden *snick* sound effect.

### 1.2 Bowling Mechanics (Line/Length Cursor, Variations & Tactical Control)
- [ ] **Cricket 07 Style Pitch Cursor** (`PitchMarker.ts`)
  - Color-code the pitch marker dynamically by length zone (`Yorker`, `Full`, `Good`, `Short`) and pulse/shrink it as timing locks.
  - Add subtle visual turn/swing indicator arrows showing expected break after bounce.
- [ ] **Two-Stage Pace & Accuracy Lock + Speed Gun** (`BowlingEngine.ts`, `BowlingMeter.ts`, `TvScoreboardHUD.ts`)
  - Improve the `BowlingMeter` into a crisp two-step or sweet-spot + pace meter where hitting the green zone guarantees pinpoint accuracy and missing it widens dispersion / no-ball risk.
  - Display live delivery speed (`km/h`) and delivery type badge on release.
- [ ] **Expanded Underarm Delivery Arsenal** (`Trajectory.ts`, `BowlingEngine.ts`)
  - Add **Yorker / Fast Skidder**, **Slower Cutter / Floater**, **Leg Break**, **Off Break**, and **Straighter Arm-Ball** variations with distinct bounce and spin profiles.
- [ ] **End-of-Over Bowler Selection** (`GameState.ts`, `main.ts`, new overlay)
  - Let the user pick the next bowler from their squad at the end of each over (showing fatigue & bowling figures) instead of auto-rotating blindly.

---

## Phase 2: Dynamic Fielding, Camera & Match Flow

### 2.1 Active Fielding & Field Tactics
- [ ] **Dynamic Fielder Chasing & Stops** (`FieldersManager.ts`)
  - Make fielders actively sprint toward the ball's trajectory after bat contact (scaled by each player's `field` stat), perform dive/sliding stops, and animate clean throws back to the crease.
- [ ] **Live Field Placement Selector & Mini Radar** (`FieldersManager.ts`, `TvScoreboardHUD.ts` / `BottomControlsHUD.ts`)
  - Expose `Balanced`, `Close / Wall Trap`, and `Deep Boundary` presets in the live HUD + keyboard shortcut (`Tab`) between deliveries.
  - Add a compact top-down **Field Radar** showing fielder positions on the Boca De Vaca court.

### 2.2 Broadcast Camera & Action Replays
- [ ] **Ball-Tracking Follow Cam on Hit** (`CameraController.ts`, `main.ts`)
  - Smoothly transition/pan the camera after bat contact to follow the ball toward the laterite walls, fielders, or parked cars, then smoothly reset for the next delivery.
- [ ] **Dramatic Slow-Motion Wicket & Car-Hit Replays** (`main.ts`, `CameraController.ts`)
  - Trigger a short 1.5s slow-motion camera zoom (`timeScale` slow-down) on clean bowled rattle, diving/one-drop catches, and Ford Endeavour / Suzuki Baleno car-alarm hits.

---

## Phase 3: TV Broadcast HUD, Scorecards & Analytics

### 3.1 Cricket 07 Style Broadcast Overlays
- [ ] **Full Innings Break & Post-Match Scorecard Modal** (`GameState.ts`, new UI modal)
  - Replace the temporary end-of-match toast with a complete broadcast scorecard showing:
    - Full batting card (`Runs`, `Balls`, `4s`, `Strike Rate`, dismissal summary)
    - Full bowling figures (`Overs`, `Runs`, `Wickets`, `Economy`)
    - **Man of the Match** spotlight & quick **Rematch / Back to Draft** buttons
- [ ] **Lower-Third Broadcast Strip** (`TvScoreboardHUD.ts`)
  - Add Cricket 07-style live match telemetry: Current Run Rate (`CRR`), Required Run Rate (`RRR`), projected score, partnership runs/balls, and current batter/bowler live stats.
- [ ] **Wagon Wheel & Pitch Map** (`GameState.ts`, new UI component)
  - Track shot landing vectors and ball pitch coordinates throughout each innings to render a toggleable **Wagon Wheel** (1s, 2s, 4s, wickets) and **Bowling Pitch Map** at innings break / match end.

### 3.2 Audio & Atmosphere Polish
- [ ] **Richer Stadium & Street Audio Mix** (`SoundManager.ts`)
  - Add wooden edge *snick*, fielder dive/slide thud, ball-against-laterite-wall thump, crowd anticipation murmur during tense chases, and over-complete chime.
- [ ] **Arcade Commentary Ticker** (`BroadcastToast.ts`)
  - Add punchy, context-aware one-line commentary reactions (e.g., for consecutive dots, Rage Mode activation, tight chases, and car-alarm strikes).

---

## Phase 4: Modes, Progression & Controls Polish

- [ ] **Pause Menu (`Esc`)** (`main.ts`, new UI modal)
  - Pause the 3D loop cleanly mid-match with quick access to Controls & Rules, Camera/Audio/Lighting toggles, Restart Match, and Return to Setup.
- [ ] **Goa Gully Cup (Mini-Tournament Mode)** (`SetupScreen.ts`, `GameState.ts`)
  - Add a 3-match series / knockout tournament option alongside Quick Match, culminating in a Floodlit Night Final.
- [ ] **Persistent Career Stats (`localStorage`)** (`GameState.ts`)
  - Save wins/losses, highest team totals, top run-scorers, and best bowling figures across browser sessions.
- [ ] **Mobile & Touch Controls** (`BottomControlsHUD.ts`, `main.ts`)
  - Add ergonomic on-screen touch controls (virtual D-pad / aim pad + Swing / Loft / Block / Bowl buttons) for mobile browser play.
