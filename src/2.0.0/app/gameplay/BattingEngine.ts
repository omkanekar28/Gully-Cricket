import * as THREE from 'three';
import { Human } from '../entities/Human';
import { Ball } from '../physics/Ball';
import { COURT } from '../data/courtConfig';
import { Player } from '../data/players';
import { LiveBattingStats } from '../data/matchConfig';
import {
  setBatterStancePose,
  applyIdleBatTap,
  setBatterDefensivePose,
  applyDirectionalSwingPose,
} from '../entities/AnimationSystem';
import { executeBatContact, ShotDirection } from './BatContact';

export interface BattingEngineCallbacks {
  onToast?: (title: string, desc: string, duration?: number) => void;
  onContact?: (shotDir: ShotDirection, isPopUp: boolean, power: number) => void;
  onDeadBallOpportunity?: () => void;
}

export class BattingEngine {
  batter: Human;
  ball: Ball;
  callbacks: BattingEngineCallbacks;

  isDefending = false;
  isSwinging = false;
  hasConnected = false;
  swingTimer = 0;
  swingDuration = 0.54; // Batting stroke timing
  idleTimer = 0;
  currentShotDir: ShotDirection = 'straight_drive';
  selectedShotPower = 70;
  activeBatterData: Player | null = null;
  activeLiveStats: LiveBattingStats | null = null;

  // Footwork offsets relative to base crease
  mx = 0;
  mz = 0;
  walkPhase = 0;

  keysHeld: Record<string, boolean> = {};

  constructor(batter: Human, ball: Ball, callbacks: BattingEngineCallbacks = {}) {
    this.batter = batter;
    this.ball = ball;
    this.callbacks = callbacks;
    this.resetBatterPosition();
  }

  resetBatterPosition() {
    this.mx = 0;
    this.mz = 0;
    this.walkPhase = 0;
    this.isDefending = false;
    this.isSwinging = false;
    this.hasConnected = false;
    this.swingTimer = 0;
    this.idleTimer = 0;
    const isLefty = this.batter.hand === 'left';
    const baseX = (isLefty ? 1 : -1) * COURT.batX;
    const yaw = isLefty ? -Math.PI / 2 : Math.PI / 2;
    this.batter.place(baseX, COURT.stumpsBatZ - 0.3, yaw);
    setBatterStancePose(this.batter.p, this.batter.hand);
  }

  getBatLineX(): number {
    return this.batter.root.position.x + (this.batter.hand === 'left' ? -0.3 : 0.3);
  }

  setDefensiveStance(defending: boolean) {
    if (this.isSwinging) return;
    this.isDefending = defending;
    if (defending) {
      setBatterDefensivePose(this.batter.p, this.batter.hand);
    } else {
      setBatterStancePose(this.batter.p, this.batter.hand);
    }
  }

  toggleDefensiveStance() {
    this.setDefensiveStance(!this.isDefending);
  }

  triggerSwing(
    shotDir: ShotDirection = 'straight_drive',
    power = 70,
    batterData: Player | null,
    liveStats: LiveBattingStats
  ) {
    this.isDefending = false;
    this.isSwinging = true;
    this.hasConnected = false;
    this.swingTimer = 0;
    this.currentShotDir = shotDir;
    this.selectedShotPower = power;
    this.activeBatterData = batterData;
    this.activeLiveStats = liveStats;

    // Check if ball is already in hitting window right at trigger
    this.checkBatBallContact(0.22);
  }

  checkBatBallContact(progress = 0.42) {
    if (this.hasConnected || !this.ball.live || this.ball.isHit) return;

    const batZ = this.batter.root.position.z;
    const batX = this.batter.root.position.x;
    const dz = this.ball.pos.z - batZ;
    const dx = this.ball.pos.x - batX;
    const dy = this.ball.pos.y;

    // Contact window: ball is within swing radius (-0.8 to 1.4 in Z, |dx| <= 1.6, height <= 1.9m)
    if (dz >= -0.8 && dz <= 1.4 && Math.abs(dx) <= 1.6 && dy <= 1.9) {
      this.hasConnected = true;
      const shotType = this.selectedShotPower > 70 ? 'risky' : 'safe';
      const isLefty = this.batter.hand === 'left';

      const result = executeBatContact(
        this.ball,
        this.activeBatterData,
        this.activeLiveStats || { runs: 0, balls: 0, fatigue: 0, rageActive: false, failedHitsStreak: 0 },
        this.currentShotDir,
        this.selectedShotPower,
        shotType,
        isLefty,
        progress
      );

      this.callbacks.onToast?.(result.toastTitle, result.toastDesc, 1300);
      this.callbacks.onContact?.(this.currentShotDir, result.isPopUp, this.selectedShotPower);

      if (this.ball.bouncesBeforeCrease > 1) {
        this.callbacks.onDeadBallOpportunity?.();
      }
    }
  }

  updateFootwork(dt: number, isUserBatting: boolean, camMode: string = 'bat') {
    if (!isUserBatting || this.isDefending || this.isSwinging) return;

    let moveX = 0;
    let moveZ = 0;

    if (this.keysHeld['KeyA'] || this.keysHeld['a']) moveX -= 1;
    if (this.keysHeld['KeyD'] || this.keysHeld['d']) moveX += 1;
    if (this.keysHeld['KeyW'] || this.keysHeld['w']) moveZ -= 1;
    if (this.keysHeld['KeyS'] || this.keysHeld['s']) moveZ += 1;

    if (moveX !== 0 || moveZ !== 0) {
      // In Bowl Cam (+Z looking towards batsman), screen-left is world +X and screen-right is world -X
      const signX = camMode === 'bowl' ? -1 : 1;
      const signZ = camMode === 'bowl' ? -1 : 1;
      const worldDx = moveX * signX;
      const worldDz = moveZ * signZ;

      this.mx = THREE.MathUtils.clamp(this.mx + worldDx * 2.8 * dt, -1.8, 1.8);
      this.mz = THREE.MathUtils.clamp(this.mz + worldDz * 3.2 * dt, -3.0, 1.0);

      const isLefty = this.batter.hand === 'left';
      const baseX = (isLefty ? 1 : -1) * COURT.batX;
      this.batter.root.position.x = baseX + this.mx;
      this.batter.root.position.z = COURT.stumpsBatZ - 0.3 + this.mz;

      this.walkPhase += dt * 14;
      this.batter.p.lKnee[0] = 0.5 + 0.35 * Math.sin(this.walkPhase);
      this.batter.p.rKnee[0] = 0.5 - 0.35 * Math.sin(this.walkPhase);
      this.batter.p.lHip[0] = -0.3 + 0.22 * Math.sin(this.walkPhase);
      this.batter.p.rHip[0] = -0.3 - 0.22 * Math.sin(this.walkPhase);
    } else {
      this.batter.p.lKnee[0] = 0.35;
      this.batter.p.rKnee[0] = 0.3;
      this.batter.p.lHip[0] = -0.15;
      this.batter.p.rHip[0] = -0.1;
    }
  }

  checkDefensiveBlockCollision(batterData: Player | null, liveStats: LiveBattingStats): boolean {
    if (!this.isDefending || !this.ball.live || this.ball.isHit) return false;

    const batZ = this.batter.root.position.z;
    if (this.ball.pos.z >= batZ - 0.35 && this.ball.pos.z <= batZ + 0.45) {
      const lineDiff = Math.abs(this.ball.pos.x - this.getBatLineX());
      if (lineDiff <= 0.45) {
        const isTooHigh =
          this.ball.deliveryType === 'lofted' || (this.ball.pos.y > 1.15 && this.ball.vel.y > 1.4);

        if (isTooHigh) {
          this.ball.isHit = true;
          this.ball.isPopUpTrap = true;
          this.ball.bouncesPostHit = 0;
          liveStats.balls++;

          this.ball.vel.set(Math.random() * 0.4 - 0.2, 4.8, -3.6);
          this.callbacks.onToast?.(
            '💥 POPPED UP! EASY CATCH!',
            'Defended a ball that was too high! Floated into the air!',
            1600
          );
          this.callbacks.onContact?.('safe_recovery', true, 35);
          return true;
        } else {
          this.ball.isHit = true;
          this.ball.isPopUpTrap = false;
          this.ball.bouncesPostHit = 0;
          liveStats.balls++;
          liveStats.fatigue = Math.max(0, liveStats.fatigue - 25);

          this.ball.pos.y = 0.09;
          this.ball.vel.set(Math.random() * 0.4 - 0.2, 0.35, -2.4);
          this.callbacks.onToast?.(
            '🛡️ SOLID DEFENSE (1 RUN)',
            'Bat presented softly right in line! Fatigue -25%',
            1500
          );
          this.callbacks.onContact?.('safe_recovery', false, 35);
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Automated Batting AI for CPU Batters
   */
  updateCPUBatting(dt: number, batterData: Player | null, liveStats: LiveBattingStats) {
    if (!this.ball.live || this.ball.isHit) return;

    // Slide smoothly into line with incoming delivery
    const desiredBatLineX = THREE.MathUtils.clamp(this.ball.pos.x, -0.65, 0.65);
    const targetX = desiredBatLineX - (this.batter.hand === 'left' ? -0.3 : 0.3);
    this.batter.root.position.x = THREE.MathUtils.lerp(this.batter.root.position.x, targetX, 0.35);

    // Trigger CPU swing or block as ball approaches crease
    if (this.ball.pos.z >= COURT.stumpsBatZ - 2.8 && !this.isSwinging && !this.isDefending) {
      const batSkill = (batterData?.bat || 7) / 10;
      const willDefend = this.ball.deliveryType === 'lofted' ? false : Math.random() < 0.22;

      if (willDefend) {
        this.setDefensiveStance(true);
      } else {
        // Choose shot based on ball line
        let shot: ShotDirection = 'straight_drive';
        if (this.ball.pos.x < -0.2) {
          shot = this.batter.hand === 'left' ? 'diagonal_leg' : 'diagonal_off';
        } else if (this.ball.pos.x > 0.2) {
          shot = this.batter.hand === 'left' ? 'diagonal_off' : 'diagonal_leg';
        }

        const power = Math.random() < (0.3 + batSkill * 0.4) ? 85 : 65;
        this.triggerSwing(shot, power, batterData, liveStats);
      }
    }
  }

  update(dt: number) {
    // 1. Swing progression
    if (this.isSwinging) {
      this.batter.rate = 24; // High rate for responsive, snap-crisp stroke tracking
      this.swingTimer += dt;
      const progress = this.swingTimer / this.swingDuration;
      if (progress < 1.0) {
        const isLofted =
          this.selectedShotPower > 75 ||
          !!(this.activeBatterData?.hasRage && this.activeLiveStats?.rageActive);

        applyDirectionalSwingPose(
          this.batter.p,
          this.currentShotDir,
          isLofted,
          progress,
          this.batter.hand
        );

        // Continuous contact detection throughout the swing arc
        if (progress >= 0.18 && progress <= 0.72) {
          this.checkBatBallContact(progress);
        }
      } else {
        this.isSwinging = false;
        this.hasConnected = false;
        this.batter.rate = 14;
        const isLefty = this.batter.hand === 'left';
        this.batter.yaw = this.batter.yawT = isLefty ? -Math.PI / 2 : Math.PI / 2;
        setBatterStancePose(this.batter.p, this.batter.hand);
      }
    } else {
      this.batter.rate = 14;
      // 2. Rhythmic stance idle bat-tapping & breathing when standing at the crease
      if (!this.isDefending && Math.abs(this.mx) < 0.05 && Math.abs(this.mz) < 0.05) {
        this.idleTimer += dt;
        applyIdleBatTap(this.batter.p, this.idleTimer, this.batter.hand);
      }
    }
  }
}

