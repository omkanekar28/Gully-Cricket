import { GameState } from '../core/GameState';
import { World } from '../scene/World';

export interface TvScoreboardHUDCallbacks {
  onToggleCamera?: () => void;
  onToggleVehicles?: () => void;
  onToggleCrowd?: () => void;
  onToggleSound?: () => void;
  onToggleNight?: () => void;
  onOpenDraft?: () => void;
}

export class TvScoreboardHUD {
  container: HTMLDivElement;
  callbacks: TvScoreboardHUDCallbacks;

  constructor(callbacks: TvScoreboardHUDCallbacks = {}) {
    this.callbacks = callbacks;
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
    this.container.style.display = 'none';

    document.body.appendChild(this.container);
  }

  setVisible(visible: boolean) {
    this.container.style.display = visible ? 'block' : 'none';
  }

  update(gameState: GameState, world: World, isMuted = false) {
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

    const diffColor =
      gameState.difficulty === 'hard'
        ? '#ef4444'
        : gameState.difficulty === 'easy'
        ? '#22c55e'
        : '#f59e0b';
    const diffLabel = gameState.difficulty ? gameState.difficulty.toUpperCase() : 'MED';

    this.container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:6px;">
        <div style="font-weight:900; font-size:15px; color:#f59e0b; letter-spacing:0.04em; display:flex; align-items:center; gap:8px;">
          <span>🏏 BOCA DE VACA ARENA • INN ${gameState.currentInnings}/2 ${targetStr}</span>
          <span style="background:${diffColor}; color:#0f172a; font-size:10px; font-weight:900; padding:2px 7px; border-radius:6px; letter-spacing:0.04em;">${diffLabel} AI</span>
        </div>
        <div style="background:rgba(30,41,59,0.9); padding:4px 12px; border-radius:10px; border:1px solid rgba(255,255,255,0.1); font-weight:800; font-size:14px;">
          <span style="color:#38bdf8;">${batting.name}:</span>
          <span style="color:#ffffff; margin-left:4px;">${runs}/${wickets}</span>
          <span style="color:#94a3b8; font-size:12px; margin-left:4px;">(${oversStr}/${gameState.overs} ov)</span>
        </div>
      </div>

      <div style="display:flex; justify-content:center; align-items:center; gap:16px; font-size:12px; color:#cbd5e1; margin-bottom:8px; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:6px;">
          ${currentBat?.avatarPixel ? `<img src="${currentBat.avatarPixel}" style="width:22px; height:22px; border-radius:4px; border:1px solid #f59e0b; image-rendering:pixelated; object-fit:cover; flex-shrink:0;">` : ''}
          <div>🏏 Bat: <strong>${currentBat?.name || 'Batsman'}</strong> (${gameState.liveBattingStats.runs} off ${gameState.liveBattingStats.balls}b)</div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          ${currentBowl?.avatarPixel ? `<img src="${currentBowl.avatarPixel}" style="width:22px; height:22px; border-radius:4px; border:1px solid #38bdf8; image-rendering:pixelated; object-fit:cover; flex-shrink:0;">` : ''}
          <div>⚡ Bowl: <strong>${currentBowl?.name || 'Bowler'}</strong> (${gameState.liveBowlingStats.wicketsTaken}/${gameState.liveBowlingStats.runsConceded})</div>
        </div>
        <div style="display:flex; align-items:center; gap:4px;">
          <span style="font-weight:700; color:#94a3b8;">Over:</span>
          ${dotsHtml || '<span style="color:#64748b; font-size:11px;">[ First ball ]</span>'}
        </div>
      </div>

      <div style="display:flex; gap:6px; justify-content:center; align-items:center; font-size:11px; font-family:monospace; flex-wrap:wrap;">
        <button id="btn-hud-cam" style="background:rgba(30,41,59,0.9); color:#f8fafc; border:1px solid rgba(255,255,255,0.1); padding:2px 8px; border-radius:6px; cursor:pointer; font-family:inherit;">
          📷 [C] ${camNames[world.cameraCtrl.currentMode] || world.cameraCtrl.currentMode}
        </button>
        <button id="btn-hud-cars" style="background:rgba(30,41,59,0.9); color:#f8fafc; border:1px solid rgba(255,255,255,0.1); padding:2px 8px; border-radius:6px; cursor:pointer; font-family:inherit;">
          🚗 [V] Cars (${world.vehicles.vehiclesVisible ? 'ON' : 'OFF'})
        </button>
        <button id="btn-hud-crowd" style="background:rgba(30,41,59,0.9); color:#f8fafc; border:1px solid rgba(255,255,255,0.1); padding:2px 8px; border-radius:6px; cursor:pointer; font-family:inherit;">
          👥 [B] Crowd (${world.audience.audienceVisible ? 'ON' : 'OFF'})
        </button>
        <button id="btn-hud-sound" style="background:rgba(30,41,59,0.9); color:#f8fafc; border:1px solid rgba(255,255,255,0.1); padding:2px 8px; border-radius:6px; cursor:pointer; font-family:inherit;">
          ${isMuted ? '🔇' : '🔊'} [M] Sound (${isMuted ? 'OFF' : 'ON'})
        </button>
        <button id="btn-hud-night" style="background:rgba(30,41,59,0.9); color:#f8fafc; border:1px solid rgba(255,255,255,0.1); padding:2px 8px; border-radius:6px; cursor:pointer; font-family:inherit;">
          ${world.isNightMode ? '🌙' : '☀️'} [N] Lighting (${world.isNightMode ? 'NIGHT' : 'DAY'})
        </button>
        <button id="btn-hud-draft" style="background:linear-gradient(135deg, rgba(245,158,11,0.25), rgba(217,119,6,0.25)); color:#f59e0b; border:1px solid #f59e0b; padding:2px 10px; border-radius:6px; cursor:pointer; font-weight:800; font-family:inherit;">
          ⚔️ [R] Roster Draft
        </button>
      </div>
    `;

    // Wire HUD button clicks
    this.container.querySelector('#btn-hud-cam')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleCamera?.();
    });
    this.container.querySelector('#btn-hud-cars')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleVehicles?.();
    });
    this.container.querySelector('#btn-hud-crowd')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleCrowd?.();
    });
    this.container.querySelector('#btn-hud-sound')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleSound?.();
    });
    this.container.querySelector('#btn-hud-night')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleNight?.();
    });
    this.container.querySelector('#btn-hud-draft')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onOpenDraft?.();
    });
  }
}

