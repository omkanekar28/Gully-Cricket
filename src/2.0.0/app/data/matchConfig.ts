/**
 * Office Gully Cricket - Match State & Gameplay Controls Configuration (Version 2.0.0)
 */

import { Player } from './players';

export type TossChoice = 'bat' | 'bowl';
export type ShotType = 'safe' | 'risky';
export type ShotAim = 'left' | 'mid' | 'right';
export type BowlType = 'flat' | 'lofted' | 'legspin' | 'offspin';
export type FieldPreset = 'attacking' | 'balanced' | 'defensive';
export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface TeamScoreHistory {
  ballIndex: number;
  type: 'run' | 'wicket' | 'wide' | 'noball' | 'dead' | 'dot';
  runs: number;
  description: string;
}

export interface ScoreHistoryItem {
  type: number | 'out' | 'extra';
  label: string;
}

export interface Scorecard {
  runs: number;
  wickets: number;
  ballsDone: number;
  oversDone: number;
  history: ScoreHistoryItem[];
}

export interface TeamState {
  name: string;
  squad: Player[];
  isUser: boolean;
  scores: Scorecard;
}

export interface MatchConfig {
  userTossChoice: TossChoice;
  overs: number;
  teamSize: number;
  trialBallEnabled: boolean;
  difficulty: AIDifficulty;
  currentInnings: 1 | 2;
  teamA: TeamState;
  teamB: TeamState;
  innings1Team: TeamState | null;
  innings2Team: TeamState | null;
  targetScore: number | null;
  currentBatsman: Player | null;
  currentBowler: Player | null;
  bowlersUsedInInnings: number[]; // Player IDs
}

export interface LiveBattingStats {
  runs: number;
  balls: number;
  fatigue: number;
  rageActive: boolean;
  failedHitsStreak: number;
}

export interface LiveBowlingStats {
  runsConceded: number;
  wicketsTaken: number;
  ballsBowled: number;
  fatigue: number;
}

export function createDefaultMatchConfig(): MatchConfig {
  return {
    userTossChoice: 'bat',
    overs: 3,
    teamSize: 3,
    trialBallEnabled: true,
    difficulty: 'medium',
    currentInnings: 1,
    teamA: {
      name: 'TEAM A (You)',
      squad: [],
      isUser: true,
      scores: { runs: 0, wickets: 0, ballsDone: 0, oversDone: 0, history: [] },
    },
    teamB: {
      name: 'TEAM B (CPU)',
      squad: [],
      isUser: false,
      scores: { runs: 0, wickets: 0, ballsDone: 0, oversDone: 0, history: [] },
    },
    innings1Team: null,
    innings2Team: null,
    targetScore: null,
    currentBatsman: null,
    currentBowler: null,
    bowlersUsedInInnings: [],
  };
}

export function createDefaultBattingStats(): LiveBattingStats {
  return {
    runs: 0,
    balls: 0,
    fatigue: 0,
    rageActive: false,
    failedHitsStreak: 0,
  };
}

export function createDefaultBowlingStats(): LiveBowlingStats {
  return {
    runsConceded: 0,
    wicketsTaken: 0,
    ballsBowled: 0,
    fatigue: 0,
  };
}

