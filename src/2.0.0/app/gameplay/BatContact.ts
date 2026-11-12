import * as THREE from 'three';
import { Ball } from '../physics/Ball';
import { Player } from '../data/players';
import { LiveBattingStats } from '../data/matchConfig';

export type ShotDirection =
  | 'straight_drive'
  | 'diagonal_off'
  | 'diagonal_leg'
  | 'side_touch_off'
  | 'side_touch_leg'
  | 'safe_recovery';

export interface ContactResult {
  hit: boolean;
  toastTitle: string;
  toastDesc: string;
  isPopUp: boolean;
}

export function executeBatContact(
  ball: Ball,
  batter: Player | null,
  liveStats: LiveBattingStats,
  shotDirection: ShotDirection,
  shotPower = 70,
  shotType: 'safe' | 'risky' = 'safe',
  isLefty = false,
  progress = 0.42
): ContactResult {
  ball.isHit = true;
  ball.bouncesPostHit = 0;
  liveStats.balls++;

  const skill = (batter ? batter.bat : 7) / 10;
  const pwrFactor = shotPower / 70;

  // Fatigue accumulation
  if (shotDirection === 'safe_recovery') {
    liveStats.fatigue = Math.max(0, liveStats.fatigue - 25);
  } else if (shotType === 'risky' || shotPower > 70) {
    liveStats.fatigue = Math.min(100, liveStats.fatigue + 20);
  } else {
    liveStats.fatigue = Math.max(0, liveStats.fatigue - 10);
  }

  // Rage check
  if (batter?.hasRage && !liveStats.rageActive && liveStats.failedHitsStreak >= 2) {
    liveStats.rageActive = true;
  }

  // 1. SAFE DEFENSIVE BLOCK
  if (shotDirection === 'safe_recovery') {
    if (ball.deliveryType === 'lofted') {
      ball.isPopUpTrap = true;
      ball.vel.set(Math.random() * 0.4 - 0.2, 4.2, -3.2);
      return {
        hit: true,
        toastTitle: '💥 POPPED UP!',
        toastDesc: 'Defensive block against lofted delivery looped into the air!',
        isPopUp: true,
      };
    }

    ball.vel.set(Math.random() * 0.4 - 0.2, 0.7, -3.8);
    return {
      hit: true,
      toastTitle: '🛡️ SOLID DEFENSE',
      toastDesc: 'Defended softly into gap • -25% Fatigue Recovered!',
      isPopUp: false,
    };
  }

  // Cricket 07 Timing Meter Evaluation
  let timingMultiplier = 1.0;
  let timingLabel = 'Clean contact';
  if (progress >= 0.32 && progress <= 0.54) {
    timingMultiplier = 1.15;
    timingLabel = '✨ PERFECT TIMING! Middle of the meat!';
  } else if (progress < 0.32) {
    timingMultiplier = 0.88;
    timingLabel = '⏱️ EARLY TIMING! Spliced off high blade';
  } else {
    timingMultiplier = 0.90;
    timingLabel = '⏱️ LATE TIMING! Steered off the toe';
  }

  const offSign = isLefty ? -1 : 1;

  // 2. SIDE TOUCHES (Screen-Left is -X, Screen-Right is +X from Bat Cam)
  if (shotDirection === 'side_touch_off' || shotDirection === 'side_touch_leg') {
    // Off side is Left (-X), Leg side is Right (+X)
    const sx = shotDirection === 'side_touch_off' ? -1 : 1;
    ball.vel.set(6.8 * pwrFactor * sx * timingMultiplier, 1.2, -2.4);
    return {
      hit: true,
      toastTitle: `${sx === -1 ? 'OFF-SIDE CUT' : 'LEG-SIDE FLICK'}`,
      toastDesc: `${timingLabel} • Steered toward ${sx === -1 ? 'off' : 'leg'} wall!`,
      isPopUp: false,
    };
  }

  // 3. DIRECTIONAL DRIVES
  let aimX = 0;
  let toastMsg = 'STRAIGHT DRIVE!';
  if (shotDirection === 'diagonal_off') {
    // Cover drive aims diagonally forward to the left (Off side, -X)
    aimX = -0.50;
    toastMsg = 'COVER DRIVE (OFF)!';
  } else if (shotDirection === 'diagonal_leg') {
    // On-drive aims diagonally forward to the right (Leg side, +X)
    aimX = 0.50;
    toastMsg = 'ON-DRIVE / FLICK (LEG)!';
  } else {
    aimX = Math.random() * 0.16 - 0.08;
    toastMsg = 'STRAIGHT DRIVE!';
  }

  let launchSpeed = 12.0 * pwrFactor * timingMultiplier;
  let launchY = 2.4 * pwrFactor;

  if (shotType === 'safe' || shotPower <= 60) {
    launchY = Math.min(launchY, 1.25);
  } else if (shotPower >= 72 && shotPower <= 95 && !liveStats.rageActive) {
    launchY = Math.min(launchY, 1.4);
  }

  if (liveStats.rageActive) {
    launchSpeed = 19.5;
    launchY = 1.8;
  }

  ball.vel.set(aimX * launchSpeed, launchY, -launchSpeed);

  return {
    hit: true,
    toastTitle: toastMsg,
    toastDesc: timingLabel,
    isPopUp: false,
  };
}

