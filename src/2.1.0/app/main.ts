import * as THREE from 'three';
import { World } from './scene/World';
import { StumpsManager } from './entities/Stumps';
import { Ball } from './physics/Ball';
import { updateBallTrajectory } from './physics/Trajectory';
import { Human } from './entities/Human';
import {
  setAnimationContext,
  setBatterStancePose,
  triggerReaction,
  updateActiveReactions,
  cleanupAllReactions,
} from './entities/AnimationSystem';
import { FieldersManager } from './gameplay/FieldersManager';
import { PitchMarkerManager, BowlType } from './gameplay/PitchMarker';
import { BowlingMeter } from './gameplay/BowlingMeter';
import { BowlingEngine } from './gameplay/BowlingEngine';
import { BattingEngine } from './gameplay/BattingEngine';
import { RulesEngine, RuleOutcome } from './gameplay/RulesEngine';
import { GameState } from './core/GameState';
import { BroadcastToastManager, DeadBallAlertUI } from './ui/BroadcastToast';
import { TvScoreboardHUD } from './ui/TvScoreboardHUD';
import { BottomControlsHUD } from './ui/BottomControlsHUD';
import { DraftScreen } from './ui/DraftScreen';
import { SetupScreen } from './ui/SetupScreen';
import { TitleScreen } from './ui/TitleScreen';
import { COURT, getPlayerByName, PLAYERS } from './data';
import { ShotDirection } from './gameplay/BatContact';
import { SoundManager } from './audio/SoundManager';

console.log('🏏 Gully Cricket 2.1.0 Engine Initializing...');

const app = document.getElementById('app') || document.body;

// 1. Initialize Procedural Web Audio Engine
const soundManager = new SoundManager();

// 2. Initialize 3D World (Boca De Vaca Arena, Lights, Cameras, Vehicles, Audience)
const world = new World(app);

// 3. Initialize Stumps & Crease Markings
const stumps = new StumpsManager(world.scene);

// 4. Initialize Red Leather Cricket Ball
const ball = new Ball(world.scene);

// 5. Initialize Batsman & Bowler Skeletal Rig Figures
const batterFigure = new Human({
  scene: world.scene,
  scale: 0.95,
  hasBat: true,
});

const bowlerFigure = new Human({
  scene: world.scene,
  scale: 0.95,
  hasBat: false,
});

// Set context for animation celebrations & reactions
setAnimationContext({
  batter: batterFigure,
  bowler: bowlerFigure,
  scene: world.scene,
});

// 6. Initialize Fielders Manager (6 fielders with presets)
const fielders = new FieldersManager(world.scene);

// 7. Pitch Aiming Marker & Bowling Meter
const pitchMarker = new PitchMarkerManager(world.scene);
const bowlingMeter = new BowlingMeter();

// 8. Rules Engine & Game State Machine
const rulesEngine = new RulesEngine();
const gameState = new GameState();

// 9. Visual Broadcast Toasts, Dead Ball Alert & TV Scoreboard HUD
const toast = new BroadcastToastManager();
const deadBallUI = new DeadBallAlertUI();

const titleScreen = new TitleScreen({
  onStart: () => {
    soundManager.init();
    soundManager.playClick();
    setupScreen.open();
  },
  onToggleNight: () => {
    const isNight = world.toggleNightMode();
    titleScreen.updateNightButton(isNight);
    toast.show(
      isNight ? '🌙 NIGHT MATCH (FLOODLIGHTS)' : '☀️ DAY MATCH (SUNLIGHT)',
      isNight ? 'Boca De Vaca under 4 halogen floodlights & starry sky!' : 'Bright Goan tropical sunshine & blue skies!',
      1500
    );
    soundManager.playClick();
  },
});

const setupScreen = new SetupScreen({
  onProceedToDraft: (settings) => {
    soundManager.init();
    soundManager.playClick();
    if (settings.isNightMode !== undefined) {
      world.setNightMode(settings.isNightMode);
      titleScreen.updateNightButton(settings.isNightMode);
    }
    draftScreen.openWithSettings({
      overs: settings.overs,
      teamSize: settings.teamSize,
      userToss: settings.toss,
      trialBallEnabled: settings.trialBallEnabled,
      difficulty: settings.difficulty,
      isNightMode: settings.isNightMode,
    });
  },
});

const draftScreen = new DraftScreen({
  onToast: (title, desc, duration) => toast.show(title, desc, duration),
  onLockIn: () => {
    soundManager.playDraftLock();
  },
  onStartMatch: (settings) => {
    soundManager.playClick();
    if (settings.isNightMode !== undefined) {
      world.setNightMode(settings.isNightMode);
      titleScreen.updateNightButton(settings.isNightMode);
    }
    gameState.startDraftedMatch(
      settings.teamA,
      settings.teamB,
      settings.overs,
      settings.userToss === 'bat',
      settings.trialBallEnabled ?? true,
      settings.difficulty ?? 'medium'
    );
    hud.setVisible(true);
    bottomHud.setVisible(true);
    syncMatchLineup();
    prepareNextDelivery();
    toast.show(
      '⚔️ MATCH STARTED!',
      `${settings.teamA[0].name}'s XI vs ${settings.teamB[0].name}'s XI • ${settings.overs} Overs Match!`,
      3000
    );
  },
  onClose: () => {
    soundManager.playClick();
    setupScreen.open();
  },
});

const hud = new TvScoreboardHUD({
  onToggleCamera: () => {
    world.cameraCtrl.cycleMode();
    soundManager.playClick();
    updateHudUI();
  },
  onToggleVehicles: () => {
    world.vehicles.toggleVisible();
    soundManager.playClick();
    updateHudUI();
  },
  onToggleCrowd: () => {
    world.audience.toggleVisible();
    soundManager.playClick();
    updateHudUI();
  },
  onToggleSound: () => {
    const muted = soundManager.toggleMute();
    updateHudUI();
    toast.show(
      muted ? '🔇 AUDIO MUTED' : '🔊 AUDIO ON',
      muted ? 'Press [M] to unmute audio' : 'Web Audio synthesis active',
      1200
    );
  },
  onToggleNight: () => {
    const isNight = world.toggleNightMode();
    titleScreen.updateNightButton(isNight);
    soundManager.playClick();
    updateHudUI();
    toast.show(
      isNight ? '🌙 NIGHT MATCH (FLOODLIGHTS)' : '☀️ DAY MATCH (SUNLIGHT)',
      isNight ? 'Boca De Vaca under 4 halogen floodlights & starry sky!' : 'Bright Goan tropical sunshine & blue skies!',
      1500
    );
  },
  onOpenDraft: () => {
    soundManager.playClick();
    setupScreen.open();
  },
});

function updateHudUI() {
  hud.update(gameState, world, soundManager.muted);
}

// 10. Bowling & Batting Engines
const bowlingEngine = new BowlingEngine(bowlerFigure, ball, pitchMarker, bowlingMeter, {
  onToast: (title, desc, duration) => toast.show(title, desc, duration),
  onDeliveryLaunched: () => {
    isBallInFlight = true;
    pitchMarker.setVisible(true);
    soundManager.playBowlingRelease();
    updateHudUI();
  },
});

const battingEngine = new BattingEngine(batterFigure, ball, {
  onToast: (title, desc, duration) => toast.show(title, desc, duration),
  onContact: (shotDir, _isPopUp, power) => {
    pitchMarker.setVisible(false);
    if (shotDir === 'safe_recovery') {
      soundManager.playDefensiveTap();
    } else {
      soundManager.playBatCrack(power, power >= 65);
    }
  },
  onDeadBallOpportunity: () => {
    soundManager.playDeadBallAlert();
    if (gameState.battingTeam.isUser) {
      rulesEngine.startDeadBallWindow(
        (sec) => deadBallUI.show(sec),
        () => deadBallUI.hide()
      );
    }
  },
});

// Initialize showcase figures on pitch so the title screen cinematic features real styled office players
const showcaseBatter = getPlayerByName('Om') || PLAYERS[6];
const showcaseBowler = getPlayerByName('Darren') || PLAYERS[1];
batterFigure.applyProfile(showcaseBatter);
bowlerFigure.applyProfile(showcaseBowler);
battingEngine.resetBatterPosition();
bowlerFigure.place(0.15, COURT.stumpsBowlZ - 0.4, 0);
setBatterStancePose(batterFigure.p, batterFigure.hand);

const showcaseFielders = ['Amrit', 'Maverick', 'Melroy', 'Neeraj', 'Nihal', 'Prasad'];
showcaseFielders.forEach((name, idx) => {
  const p = getPlayerByName(name);
  if (p && fielders.fielders[idx]) {
    fielders.fielders[idx].applyProfile(p);
  }
});

// 10. Bottom Interactive Controls HUD (Directional Shots, Power, Bowling Delivery)
const bottomHud = new BottomControlsHUD({
  onSelectShot: (dir) => {
    battingEngine.currentShotDir = dir;
    if (dir === 'safe_recovery') {
      battingEngine.toggleDefensiveStance();
      toast.show('🛡️ DEFENSIVE STANCE', 'Holding defensive block (-25% Fatigue)', 900);
      return;
    }
    const shotNames: Record<ShotDirection, string> = {
      straight_drive: 'STRAIGHT DRIVE',
      diagonal_off: 'COVER DRIVE (OFF)',
      diagonal_leg: 'ON-DRIVE (LEG)',
      side_touch_off: 'OFF-SIDE CUT',
      side_touch_leg: 'LEG-SIDE FLICK',
      safe_recovery: 'DEFENSIVE BLOCK',
    };
    toast.show(`🎯 READY: ${shotNames[dir]}`, 'Press [Space] to swing!', 800);
  },
  onSelectBowlType: (type) => {
    bowlingEngine.setBowlType(type);
    const names: Record<BowlType, string> = {
      flat: '⚡ FLAT SKID',
      lofted: '🎈 FLOATER',
      legspin: '🌀 LEG SPIN (Breaks Right)',
      offspin: '🌪️ OFF SPIN (Breaks Left)',
    };
    toast.show(`🎯 BOWL TYPE: ${names[type]}`, 'Aim with Arrows/WASD • Press [Space] to Bowl!', 900);
  },
  onUpdatePower: (power) => {
    battingEngine.selectedShotPower = power;
  },
  onBowlAction: () => {
    bowlingEngine.handleUserAction(gameState.currentBowler, gameState.liveBowlingStats);
  },
});

deadBallUI.onCallDead = () => {
  handleCallDeadBall();
};

function handleCallDeadBall() {
  if (!rulesEngine.deadBallWindowActive) return;
  rulesEngine.clearDeadBallWindow();
  deadBallUI.hide();
  toast.show('⚠️ DEAD-BALL CALLED!', 'Ball cancelled & re-bowled! (Batting privilege)', 1600);
  setTimeout(() => {
    prepareNextDelivery();
  }, 1600);
}

// 10. Delivery & Round State
let isBallInFlight = false;
let isOutcomeProcessing = false;
let prepCountdown = 0;
let prepTimer: any = null;

// Synchronize squads and figures to match state
function syncMatchLineup() {
  const currentBat = gameState.currentBatsman || gameState.battingTeam.squad[0];
  const currentBowl = gameState.currentBowler || gameState.bowlingTeam.squad[0];

  batterFigure.applyProfile(currentBat);
  bowlerFigure.applyProfile(currentBowl);

  fielders.setFieldingTeamSquad(gameState.bowlingTeam.squad, currentBowl.name);

  // Position batter and bowler
  battingEngine.resetBatterPosition();
  bowlerFigure.place(0.15, COURT.stumpsBowlZ - 0.4, 0);

  // Default camera based on who is batting
  if (gameState.battingTeam.isUser) {
    world.cameraCtrl.setMode('bat');
  } else {
    world.cameraCtrl.setMode('bowl');
  }

  bottomHud.setMode(gameState.battingTeam.isUser);
  if (gameState.battingTeam.isUser) {
    bottomHud.setSelectedShot(battingEngine.currentShotDir);
  } else {
    bottomHud.setSelectedBowlType(bowlingEngine.selectedBowlType);
  }
  updateHudUI();
}

syncMatchLineup();

// Prepare delivery cycle
function prepareNextDelivery() {
  if (titleScreen.isActive || setupScreen.isActive || draftScreen.isActive) return;

  isBallInFlight = false;
  isOutcomeProcessing = false;
  ball.reset();
  bowlingEngine.reset();
  stumps.resetStumps();
  cleanupAllReactions();
  deadBallUI.hide();

  // Show pitch marker only if user is bowling (to aim); hide when batting until bowler bowls
  pitchMarker.setVisible(!gameState.battingTeam.isUser);
  battingEngine.resetBatterPosition();
  setBatterStancePose(batterFigure.p, batterFigure.hand);

  updateHudUI();

  bottomHud.setMode(gameState.battingTeam.isUser);
  if (gameState.battingTeam.isUser) {
    bottomHud.setSelectedShot(battingEngine.currentShotDir);
  } else {
    bottomHud.setSelectedBowlType(bowlingEngine.selectedBowlType);
  }

  // If user is batting, CPU bowls after a short prep countdown
  if (gameState.battingTeam.isUser) {
    startBattingPrepCountdown();
  } else {
    toast.show('YOUR TURN TO BOWL!', 'Aim drop marker with [WASD] & press [Space] to bowl!', 1500);
  }
}

function startBattingPrepCountdown() {
  if (prepTimer) clearInterval(prepTimer);
  prepCountdown = 5;
  toast.show('⚡ GET READY!', `Bowler approaching in ${prepCountdown}s (Press Space to bowl now)`, 1000);

  prepTimer = setInterval(() => {
    prepCountdown--;
    if (prepCountdown > 0) {
      toast.show('⚡ GET READY!', `Bowler approaching in ${prepCountdown}s (Press Space to bowl now)`, 900);
    } else {
      clearInterval(prepTimer);
      prepTimer = null;
      prepCountdown = 0;
      bowlingEngine.triggerCPUDelivery(
        gameState.currentBowler,
        gameState.liveBowlingStats,
        gameState.difficulty,
        gameState.currentBatsman
      );
    }
  }, 1000);
}

function skipBattingPrep() {
  if (prepTimer) {
    clearInterval(prepTimer);
    prepTimer = null;
  }
  prepCountdown = 0;
  toast.show('⚡ BOWLER RUNNING IN!', 'Watch the release!', 900);
  bowlingEngine.triggerCPUDelivery(
    gameState.currentBowler,
    gameState.liveBowlingStats,
    gameState.difficulty,
    gameState.currentBatsman
  );
}

// 11. Handle Match Outcomes (Runs, Wicket, Extras, Dots)
function processOutcome(outcome: RuleOutcome) {
  if (isOutcomeProcessing) return;
  isOutcomeProcessing = true;
  ball.live = false;
  pitchMarker.setVisible(false);

  const batting = gameState.battingTeam;
  let delay = outcome.delayMs ?? 1600;

  if (outcome.carAlarm) {
    world.vehicles.triggerAlarm(outcome.carAlarm);
    world.audience.triggerEmote('car_hit');
    soundManager.playCarAlarm();
  }

  // Gully Rule: Trial Ball on first ball of innings
  if (gameState.isTrialBallActive) {
    gameState.trialBallEnabled = false;
    toast.show('🏏 TRIAL BALL COMPLETE!', 'Warm-up ball done! Official match starts on next ball!', 2800);
    updateHudUI();
    setTimeout(prepareNextDelivery, delay);
    return;
  }

  if (outcome.type === 'WIDE' || outcome.type === 'NO_BALL') {
    gameState.recordExtra(outcome.type);
    toast.show(outcome.title, outcome.desc, 1500);
  } else if (outcome.type === 'BOWLED') {
    gameState.recordWicket('BOWLED');
    stumps.rattleStumps();
    soundManager.playStumpsRattle();
    soundManager.playWicketReaction();
    triggerReaction(Math.random() < 0.35 ? 'batsman_bat_break' : 'fielder_celebrate');
    world.audience.triggerEmote(Math.random() < 0.5 ? 'fight' : 'tantrum');
    toast.show(outcome.title, outcome.desc, 2000);
    delay = 2400;
  } else if (outcome.type === 'CAUGHT_OUT' || outcome.type === 'DIRECT_WALL_OUT' || outcome.type === 'OVER_WALL_OUT') {
    gameState.recordWicket(outcome.type);
    soundManager.playWicketReaction();
    triggerReaction('fielder_celebrate');
    if (outcome.type === 'OVER_WALL_OUT') {
      world.audience.triggerEmote('car_hit');
    } else {
      world.audience.triggerEmote(Math.random() < 0.5 ? 'fight' : 'tantrum');
    }
    toast.show(outcome.title, outcome.desc, 2200);
    delay = 2400;
  } else if (outcome.type === 'FOUR_RUNS') {
    gameState.recordRuns(4);
    soundManager.playCrowdCheer();
    world.audience.triggerEmote('celebrate');
    if (Math.random() < 0.3) {
      triggerReaction('batsman_dance');
      toast.show('🕺 BHANGRA CELEBRATION!', '4 RUNS! Batsman breaks into victory dance!', 2200);
      delay = 2400;
    } else {
      toast.show(outcome.title, outcome.desc, 1500);
    }
  } else if (outcome.type === 'TWO_RUNS') {
    gameState.recordRuns(2);
    toast.show(outcome.title, outcome.desc, 1400);
  } else if (outcome.type === 'ONE_RUN') {
    gameState.recordRuns(1);
    toast.show(outcome.title, outcome.desc, 1400);
  } else if (outcome.type === 'DOT') {
    gameState.recordDot();
    toast.show(outcome.title, outcome.desc, 1200);
  }

  updateHudUI();

  // Check target chased (2nd innings)
  if (gameState.checkTargetChased()) {
    setTimeout(finishMatch, 1200);
    return;
  }

  // Check all out
  if (gameState.checkAllOut()) {
    setTimeout(handleInningsBreak, delay);
    return;
  }

  // Check next batter after wicket
  if (outcome.isOut) {
    const nextBatter = gameState.advanceToNextBatter();
    if (nextBatter) {
      setTimeout(() => {
        batterFigure.applyProfile(nextBatter);
        toast.show('NEW BATSMAN', `${nextBatter.name} strides out to the crease!`, 1500);
      }, delay - 600);
    }
  }

  // Check over completion
  if (!outcome.rebowl && gameState.checkOverComplete()) {
    if (gameState.checkInningsComplete()) {
      setTimeout(handleInningsBreak, delay);
      return;
    } else {
      setTimeout(() => {
        toast.show('OVER COMPLETED', 'End of over! Next bowler coming on.', 1600);
        // Switch bowler to next in squad
        const currentIdx = gameState.bowlingTeam.squad.findIndex((p) => p.name === gameState.currentBowler?.name);
        const nextBowler = gameState.bowlingTeam.squad[(currentIdx + 1) % gameState.bowlingTeam.squad.length];
        gameState.currentBowler = nextBowler;
        bowlerFigure.applyProfile(nextBowler);
        prepareNextDelivery();
      }, delay);
      return;
    }
  }

  setTimeout(() => {
    prepareNextDelivery();
  }, delay);
}

function handleInningsBreak() {
  if (gameState.currentInnings === 1) {
    gameState.advanceToNextInnings();
    toast.show(
      'INNINGS BREAK! 🏏',
      `Target: ${gameState.targetScore} runs from ${gameState.overs} overs!`,
      3000
    );
    syncMatchLineup();
    setTimeout(prepareNextDelivery, 3000);
  } else {
    finishMatch();
  }
}

function finishMatch() {
  const summary = gameState.getSummary();
  soundManager.playCrowdCheer(4.0);
  toast.show(summary.title, `${summary.desc} • Press [R] to Draft New Squads!`, 6000);
  world.audience.triggerEmote('celebrate', 4.5);
  updateHudUI();
}

// 13. Comprehensive Keyboard Controls
window.addEventListener('keydown', (e) => {
  soundManager.init();
  if (titleScreen.isActive || setupScreen.isActive || draftScreen.isActive) return;

  battingEngine.keysHeld[e.code] = true;
  battingEngine.keysHeld[e.key.toLowerCase()] = true;

  // Sound / Mute Toggle [M]
  if (e.key === 'm' || e.key === 'M') {
    e.preventDefault();
    const muted = soundManager.toggleMute();
    updateHudUI();
    toast.show(
      muted ? '🔇 AUDIO MUTED' : '🔊 AUDIO ON',
      muted ? 'Press [M] to unmute audio' : 'Web Audio synthesis active',
      1200
    );
    return;
  }

  // 1. Setup / Roster Draft Hotkey [R]
  if (e.key === 'r' || e.key === 'R') {
    soundManager.playClick();
    setupScreen.open();
    return;
  }

  // 2. Camera Toggle
  if (e.key === 'c' || e.key === 'C') {
    world.cameraCtrl.cycleMode();
    soundManager.playClick();
    updateHudUI();
    return;
  }

  // 3. Vehicles Toggle
  if (e.key === 'v' || e.key === 'V') {
    world.vehicles.toggleVisible();
    soundManager.playClick();
    updateHudUI();
    return;
  }

  // 4. Audience Toggle
  if (e.key === 'b' || e.key === 'B') {
    const isVis = world.audience.toggleVisible();
    soundManager.playClick();
    updateHudUI();
    toast.show(
      isVis ? '👥 AUDIENCE: ON' : '👥 AUDIENCE: OFF',
      isVis ? 'Rock crowd is watching from the side!' : 'Audience hidden',
      1200
    );
    return;
  }

  // 5. Night Mode Toggle [N]
  if (e.key === 'n' || e.key === 'N') {
    const isNight = world.toggleNightMode();
    titleScreen.updateNightButton(isNight);
    soundManager.playClick();
    updateHudUI();
    toast.show(
      isNight ? '🌙 NIGHT MATCH (FLOODLIGHTS)' : '☀️ DAY MATCH (SUNLIGHT)',
      isNight ? 'Boca De Vaca under 4 halogen floodlights & starry sky!' : 'Bright Goan tropical sunshine & blue skies!',
      1500
    );
    return;
  }

  // 5. Dead Ball Hotkey [D]
  if (rulesEngine.deadBallWindowActive && (e.key === 'd' || e.key === 'D')) {
    e.preventDefault();
    handleCallDeadBall();
    return;
  }

  // 5. User Batting Controls
  if (gameState.battingTeam.isUser) {
    // Space or Enter: Skip prep OR trigger swing
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (prepCountdown > 0) {
        skipBattingPrep();
      } else {
        battingEngine.triggerSwing(
          battingEngine.currentShotDir,
          battingEngine.selectedShotPower,
          gameState.currentBatsman,
          gameState.liveBattingStats
        );
      }
      return;
    }

    // Directional Arrow Keys (Aim / Directional Shots)
    const isArrow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code);
    if (isArrow) {
      e.preventDefault();
      let up = e.code === 'ArrowUp' || battingEngine.keysHeld['ArrowUp'];
      let down = e.code === 'ArrowDown' || battingEngine.keysHeld['ArrowDown'];
      let left = e.code === 'ArrowLeft' || battingEngine.keysHeld['ArrowLeft'];
      let right = e.code === 'ArrowRight' || battingEngine.keysHeld['ArrowRight'];

      // In Bowl Cam (camera looking along +Z towards batsman, facing opposite to Bat Cam):
      // - Down Arrow hits towards screen-bottom (the 4-run front wall straight drive)
      // - Up Arrow holds defensive block at the stumps
      // - Left/Right are reversed so Left Arrow hits to screen-left and Right Arrow to screen-right
      if (world.cameraCtrl.currentMode === 'bowl') {
        const tempLR = left;
        left = right;
        right = tempLR;

        const tempUD = up;
        up = down;
        down = tempUD;
      }

      let chosenShot: ShotDirection = 'straight_drive';
      if (down) {
        chosenShot = 'safe_recovery';
        battingEngine.toggleDefensiveStance();
        bottomHud.setSelectedShot('safe_recovery');
        toast.show('🛡️ DEFENSIVE STANCE', 'Holding defensive block', 900);
        return;
      } else if (up && left) {
        chosenShot = 'diagonal_off';
      } else if (up && right) {
        chosenShot = 'diagonal_leg';
      } else if (up) {
        chosenShot = 'straight_drive';
      } else if (left) {
        chosenShot = 'side_touch_off';
      } else if (right) {
        chosenShot = 'side_touch_leg';
      }

      bottomHud.setSelectedShot(chosenShot);
      battingEngine.currentShotDir = chosenShot;

      const shotNames: Record<ShotDirection, string> = {
        straight_drive: 'STRAIGHT DRIVE',
        diagonal_off: 'COVER DRIVE (OFF)',
        diagonal_leg: 'ON-DRIVE (LEG)',
        side_touch_off: 'OFF-SIDE CUT',
        side_touch_leg: 'LEG-SIDE FLICK',
        safe_recovery: 'DEFENSIVE BLOCK',
      };

      toast.show(`🎯 READY: ${shotNames[chosenShot]}`, 'Press [Space] to swing!', 800);
      return;
    }

    // Toggle Defensive Stance: Dedicated [F] key or [6]
    if (e.key === 'f' || e.key === 'F' || e.key === '6') {
      e.preventDefault();
      battingEngine.toggleDefensiveStance();
      bottomHud.setSelectedShot('safe_recovery');
      toast.show(
        battingEngine.isDefending ? '🛡️ DEFENSIVE STANCE' : '🏏 ATTACKING STANCE',
        battingEngine.isDefending ? 'Bat presented dead in line (-25% Fatigue)' : 'Ready to drive',
        900
      );
      return;
    }

    // Directional Aim Hotkeys (1 to 5)
    const shotMap: Record<string, ShotDirection> = {
      '1': 'straight_drive',
      '2': 'diagonal_off',
      '3': 'diagonal_leg',
      '4': 'side_touch_off',
      '5': 'side_touch_leg',
    };
    if (shotMap[e.key]) {
      e.preventDefault();
      const chosen = shotMap[e.key];
      bottomHud.setSelectedShot(chosen);
      battingEngine.currentShotDir = chosen;
      const shotNames: Record<ShotDirection, string> = {
        straight_drive: 'STRAIGHT DRIVE',
        diagonal_off: 'COVER DRIVE (OFF)',
        diagonal_leg: 'ON-DRIVE (LEG)',
        side_touch_off: 'OFF-SIDE CUT',
        side_touch_leg: 'LEG-SIDE FLICK',
        safe_recovery: 'DEFENSIVE BLOCK',
      };
      toast.show(`🎯 READY: ${shotNames[chosen]}`, 'Press [Space] to swing!', 800);
      return;
    }

    // Power Swing with Shift (100% Power)
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      battingEngine.selectedShotPower = 100;
      bottomHud.setPower(100);
      battingEngine.triggerSwing(
        battingEngine.currentShotDir,
        100,
        gameState.currentBatsman,
        gameState.liveBattingStats
      );
      toast.show('⚡ MAX POWER SHOT (100%)', 'Lofted boundary drive!', 900);
      return;
    }
  } else {
    // 6. User Bowling Controls (Delivery Type Selection 1-4)
    const bowlMap: Record<string, BowlType> = {
      '1': 'flat',
      '2': 'lofted',
      '3': 'legspin',
      '4': 'offspin',
      'Digit1': 'flat',
      'Digit2': 'lofted',
      'Digit3': 'legspin',
      'Digit4': 'offspin',
      'Numpad1': 'flat',
      'Numpad2': 'lofted',
      'Numpad3': 'legspin',
      'Numpad4': 'offspin',
    };
    const chosenBowl = bowlMap[e.key] || bowlMap[e.code];
    if (chosenBowl) {
      e.preventDefault();
      bowlingEngine.setBowlType(chosenBowl);
      bottomHud.setSelectedBowlType(chosenBowl);
      const names: Record<BowlType, string> = {
        flat: '⚡ FLAT SKID',
        lofted: '🎈 FLOATER',
        legspin: '🌀 LEG SPIN (Breaks Right)',
        offspin: '🌪️ OFF SPIN (Breaks Left)',
      };
      toast.show(`🎯 BOWL TYPE: ${names[chosenBowl]}`, 'Aim with Arrows/WASD • Press [Space] to Bowl!', 900);
      return;
    }

    // Space / Enter for Runup & Timing Lock
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      bowlingEngine.handleUserAction(gameState.currentBowler, gameState.liveBowlingStats);
      return;
    }

    // Aim Adjustments with WASD / Arrows (Camera perspective corrected)
    // In Bowl Cam (looking down +Z toward batsman): Screen-Left is +X, Screen-Right is -X, Screen-Up is +Z, Screen-Down is -Z
    const aim = pitchMarker.getAimPosition();
    const isBatCam = world.cameraCtrl.currentMode === 'bat';
    const signX = isBatCam ? -1 : 1;
    const signZ = isBatCam ? -1 : 1;

    if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
      e.preventDefault();
      pitchMarker.setAim(aim.x + 0.12 * signX, aim.z);
    }
    if (e.key === 'ArrowRight' || e.code === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      e.preventDefault();
      pitchMarker.setAim(aim.x - 0.12 * signX, aim.z);
    }
    if (e.key === 'ArrowUp' || e.code === 'ArrowUp' || e.key.toLowerCase() === 'w') {
      e.preventDefault();
      pitchMarker.setAim(aim.x, aim.z + 0.25 * signZ);
    }
    if (e.key === 'ArrowDown' || e.code === 'ArrowDown' || e.key.toLowerCase() === 's') {
      e.preventDefault();
      pitchMarker.setAim(aim.x, aim.z - 0.25 * signZ);
    }
  }

  // Celebrations
  if (e.key === 'b' || e.key === 'B') {
    triggerReaction('batsman_dance');
  }
});

window.addEventListener('keyup', (e) => {
  battingEngine.keysHeld[e.code] = false;
  battingEngine.keysHeld[e.key.toLowerCase()] = false;
});

// Pointer / Click Controls (Click to skip prep or swing)
window.addEventListener('pointerdown', (e) => {
  soundManager.init();
  if (
    (e.target as HTMLElement)?.closest('#gully-tv-hud') ||
    (e.target as HTMLElement)?.closest('#dead-ball-alert-ui') ||
    (e.target as HTMLElement)?.closest('#gully-bottom-hud') ||
    (e.target as HTMLElement)?.closest('#gully-toast') ||
    (e.target as HTMLElement)?.closest('#screen-draft')
  ) return;

  if (gameState.battingTeam.isUser) {
    if (prepCountdown > 0) {
      skipBattingPrep();
    } else {
      battingEngine.triggerSwing(
        battingEngine.currentShotDir,
        battingEngine.selectedShotPower,
        gameState.currentBatsman,
        gameState.liveBattingStats
      );
    }
  } else {
    bowlingEngine.handleUserAction(gameState.currentBowler, gameState.liveBowlingStats);
  }
});

// 14. Main 60FPS Game Loop
let lastTime = performance.now();

function animate() {
  requestAnimationFrame(animate);

  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  // 1. Update Bowling Meter Needle & Interactive HUD
  bowlingMeter.update(dt);
  if (!gameState.battingTeam.isUser) {
    bottomHud.updateBowlingMeterUI(
      bowlingMeter,
      bowlingEngine.state,
      gameState.currentBowler?.bowl || 6,
      gameState.liveBowlingStats.fatigue,
      bowlingEngine.selectedBowlType
    );
  }

  // 2. Update Batting Footwork & Animations
  battingEngine.updateFootwork(dt, gameState.battingTeam.isUser, world.cameraCtrl.currentMode);
  battingEngine.update(dt);

  // 3. Update Ball Trajectory & Paver Bounces
  if (ball.live) {
    updateBallTrajectory(ball, dt, (speed) => {
      soundManager.playPaverBounce(speed);
    });

    // Hide pitch marker once the ball has bounced past the landing spot or contact is made
    if (ball.isHit || (ball.bounces > 0 && ball.pos.z > pitchMarker.getAimPosition().z + 0.3)) {
      pitchMarker.setVisible(false);
    }

    // Contracting Batting Timing Ring
    if (!ball.isHit) {
      pitchMarker.timingRing.position.set(batterFigure.root.position.x, 0.03, batterFigure.root.position.z);
      const progress = THREE.MathUtils.clamp(
        (ball.pos.z - COURT.stumpsBowlZ) / (COURT.stumpsBatZ - COURT.stumpsBowlZ),
        0,
        1
      );
      const ringScale = THREE.MathUtils.lerp(3.2, 1.0, progress);
      pitchMarker.timingRing.scale.set(ringScale, ringScale, ringScale);
      pitchMarker.timingRing.visible = true;

      // CPU Batting AI Reaction
      if (!gameState.battingTeam.isUser) {
        battingEngine.updateCPUBatting(
          dt,
          gameState.currentBatsman,
          gameState.liveBattingStats,
          gameState.difficulty
        );
      }

      // Check Defensive Block Contact
      if (battingEngine.isDefending) {
        battingEngine.checkDefensiveBlockCollision(gameState.currentBatsman, gameState.liveBattingStats);
      }

      // Pre-hit Gully Rules (Wide, No-Ball, Clean Bowled, Dot)
      const preHitOutcome = rulesEngine.evaluatePreHit(ball);
      if (preHitOutcome.type !== 'NONE') {
        processOutcome(preHitOutcome);
      }
    } else {
      pitchMarker.timingRing.visible = false;

      // Post-hit Gully Rules (Wall Collisions, Catches, Gap Singles)
      const postHitOutcome = rulesEngine.evaluatePostHit(ball, fielders, bowlerFigure);
      if (postHitOutcome.type !== 'NONE') {
        processOutcome(postHitOutcome);
      }
    }
  } else {
    pitchMarker.timingRing.visible = false;
  }

  // 4. Update Skeletal Figures & Fielders
  batterFigure.update(dt);
  bowlerFigure.update(dt);
  fielders.update(dt);

  // 5. Update Active Celebrations & Emotes
  updateActiveReactions(dt);

  // 6. Update 3D World (Cameras, palm sway, car alarms, audience)
  world.update(dt);
}

// Start game in Cinematic Stadium Showcase with Title Screen
world.cameraCtrl.setMode('cinematic');
titleScreen.open();
animate();
