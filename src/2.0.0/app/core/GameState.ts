import { Player, PLAYERS } from '../data/players';
import { Scorecard, LiveBattingStats, LiveBowlingStats, AIDifficulty } from '../data/matchConfig';

export interface MatchTeam {
  name: string;
  isUser: boolean;
  squad: Player[];
  scores: Scorecard;
}

export interface MatchSummary {
  winner: 'TEAM1' | 'TEAM2' | 'TIE';
  title: string;
  desc: string;
  team1ScoreStr: string;
  team2ScoreStr: string;
}

export class GameState {
  currentInnings: 1 | 2 = 1;
  overs = 2; // Default 2 overs match (12 balls)
  targetScore: number | null = null;

  innings1Team!: MatchTeam;
  innings2Team!: MatchTeam;

  currentBatsman: Player | null = null;
  currentBowler: Player | null = null;
  bowlersUsedInInnings: string[] = [];

  liveBattingStats: LiveBattingStats = {
    runs: 0,
    balls: 0,
    fatigue: 0,
    rageActive: false,
    failedHitsStreak: 0,
  };

  liveBowlingStats: LiveBowlingStats = {
    ballsBowled: 0,
    runsConceded: 0,
    wicketsTaken: 0,
    fatigue: 0,
  };

  isMatchFinished = false;
  trialBallEnabled = true;
  difficulty: AIDifficulty = 'medium';

  constructor() {
    this.initDefaultMatch();
  }

  get isTrialBallActive(): boolean {
    return this.trialBallEnabled && this.battingTeam.scores.ballsDone === 0;
  }

  initDefaultMatch() {
    // Default 3v3 matchup: Om's 11 vs Shubham's 11
    const squad1 = [PLAYERS[6], PLAYERS[0], PLAYERS[1]]; // Om, Amrit, Darren
    const squad2 = [PLAYERS[12], PLAYERS[3], PLAYERS[10]]; // Shubham, Melroy, Ralph

    this.innings1Team = {
      name: "Om's XI",
      isUser: true,
      squad: squad1,
      scores: { runs: 0, wickets: 0, ballsDone: 0, oversDone: 0, history: [] },
    };

    this.innings2Team = {
      name: "Shubham's XI",
      isUser: false,
      squad: squad2,
      scores: { runs: 0, wickets: 0, ballsDone: 0, oversDone: 0, history: [] },
    };

    this.currentInnings = 1;
    this.targetScore = null;
    this.isMatchFinished = false;

    this.currentBatsman = this.innings1Team.squad[0];
    this.currentBowler = this.innings2Team.squad[0];
    this.bowlersUsedInInnings = [this.currentBowler.name];

    this.resetLiveStats();
  }

  startDraftedMatch(
    squadA: Player[],
    squadB: Player[],
    overs = 2,
    userBattingFirst = true,
    trialBallEnabled = true,
    difficulty: AIDifficulty = 'medium',
    teamAName?: string,
    teamBName?: string
  ) {
    this.overs = overs;
    this.trialBallEnabled = trialBallEnabled;
    this.difficulty = difficulty;
    const nameA = teamAName || `${squadA[0].name}'s XI`;
    const nameB = teamBName || `${squadB[0].name}'s XI`;

    const teamA: MatchTeam = {
      name: nameA,
      isUser: true,
      squad: [...squadA],
      scores: { runs: 0, wickets: 0, ballsDone: 0, oversDone: 0, history: [] },
    };

    const teamB: MatchTeam = {
      name: nameB,
      isUser: false,
      squad: [...squadB],
      scores: { runs: 0, wickets: 0, ballsDone: 0, oversDone: 0, history: [] },
    };

    if (userBattingFirst) {
      this.innings1Team = teamA;
      this.innings2Team = teamB;
    } else {
      this.innings1Team = teamB;
      this.innings2Team = teamA;
    }

    this.currentInnings = 1;
    this.targetScore = null;
    this.isMatchFinished = false;

    this.currentBatsman = this.innings1Team.squad[0];
    this.currentBowler = this.innings2Team.squad[0];
    this.bowlersUsedInInnings = [this.currentBowler.name];

    this.resetLiveStats();
  }

  get battingTeam(): MatchTeam {
    return this.currentInnings === 1 ? this.innings1Team : this.innings2Team;
  }

  get bowlingTeam(): MatchTeam {
    return this.currentInnings === 1 ? this.innings2Team : this.innings1Team;
  }

  resetLiveStats() {
    this.liveBattingStats = {
      runs: 0,
      balls: 0,
      fatigue: 0,
      rageActive: false,
      failedHitsStreak: 0,
    };
    this.liveBowlingStats = {
      ballsBowled: 0,
      runsConceded: 0,
      wicketsTaken: 0,
      fatigue: 0,
    };
  }

  recordExtra(type: 'WIDE' | 'NO_BALL') {
    this.battingTeam.scores.runs += 1;
    this.liveBowlingStats.runsConceded += 1;
    this.battingTeam.scores.history.push({
      type: 'extra',
      label: type === 'WIDE' ? 'Wd' : 'Nb',
    });
  }

  recordDot() {
    this.battingTeam.scores.ballsDone++;
    this.liveBattingStats.balls++;
    this.liveBattingStats.failedHitsStreak++;
    this.liveBowlingStats.ballsBowled++;
    this.battingTeam.scores.history.push({ type: 0, label: '0' });
  }

  recordRuns(runs: number) {
    this.battingTeam.scores.runs += runs;
    this.battingTeam.scores.ballsDone++;
    this.liveBattingStats.runs += runs;
    this.liveBattingStats.failedHitsStreak = 0;
    this.liveBowlingStats.runsConceded += runs;
    this.liveBowlingStats.ballsBowled++;
    this.battingTeam.scores.history.push({ type: runs, label: `${runs}` });
  }

  recordWicket(typeStr: string) {
    this.battingTeam.scores.wickets++;
    this.battingTeam.scores.ballsDone++;
    this.liveBowlingStats.wicketsTaken++;
    this.liveBowlingStats.ballsBowled++;
    this.battingTeam.scores.history.push({ type: 'out', label: 'W' });
  }

  checkAllOut(): boolean {
    return this.battingTeam.scores.wickets >= this.battingTeam.squad.length;
  }

  advanceToNextBatter(): Player | null {
    if (this.checkAllOut()) return null;
    const nextBatter = this.battingTeam.squad[this.battingTeam.scores.wickets];
    this.currentBatsman = nextBatter;
    this.liveBattingStats = {
      runs: 0,
      balls: 0,
      fatigue: 0,
      rageActive: false,
      failedHitsStreak: 0,
    };
    return nextBatter;
  }

  checkTargetChased(): boolean {
    if (this.currentInnings === 2 && this.targetScore !== null) {
      return this.innings2Team.scores.runs >= this.targetScore;
    }
    return false;
  }

  checkOverComplete(): boolean {
    return this.battingTeam.scores.ballsDone > 0 && this.battingTeam.scores.ballsDone % 6 === 0;
  }

  checkInningsComplete(): boolean {
    if (this.checkAllOut()) return true;
    const oversBowled = Math.floor(this.battingTeam.scores.ballsDone / 6);
    return oversBowled >= this.overs;
  }

  advanceToNextInnings() {
    if (this.currentInnings === 1) {
      this.targetScore = this.innings1Team.scores.runs + 1;
      this.currentInnings = 2;
      this.bowlersUsedInInnings = [];
      this.currentBatsman = this.innings2Team.squad[0];
      this.currentBowler = this.innings1Team.squad[0];
      this.bowlersUsedInInnings.push(this.currentBowler.name);
      this.resetLiveStats();
    } else {
      this.isMatchFinished = true;
    }
  }

  getSummary(): MatchSummary {
    const t1 = this.innings1Team;
    const t2 = this.innings2Team;
    const t1Score = `${t1.scores.runs}/${t1.scores.wickets} (${Math.floor(t1.scores.ballsDone / 6)}.${t1.scores.ballsDone % 6} ov)`;
    const t2Score = `${t2.scores.runs}/${t2.scores.wickets} (${Math.floor(t2.scores.ballsDone / 6)}.${t2.scores.ballsDone % 6} ov)`;

    if (t2.scores.runs >= (this.targetScore || 999)) {
      return {
        winner: 'TEAM2',
        title: `${t2.name.toUpperCase()} WINS! 🏆`,
        desc: `Chased down ${this.targetScore} runs with wickets to spare!`,
        team1ScoreStr: t1Score,
        team2ScoreStr: t2Score,
      };
    } else if (t2.scores.runs === (this.targetScore! - 1)) {
      return {
        winner: 'TIE',
        title: "IT'S A TIE / SUPER OVER! 🤝",
        desc: `Both teams finished level on ${t1.scores.runs} runs! Absolute Gully Classic!`,
        team1ScoreStr: t1Score,
        team2ScoreStr: t2Score,
      };
    } else {
      return {
        winner: 'TEAM1',
        title: `${t1.name.toUpperCase()} WINS! 🏆`,
        desc: `Successfully defended total by ${t1.scores.runs - t2.scores.runs} runs!`,
        team1ScoreStr: t1Score,
        team2ScoreStr: t2Score,
      };
    }
  }
}

