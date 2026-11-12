import { GameState } from '../core/GameState';
import { World } from '../scene/World';

export class TvScoreboardHUD {
  container: HTMLDivElement;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'gully-tv-hud';
    this.container.style.position = 'fixed';
    this.container.style.top = '12px';
    this.container.style.left = '50%';
    this.container.style.transform = 'translateX(-50%)';
    this.container.style.color = '#f8fafc';
    this.container.style.fontFamily = '"Bricolage Grotesque", system-ui, sans-serif';
    this.container.style.fontSize = '13px';
    this.container.style.textAlign = 'center';
    this.container.style.background = 'rgba(15, 23, 42, 0.92)';
    this.container.style.backdropFilter = 'blur(12px)';
    (this.container.style as any).webkitBackdropFilter = 'blur(12px)';
    this.container.style.padding = '10px 20px';
    this.container.style.borderRadius = '16px';
    this.container.style.border = '1px solid rgba(245, 158, 11, 0.4)';
    this.container.style.boxShadow = '0 8px 32px rgba(0,0,0,0.55)';
    this.container.style.zIndex = '100';
    this.container.style.maxWidth = '95vw';
    this.container.style.pointerEvents = 'auto';

    document.body.appendChild(this.container);
  }

  update(gameState: GameState, world: World) {
    const camNames: Record<string, string> = {
      bat: 'Bat Cam',
      bowl: 'Bowl Cam',
      side: 'Side Cam',
      high: 'High Cam',
    };

    const batting = gameState.battingTeam;
    const currentBat = gameState.currentBatsman;
    const currentBowl = gameState.currentBowler;

    const runs = batting.scores.runs;
    const wickets = batting.scores.wickets;
    const oversStr = `${Math.floor(batting.scores.ballsDone / 6)}.${batting.scores.ballsDone % 6}`;

    // Recent over dots history
    const recentBalls = batting.scores.history.slice(-6);
    const dotsHtml = recentBalls
      .map((b) => {
        let bg = 'rgba(51, 65, 85, 0.9)';
        let col = '#e2e8f0';
        if (b.type === 4) {
          bg = '#16a34a';
          col = '#ffffff';
        } else if (b.type === 2) {
          bg = '#2563eb';
          col = '#ffffff';
        } else if (b.type === 'out') {
          bg = '#dc2626';
          col = '#ffffff';
        } else if (b.type === 'extra') {
          bg = '#d97706';
          col = '#ffffff';
        }
        return `<span style="background:${bg}; color:${col}; padding:2px 7px; border-radius:6px; font-weight:800; font-size:11px; margin:0 2px;">${b.label}</span>`;
      })
      .join('');

    const targetStr =
      gameState.currentInnings === 2 && gameState.targetScore !== null
        ? `<span style="color:#f59e0b; margin-left:8px;">• TARGET: ${gameState.targetScore} (Need ${Math.max(0, gameState.targetScore - runs)})</span>`
        : ``;

    this.container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:6px;">
        <div style="font-weight:900; font-size:15px; color:#f59e0b; letter-spacing:0.04em;">
          🏏 BOCA DE VACA ARENA • INN ${gameState.currentInnings}/2 ${targetStr}
        </div>
        <div style="background:rgba(30,41,59,0.9); padding:4px 12px; border-radius:10px; border:1px solid rgba(255,255,255,0.1); font-weight:800; font-size:14px;">
          <span style="color:#38bdf8;">${batting.name}:</span>
          <span style="color:#ffffff; margin-left:4px;">${runs}/${wickets}</span>
          <span style="color:#94a3b8; font-size:12px; margin-left:4px;">(${oversStr}/${gameState.overs} ov)</span>
        </div>
      </div>

      <div style="display:flex; justify-content:center; align-items:center; gap:14px; font-size:12px; color:#cbd5e1; margin-bottom:8px; flex-wrap:wrap;">
        <div>🏏 Bat: <strong>${currentBat?.name || 'Batsman'}</strong> (${gameState.liveBattingStats.runs} off ${gameState.liveBattingStats.balls}b)</div>
        <div>⚡ Bowl: <strong>${currentBowl?.name || 'Bowler'}</strong> (${gameState.liveBowlingStats.wicketsTaken}/${gameState.liveBowlingStats.runsConceded})</div>
        <div style="display:flex; align-items:center;">Over: ${dotsHtml || '<span style="color:#64748b; font-size:11px;">[ First ball ]</span>'}</div>
      </div>

      <div style="display:flex; gap:6px; justify-content:center; font-size:11px; font-family:monospace; flex-wrap:wrap;">
        <span style="background:rgba(30,41,59,0.9); padding:2px 8px; border-radius:6px; border:1px solid rgba(255,255,255,0.1);">
          📷 [C] ${camNames[world.cameraCtrl.currentMode] || world.cameraCtrl.currentMode}
        </span>
        <span style="background:rgba(30,41,59,0.9); padding:2px 8px; border-radius:6px; border:1px solid rgba(255,255,255,0.1);">
          🚗 [V] Cars (${world.vehicles.vehiclesVisible ? 'ON' : 'OFF'})
        </span>
        <span style="background:rgba(30,41,59,0.9); padding:2px 8px; border-radius:6px; border:1px solid rgba(255,255,255,0.1);">
          👥 [B] Crowd (${world.audience.audienceVisible ? 'ON' : 'OFF'})
        </span>
      </div>
    `;
  }
}

