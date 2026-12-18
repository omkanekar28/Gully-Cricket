/**
 * Office Gully Cricket - Court Dimensions & Rules Configuration (Version 2.1.0)
 * Replicates the authentic Boca De Vaca lane in Panaji, Goa.
 */

export interface CourtDimensions {
  width: number;
  frontWallZ: number;
  backWallZ: number;
  midZ: number;
  stumpsBatZ: number;
  stumpsBowlZ: number;
  batX: number;
  wallHeight: number;
}

/**
 * 3D Arena Dimensions:
 * - Batting end at +Z (Z ≈ 11.2)
 * - Bowling end at -Z (Z ≈ 0.0)
 * - Left wall at -5.8, Right wall at +5.8 (11.6m width)
 */
export const COURT: CourtDimensions = {
  width: 11.6,       // Left wall at -5.8, Right wall at +5.8 (authentic Goan lane width)
  frontWallZ: -14.5, // 4-Run Boundary: low curb & open to parked car area
  backWallZ: 13.8,   // Behind batsman
  midZ: -2.5,        // Divider for side wall: closer half = 1 run, further half = 2 runs
  stumpsBatZ: 11.2,  // Batsman wicket position
  stumpsBowlZ: 0.0,   // Bowler crease position
  batX: 0.34,        // Standing slightly to the left/right of the wicket
  wallHeight: 1.05,  // Waist-height Goan red laterite stone wall
};

/**
 * Boundary Wall Scoring & Gully House Rules
 */
export const GULLY_RULES = {
  scoring: {
    frontWallRuns: 4,      // 1+ ground bounce hitting front wall
    farSideWallRuns: 2,    // 1+ ground bounce hitting side wall beyond midZ (-2.5)
    nearSideWallRuns: 1,   // 1+ ground bounce hitting side wall closer to batsman
  },
  dismissals: {
    directHitWallOut: true,   // Direct hit on ANY wall without a bounce is OUT!
    directOverWallOut: true,  // Direct hit sailing over the wall is OUT!
    oneDropCatchOut: true,    // Direct catch OR 1-drop (one bounce) catch is OUT!
    cleanBowledOut: true,     // Ball hitting stumps is OUT!
  },
  bowling: {
    underarmOnly: true,       // Underarm standing delivery only
    maxBounceAllowed: 1,      // 2 or more ground bounces = Dead Ball
    kneeHeightNoBall: true,   // Full toss above batsman's knee is NO-BALL
    deadBallReactionTime: 3.0,// 3-second window for batsman/bowler to call dead
  },
} as const;

/**
 * Helper to determine runs scored when ball strikes a boundary wall.
 * Returns { runs: number, isOut: boolean }
 */
export function evaluateWallHit(hitZ: number, bounceCount: number): { runs: number; isOut: boolean; label: string } {
  // Direct hit on any wall without ground bounce is OUT!
  if (bounceCount < 1) {
    return { runs: 0, isOut: true, label: 'DIRECT HIT WALL! OUT!' };
  }

  // Front Wall (Boundary 4)
  if (hitZ <= COURT.frontWallZ + 0.3) {
    return { runs: GULLY_RULES.scoring.frontWallRuns, isOut: false, label: 'FOUR RUNS! 💥' };
  }

  // Far side wall (2 runs)
  if (hitZ <= COURT.midZ) {
    return { runs: GULLY_RULES.scoring.farSideWallRuns, isOut: false, label: 'TWO RUNS! ✌️' };
  }

  // Near side wall (1 run)
  return { runs: GULLY_RULES.scoring.nearSideWallRuns, isOut: false, label: 'ONE RUN! 🏃' };
}

