import { Ball } from '../physics/Ball';
import { COURT } from '../data/courtConfig';
import { checkStumpsBowled, evaluateArenaWallCollisions, CollisionOutcome } from '../physics/Collisions';
import { FieldersManager, CatchResult } from './FieldersManager';
import { Human } from '../entities/Human';

export type RuleOutcomeType =
  | 'FOUR_RUNS'
  | 'TWO_RUNS'
  | 'ONE_RUN'
  | 'DOT'
  | 'WIDE'
  | 'NO_BALL'
  | 'DEAD_BALL'
  | 'BOWLED'
  | 'DIRECT_WALL_OUT'
  | 'OVER_WALL_OUT'
  | 'CAUGHT_OUT'
  | 'NONE';

export interface RuleOutcome {
  type: RuleOutcomeType;
  runs: number;
  isOut: boolean;
  rebowl: boolean;
  title: string;
  desc: string;
  carAlarm?: string;
  catcherFigure?: Human;
  catcherName?: string;
  delayMs?: number;
}

export class RulesEngine {
  deadBallWindowActive = false;
  deadBallRemainingSeconds = 3.0;
  private deadBallTimer: any = null;
  onDeadBallTick?: (secondsLeft: number) => void;
  onDeadBallExpire?: () => void;

  /**
   * Evaluates ball status before bat contact (Wide, No-Ball, Clean Bowled, Dot, or In Flight)
   */
  evaluatePreHit(ball: Ball): RuleOutcome {
    if (!ball.live || ball.isHit) {
      return { type: 'NONE', runs: 0, isOut: false, rebowl: false, title: '', desc: '' };
    }

    // Ball reaches the crease area
    if (ball.pos.z >= COURT.stumpsBatZ - 0.5) {
      // 1. Wide ball: passing more than 1.1m from pitch centerline
      if (ball.pos.x < -1.1 || ball.pos.x > 1.1) {
        return {
          type: 'WIDE',
          runs: 1,
          isOut: false,
          rebowl: true,
          title: 'WIDE BALL',
          desc: '+1 Run (Wide outside tramlines) — Rebowling!',
        };
      }

      // 2. Above Knee No-Ball (knee height is y > 0.65 with 0 bounces)
      if (ball.bounces === 0 && ball.pos.y > 0.65) {
        return {
          type: 'NO_BALL',
          runs: 1,
          isOut: false,
          rebowl: true,
          title: 'NO-BALL',
          desc: '+1 Run (Above Knee Full Toss) — Rebowling!',
        };
      }

      // 3. Clean Bowled
      if (checkStumpsBowled(ball)) {
        return {
          type: 'BOWLED',
          runs: 0,
          isOut: true,
          rebowl: false,
          title: 'BOWLED!',
          desc: 'Clean bowled! Fluorescent plastic stumps uprooted!',
        };
      }

      // 4. Dot ball: safely passed behind the wickets
      if (ball.pos.z > COURT.stumpsBatZ + 0.6) {
        return {
          type: 'DOT',
          runs: 0,
          isOut: false,
          rebowl: false,
          title: 'DOT BALL',
          desc: 'Beaten outside off! No run.',
        };
      }
    }

    // 5. Ball stopped rolling on pitch before reaching crease
    if (ball.pos.z >= COURT.stumpsBowlZ + 2.0 && ball.vel.length() < 0.25 && ball.pos.y <= 0.1) {
      return {
        type: 'DOT',
        runs: 0,
        isOut: false,
        rebowl: false,
        title: 'DOT BALL',
        desc: 'Ball stopped rolling on pavers.',
      };
    }

    return { type: 'NONE', runs: 0, isOut: false, rebowl: false, title: '', desc: '' };
  }

  /**
   * Evaluates post-hit collisions (Boundary walls, cars, fielder catches, gap rolls)
   */
  evaluatePostHit(ball: Ball, fielders: FieldersManager, bowler: Human): RuleOutcome {
    if (!ball.live || !ball.isHit) {
      return { type: 'NONE', runs: 0, isOut: false, rebowl: false, title: '', desc: '' };
    }

    // 1. Boundary Wall Collisions
    const wallCollision: CollisionOutcome = evaluateArenaWallCollisions(ball);
    if (wallCollision.type !== 'NONE') {
      let outcomeType: RuleOutcomeType = 'NONE';
      if (wallCollision.type === 'FOUR_RUNS') outcomeType = 'FOUR_RUNS';
      else if (wallCollision.type === 'TWO_RUNS') outcomeType = 'TWO_RUNS';
      else if (wallCollision.type === 'ONE_RUN') outcomeType = 'ONE_RUN';
      else if (wallCollision.type === 'DIRECT_WALL_OUT') outcomeType = 'DIRECT_WALL_OUT';
      else if (wallCollision.type === 'OVER_WALL_OUT') outcomeType = 'OVER_WALL_OUT';

      return {
        type: outcomeType,
        runs: wallCollision.runs,
        isOut: wallCollision.isOut,
        rebowl: false,
        title: wallCollision.title,
        desc: wallCollision.desc,
        carAlarm: wallCollision.carName,
      };
    }

    // 2. Fielder Interception & Catches (Direct catch or one-drop catch)
    const catchResult: CatchResult = fielders.checkInterceptions(ball, bowler);
    if (catchResult.intercepted) {
      if (catchResult.isOut) {
        return {
          type: 'CAUGHT_OUT',
          runs: 0,
          isOut: true,
          rebowl: false,
          title: catchResult.catchType || 'CAUGHT OUT!',
          desc: `${catchResult.catchType || 'Catch'} taken cleanly by ${catchResult.catcherName}!`,
          catcherFigure: catchResult.fielder,
          catcherName: catchResult.catcherName,
          delayMs: 2400,
        };
      } else {
        const delay = catchResult.isDrop ? 2200 : 1600;
        const desc = catchResult.isDrop
          ? `${catchResult.catcherName} spilled the catch! 1 run taken.`
          : `Stopped cleanly by ${catchResult.catcherName} — 1 run.`;
        return {
          type: 'ONE_RUN',
          runs: 1,
          isOut: false,
          rebowl: false,
          title: catchResult.isDrop ? 'CATCH DROPPED!' : 'FIELDED — 1 RUN',
          desc: desc,
          delayMs: delay,
        };
      }
    }

    // 3. Ball settles to rest in open pitch gap
    if (ball.vel.length() < 0.4 && ball.pos.y <= 0.1) {
      return {
        type: 'ONE_RUN',
        runs: 1,
        isOut: false,
        rebowl: false,
        title: 'SAFE HIT — 1 RUN!',
        desc: 'Ball pushed into open space on pavers for a safe single.',
      };
    }

    return { type: 'NONE', runs: 0, isOut: false, rebowl: false, title: '', desc: '' };
  }

  /**
   * Starts the 3-second Dead Ball privilege window for the batting team
   */
  startDeadBallWindow(onTick: (secondsLeft: number) => void, onExpire: () => void) {
    this.deadBallWindowActive = true;
    this.deadBallRemainingSeconds = 3.0;
    this.onDeadBallTick = onTick;
    this.onDeadBallExpire = onExpire;

    if (this.deadBallTimer) clearInterval(this.deadBallTimer);

    this.deadBallTimer = setInterval(() => {
      this.deadBallRemainingSeconds -= 0.1;
      if (this.onDeadBallTick) this.onDeadBallTick(this.deadBallRemainingSeconds);

      if (this.deadBallRemainingSeconds <= 0) {
        this.clearDeadBallWindow();
        if (this.onDeadBallExpire) this.onDeadBallExpire();
      }
    }, 100);
  }

  clearDeadBallWindow() {
    if (this.deadBallTimer) {
      clearInterval(this.deadBallTimer);
      this.deadBallTimer = null;
    }
    this.deadBallWindowActive = false;
    this.deadBallRemainingSeconds = 0;
  }
}

