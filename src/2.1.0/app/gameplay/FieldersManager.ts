import * as THREE from 'three';
import { Human } from '../entities/Human';
import { COURT } from '../data/courtConfig';
import { Player } from '../data/players';
import { Ball } from '../physics/Ball';
import { triggerReaction } from '../entities/AnimationSystem';

export type FieldPreset = 'balanced' | 'close' | 'deep';

export interface CatchResult {
  intercepted: boolean;
  isOut: boolean;
  catchType?: 'DIRECT CATCH!' | 'ONE-DROP CATCH!' | 'CAUGHT & BOWLED - OUT!' | 'CAUGHT CLOSE IN - OUT!';
  catcherName?: string;
  fielder?: Human;
  isDrop?: boolean;
}

export class FieldersManager {
  scene: THREE.Scene;
  fielders: Human[] = [];
  preset: FieldPreset = 'balanced';

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    for (let i = 0; i < 6; i++) {
      const f = new Human({
        scene: this.scene,
        hasBat: false,
        shirt: 0x2563eb,
        pants: 0x1f2937,
        scale: 0.92,
      });
      this.fielders.push(f);
    }

    this.applyPreset('balanced');
  }

  setFieldingTeamSquad(squad: Player[], currentBowlerName?: string) {
    // Filter out bowler from fielding lineup
    const nonBowlers = squad.filter((p) => p.name !== currentBowlerName);

    this.fielders.forEach((f, idx) => {
      if (idx < nonBowlers.length) {
        f.applyProfile(nonBowlers[idx]);
      }
    });
  }

  applyPreset(preset: FieldPreset) {
    this.preset = preset;
    let coords: { x: number; z: number }[] = [];

    if (preset === 'balanced') {
      coords = [
        { x: -3.2, z: 6.0 },   // Cover
        { x: 3.2, z: 6.0 },    // Mid-wicket
        { x: -3.5, z: -3.0 },  // Deep off
        { x: 3.5, z: -3.0 },   // Deep leg
        { x: 0.0, z: -11.5 },  // Straight boundary guard
        { x: -2.0, z: 1.0 },   // Mid-off
      ];
    } else if (preset === 'close') {
      // Wall Trap
      coords = [
        { x: -2.0, z: 8.5 },
        { x: 2.0, z: 8.5 },
        { x: -2.6, z: 5.0 },
        { x: 2.6, z: 5.0 },
        { x: -3.8, z: 0.0 },
        { x: 3.8, z: 0.0 },
      ];
    } else {
      // Deep Defense
      coords = [
        { x: -3.8, z: -9.0 },
        { x: 3.8, z: -9.0 },
        { x: -1.6, z: -12.2 },
        { x: 1.6, z: -12.2 },
        { x: -3.2, z: 2.0 },
        { x: 3.2, z: 2.0 },
      ];
    }

    this.fielders.forEach((f, idx) => {
      if (idx < coords.length) {
        f.root.visible = true;
        const targetYaw = Math.atan2(0 - coords[idx].x, COURT.stumpsBatZ - coords[idx].z);
        f.place(coords[idx].x, coords[idx].z, targetYaw);
      } else {
        f.root.visible = false;
      }
    });
  }

  checkInterceptions(ball: Ball, bowler: Human): CatchResult {
    if (!ball.live || !ball.isHit) {
      return { intercepted: false, isOut: false };
    }

    // 1. Bowler interception / Caught & Bowled
    const bdx = ball.pos.x - bowler.root.position.x;
    const bdz = ball.pos.z - bowler.root.position.z;
    const bdist = Math.hypot(bdx, bdz);

    if (bdist < 1.5 && ball.isPopUpTrap) {
      const bowlerName = bowler.playerData?.name || 'Bowler';
      triggerReaction('fielder_catch', { fielder: bowler, catcherName: bowlerName, ballBounce: 0 });
      return {
        intercepted: true,
        isOut: true,
        catchType: 'CAUGHT & BOWLED - OUT!',
        catcherName: bowlerName,
        fielder: bowler,
      };
    }

    // 2. Fielders Interception
    for (const f of this.fielders) {
      if (!f.root.visible) continue;
      const dx = ball.pos.x - f.root.position.x;
      const dz = ball.pos.z - f.root.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 1.4) {
        const catcherName = f.playerData?.name || 'Fielder';

        // Pop up trap catch
        if (ball.isPopUpTrap) {
          triggerReaction('fielder_catch', { fielder: f, catcherName: catcherName, ballBounce: 0 });
          return {
            intercepted: true,
            isOut: true,
            catchType: 'CAUGHT CLOSE IN - OUT!',
            catcherName: catcherName,
            fielder: f,
          };
        }

        // Direct Catch (0 bounces post-hit) or One-Drop Catch (1 bounce post-hit)
        const isAirCatch = ball.bouncesPostHit === 0 && ball.pos.y > 0.18 && ball.pos.y < 2.2;
        const isOneDropCatch = ball.bouncesPostHit === 1 && ball.pos.y > 0.15 && ball.pos.y < 1.6;
        const isCatchEligible = isAirCatch || isOneDropCatch;

        const fieldingSkill = (f.playerData?.field || 6) / 10;
        // Direct catches are cleaner; one-drop catches on pavers have lower success rate
        const catchProb = isAirCatch
          ? 0.45 + fieldingSkill * 0.35
          : 0.28 + fieldingSkill * 0.28;
        const takesCatch = Math.random() < catchProb;

        if (isCatchEligible && takesCatch) {
          const catchType = isAirCatch ? 'DIRECT CATCH!' : 'ONE-DROP CATCH!';
          triggerReaction('fielder_catch', {
            fielder: f,
            catcherName: catcherName,
            ballBounce: ball.bouncesPostHit,
          });
          return {
            intercepted: true,
            isOut: true,
            catchType: catchType,
            catcherName: catcherName,
            fielder: f,
          };
        }

        // Catch dropped or ground stop
        ball.vel.set(0, 0, 0);
        const isDrop = isCatchEligible && !takesCatch;
        if (isDrop && Math.random() < 0.3) {
          triggerReaction('fielder_drop_tantrum', { fielder: f });
        }

        return {
          intercepted: true,
          isOut: false,
          catcherName: catcherName,
          fielder: f,
          isDrop: isDrop,
        };
      }
    }

    return { intercepted: false, isOut: false };
  }

  update(dt: number) {
    this.fielders.forEach((f) => {
      if (f.root.visible) {
        f.update(dt);
      }
    });
  }
}

