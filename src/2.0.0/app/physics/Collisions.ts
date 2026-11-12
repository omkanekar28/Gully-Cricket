import * as THREE from 'three';
import { COURT } from '../data/courtConfig';
import { Ball } from './Ball';

export type CollisionOutcomeType =
  | 'FOUR_RUNS'
  | 'TWO_RUNS'
  | 'ONE_RUN'
  | 'DIRECT_WALL_OUT'
  | 'OVER_WALL_OUT'
  | 'CLEAN_BOWLED'
  | 'CAR_ALARM_HIT'
  | 'NONE';

export interface CollisionOutcome {
  type: CollisionOutcomeType;
  runs: number;
  isOut: boolean;
  carName?: string;
  title: string;
  desc: string;
}

export function checkStumpsBowled(ball: Ball): boolean {
  if (ball.isHit) return false;
  return (
    ball.pos.z >= COURT.stumpsBatZ - 0.25 &&
    ball.pos.z <= COURT.stumpsBatZ + 0.35 &&
    Math.abs(ball.pos.x) < 0.25 &&
    ball.pos.y < 0.78
  );
}

export function evaluateArenaWallCollisions(ball: Ball): CollisionOutcome {
  if (!ball.isHit) return { type: 'NONE', runs: 0, isOut: false, title: '', desc: '' };

  // 1. Aerial Out: Cleared boundary walls directly
  const overPerimeter =
    ball.pos.z < COURT.frontWallZ ||
    ball.pos.x < -COURT.width / 2 ||
    ball.pos.x > COURT.width / 2;

  if (overPerimeter && ball.pos.y > COURT.wallHeight) {
    let carHitName: string | undefined;
    if (ball.pos.z < COURT.frontWallZ) {
      carHitName = ball.pos.x < 0 ? 'Ford Endeavour' : 'Suzuki Baleno';
    }
    return {
      type: 'OVER_WALL_OUT',
      runs: 0,
      isOut: true,
      carName: carHitName,
      title: 'OVER THE WALL - OUT!',
      desc: 'Direct hit cleared the boundary! (Lost Ball Penalty)',
    };
  }

  // 2. Front Wall: 4 RUNS (1+ ground bounce required; direct hit = OUT!)
  if (ball.pos.z <= COURT.frontWallZ) {
    ball.pos.z = COURT.frontWallZ;
    ball.vel.z = -ball.vel.z * 0.45;
    ball.vel.y = Math.abs(ball.vel.y) * 0.5 + 0.8;

    if (ball.bouncesPostHit === 0) {
      return {
        type: 'DIRECT_WALL_OUT',
        runs: 0,
        isOut: true,
        title: 'DIRECT WALL HIT - OUT!',
        desc: 'Direct hit on front wall without bouncing! (Direct Wall = Out)',
      };
    }
    return {
      type: 'FOUR_RUNS',
      runs: 4,
      isOut: false,
      title: 'FOUR RUNS! 💥',
      desc: 'FRONT WALL - 4 RUNS!',
    };
  }

  // 3. Side Walls: (1+ ground bounce required; direct hit = OUT!)
  if (ball.pos.x <= -COURT.width / 2 || ball.pos.x >= COURT.width / 2) {
    ball.vel.x = -ball.vel.x * 0.45;
    ball.vel.y = Math.abs(ball.vel.y) * 0.5 + 0.8;

    if (ball.bouncesPostHit === 0) {
      return {
        type: 'DIRECT_WALL_OUT',
        runs: 0,
        isOut: true,
        title: 'DIRECT WALL HIT - OUT!',
        desc: 'Direct hit on side wall without bouncing! (Direct Wall = Out)',
      };
    }

    if (ball.pos.z < COURT.midZ) {
      return {
        type: 'TWO_RUNS',
        runs: 2,
        isOut: false,
        title: 'TWO RUNS! ✌️',
        desc: 'FAR SIDE WALL - 2 RUNS!',
      };
    }

    return {
      type: 'ONE_RUN',
      runs: 1,
      isOut: false,
      title: 'ONE RUN! 🏃',
      desc: 'CLOSE SIDE WALL - 1 RUN!',
    };
  }

  return { type: 'NONE', runs: 0, isOut: false, title: '', desc: '' };
}

