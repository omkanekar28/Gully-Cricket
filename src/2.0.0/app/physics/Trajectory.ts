import * as THREE from 'three';
import { COURT } from '../data/courtConfig';
import { BowlType } from '../gameplay/PitchMarker';
import { Ball } from './Ball';

export interface LaunchParams {
  deliveryType: BowlType;
  targetX: number;
  targetZ: number;
  speedMult?: number;
  confNorm?: number;
}

export function launchUnderarmDelivery(ball: Ball, params: LaunchParams) {
  const { deliveryType, targetX, targetZ } = params;
  const speedMult = params.speedMult ?? 1.0;
  const confNorm = params.confNorm ?? 0.6;

  ball.deliveryType = deliveryType;

  let baseSpeedZ = 10.5;
  let spinTurn = 0;

  if (deliveryType === 'flat') {
    baseSpeedZ = 10.5 + confNorm * 1.5;
  } else if (deliveryType === 'lofted') {
    baseSpeedZ = 7.5;
  } else if (deliveryType === 'legspin') {
    baseSpeedZ = 8.8 + confNorm * 0.8;
    spinTurn = 2.3 * (0.85 + confNorm * 0.45);
  } else if (deliveryType === 'offspin') {
    baseSpeedZ = 8.8 + confNorm * 0.8;
    spinTurn = -2.3 * (0.85 + confNorm * 0.45);
  }

  const finalSpeedZ = baseSpeedZ * speedMult;

  // Release position
  const x0 = 0.15;
  const y0 = 0.65;
  const z0 = COURT.stumpsBowlZ + 0.3;
  const yDrop = 0.09;
  const g = 9.81;

  const tDrop = Math.max(0.25, (targetZ - z0) / finalSpeedZ);
  let vy0 = (yDrop - y0 + 0.5 * g * (tDrop * tDrop)) / tDrop;
  if (deliveryType === 'lofted') {
    vy0 += 1.2;
  }
  const vx0 = (targetX - x0) / tDrop;

  ball.live = true;
  ball.isHit = false;
  ball.isPopUpTrap = false;
  ball.bounces = 0;
  ball.bouncesBeforeCrease = 0;
  ball.bouncesPostHit = 0;
  ball.spinTurn = spinTurn;

  ball.pos.set(x0, y0, z0);
  ball.vel.set(vx0, vy0, finalSpeedZ);
  ball.group.visible = true;
  ball.syncMesh();
}

/**
 * Integrates ball motion: gravity, air drag, velocity, and paver bounce
 */
export function updateBallTrajectory(
  ball: Ball,
  dt: number,
  onBounce?: (impactSpeed: number) => void
) {
  if (!ball.live) return;

  // 1. Realistic Earth Gravity
  const g = 9.81;
  ball.vel.y -= g * dt;

  // 2. Air drag
  ball.vel.multiplyScalar(Math.max(0, 1 - 0.032 * dt));

  // 3. Position step
  ball.pos.addScaledVector(ball.vel, dt);

  // 4. Paver bounce & friction
  processPaverBounce(ball, dt, onBounce);

  // 5. Update mesh & shadow
  ball.syncMesh();
}

/**
 * Applies Paver bounce physics, restitution, spin-turn break, and rolling friction
 */
export function processPaverBounce(
  ball: Ball,
  dt: number,
  onBounce?: (impactSpeed: number) => void
) {
  if (ball.pos.y <= 0.09) {
    ball.pos.y = 0.09;

    // Bounce impact
    if (ball.vel.y < 0) {
      const vy = -ball.vel.y;
      ball.bounces++;
      if (ball.isHit) ball.bouncesPostHit++;

      const restitution = ball.isHit ? 0.66 : 0.7;

      if (vy > 0.45) {
        ball.vel.y = vy * restitution;
        ball.vel.x *= 0.92;
        ball.vel.z *= 0.92;
        onBounce?.(vy);
      } else {
        ball.vel.y = 0; // Settles to smooth roll
      }

      if (!ball.isHit && ball.pos.z < COURT.stumpsBatZ - 0.4) {
        ball.bouncesBeforeCrease++;
      }

      // Apply spin break on pitch bounce
      if (!ball.isHit && ball.spinTurn !== 0) {
        ball.vel.x += ball.spinTurn;
        ball.spinTurn = 0;
      }
    }

    // Rolling friction
    if (ball.vel.y === 0) {
      const rollSpeed = Math.hypot(ball.vel.x, ball.vel.z);
      if (rollSpeed > 0) {
        const newSpeed = Math.max(0, rollSpeed - 2.8 * dt);
        ball.vel.x *= newSpeed / rollSpeed;
        ball.vel.z *= newSpeed / rollSpeed;
      }
    }
  }
}
