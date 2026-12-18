import * as THREE from 'three';
import { Ball } from '../physics/Ball';
import { Human } from '../entities/Human';
import { PitchMarkerManager, BowlType } from './PitchMarker';
import { BowlingMeter } from './BowlingMeter';
import { Player } from '../data/players';
import { LiveBowlingStats, AIDifficulty } from '../data/matchConfig';
import { launchUnderarmDelivery } from '../physics/Trajectory';
import { setUnderarmBowlPose } from '../entities/AnimationSystem';

export type BallDeliveryState = 'IDLE' | 'RUNUP' | 'DELIVERING' | 'BOWLING';

export interface BowlingEngineCallbacks {
  onStateChange?: (state: BallDeliveryState) => void;
  onToast?: (title: string, desc: string, duration?: number) => void;
  onDeliveryLaunched?: () => void;
}

export class BowlingEngine {
  state: BallDeliveryState = 'IDLE';
  selectedBowlType: BowlType = 'flat';

  bowler: Human;
  ball: Ball;
  pitchMarker: PitchMarkerManager;
  bowlingMeter: BowlingMeter;
  callbacks: BowlingEngineCallbacks;

  private runupTimer: any = null;
  private deliveryTimer: any = null;

  constructor(
    bowler: Human,
    ball: Ball,
    pitchMarker: PitchMarkerManager,
    bowlingMeter: BowlingMeter,
    callbacks: BowlingEngineCallbacks = {}
  ) {
    this.bowler = bowler;
    this.ball = ball;
    this.pitchMarker = pitchMarker;
    this.bowlingMeter = bowlingMeter;
    this.callbacks = callbacks;
  }

  setBowlType(type: BowlType) {
    this.selectedBowlType = type;
    this.pitchMarker.setDeliveryType(type);
  }

  setState(newState: BallDeliveryState) {
    this.state = newState;
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(newState);
    }
  }

  /**
   * Action button handler for User bowling (Step 1: Start Run-up, Step 2: Lock Timing)
   */
  handleUserAction(bowlerData: Player | null, liveStats: LiveBowlingStats) {
    if (this.state === 'IDLE') {
      this.startUserRunup(bowlerData, liveStats);
    } else if (this.state === 'RUNUP') {
      this.releaseUserDelivery(bowlerData, liveStats);
    }
  }

  private startUserRunup(bowlerData: Player | null, liveStats: LiveBowlingStats) {
    if (this.state !== 'IDLE') return;
    this.setState('RUNUP');

    const skill = (bowlerData?.bowl || 6) / 10;
    const fatigue = liveStats.fatigue / 100;

    this.bowlingMeter.start();
    this.bowlingMeter.speed = THREE.MathUtils.lerp(2.8, 1.8, skill) * (1 + fatigue * 0.35);

    let tAnim = 0;
    if (this.runupTimer) clearInterval(this.runupTimer);

    this.runupTimer = setInterval(() => {
      tAnim += 0.04;
      setUnderarmBowlPose(this.bowler.p, tAnim * 0.4);

      if (tAnim >= 1.0) {
        clearInterval(this.runupTimer);
        this.runupTimer = null;
        if (this.state === 'RUNUP') {
          this.releaseUserDelivery(bowlerData, liveStats);
        }
      }
    }, 40);
  }

  private releaseUserDelivery(bowlerData: Player | null, liveStats: LiveBowlingStats) {
    if (this.state !== 'RUNUP') return;
    if (this.runupTimer) {
      clearInterval(this.runupTimer);
      this.runupTimer = null;
    }

    // Lock the oscillating needle
    const meterResult = this.bowlingMeter.lock();
    this.setState('DELIVERING');

    const skill = (bowlerData?.bowl || 6) / 10;
    const fatigue = liveStats.fatigue / 100;
    const speedMult = THREE.MathUtils.lerp(0.75, 1.28, meterResult.val);

    if (meterResult.quality === 'perfect') {
      this.callbacks.onToast?.('🎯 PERFECT TIMING!', 'Slider locked in sweet spot! Releasing delivery...', 900);
    } else if (meterResult.val < 0.5) {
      this.callbacks.onToast?.('SLOW / FLOATER', 'Floater pace locked! Delivering...', 900);
    } else {
      this.callbacks.onToast?.('FAST / RUSHED', 'Skidding pace locked! Delivering...', 900);
    }

    // Visual stride delay (~800ms) between needle lock and ball release
    let strideT = 0;
    if (this.deliveryTimer) clearInterval(this.deliveryTimer);

    this.deliveryTimer = setInterval(() => {
      strideT += 0.05;
      setUnderarmBowlPose(this.bowler.p, THREE.MathUtils.lerp(0.35, 0.85, Math.min(1, strideT)));

      if (strideT >= 1.0) {
        clearInterval(this.deliveryTimer);
        this.deliveryTimer = null;

        if (this.state === 'DELIVERING') {
          this.setState('BOWLING');

          // Jitter and accuracy from timing & fatigue
          const skillErr = (1 - skill * 0.75) * (1 + fatigue * 0.85);
          const aimPos = this.pitchMarker.getAimPosition();
          const timingErrX = (meterResult.val - 0.5) * 0.35 * skillErr;
          const timingErrZ = (meterResult.val - 0.5) * 0.70 * skillErr;
          const jitterX = (Math.random() * 2 - 1) * 0.16 * skillErr;
          const jitterZ = (Math.random() * 2 - 1) * 0.25 * skillErr;

          const targetX = THREE.MathUtils.clamp(aimPos.x + timingErrX + jitterX, -1.5, 1.5);
          const targetZ = THREE.MathUtils.clamp(aimPos.z + timingErrZ + jitterZ, 3.8, 9.8);

          launchUnderarmDelivery(this.ball, {
            deliveryType: this.selectedBowlType,
            targetX,
            targetZ,
            speedMult,
            confNorm: (bowlerData?.confidence || 6) / 10,
          });

          // Fatigue accumulation
          if (this.selectedBowlType === 'legspin' || this.selectedBowlType === 'offspin') {
            liveStats.fatigue = Math.min(100, liveStats.fatigue + 25);
          } else {
            liveStats.fatigue = Math.max(0, liveStats.fatigue - 10);
          }

          this.callbacks.onDeliveryLaunched?.();
        }
      }
    }, 38);
  }

  /**
   * Automated Delivery for CPU Bowlers
   * Smarter bowling AI: adapts length (yorkers, good length, back of length),
   * line (corridor of uncertainty, targeting stumps, spinning into wickets),
   * delivery variations (pace skidders, loopy floaters, sharp spin),
   * and scales with selected difficulty.
   */
  triggerCPUDelivery(
    bowlerData: Player | null,
    liveStats: LiveBowlingStats,
    difficulty: AIDifficulty = 'medium',
    batsmanData?: Player | null
  ) {
    if (this.state !== 'IDLE') return;

    const conf = bowlerData?.confidence || 6;
    const confNorm = conf / 10;
    const fatigue = liveStats.fatigue / 100;
    const isBatterLefty = batsmanData?.hand === 'left';

    // 1. Delivery Type Selection based on difficulty & bowler profile
    let deliveryType: BowlType = 'flat';
    let spinProb = 0.3;
    let floaterProb = 0.15;

    if (difficulty === 'hard') {
      spinProb = 0.45;
      floaterProb = 0.15;
    } else if (difficulty === 'medium') {
      spinProb = 0.32;
      floaterProb = 0.15;
    } else {
      spinProb = 0.18;
      floaterProb = 0.10;
    }

    const typeRoll = Math.random();
    if (liveStats.fatigue < 85 && typeRoll < spinProb) {
      deliveryType = Math.random() < 0.5 ? 'legspin' : 'offspin';
    } else if (typeRoll < spinProb + floaterProb) {
      deliveryType = 'lofted'; // Change-of-pace floater
    } else {
      deliveryType = 'flat';
    }

    this.setBowlType(deliveryType);

    // 2. Length Selection (targetZ) based on difficulty
    let lengthMode: 'yorker' | 'good' | 'short' = 'good';
    const lengthRoll = Math.random();

    if (difficulty === 'hard') {
      if (lengthRoll < 0.35) lengthMode = 'yorker';
      else if (lengthRoll < 0.82) lengthMode = 'good';
      else lengthMode = 'short';
    } else if (difficulty === 'medium') {
      if (lengthRoll < 0.22) lengthMode = 'yorker';
      else if (lengthRoll < 0.85) lengthMode = 'good';
      else lengthMode = 'short';
    } else {
      if (lengthRoll < 0.08) lengthMode = 'yorker';
      else if (lengthRoll < 0.90) lengthMode = 'good';
      else lengthMode = 'short';
    }

    // 3. Speed Multiplier
    let speedMult = 1.0;
    if (deliveryType === 'flat') {
      if (lengthMode === 'yorker') {
        speedMult = difficulty === 'hard' ? 1.22 + confNorm * 0.10 : 1.10 + confNorm * 0.08;
      } else {
        speedMult = THREE.MathUtils.lerp(0.95, 1.24, confNorm);
      }
    } else if (deliveryType === 'legspin' || deliveryType === 'offspin') {
      speedMult = THREE.MathUtils.lerp(0.96, 1.16, confNorm);
    } else {
      speedMult = 0.82; // Deceptive slow floater
    }

    // Announce tactical deliveries on Medium and Hard
    if (difficulty !== 'easy' && Math.random() < 0.35) {
      if (lengthMode === 'yorker') {
        this.callbacks.onToast?.('⚡ TOE-CRUSHER YORKER!', `${bowlerData?.name || 'Bowler'} fires a lightning delivery at the base of the stumps!`, 1200);
      } else if (deliveryType === 'legspin' || deliveryType === 'offspin') {
        this.callbacks.onToast?.('🌀 WICKED SPIN & DRIFT!', `${bowlerData?.name || 'Bowler'} dials up a sharp turning ${deliveryType}!`, 1200);
      } else if (deliveryType === 'lofted') {
        this.callbacks.onToast?.('🎭 DECEPTIVE FLOATER!', `${bowlerData?.name || 'Bowler'} rolls fingers across the seam — watch the pace!`, 1200);
      }
    }

    this.setState('DELIVERING');

    // Stride animation
    let strideT = 0;
    if (this.deliveryTimer) clearInterval(this.deliveryTimer);

    this.deliveryTimer = setInterval(() => {
      strideT += 0.05;
      setUnderarmBowlPose(this.bowler.p, THREE.MathUtils.lerp(0.3, 0.85, Math.min(1, strideT)));

      if (strideT >= 1.0) {
        clearInterval(this.deliveryTimer);
        this.deliveryTimer = null;

        if (this.state === 'DELIVERING') {
          this.setState('BOWLING');

          // Target Z calculation
          let targetZ = 6.8;
          if (lengthMode === 'yorker') {
            targetZ = 8.8 + Math.random() * 0.6;
          } else if (lengthMode === 'short') {
            targetZ = 5.2 + Math.random() * 0.8;
          } else {
            targetZ = 6.8 + (Math.random() * 1.0 - 0.5);
          }

          // Target X calculation
          let targetX = 0;
          if (deliveryType === 'legspin') {
            targetX = difficulty === 'hard' ? -0.42 + (Math.random() * 0.16 - 0.08) : -0.35 + (Math.random() * 0.3 - 0.15);
          } else if (deliveryType === 'offspin') {
            targetX = difficulty === 'hard' ? 0.42 + (Math.random() * 0.16 - 0.08) : 0.35 + (Math.random() * 0.3 - 0.15);
          } else if (lengthMode === 'yorker') {
            targetX = Math.random() * 0.16 - 0.08;
          } else {
            const offCorridor = isBatterLefty ? 0.32 : -0.32;
            const variance = difficulty === 'hard' ? 0.12 : 0.25;
            targetX = offCorridor + (Math.random() * variance * 2 - variance);
          }

          // Fatigue error
          if (Math.random() < fatigue * 0.4) {
            targetX += (Math.random() * 0.3 - 0.15);
          }

          targetX = THREE.MathUtils.clamp(targetX, -1.2, 1.2);

          this.pitchMarker.setAimPosition(targetX, targetZ);

          launchUnderarmDelivery(this.ball, {
            deliveryType,
            targetX,
            targetZ,
            speedMult,
            confNorm,
          });

          this.callbacks.onDeliveryLaunched?.();
        }
      }
    }, 35);
  }

  reset() {
    if (this.runupTimer) {
      clearInterval(this.runupTimer);
      this.runupTimer = null;
    }
    if (this.deliveryTimer) {
      clearInterval(this.deliveryTimer);
      this.deliveryTimer = null;
    }
    this.setState('IDLE');
    this.bowlingMeter.reset();
  }
}

