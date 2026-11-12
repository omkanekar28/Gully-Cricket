import * as THREE from 'three';
import { Human, Pose, createPoseObj, JOINTS, JointName } from './Human';
import { COURT } from '../data/courtConfig';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

let batterFigure: any = null;
let bowlerFigure: any = null;
let worldScene: THREE.Scene | null = null;
let ballRef: any = null;
let currentCamMode = 'bat';
let isDefending = false;

export function setAnimationContext(ctx: {
  batter?: Human;
  bowler?: Human;
  scene?: THREE.Scene;
  ball?: any;
}) {
  if (ctx.batter) setActiveBatter(ctx.batter);
  if (ctx.bowler) bowlerFigure = ctx.bowler;
  if (ctx.scene) worldScene = ctx.scene;
  if (ctx.ball) ballRef = ctx.ball;
}

export function setActiveBatter(batter: Human) {
  batterFigure = batter;
  if (batterFigure) {
    (batterFigure as any).raw = createPoseObj();
    rightyStancePose((batterFigure as any).raw);
    setBatterStancePose(batterFigure.p, batterFigure.hand);
  }
}

export function setActiveBowler(bowler: Human) {
  bowlerFigure = bowler;
}

export function setCamModeForAnimation(mode: string) {
  currentCamMode = mode;
}

let toastHandler: ((title: string, desc: string, duration?: number) => void) | null = null;
export function setToastHandler(fn: (title: string, desc: string, duration?: number) => void) {
  toastHandler = fn;
}
function showBroadcastToast(title: string, desc: string, duration = 1500) {
  if (toastHandler) toastHandler(title, desc, duration);
}

const MIRROR_PAIRS = [['lSh','rSh'],['lEl','rEl'],['lHip','rHip'],['lKnee','rKnee']] as const;
function copyPoseForHand(dst: Pose, src: Pose, hand: string = 'right') {
  if (src.pelvisOffset) {
    if (hand === 'left') {
      dst.pelvisOffset = [src.pelvisOffset[0], src.pelvisOffset[1], -src.pelvisOffset[2]];
    } else {
      dst.pelvisOffset = [src.pelvisOffset[0], src.pelvisOffset[1], src.pelvisOffset[2]];
    }
  }
  if (hand !== 'left') {
    for (const n of JOINTS) { dst[n][0] = src[n][0]; dst[n][1] = src[n][1]; dst[n][2] = src[n][2]; }
    return;
  }
  for (const n of ['pelvis','spine','neck','head'] as const) {
    dst[n][0] = src[n][0]; dst[n][1] = -src[n][1]; dst[n][2] = -src[n][2];
  }
  for (const [a, b] of MIRROR_PAIRS) {
    dst[a as JointName][0] = src[b as JointName][0]; dst[a as JointName][1] = -src[b as JointName][1]; dst[a as JointName][2] = -src[b as JointName][2];
    dst[b as JointName][0] = src[a as JointName][0]; dst[b as JointName][1] = -src[a as JointName][1]; dst[b as JointName][2] = -src[a as JointName][2];
  }
}
// World-X direction of the OFF side (righty: +X, lefty: -X)
function offSign() { return batterFigure.hand === 'left' ? -1 : 1; }
// Batter stands on the LEG side of the stumps, side-on, bat toward the stumps
function batBaseX() { return (batterFigure.hand === 'left' ? 1 : -1) * COURT.batX; }
function batYaw()   { return batterFigure.hand === 'left' ? -Math.PI / 2 : Math.PI / 2; }
function getBatLineX() { return batterFigure.root.position.x + (batterFigure.hand === 'left' ? -0.30 : 0.30); }
function sideLabel(worldVx) { return Math.sign(worldVx) === offSign() ? 'OFF' : 'LEG'; }
// World X sign a directional shot sends the ball (accounts for camera)
function shotWorldSign(dir) {
  const camX = (currentCamMode === 'bowl') ? -1 : 1;
  if (dir === 'side_touch_off' || dir === 'diagonal_off') return -camX;
  if (dir === 'side_touch_leg' || dir === 'diagonal_leg') return camX;
  return 0;
}
// Picks the off- or leg-side swing pose that matches where the ball actually goes
function poseKeyForShot(dir) {
  const sg = shotWorldSign(dir);
  if (sg === 0) return dir;
  const isOff = (sg === offSign());
  const touch = dir.startsWith('side_touch');
  return touch ? (isOff ? 'side_touch_off' : 'side_touch_leg')
               : (isOff ? 'diagonal_off'   : 'diagonal_leg');
}

function setBatterStancePose(p: Pose, hand: 'left' | 'right' = batterFigure ? batterFigure.hand : 'right') {
  const t = createPoseObj();
  rightyStancePose(t);
  copyPoseForHand(p, t, hand);
}
function rightyStancePose(p: Pose) {
  p.lHip[0] = -0.15; p.rHip[0] = -0.10;
  p.lKnee[0] = 0.35; p.rKnee[0] = 0.30;
  p.spine[0] = 0.22; p.spine[1] = -0.12;
  p.neck[0] = -0.15; p.neck[1] = 1.15; // Head turned naturally to face bowler!
  // Right-handed stance: bat held on same side as wicket (tapped right in front of stumps)
  p.rSh[0] = 0.05; p.rSh[1] = 0.0; p.rSh[2] = -0.12;
  p.rEl[0] = 0.22;
  p.lSh[0] = -0.15; p.lSh[1] = 0.0; p.lSh[2] = -0.75;
  p.lEl[0] = 0.35;
  p.pelvisOffset = [0, 0, 0];
}

function applyIdleBatTap(p: Pose, time: number, hand: 'left' | 'right' = 'right') {
  const raw = createPoseObj();
  rightyStancePose(raw);

  // 1.3-second rhythmic bat-tap cycle (classic Cricket 07 stance habit)
  const cycle = (time % 1.3) / 1.3;
  let tapLift = 0;
  if (cycle > 0.38 && cycle < 0.62) {
    const tapU = (cycle - 0.38) / 0.24;
    tapLift = Math.sin(tapU * Math.PI) * 0.12;
  }

  // Gentle weight shift and breathing
  const breathe = Math.sin(time * 2.4);
  raw.spine[0] += breathe * 0.02;
  raw.lKnee[0] += breathe * 0.03;
  raw.rKnee[0] -= breathe * 0.02;

  // Bat tap motion in hands
  raw.rSh[0] += tapLift;
  raw.rEl[0] += tapLift * 0.35;
  raw.lSh[0] += tapLift * 0.55;
  raw.lEl[0] += tapLift * 0.25;

  // Head tracking bowler
  raw.neck[0] += Math.sin(time * 1.6) * 0.02;

  copyPoseForHand(p, raw, hand);
}

function setBatterDefensivePose(p: Pose, hand: 'left' | 'right' = batterFigure ? batterFigure.hand : 'right') {
  const t = createPoseObj();
  rightyDefensivePose(t);
  copyPoseForHand(p, t, hand);
}
function rightyDefensivePose(p: Pose) {
  // Classic forward defensive block:
  // Front leg bent, weight forward, head right over ball, hands soft below eye line, bat pointed down
  p.lHip[0] = -0.42;
  p.rHip[0] = 0.15;
  p.lKnee[0] = 0.85; // Front knee bent forward into solid lunge
  p.rKnee[0] = 0.20; // Back knee braced
  p.spine[0] = 0.48; // Body leaning over the ball
  p.spine[1] = -0.15;
  p.neck[0] = 0.32; // Head focused down at the pitch
  p.neck[1] = 1.15;
  p.rSh[0] = -1.15; p.rSh[1] = 0.0; p.rSh[2] = -0.20; // Hands together pushing bat down
  p.rEl[0] = 0.35;
  p.lSh[0] = -0.95; p.lSh[1] = 0.0; p.lSh[2] = 0.25;  // High soft leading elbow
  p.lEl[0] = 0.65;
  p.pelvisOffset = [0.20, -0.09, 0];
}

// EA Sports Cricket 07 Animation Easing Curves
function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerpPose(dst: Pose, from: Pose, to: Pose, t: number) {
  for (const n of JOINTS) {
    dst[n][0] = lerp(from[n][0], to[n][0], t);
    dst[n][1] = lerp(from[n][1], to[n][1], t);
    dst[n][2] = lerp(from[n][2], to[n][2], t);
  }
  const fPo = from.pelvisOffset || [0, 0, 0];
  const tPo = to.pelvisOffset || [0, 0, 0];
  dst.pelvisOffset = [
    lerp(fPo[0], tPo[0], t),
    lerp(fPo[1], tPo[1], t),
    lerp(fPo[2], tPo[2], t),
  ];
}

/**
 * Authentic EA Sports Cricket 07 Batting Stroke Keyframing System:
 * 4 Distinct Phases:
 * Phase 1 (0.00 -> 0.22): High backlift & weight shift / stride preparation
 * Phase 2 (0.22 -> 0.44): Powerful downswing & textbook impact frame
 * Phase 3 (0.44 -> 0.74): Flowing follow-through flourish
 * Phase 4A (0.74 -> 0.86): THE POSE HOLD (Cricket 07 signature stroke hold)
 * Phase 4B (0.86 -> 1.00): Smooth, poised return to batting stance
 */
function applyDirectionalSwingPose(
  p: Pose,
  dir: string,
  isLofted: boolean,
  u: number,
  hand: 'left' | 'right' = 'right'
) {
  const raw = createPoseObj();
  const stanceP = createPoseObj();
  rightyStancePose(stanceP);

  const backliftP = createPoseObj();
  rightyStancePose(backliftP);

  const impactP = createPoseObj();
  rightyStancePose(impactP);

  const flourishP = createPoseObj();
  rightyStancePose(flourishP);

  if (dir === 'diagonal_off') {
    // ==========================================
    // 1. CLASSIC CRICKET 07 COVER DRIVE
    // ==========================================
    // Backlift: High bat cocked behind right ear, front foot lifts
    backliftP.rSh[0] = 1.38; backliftP.rSh[1] = 0.05; backliftP.rSh[2] = 0.28;
    backliftP.rEl[0] = 0.35;
    backliftP.lSh[0] = 1.12; backliftP.lSh[1] = 0.0;  backliftP.lSh[2] = 0.35;
    backliftP.lEl[0] = 1.05;
    backliftP.spine[0] = 0.28; backliftP.spine[1] = -0.25; backliftP.spine[2] = 0.0;
    backliftP.neck[0] = 0.05;  backliftP.neck[1] = 1.15;
    backliftP.lKnee[0] = 0.55; backliftP.lHip[0] = -0.35;
    backliftP.rKnee[0] = 0.25; backliftP.rHip[0] = -0.05;
    backliftP.pelvisOffset = [0.08, -0.04, 0.05];

    // Impact: Deep front foot cover lunge! High leading elbow pointing to extra cover
    impactP.rSh[0] = isLofted ? -1.85 : -1.50; impactP.rSh[1] = -0.25; impactP.rSh[2] = 0.45;
    impactP.rEl[0] = 0.15;
    impactP.lSh[0] = isLofted ? -1.65 : -1.35; impactP.lSh[1] = 0.0;   impactP.lSh[2] = 0.40;
    impactP.lEl[0] = 1.25; // High leading elbow!
    impactP.spine[0] = 0.38; impactP.spine[1] = -0.48; impactP.spine[2] = -0.12;
    impactP.neck[0] = 0.20;  impactP.neck[1] = 1.15;
    impactP.lKnee[0] = 0.92; impactP.lHip[0] = -0.48; // Deep front knee bend
    impactP.rKnee[0] = 0.20; impactP.rHip[0] = 0.15;
    impactP.pelvisOffset = [0.20, -0.09, 0.12];

    // Flourish: Iconic over-the-shoulder flourish with high elbow hold!
    flourishP.rSh[0] = isLofted ? -2.60 : -2.35; flourishP.rSh[1] = -0.40; flourishP.rSh[2] = 0.65;
    flourishP.rEl[0] = 0.70;
    flourishP.lSh[0] = isLofted ? -2.30 : -2.05; flourishP.lSh[1] = 0.0;   flourishP.lSh[2] = 0.60;
    flourishP.lEl[0] = 1.40; // Leading elbow stays high in the air
    flourishP.spine[0] = isLofted ? -0.25 : 0.05; flourishP.spine[1] = -0.55; flourishP.spine[2] = -0.08;
    flourishP.neck[0] = isLofted ? -0.40 : -0.10; flourishP.neck[1] = 1.15;
    flourishP.lKnee[0] = 0.75; flourishP.lHip[0] = -0.35;
    flourishP.rKnee[0] = 0.15; flourishP.rHip[0] = 0.30; // Back heel raised
    flourishP.pelvisOffset = [0.18, -0.07, 0.10];

  } else if (dir === 'straight_drive') {
    // ==========================================
    // 2. CLASSIC CRICKET 07 STRAIGHT DRIVE
    // ==========================================
    // Backlift: Plumb vertical backlift right above stumps
    backliftP.rSh[0] = 1.45; backliftP.rSh[1] = 0.0; backliftP.rSh[2] = -0.10;
    backliftP.rEl[0] = 0.25;
    backliftP.lSh[0] = 1.20; backliftP.lSh[1] = 0.0; backliftP.lSh[2] = 0.15;
    backliftP.lEl[0] = 1.10;
    backliftP.spine[0] = 0.32; backliftP.spine[1] = -0.12; backliftP.spine[2] = 0.0;
    backliftP.neck[0] = 0.15;  backliftP.neck[1] = 1.15;
    backliftP.lKnee[0] = 0.50; backliftP.lHip[0] = -0.35;
    backliftP.rKnee[0] = 0.25; backliftP.rHip[0] = -0.05;
    backliftP.pelvisOffset = [0.08, -0.04, 0.0];

    // Impact: Plumb vertical bat face, front elbow points straight at bowler
    impactP.rSh[0] = isLofted ? -1.95 : -1.65; impactP.rSh[1] = 0.0; impactP.rSh[2] = -0.05;
    impactP.rEl[0] = 0.05;
    impactP.lSh[0] = isLofted ? -1.80 : -1.50; impactP.lSh[1] = 0.0; impactP.lSh[2] = 0.15;
    impactP.lEl[0] = 1.30; // Elbow pointing like an arrow down the pitch
    impactP.spine[0] = 0.42; impactP.spine[1] = -0.10; impactP.spine[2] = 0.0;
    impactP.neck[0] = 0.25;  impactP.neck[1] = 1.15;
    impactP.lKnee[0] = 0.85; impactP.lHip[0] = -0.42;
    impactP.rKnee[0] = 0.22; impactP.rHip[0] = 0.12;
    impactP.pelvisOffset = [0.22, -0.09, 0.0];

    // Flourish: High vertical finish reaching for the sky
    flourishP.rSh[0] = isLofted ? -2.75 : -2.50; flourishP.rSh[1] = 0.0; flourishP.rSh[2] = -0.10;
    flourishP.rEl[0] = 0.45;
    flourishP.lSh[0] = isLofted ? -2.55 : -2.35; flourishP.lSh[1] = 0.0; flourishP.lSh[2] = 0.15;
    flourishP.lEl[0] = 1.15;
    flourishP.spine[0] = isLofted ? -0.30 : -0.05; flourishP.spine[1] = 0.05; flourishP.spine[2] = 0.0;
    flourishP.neck[0] = isLofted ? -0.45 : -0.15;  flourishP.neck[1] = 1.15;
    flourishP.lKnee[0] = 0.65; flourishP.lHip[0] = -0.30;
    flourishP.rKnee[0] = 0.20; flourishP.rHip[0] = 0.25;
    flourishP.pelvisOffset = [0.18, -0.06, 0.0];

  } else if (dir === 'diagonal_leg') {
    // ==========================================
    // 3. CLASSIC CRICKET 07 ON-DRIVE / FLICK
    // ==========================================
    // Backlift: Cocked towards slip/gully
    backliftP.rSh[0] = 1.40; backliftP.rSh[1] = 0.15; backliftP.rSh[2] = -0.25;
    backliftP.rEl[0] = 0.20;
    backliftP.lSh[0] = 1.15; backliftP.lSh[1] = 0.0;  backliftP.lSh[2] = 0.10;
    backliftP.lEl[0] = 0.90;
    backliftP.spine[0] = 0.25; backliftP.spine[1] = 0.05; backliftP.spine[2] = 0.0;
    backliftP.neck[0] = 0.05;  backliftP.neck[1] = 1.15;
    backliftP.lKnee[0] = 0.45; backliftP.lHip[0] = -0.30;
    backliftP.rKnee[0] = 0.25; backliftP.rHip[0] = -0.05;
    backliftP.pelvisOffset = [0.06, -0.03, -0.03];

    // Impact: Torso rotation into leg side, wrists rolling over handle
    impactP.rSh[0] = isLofted ? -1.90 : -1.60; impactP.rSh[1] = 0.25; impactP.rSh[2] = -0.55;
    impactP.rEl[0] = 0.25;
    impactP.lSh[0] = isLofted ? -1.70 : -1.45; impactP.lSh[1] = 0.15; impactP.lSh[2] = -0.30;
    impactP.lEl[0] = 0.85;
    impactP.spine[0] = 0.25; impactP.spine[1] = 0.45; impactP.spine[2] = 0.0;
    impactP.neck[0] = 0.10;  impactP.neck[1] = 1.05;
    impactP.lKnee[0] = 0.75; impactP.lHip[0] = -0.38;
    impactP.rKnee[0] = 0.35; impactP.rHip[0] = 0.20;
    impactP.pelvisOffset = [0.15, -0.07, -0.05];

    // Flourish: Flowing wrap across the chest towards the left hip
    flourishP.rSh[0] = isLofted ? -2.35 : -1.95; flourishP.rSh[1] = 0.35; flourishP.rSh[2] = -0.85;
    flourishP.rEl[0] = 0.65;
    flourishP.lSh[0] = isLofted ? -2.00 : -1.60; flourishP.lSh[1] = 0.20; flourishP.lSh[2] = -0.55;
    flourishP.lEl[0] = 0.95;
    flourishP.spine[0] = isLofted ? -0.20 : 0.05; flourishP.spine[1] = 0.65; flourishP.spine[2] = 0.0;
    flourishP.neck[0] = isLofted ? -0.35 : 0.0;   flourishP.neck[1] = 0.85;
    flourishP.lKnee[0] = 0.60; flourishP.lHip[0] = -0.25;
    flourishP.rKnee[0] = 0.30; flourishP.rHip[0] = 0.30;
    flourishP.pelvisOffset = [0.12, -0.05, -0.05];

  } else if (dir === 'side_touch_off') {
    // ==========================================
    // 4. CLASSIC CRICKET 07 BACK-FOOT SQUARE CUT
    // ==========================================
    // Backlift: Rocks back and across onto back foot! Horizontal bat high near ear
    backliftP.rSh[0] = 1.15; backliftP.rSh[1] = 0.15; backliftP.rSh[2] = 0.65;
    backliftP.rEl[0] = 0.85;
    backliftP.lSh[0] = 0.85; backliftP.lSh[1] = 0.0;  backliftP.lSh[2] = 0.45;
    backliftP.lEl[0] = 0.70;
    backliftP.spine[0] = 0.25; backliftP.spine[1] = -0.30; backliftP.spine[2] = 0.10;
    backliftP.neck[0] = 0.10;  backliftP.neck[1] = 1.15;
    backliftP.lKnee[0] = 0.20; backliftP.lHip[0] = 0.10;  // Front leg straightens
    backliftP.rKnee[0] = 0.65; backliftP.rHip[0] = -0.25; // Back leg bent
    backliftP.pelvisOffset = [-0.10, -0.04, 0.08];

    // Impact: Horizontal blade slashing through the line outside off
    impactP.rSh[0] = -0.70; impactP.rSh[1] = -0.20; impactP.rSh[2] = 0.95;
    impactP.rEl[0] = 0.85;
    impactP.lSh[0] = -0.60; impactP.lSh[1] = 0.0;   impactP.lSh[2] = 0.45;
    impactP.lEl[0] = 0.45;
    impactP.spine[0] = 0.28; impactP.spine[1] = -0.40; impactP.spine[2] = 0.12;
    impactP.neck[0] = 0.15;  impactP.neck[1] = 1.15;
    impactP.lKnee[0] = 0.18; impactP.lHip[0] = 0.12;
    impactP.rKnee[0] = 0.68; impactP.rHip[0] = -0.25;
    impactP.pelvisOffset = [-0.12, -0.05, 0.10];

    // Flourish: Full horizontal extension through point
    flourishP.rSh[0] = isLofted ? -1.75 : -1.45; flourishP.rSh[1] = -0.35; flourishP.rSh[2] = 0.85;
    flourishP.rEl[0] = 0.95;
    flourishP.lSh[0] = isLofted ? -1.50 : -1.20; flourishP.lSh[1] = 0.0;   flourishP.lSh[2] = 0.50;
    flourishP.lEl[0] = 0.65;
    flourishP.spine[0] = isLofted ? -0.15 : 0.15; flourishP.spine[1] = -0.48; flourishP.spine[2] = 0.10;
    flourishP.neck[0] = 0.0;   flourishP.neck[1] = 1.15;
    flourishP.lKnee[0] = 0.25; flourishP.lHip[0] = 0.05;
    flourishP.rKnee[0] = 0.60; flourishP.rHip[0] = -0.20;
    flourishP.pelvisOffset = [-0.10, -0.04, 0.08];

  } else if (dir === 'side_touch_leg') {
    // ==========================================
    // 5. CLASSIC CRICKET 07 LEG GLANCE / FLICK
    // ==========================================
    // Backlift: Balanced stance, bat lifted lightly in front of pads
    backliftP.rSh[0] = 0.85; backliftP.rSh[1] = 0.10; backliftP.rSh[2] = -0.25;
    backliftP.rEl[0] = 0.55;
    backliftP.lSh[0] = 0.65; backliftP.lSh[1] = 0.0;  backliftP.lSh[2] = 0.10;
    backliftP.lEl[0] = 0.60;
    backliftP.spine[0] = 0.18; backliftP.spine[1] = 0.10; backliftP.spine[2] = 0.0;
    backliftP.neck[0] = 0.05;  backliftP.neck[1] = 1.15;
    backliftP.lKnee[0] = 0.35; backliftP.lHip[0] = -0.15;
    backliftP.rKnee[0] = 0.30; backliftP.rHip[0] = -0.10;
    backliftP.pelvisOffset = [0.0, 0.0, 0.0];

    // Impact: Soft hands right off the pads, wrists turn bat face fine
    impactP.rSh[0] = -0.75; impactP.rSh[1] = 0.20; impactP.rSh[2] = -0.75;
    impactP.rEl[0] = 0.75;
    impactP.lSh[0] = -0.55; impactP.lSh[1] = 0.10; impactP.lSh[2] = -0.40;
    impactP.lEl[0] = 0.60;
    impactP.spine[0] = 0.15; impactP.spine[1] = 0.35; impactP.spine[2] = 0.0;
    impactP.neck[0] = 0.05;  impactP.neck[1] = 1.05;
    impactP.lKnee[0] = 0.45; impactP.lHip[0] = -0.20;
    impactP.rKnee[0] = 0.30; impactP.rHip[0] = -0.05;
    impactP.pelvisOffset = [0.05, -0.02, 0.0];

    // Flourish: Low delicate wrist flourish finishing behind left hip towards fine leg
    flourishP.rSh[0] = -1.25; flourishP.rSh[1] = 0.25; flourishP.rSh[2] = -0.90;
    flourishP.rEl[0] = 0.65;
    flourishP.lSh[0] = -0.95; flourishP.lSh[1] = 0.15; flourishP.lSh[2] = -0.45;
    flourishP.lEl[0] = 0.50;
    flourishP.spine[0] = 0.12; flourishP.spine[1] = 0.45; flourishP.spine[2] = 0.0;
    flourishP.neck[0] = 0.0;   flourishP.neck[1] = 0.75; // Watching ball race fine
    flourishP.lKnee[0] = 0.35; flourishP.rKnee[0] = 0.25;
    flourishP.pelvisOffset = [0.03, -0.01, 0.0];

  } else {
    // ==========================================
    // 6. FORWARD DEFENSIVE BLOCK
    // ==========================================
    // Stride: Solid front-foot stride forward
    backliftP.lKnee[0] = 0.75; backliftP.lHip[0] = -0.40;
    backliftP.rKnee[0] = 0.25; backliftP.rHip[0] = 0.10;
    backliftP.rSh[0] = 0.65;   backliftP.rEl[0] = 0.45;
    backliftP.lSh[0] = 0.45;   backliftP.lEl[0] = 0.55;
    backliftP.spine[0] = 0.35; backliftP.spine[1] = -0.12;
    backliftP.neck[0] = 0.20;  backliftP.neck[1] = 1.15;
    backliftP.pelvisOffset = [0.16, -0.07, 0.0];

    // Solid Block: Bat pressed firmly against the front pad
    impactP.rSh[0] = -1.15; impactP.rSh[1] = 0.0; impactP.rSh[2] = -0.20;
    impactP.rEl[0] = 0.35;
    impactP.lSh[0] = -0.95; impactP.lSh[1] = 0.0; impactP.lSh[2] = 0.25;
    impactP.lEl[0] = 0.65;
    impactP.spine[0] = 0.48; impactP.spine[1] = -0.15;
    impactP.neck[0] = 0.35;  impactP.neck[1] = 1.15;
    impactP.lKnee[0] = 0.85; impactP.lHip[0] = -0.45;
    impactP.rKnee[0] = 0.20; impactP.rHip[0] = 0.15;
    impactP.pelvisOffset = [0.20, -0.09, 0.0];

    // Hold the block firm
    flourishP.rSh[0] = -1.15; flourishP.rSh[1] = 0.0; flourishP.rSh[2] = -0.20;
    flourishP.rEl[0] = 0.35;
    flourishP.lSh[0] = -0.95; flourishP.lSh[1] = 0.0; flourishP.lSh[2] = 0.25;
    flourishP.lEl[0] = 0.65;
    flourishP.spine[0] = 0.48; flourishP.spine[1] = -0.15;
    flourishP.neck[0] = 0.35;  flourishP.neck[1] = 1.15;
    flourishP.lKnee[0] = 0.85; flourishP.lHip[0] = -0.45;
    flourishP.rKnee[0] = 0.20; flourishP.rHip[0] = 0.15;
    flourishP.pelvisOffset = [0.20, -0.09, 0.0];
  }

  // --- 4-PHASE INTERPOLATION TIMELINE ---
  if (u < 0.22) {
    // Phase 1: Stance -> Backlift
    const t = smoothstep(0.0, 0.22, u);
    lerpPose(raw, stanceP, backliftP, t);
  } else if (u < 0.44) {
    // Phase 2: Backlift -> Impact (Accelerating downswing)
    const t = easeInOutQuad((u - 0.22) / 0.22);
    lerpPose(raw, backliftP, impactP, t);
  } else if (u < 0.74) {
    // Phase 3: Impact -> Flourish (Smooth flourish follow-through)
    const t = easeOutCubic((u - 0.44) / 0.30);
    lerpPose(raw, impactP, flourishP, t);
  } else if (u < 0.86) {
    // Phase 4A: THE POSE HOLD! Savoring the Cricket 07 stroke
    for (const n of JOINTS) {
      raw[n][0] = flourishP[n][0];
      raw[n][1] = flourishP[n][1];
      raw[n][2] = flourishP[n][2];
    }
    raw.pelvisOffset = flourishP.pelvisOffset ? [...flourishP.pelvisOffset] : [0, 0, 0];
  } else {
    // Phase 4B: Poised, graceful recovery back to stance
    const t = smoothstep(0.86, 1.0, u);
    lerpPose(raw, flourishP, stanceP, t);
  }

  // Mirror properly for left-handed batsmen
  copyPoseForHand(p, raw, hand);
}

function resetBatterPosition() {
  cleanupAllReactions();
  isDefending = false;
  batterFigure.mx = 0;
  batterFigure.mz = 0;
  batterFigure.root.position.set(batBaseX(), 0, COURT.stumpsBatZ - 0.3);
  batterFigure.yaw = batterFigure.yawT = batYaw();
  batterFigure.root.rotation.set(0, batYaw(), 0);
  if (!batterFigure.swingState || !batterFigure.swingState.active) {
    setBatterStancePose(batterFigure.p);
  }
}
(window as any).resetBatterPosition = resetBatterPosition;

function setUnderarmBowlPose(p, u) {
  // Smooth underarm bowling delivery
  if (u < 0.4) {
    // Backswing
    const a = u / 0.4;
    p.rSh[0] = lerp(-0.2, 1.2, a);
    p.spine[0] = lerp(0.1, 0.35, a);
  } else if (u < 0.65) {
    // Forward release swing
    const b = (u - 0.4) / 0.25;
    p.rSh[0] = lerp(1.2, -1.2, b);
    p.spine[0] = lerp(0.35, 0.2, b);
  } else {
    // Follow through
    p.rSh[0] = -0.6;
  }
}



const activeReactions = [];

function triggerReaction(type: string, data: any = {}) {
  cleanupAllReactions();

  if (type === 'batsman_dance') {
    activeReactions.push({
      type: 'batsman_dance',
      timer: 0,
      duration: 2.3,
      update: (dt, p) => {
        const beat = Math.sin(p * 12 * Math.PI);
        const bounce = Math.abs(beat) * 0.32;
        batterFigure.root.position.y = bounce;
        batterFigure.root.rotation.y = batterFigure.yaw + Math.sin(p * 6 * Math.PI) * 0.55;

        // Bhangra arm pump: raising bat in right hand, pumping left arm
        batterFigure.p.lSh[0] = -2.1 + Math.sin(p * 12 * Math.PI) * 0.45;
        batterFigure.p.lSh[2] = 0.65 + Math.cos(p * 12 * Math.PI) * 0.35;
        batterFigure.p.lEl[0] = 0.85;

        batterFigure.p.rSh[0] = -2.2 + Math.cos(p * 12 * Math.PI) * 0.45;
        batterFigure.p.rSh[2] = -0.55 + Math.sin(p * 12 * Math.PI) * 0.35;
        batterFigure.p.rEl[0] = 0.75;

        // High knee kicks
        batterFigure.p.lKnee[0] = 0.35 + (beat > 0 ? beat * 0.75 : 0.05);
        batterFigure.p.rKnee[0] = 0.35 + (beat < 0 ? -beat * 0.75 : 0.05);

        // Head and torso groovy sway
        batterFigure.p.neck[0] = -0.25 + Math.sin(p * 12 * Math.PI) * 0.2;
        batterFigure.p.neck[1] = Math.sin(p * 6 * Math.PI) * 0.35;
        batterFigure.p.spine[0] = -0.15 + Math.cos(p * 12 * Math.PI) * 0.25;
        batterFigure.p.spine[1] = Math.sin(p * 6 * Math.PI) * 0.40;
      },
      cleanup: () => {
        batterFigure.root.position.y = 0;
        batterFigure.root.rotation.y = batterFigure.yaw;
        setBatterStancePose(batterFigure.p);
      }
    });
  } else if (type === 'batsman_bat_break') {
    let batBroken = false;
    activeReactions.push({
      type: 'batsman_bat_break',
      timer: 0,
      duration: 2.4,
      update: (dt, p) => {
        if (p < 0.20) {
          // Shock & disbelief staring at the sky
          const a = p / 0.20;
          batterFigure.p.spine[0] = lerp(0.22, -0.45, a);
          batterFigure.p.neck[0] = lerp(-0.15, -0.70, a);
          batterFigure.p.rSh[0] = lerp(0.05, 0.45, a);
          batterFigure.p.lSh[0] = lerp(-0.15, 0.45, a);
        } else if (p < 0.45) {
          // Furious two-handed overhead wind-up
          const b = (p - 0.20) / 0.25;
          batterFigure.p.spine[0] = lerp(-0.45, -0.65, b);
          batterFigure.p.neck[0] = -0.45;
          batterFigure.p.rSh[0] = lerp(0.45, 2.35, b);
          batterFigure.p.rSh[2] = lerp(-0.22, -0.15, b);
          batterFigure.p.lSh[0] = lerp(0.45, 2.20, b);
          batterFigure.p.lSh[2] = lerp(0.22, 0.15, b);
          batterFigure.p.rEl[0] = 0.2;
          batterFigure.p.lEl[0] = 0.2;
        } else if (p < 0.60) {
          // Violent bat slam into the pavers!
          const c = (p - 0.45) / 0.15;
          batterFigure.p.spine[0] = lerp(-0.65, 0.85, c);
          batterFigure.p.neck[0] = lerp(-0.45, 0.65, c);
          batterFigure.p.rSh[0] = lerp(2.35, -2.45, c);
          batterFigure.p.lSh[0] = lerp(2.20, -2.15, c);
          batterFigure.p.lKnee[0] = lerp(0.35, 1.15, c);
          batterFigure.p.rKnee[0] = lerp(0.30, 0.95, c);
          batterFigure.root.position.y = lerp(0, -0.28, c);

          // Crack / snap the bat blade on concrete impact!
          if (c > 0.8 && !batBroken && batterFigure.bat && batterFigure.bat.children[1]) {
            batBroken = true;
            batterFigure.bat.children[1].rotation.z = 0.78;
            batterFigure.bat.children[1].rotation.x = 0.35;
            batterFigure.bat.children[1].position.x = 0.14;
            showBroadcastToast("💥 CRACK! BAT BROKEN!", "Slammed into the concrete in furious disgust!", 1600);
          }
        } else {
          // Kneeling in despair on the pavers
          batterFigure.p.spine[0] = 0.85;
          batterFigure.p.neck[0] = 0.65;
          batterFigure.p.neck[1] = Math.sin(p * 24 * Math.PI) * 0.12; // trembling head
          batterFigure.p.rSh[0] = -2.25;
          batterFigure.p.lSh[0] = -1.95;
          batterFigure.p.lKnee[0] = 1.15;
          batterFigure.p.rKnee[0] = 0.95;
          batterFigure.root.position.y = -0.28;
        }
      },
      cleanup: () => {
        batterFigure.root.position.y = 0;
        if (batterFigure.bat && batterFigure.bat.children[1]) {
          batterFigure.bat.children[1].rotation.set(0, 0, 0);
          batterFigure.bat.children[1].position.set(0, -0.52, 0);
        }
        setBatterStancePose(batterFigure.p);
      }
    });
  } else if (type === 'fielder_drop_tantrum') {
    const f = data.fielder;
    if (!f) return;
    activeReactions.push({
      type: 'fielder_drop_tantrum',
      timer: 0,
      duration: 2.3,
      update: (dt, p) => {
        // High jumping up and down stomping the pavers
        const stomp = Math.abs(Math.sin(p * 11 * Math.PI)) * 0.36;
        f.root.position.y = stomp;

        // Hands clutched to head in disbelief
        f.p.lSh[0] = -2.20;
        f.p.lSh[2] = 0.90;
        f.p.lEl[0] = 1.45;

        f.p.rSh[0] = -2.20;
        f.p.rSh[2] = -0.90;
        f.p.rEl[0] = 1.45;

        // Head shaking furiously in agony
        f.p.neck[1] = Math.sin(p * 18 * Math.PI) * 0.65;
        f.p.neck[0] = 0.35;

        // Knees kicking with stomps
        f.p.lKnee[0] = 0.35 + stomp * 1.5;
        f.p.rKnee[0] = 0.35 + stomp * 1.5;

        // Bowler also kicks the pitch in frustration
        bowlerFigure.p.neck[0] = -0.55;
        bowlerFigure.p.spine[0] = -0.25;
        bowlerFigure.p.rHip[0] = Math.sin(p * 7 * Math.PI) * 0.45;
      },
      cleanup: () => {
        f.root.position.y = 0;
        f.p = createPoseObj();
        bowlerFigure.p = createPoseObj();
      }
    });
  } else if (type === 'fielder_catch') {
    const f = data.fielder;
    if (!f) return;
    const catcherName = data.catcherName || (f.playerData && f.playerData.name) || "Fielder";

    // 1. Create a floating glowing 3D badge directly above the catcher's head
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 384;
    badgeCanvas.height = 96;
    const bctx = badgeCanvas.getContext('2d');
    bctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    bctx.strokeStyle = '#f59e0b';
    bctx.lineWidth = 4;
    bctx.beginPath();
    if (bctx.roundRect) {
      bctx.roundRect(6, 6, 372, 84, 20);
    } else {
      bctx.rect(6, 6, 372, 84);
    }
    bctx.fill();
    bctx.stroke();

    bctx.fillStyle = '#fbbf24';
    bctx.font = '900 32px sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText(`🧤 ${catcherName.toUpperCase()} (CATCH!)`, 192, 48);

    const badgeTex = new THREE.CanvasTexture(badgeCanvas);
    const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, depthTest: false, transparent: true });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(1.7, 0.42, 1.0);
    badgeSprite.position.set(0, 2.3, 0);
    f.root.add(badgeSprite);

    // 2. Pulsing golden ground catch ring under the catcher's feet on pavers
    const ringGeo = new THREE.RingGeometry(0.35, 0.70, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const catchRing = new THREE.Mesh(ringGeo, ringMat);
    catchRing.rotation.x = -Math.PI / 2;
    catchRing.position.set(f.root.position.x, 0.03, f.root.position.z);
    (data.scene || worldScene || (f && f.root.parent) || new THREE.Group()).add(catchRing);

    activeReactions.push({
      type: 'fielder_catch',
      fielder: f,
      timer: 0,
      duration: 2.5,
      update: (dt, p) => {
        // Pop in the badge scale
        const badgeScale = Math.min(1.0, p * 4);
        badgeSprite.scale.set(1.7 * badgeScale, 0.42 * badgeScale, 1.0);

        // Pulse ground ring
        catchRing.scale.setScalar(1.0 + Math.sin(p * 10 * Math.PI) * 0.18);

        if (p < 0.28) {
          // --- PHASE 1: SQUAT & EXTEND HANDS TO SECURE THE BALL ---
          const t = p / 0.28;
          f.root.position.y = -0.12 * Math.sin(t * Math.PI);
          f.p.lKnee[0] = lerp(0.1, 0.65, t);
          f.p.rKnee[0] = lerp(0.1, 0.65, t);
          f.p.spine[0] = lerp(0.0, 0.35, t);
          f.p.neck[0] = lerp(0.0, 0.25, t);

          // Both hands cup forward to cushion and catch the ball
          f.p.lSh[0] = lerp(0.0, -0.95, t);
          f.p.lSh[2] = lerp(0.0, 0.45, t);
          f.p.lEl[0] = lerp(0.0, 1.25, t);

          f.p.rSh[0] = lerp(0.0, -0.95, t);
          f.p.rSh[2] = lerp(0.0, -0.45, t);
          f.p.rEl[0] = lerp(0.0, 1.25, t);

          // Ball smoothly snaps into fielder's hands
          const b = data.ball || ballRef;
          if (b && b.pos) {
            b.pos.set(f.root.position.x, f.root.position.y + 0.95, f.root.position.z);
            if (b.vel) b.vel.set(0, 0, 0);
            if (b.mesh) b.mesh.position.copy(b.pos);
            if (b.shadow) b.shadow.position.set(b.pos.x, 0.02, b.pos.z);
          }
        } else {
          // --- PHASE 2: JOYOUS HOPS & THRUSTING BALL HIGH IN CELEBRATION ---
          const cp = (p - 0.28) / 0.72;
          const jump = Math.abs(Math.sin(cp * 6 * Math.PI)) * 0.36;
          f.root.position.y = jump;

          // Head & spine tilt back proudly
          f.p.spine[0] = -0.22;
          f.p.neck[0] = -0.40;

          // Right arm raised high above head holding the ball!
          f.p.rSh[0] = -2.85 + Math.sin(cp * 6 * Math.PI) * 0.15;
          f.p.rSh[2] = -0.20;
          f.p.rEl[0] = 0.10;

          // Left arm pumped with celebratory fist
          f.p.lSh[0] = -1.25;
          f.p.lSh[2] = 0.70;
          f.p.lEl[0] = 1.35;

          // Knees flex with energetic hops
          f.p.lKnee[0] = 0.25 + jump * 1.2;
          f.p.rKnee[0] = 0.25 + jump * 1.2;

          // Ball remains locked in the raised right hand
          const b = data.ball || ballRef;
          if (b && b.pos) {
            b.pos.set(f.root.position.x + 0.16, f.root.position.y + 1.84, f.root.position.z);
            if (b.mesh) b.mesh.position.copy(b.pos);
            if (b.shadow) b.shadow.position.set(b.pos.x, 0.02, b.pos.z);
          }
        }
      },
      cleanup: () => {
        f.root.position.y = 0;
        f.p = createPoseObj();
        if (badgeSprite.parent) badgeSprite.parent.remove(badgeSprite);
        badgeMat.dispose();
        badgeTex.dispose();
        if (catchRing.parent) catchRing.parent.remove(catchRing);
        ringGeo.dispose();
        ringMat.dispose();
      }
    });
  }
}

function updateActiveReactions(dt) {
  for (let i = activeReactions.length - 1; i >= 0; i--) {
    const rx = activeReactions[i];
    rx.timer += dt;
    const progress = Math.min(1, rx.timer / rx.duration);
    if (rx.update) rx.update(dt, progress);
    if (rx.timer >= rx.duration) {
      if (rx.cleanup) rx.cleanup();
      activeReactions.splice(i, 1);
    }
  }
}

function cleanupAllReactions() {
  while (activeReactions.length > 0) {
    const rx = activeReactions.pop();
    if (rx.cleanup) rx.cleanup();
  }
}


export class ReactionsManager {
  activeReactions = activeReactions;

  trigger(type: string, data: Record<string, unknown> = {}) {
    triggerReaction(type, data);
  }

  update(dt: number) {
    updateActiveReactions(dt);
  }

  cleanupAll() {
    cleanupAllReactions();
  }
}

export {
  copyPoseForHand,
  setBatterStancePose,
  rightyStancePose,
  applyIdleBatTap,
  setBatterDefensivePose,
  rightyDefensivePose,
  applyDirectionalSwingPose,
  setUnderarmBowlPose,
  triggerReaction,
  updateActiveReactions,
  cleanupAllReactions
};
