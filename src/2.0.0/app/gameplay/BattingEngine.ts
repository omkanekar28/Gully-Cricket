import * as THREE from 'three';
import { Human } from '../entities/Human';
import { Ball } from '../physics/Ball';
import { COURT } from '../data/courtConfig';
import { Player } from '../data/players';
import { LiveBattingStats, AIDifficulty } from '../data/matchConfig';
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
  isCpuBatter = false;
  cpuGroundStroke = true;
  cpuCustomAimX: number | undefined = undefined;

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
    this.isCpuBatter = false;
    this.cpuGroundStroke = false;
    this.cpuCustomAimX = undefined;

    // Check if ball is already in hitting window right at trigger
    this.checkBatBallContact(0.22);
  }

  triggerCPUSwing(
    shotDir: ShotDirection = 'straight_drive',
    power = 70,
    batterData: Player | null,
    liveStats: LiveBattingStats,
    groundStroke = true,
    customAimX?: number
  ) {
    this.isDefending = false;
    this.isSwinging = true;
    this.hasConnected = false;
    this.swingTimer = 0;
    this.currentShotDir = shotDir;
    this.selectedShotPower = power;
    this.activeBatterData = batterData;
    this.activeLiveStats = liveStats;
    this.isCpuBatter = true;
    this.cpuGroundStroke = groundStroke;
    this.cpuCustomAimX = customAimX;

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
      const groundStroke = this.isCpuBatter ? this.cpuGroundStroke : this.selectedShotPower <= 70;

      const result = executeBatContact(
        this.ball,
        this.activeBatterData,
        this.activeLiveStats || { runs: 0, balls: 0, fatigue: 0, rageActive: false, failedHitsStreak: 0 },
        this.currentShotDir,
        this.selectedShotPower,
        shotType,
        isLefty,
        progress,
        groundStroke,
        this.cpuCustomAimX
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
   * Smarter, harder to dismiss, plays authentic ground strokes to avoid direct wall outs,
   * defends yorkers/lethal deliveries, and clinical gap finding based on difficulty.
   */
  updateCPUBatting(
    dt: number,
    batterData: Player | null,
    liveStats: LiveBattingStats,
    difficulty: AIDifficulty = 'medium'
  ) {
    if (!this.ball.live || this.ball.isHit) return;

    const batZ = this.batter.root.position.z;
    const isLefty = this.batter.hand === 'left';
    const dz = batZ - this.ball.pos.z;
    const vz = Math.max(1.0, this.ball.vel.z);
    const eta = dz / vz;

    // Projected arrival line at crease (anticipates spin breaks & angle)
    const projectedX = THREE.MathUtils.clamp(
      this.ball.pos.x + this.ball.vel.x * Math.max(0, eta),
      -1.2,
      1.2
    );

    // Footwork: slide cleanly into line with projected ball line
    const targetRootX = projectedX - (isLefty ? -0.3 : 0.3);
    const footworkSpeed =
      difficulty === 'hard' ? 0.52 : difficulty === 'medium' ? 0.38 : 0.24;
    this.batter.root.position.x = THREE.MathUtils.lerp(
      this.batter.root.position.x,
      targetRootX,
      footworkSpeed
    );

    // If already defending, ensure bat continues tracking line precisely
    if (this.isDefending) {
      this.batter.root.position.x = THREE.MathUtils.lerp(
        this.batter.root.position.x,
        targetRootX,
        0.5
      );
      return;
    }

    if (this.isSwinging) return;

    // Dynamic timing trigger: sweet spot is at progress ~0.40 of 0.54s swing (= ~0.216s)
    let triggerEta = 0.22;
    if (difficulty === 'hard') {
      triggerEta = 0.215 + (Math.random() * 0.016 - 0.008);
    } else if (difficulty === 'medium') {
      triggerEta = 0.22 + (Math.random() * 0.04 - 0.02);
    } else {
      triggerEta = 0.23 + (Math.random() * 0.10 - 0.05);
    }

    if (eta <= triggerEta && dz > -0.4) {
      const isThreateningStumps = Math.abs(projectedX) < 0.28;
      const isLowBall = this.ball.pos.y < 0.45;
      const isYorker = isLowBall && isThreateningStumps;

      // 1. Decision to Defend
      let willDefend = false;
      if (this.ball.deliveryType === 'lofted') {
        // Never block a lofted floater into a pop-up catch
        willDefend = false;
      } else if (isYorker) {
        // Block lethal yorkers right on the stumps along the carpet
        const blockChance =
          difficulty === 'hard' ? 0.85 : difficulty === 'medium' ? 0.70 : 0.45;
        willDefend = Math.random() < blockChance;
      } else {
        const generalBlockChance =
          difficulty === 'hard' ? 0.06 : difficulty === 'medium' ? 0.14 : 0.26;
        willDefend = Math.random() < generalBlockChance;
      }

      if (willDefend) {
        this.setDefensiveStance(true);
        return;
      }

      // 2. Shot Selection & Clinical Gap Placement
      let shot: ShotDirection = 'straight_drive';
      let customAimX: number | undefined = undefined;

      if (projectedX < -0.35) {
        // Wide outside off
        if (Math.random() < 0.45) {
          shot = 'side_touch_off'; // Cut shot along pavers
        } else {
          shot = isLefty ? 'diagonal_leg' : 'diagonal_off';
          customAimX = -0.32; // Gap between Cover and Mid-Off
        }
      } else if (projectedX > 0.35) {
        // Down leg / on pads
        if (Math.random() < 0.45) {
          shot = 'side_touch_leg'; // Glance along pavers
        } else {
          shot = isLefty ? 'diagonal_off' : 'diagonal_leg';
          customAimX = 0.32; // Gap between Mid-Wicket and Bowler
        }
      } else {
        // Straight on stumps: punch firmly down the ground into bowler gaps for 4!
        shot = 'straight_drive';
        if (difficulty === 'hard' || difficulty === 'medium') {
          // Punch past either side of the bowler
          customAimX = Math.random() < 0.5 ? -0.15 : 0.16;
        }
      }

      // 3. Power & Ground Stroke Control
      let power = 70;
      let groundStroke = true;

      if (difficulty === 'hard') {
        power = Math.random() < 0.65 ? 78 : 72;
        groundStroke = Math.random() < 0.95; // 95% ground strokes (avoids all direct wall outs!)
      } else if (difficulty === 'medium') {
        power = Math.random() < 0.55 ? 72 : 66;
        groundStroke = Math.random() < 0.88;
      } else {
        power = Math.random() < 0.4 ? 68 : 58;
        groundStroke = Math.random() < 0.65; // 35% lofted, gives user catch/out chances
      }

      // Rage boost if active
      if (batterData?.hasRage && liveStats.rageActive) {
        power = 92;
        groundStroke = true; // Even in rage, smash along pavers for a screaming 4!
      }

      this.triggerCPUSwing(shot, power, batterData, liveStats, groundStroke, customAimX);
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

