import * as THREE from 'three';
import { Ball } from '../physics/Ball';
import { Human } from '../entities/Human';
import { PitchMarkerManager, BowlType } from './PitchMarker';
import { BowlingMeter } from './BowlingMeter';
import { Player } from '../data/players';
import { LiveBowlingStats } from '../data/matchConfig';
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
   */
  triggerCPUDelivery(bowlerData: Player | null, liveStats: LiveBowlingStats) {
    if (this.state !== 'IDLE') return;

    const conf = bowlerData?.confidence || 6;
    const confNorm = conf / 10;
    const fatigue = liveStats.fatigue / 100;

    // Confident bowlers bowl spin or fast flat balls
    let deliveryType: BowlType = 'flat';
    const spinChance = 0.25 + confNorm * 0.4;

    if (liveStats.fatigue < 80 && Math.random() < spinChance) {
      deliveryType = Math.random() < 0.5 ? 'legspin' : 'offspin';
    } else if (Math.random() < Math.max(0.04, 0.2 * (1 - confNorm))) {
      deliveryType = 'lofted';
    } else {
      deliveryType = 'flat';
    }

    this.setBowlType(deliveryType);

    // Speed multiplier
    let speedMult = 1.0;
    if (deliveryType === 'flat') {
      speedMult = THREE.MathUtils.lerp(0.98, 1.25, confNorm);
    } else if (deliveryType === 'legspin' || deliveryType === 'offspin') {
      speedMult = THREE.MathUtils.lerp(0.96, 1.18, confNorm);
    } else {
      speedMult = 0.9;
    }

    if (conf >= 8 && Math.random() < 0.4) {
      const desc = deliveryType === 'flat' ? 'high-speed thunderbolt' : `sharp ${deliveryType}`;
      this.callbacks.onToast?.('⚡ CONFIDENT BOWLER', `${bowlerData?.name} dials up a ${desc}!`, 1200);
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

          // Target selection
          let targetX = 0;
          let targetZ = 6.8;

          if (deliveryType === 'flat') {
            targetZ = THREE.MathUtils.lerp(6.6, 7.8, confNorm) + (Math.random() * 1.0 - 0.5);
            targetX = (Math.random() * 0.3 - 0.15) * (1.2 - confNorm * 0.5);
          } else if (deliveryType === 'legspin') {
            targetZ = 6.8 + (Math.random() * 1.2 - 0.6);
            targetX = -0.45 + (Math.random() * 0.25 - 0.12);
          } else if (deliveryType === 'offspin') {
            targetZ = 6.8 + (Math.random() * 1.2 - 0.6);
            targetX = 0.45 + (Math.random() * 0.25 - 0.12);
          } else {
            targetZ = 6.5 + (Math.random() * 1.4 - 0.7);
            targetX = Math.random() * 0.4 - 0.2;
          }

          if (Math.random() < fatigue * 0.45) {
            targetX = Math.random() * 0.4 - 0.2;
          }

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

