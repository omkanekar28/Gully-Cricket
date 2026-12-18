# Version 2.1.0: Cricket 07 Play & Feel

**Status:** In Development  
**Base:** Branched from `src/2.0.0/`  
**Goal:** Evolve Office Gully Cricket to play and feel like **EA Sports Cricket 07** in the browser, while preserving the Boca De Vaca street-cricket arena, roster, and house rules.

---

## 🎯 Focus Areas

1. **Batting Timing, Footwork & Shot Wheel**: Length-aware timing windows, visible timing feedback (`Early` / `Ideal` / `Late`), `Shift` loft modifier, Leave action, and bat edge/splice physics.
2. **Bowling Cursor & Variations**: Color-coded length zone pitch marker, two-stage pace & accuracy meter with speed gun (`km/h`), expanded underarm delivery arsenal, and end-of-over bowler selection.
3. **Dynamic Fielding & Broadcast Camera**: Active fielder chasing/diving stops, live field preset switcher + mini radar, ball-tracking follow cam on hit, and slow-motion wicket/car-hit highlights.
4. **TV Broadcast Scorecards & Modes**: Full innings-break & post-match scorecards, lower-third CRR/RRR strip, Wagon Wheel & Pitch Map, `Esc` pause menu, Goa Gully Cup mode, and `localStorage` career stats.

---

## 📋 Task Checklist

See the living task list in [PLAN.md](PLAN.md).

---

## 🛠️ Commands

- **Develop (`2.1.0`):** `npm run dev` (from repo root) or `npm --prefix src/2.1.0 run dev`
- **Build single-file bundle:** `npm run build` (outputs `src/2.1.0/dist/index.html` and copies to `dist/index.html`)
