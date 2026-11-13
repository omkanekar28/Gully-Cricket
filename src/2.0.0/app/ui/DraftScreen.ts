import * as THREE from 'three';
import { Player, PLAYERS } from '../data/players';
import { Human, createPoseObj } from '../entities/Human';
import { AIDifficulty } from '../data/matchConfig';

export interface DraftScreenCallbacks {
  onStartMatch?: (settings: {
    teamA: Player[];
    teamB: Player[];
    overs: number;
    userToss: 'bat' | 'bowl';
    trialBallEnabled?: boolean;
    difficulty?: AIDifficulty;
    isNightMode?: boolean;
  }) => void;
  onToast?: (title: string, desc: string, duration?: number) => void;
  onLockIn?: () => void;
  onClose?: () => void;
}

export class DraftScreen {
  container: HTMLDivElement;
  callbacks: DraftScreenCallbacks;

  teamA: Player[] = [];
  teamB: Player[] = [];
  draftedIds: Set<number> = new Set();
  draftTurn: 'teamA' | 'teamB' = 'teamA';
  teamSize = 3;
  overs = 2;
  userToss: 'bat' | 'bowl' = 'bat';
  trialBallEnabled = true;
  difficulty: AIDifficulty = 'medium';
  isNightMode = false;

  highlightedIndex = 0;
  isLockingIn = false;
  isActive = false;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private human: Human | null = null;
  private animFrameId: number | null = null;
  private lastTime = performance.now();
  private activeLockinAnim: {
    animIdx: number;
    startTime: number;
    duration: number;
    onDone: () => void;
  } | null = null;
  private cameraTargetY = 1.65;
  private currentCamY = 1.65;

  constructor(callbacks: DraftScreenCallbacks = {}) {
    this.callbacks = callbacks;
    this.container = document.createElement('div');
    this.container.id = 'screen-draft';
    this.container.style.display = 'none';

    this.injectStyles();
    this.renderDOM();
    document.body.appendChild(this.container);

    window.addEventListener('keydown', (e) => {
      if (this.isActive) {
        this.handleKeyboard(e);
      }
    });
  }

  private injectStyles() {
    if (document.getElementById('gully-draft-styles')) return;
    const style = document.createElement('style');
    style.id = 'gully-draft-styles';
    style.textContent = `
      #screen-draft {
        position: fixed;
        inset: 0;
        background: rgba(11, 15, 25, 0.94);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        box-sizing: border-box;
        font-family: "Bricolage Grotesque", system-ui, sans-serif;
        color: #f8fafc;
        user-select: none;
      }
      .draft-wrapper {
        background: rgba(15, 23, 42, 0.98);
        border: 2px solid rgba(245, 158, 11, 0.5);
        border-radius: 16px;
        box-shadow: 0 16px 48px rgba(0,0,0,0.8), 0 0 32px rgba(245,158,11,0.2);
        max-width: 920px;
        width: 100%;
        max-height: 96vh;
        overflow-y: auto;
        padding: 10px 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        box-sizing: border-box;
      }
      .draft-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid rgba(255,255,255,0.1);
        padding-bottom: 6px;
        flex-wrap: wrap;
        gap: 6px;
      }
      .draft-showcase {
        display: grid;
        grid-template-columns: 190px 1fr 190px;
        gap: 10px;
        align-items: stretch;
      }
      @media (max-width: 768px) {
        .draft-showcase {
          grid-template-columns: 1fr;
        }
      }
      .preview-card {
        background: rgba(30, 41, 59, 0.6);
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 10px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
      }
      .preview-card.team-a { border-color: rgba(59, 130, 246, 0.4); }
      .preview-card.team-b { border-color: rgba(239, 68, 68, 0.4); }
      .spotlight-card {
        background: radial-gradient(circle at 40% 30%, #1e293b, #0f172a);
        border: 2px solid #f59e0b;
        border-radius: 12px;
        padding: 8px 12px;
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        box-shadow: 0 0 20px rgba(245, 158, 11, 0.25);
        position: relative;
        min-height: 175px;
      }
      .spotlight-3d-wrap {
        width: 150px;
        height: 170px;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-shrink: 0;
        background: radial-gradient(circle, rgba(245, 158, 11, 0.12) 0%, rgba(15, 23, 42, 0.6) 80%);
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      #draft-3d-canvas {
        width: 150px;
        height: 170px;
        border-radius: 8px;
        display: block;
      }
      .spotlight-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .lock-stamp {
        position: absolute;
        top: 40%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-12deg);
        background: #f59e0b;
        color: #0f172a;
        font-weight: 900;
        font-size: 15px;
        padding: 5px 12px;
        border-radius: 8px;
        box-shadow: 0 0 20px #f59e0b;
        pointer-events: none;
      }
      .stat-line {
        display: flex;
        align-items: center;
        gap: 6px;
        width: 100%;
        font-size: 10px;
        font-weight: 800;
        margin-top: 1px;
      }
      .stat-bar-outer {
        flex: 1;
        height: 6px;
        background: rgba(255,255,255,0.1);
        border-radius: 3px;
        overflow: hidden;
      }
      .stat-bar-inner {
        height: 100%;
        border-radius: 3px;
        transition: width 0.2s ease;
      }
      .fill-bat { background: #f59e0b; }
      .fill-bowl { background: #38bdf8; }
      .fill-field { background: #10b981; }
      .fill-conf { background: linear-gradient(90deg, #ec4899, #f43f5e); }

      .mk-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        background: rgba(11, 15, 25, 0.85);
        padding: 6px;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.1);
      }
      @media (max-width: 600px) {
        .mk-grid { grid-template-columns: repeat(2, 1fr); }
      }
      .mk-cell {
        background: #1e293b;
        border: 2px solid #334155;
        border-radius: 8px;
        padding: 5px 3px;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        transition: all 0.15s ease;
        position: relative;
      }
      .mk-cell:hover:not(.picked), .mk-cell.highlighted:not(.picked) {
        border-color: #f59e0b;
        background: rgba(245, 158, 11, 0.2);
        transform: scale(1.03);
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.5);
        z-index: 2;
      }
      .mk-cell.picked {
        opacity: 0.35;
        filter: grayscale(0.8);
        cursor: not-allowed;
      }
      .mk-cell.picked-team-a {
        border-color: #3b82f6;
        background: rgba(59, 130, 246, 0.25);
      }
      .mk-cell.picked-team-a::before {
        content: 'YOU';
        position: absolute;
        top: 2px;
        left: 2px;
        font-size: 8px;
        font-weight: 900;
        background: #3b82f6;
        color: white;
        padding: 1px 4px;
        border-radius: 3px;
      }
      .mk-cell.picked-team-b {
        border-color: #ef4444;
        background: rgba(239, 68, 68, 0.25);
      }
      .mk-cell.picked-team-b::before {
        content: 'CPU';
        position: absolute;
        top: 2px;
        left: 2px;
        font-size: 8px;
        font-weight: 900;
        background: #ef4444;
        color: white;
        padding: 1px 4px;
        border-radius: 3px;
      }
      .mk-avatar-wrap {
        width: 38px;
        height: 38px;
        border-radius: 6px;
        overflow: hidden;
        border: 1px solid #475569;
        background: #111827;
        margin-bottom: 2px;
      }
      .mk-avatar-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        image-rendering: pixelated;
      }
      .btn-pill {
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.15);
        color: #f8fafc;
        border-radius: 8px;
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .btn-pill:hover, .btn-pill.active {
        background: #f59e0b;
        color: #0f172a;
        border-color: #f59e0b;
      }
      .primary-action-btn {
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: #0f172a;
        border: 1px solid #ffffff;
        font-weight: 900;
        font-size: 14px;
        padding: 10px 18px;
        border-radius: 12px;
        cursor: pointer;
        box-shadow: 0 0 20px rgba(245, 158, 11, 0.6);
        transition: all 0.15s ease;
      }
      .primary-action-btn:hover {
        transform: scale(1.02);
        box-shadow: 0 0 28px rgba(245, 158, 11, 0.85);
      }
    `;
    document.head.appendChild(style);
  }

  private renderDOM() {
    this.container.innerHTML = `
      <div class="draft-wrapper">
        <!-- Header & Match Settings Bar -->
        <div class="draft-header">
          <div>
            <h2 style="font-size: 18px; color: #f59e0b; margin: 0; font-weight: 900; letter-spacing: 0.05em;">
              ⚔️ ROSTER DRAFT
            </h2>
            <div id="draft-turn-label" style="font-size: 12px; color: #94a3b8; font-weight: 800; margin-top: 2px;">
              Your Turn to Pick
            </div>
          </div>

          <!-- Quick Match Settings -->
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
            <div style="display: flex; gap: 3px; align-items: center; font-size: 10px; color: #94a3b8; font-weight: 800;">
              <span>OVERS:</span>
              <button class="btn-pill ${this.overs === 2 ? 'active' : ''}" data-overs="2">2 ov</button>
              <button class="btn-pill ${this.overs === 3 ? 'active' : ''}" data-overs="3">3 ov</button>
              <button class="btn-pill ${this.overs === 5 ? 'active' : ''}" data-overs="5">5 ov</button>
            </div>
            <div style="display: flex; gap: 3px; align-items: center; font-size: 10px; color: #94a3b8; font-weight: 800;">
              <span>SIZE:</span>
              <button class="btn-pill ${this.teamSize === 3 ? 'active' : ''}" data-size="3">3v3</button>
              <button class="btn-pill ${this.teamSize === 4 ? 'active' : ''}" data-size="4">4v4</button>
            </div>
            <div style="display: flex; gap: 3px; align-items: center; font-size: 10px; color: #94a3b8; font-weight: 800;">
              <span>TOSS:</span>
              <button class="btn-pill ${this.userToss === 'bat' ? 'active' : ''}" data-toss="bat">🏏 Bat</button>
              <button class="btn-pill ${this.userToss === 'bowl' ? 'active' : ''}" data-toss="bowl">⚡ Bowl</button>
            </div>
            <button id="btn-draft-autofill" class="btn-pill" style="border-color: #38bdf8; color: #38bdf8;">
              ⚡ Auto Fill
            </button>
            <button id="btn-draft-close" class="btn-pill" style="border-color: #ef4444; color: #ef4444;">
              ✕ Close
            </button>
          </div>
        </div>

        <!-- 3-Column Showcase -->
        <div class="draft-showcase">
          <!-- Left: Team A -->
          <div class="preview-card team-a">
            <div style="font-size: 11px; font-weight: 900; color: #3b82f6; text-transform: uppercase;">
              YOUR SQUAD (TEAM A)
            </div>
            <div id="team-a-count" style="font-size: 13px; font-weight: 800; color: #f59e0b; margin-top: 2px;">
              0 / ${this.teamSize} Picked
            </div>
            <div id="team-a-roster-tags" style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px;"></div>
          </div>

          <!-- Center: 3D Spotlight -->
          <div class="spotlight-card" id="draft-spotlight-card">
            <div class="spotlight-3d-wrap">
              <canvas id="draft-3d-canvas" width="150" height="170"></canvas>
              <div id="spotlight-lock-stamp" class="lock-stamp" style="display: none;">LOCKED! 🔒</div>
            </div>
            <div class="spotlight-info">
              <div style="display: flex; align-items: center; gap: 8px;">
                <img id="spotlight-avatar-img" style="width: 38px; height: 38px; border-radius: 6px; border: 2px solid #f59e0b; image-rendering: pixelated; object-fit: cover; flex-shrink: 0;" />
                <div style="flex: 1; min-width: 0;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <div id="spotlight-name" style="font-size: 15px; font-weight: 900; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"></div>
                    <div id="spotlight-rage" style="display: none; background: #dc2626; color: #ffffff; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 4px;">🔥 RAGE</div>
                  </div>
                  <div id="spotlight-role" style="font-size: 10px; font-weight: 800; color: #fbbf24; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"></div>
                </div>
              </div>
              <div id="spotlight-tagline" style="font-size: 10px; color: #cbd5e1; font-style: italic; margin: 2px 0 3px 0; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"></div>

              <div class="stat-line">
                <span style="width: 42px; color: #f59e0b;">🏏 BAT</span>
                <div class="stat-bar-outer"><div id="spotlight-bat-bar" class="stat-bar-inner fill-bat" style="width: 0%"></div></div>
                <span id="spotlight-bat-val" style="width: 28px; text-align: right;">-</span>
              </div>
              <div class="stat-line">
                <span style="width: 42px; color: #38bdf8;">⚾ BOWL</span>
                <div class="stat-bar-outer"><div id="spotlight-bowl-bar" class="stat-bar-inner fill-bowl" style="width: 0%"></div></div>
                <span id="spotlight-bowl-val" style="width: 28px; text-align: right;">-</span>
              </div>
              <div class="stat-line">
                <span style="width: 42px; color: #10b981;">🧤 FIELD</span>
                <div class="stat-bar-outer"><div id="spotlight-field-bar" class="stat-bar-inner fill-field" style="width: 0%"></div></div>
                <span id="spotlight-field-val" style="width: 28px; text-align: right;">-</span>
              </div>
              <div class="stat-line">
                <span style="width: 42px; color: #ec4899;">⚡ CONF</span>
                <div class="stat-bar-outer"><div id="spotlight-conf-bar" class="stat-bar-inner fill-conf" style="width: 0%"></div></div>
                <span id="spotlight-conf-val" style="width: 28px; text-align: right;">-</span>
              </div>

              <button id="btn-lock-fighter" class="primary-action-btn" style="width: 100%; margin-top: 4px; padding: 6px 10px; font-size: 11px;">
                🔒 LOCK IN [SPACE / CLICK]
              </button>
            </div>
          </div>

          <!-- Right: Team B -->
          <div class="preview-card team-b">
            <div style="font-size: 11px; font-weight: 900; color: #ef4444; text-transform: uppercase;">
              CPU SQUAD (TEAM B)
            </div>
            <div id="team-b-count" style="font-size: 13px; font-weight: 800; color: #ef4444; margin-top: 2px;">
              0 / ${this.teamSize} Picked
            </div>
            <div id="team-b-roster-tags" style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px;"></div>
          </div>
        </div>

        <!-- Navigation Bar Hint -->
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; font-weight: 800; color: #94a3b8;">
          <span>🎮 SELECT FIGHTER: [WASD] / ARROWS • [SPACE / ENTER] TO LOCK</span>
          <span style="color: #f59e0b;">SNAKE DRAFT: YOU ➔ CPU ➔ YOU</span>
        </div>

        <!-- 4x4 Fighters Grid -->
        <div id="mk-fighters-grid" class="mk-grid"></div>

        <!-- Ready Action Bar -->
        <button id="btn-start-match-proceed" class="primary-action-btn" style="display: none; width: 100%; padding: 12px; font-size: 15px; text-align: center;">
          ⚔️ SQUADS READY! PROCEED TO ARENA ➔
        </button>
      </div>
    `;

    this.wireSettingsEvents();
  }

  private wireSettingsEvents() {
    this.container.querySelectorAll('[data-overs]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.overs = parseInt((btn as HTMLElement).dataset.overs || '2', 10);
        this.container.querySelectorAll('[data-overs]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    this.container.querySelectorAll('[data-size]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.teamSize = parseInt((btn as HTMLElement).dataset.size || '3', 10);
        this.container.querySelectorAll('[data-size]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.updateSquadCounts();
      });
    });

    this.container.querySelectorAll('[data-toss]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.userToss = ((btn as HTMLElement).dataset.toss as 'bat' | 'bowl') || 'bat';
        this.container.querySelectorAll('[data-toss]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    this.container.querySelector('#btn-draft-autofill')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.autoFillRemaining();
    });

    this.container.querySelector('#btn-draft-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onClose?.();
    });

    this.container.querySelector('#btn-lock-fighter')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.lockInPlayer();
    });

    this.container.querySelector('#btn-start-match-proceed')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.completeDraft();
    });
  }

  openWithSettings(settings: {
    overs: number;
    teamSize: number;
    userToss: 'bat' | 'bowl';
    trialBallEnabled?: boolean;
    difficulty?: AIDifficulty;
    isNightMode?: boolean;
  }) {
    this.overs = settings.overs;
    this.teamSize = settings.teamSize;
    this.userToss = settings.userToss;
    if (settings.trialBallEnabled !== undefined) {
      this.trialBallEnabled = settings.trialBallEnabled;
    }
    if (settings.difficulty !== undefined) {
      this.difficulty = settings.difficulty;
    }
    if (settings.isNightMode !== undefined) {
      this.isNightMode = settings.isNightMode;
    }
    this.open();
  }

  open() {
    this.isActive = true;
    this.container.style.display = 'flex';
    this.teamA = [];
    this.teamB = [];
    this.draftedIds.clear();
    this.draftTurn = 'teamA';
    this.isLockingIn = false;

    // Sync settings buttons
    this.container.querySelectorAll('[data-overs]').forEach((b) => {
      b.classList.toggle('active', parseInt((b as HTMLElement).dataset.overs || '2', 10) === this.overs);
    });
    this.container.querySelectorAll('[data-size]').forEach((b) => {
      b.classList.toggle('active', parseInt((b as HTMLElement).dataset.size || '3', 10) === this.teamSize);
    });
    this.container.querySelectorAll('[data-toss]').forEach((b) => {
      b.classList.toggle('active', (b as HTMLElement).dataset.toss === this.userToss);
    });

    this.init3D();
    this.populateGrid();
    this.updateSquadLists();
    this.highlightPlayer(0);

    const proceedBtn = this.container.querySelector('#btn-start-match-proceed') as HTMLElement;
    if (proceedBtn) proceedBtn.style.display = 'none';

    this.updateTurnLabel();

    if (!this.animFrameId) {
      this.lastTime = performance.now();
      this.render3DLoop();
    }
  }

  close() {
    this.isActive = false;
    this.container.style.display = 'none';
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private getPlayerHeadY(p?: Player | null): number {
    if (!p) return 1.65;
    const hs = p.heightScale !== undefined ? p.heightScale : 1.0;
    const baseScale = 0.95 * hs;
    let headY = 1.74 * baseScale;
    if (p.name === 'Maverick') {
      headY += 0.08; // Puffy afro volume offset
    } else if (p.name === 'Nihal') {
      headY += 0.04; // Pompadour quiff volume offset
    }
    return headY;
  }

  private init3D() {
    const canvas = this.container.querySelector('#draft-3d-canvas') as HTMLCanvasElement;
    if (!canvas || this.renderer) return;

    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setSize(150, 170, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 150 / 170, 0.1, 50);
    const initialPlayer = PLAYERS[0];
    const initialY = this.getPlayerHeadY(initialPlayer);
    this.cameraTargetY = initialY;
    this.currentCamY = initialY;
    this.camera.position.set(0, initialY, 2.5);
    this.camera.lookAt(0, initialY, 0);

    const amb = new THREE.AmbientLight(0xffffff, 0.95);
    this.scene.add(amb);
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.4);
    dir.position.set(2, 4, 3);
    this.scene.add(dir);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rim.position.set(-2, 2, -2);
    this.scene.add(rim);

    // Glowing Circular Pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.60, 0.06, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })
    );
    ped.position.set(0, -0.03, 0);
    this.scene.add(ped);

    const pedRing = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.58, 24),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    pedRing.rotation.x = -Math.PI / 2;
    pedRing.position.set(0, 0.003, 0);
    this.scene.add(pedRing);

    this.human = new Human({ scene: this.scene, hasBat: true, scale: 0.95 });
    this.human.place(0, 0, 0);
  }

  private populateGrid() {
    const grid = this.container.querySelector('#mk-fighters-grid') as HTMLElement;
    if (!grid) return;
    grid.innerHTML = '';

    PLAYERS.forEach((p, idx) => {
      const cell = document.createElement('div');
      cell.className = 'mk-cell';
      cell.id = `mk-p-${p.id}`;
      cell.innerHTML = `
        <div class="mk-avatar-wrap">
          <img src="${p.avatarPixel}" class="mk-avatar-img" alt="${p.name}">
        </div>
        <div style="font-size: 10px; font-weight: 800; text-align: center; width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #f8fafc; line-height: 1.15;">
          ${p.name}
        </div>
        <div style="font-size: 8.5px; color: #fbbf24; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; line-height: 1.1;">
          ${p.role}
        </div>
        <div style="font-size: 8px; color: #94a3b8; font-weight: 700; margin-top: 1px; line-height: 1.1;">
          🏏${p.bat} ⚾${p.bowl} 🧤${p.field} ⚡${p.confidence || 6}
        </div>
      `;

      cell.addEventListener('pointerenter', () => {
        if (!this.isLockingIn) this.highlightPlayer(idx);
      });
      cell.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.isLockingIn) {
          this.highlightPlayer(idx);
          this.lockInPlayer();
        }
      });

      grid.appendChild(cell);
    });
  }

  highlightPlayer(idx: number) {
    if (idx < 0 || idx >= PLAYERS.length) return;
    this.highlightedIndex = idx;
    const p = PLAYERS[idx];

    // Grid cell highlight
    this.container.querySelectorAll('.mk-cell').forEach((el) => el.classList.remove('highlighted'));
    const targetCell = this.container.querySelector(`#mk-p-${p.id}`);
    if (targetCell) targetCell.classList.add('highlighted');

    // Update spotlight info
    const avatarEl = this.container.querySelector('#spotlight-avatar-img') as HTMLImageElement;
    if (avatarEl && p.avatarPixel) avatarEl.src = p.avatarPixel;

    const nameEl = this.container.querySelector('#spotlight-name') as HTMLElement;
    if (nameEl) nameEl.textContent = `${p.icon} ${p.name}`;

    const roleEl = this.container.querySelector('#spotlight-role') as HTMLElement;
    if (roleEl) roleEl.textContent = `${p.role} • ${p.hand === 'left' ? 'Left-hand' : 'Right-hand'}`;

    const taglineEl = this.container.querySelector('#spotlight-tagline') as HTMLElement;
    if (taglineEl) taglineEl.textContent = `"${p.tagline || ''}"`;

    const rageEl = this.container.querySelector('#spotlight-rage') as HTMLElement;
    if (rageEl) rageEl.style.display = p.hasRage ? 'inline-block' : 'none';

    // Stat bars
    const batBar = this.container.querySelector('#spotlight-bat-bar') as HTMLElement;
    const batVal = this.container.querySelector('#spotlight-bat-val') as HTMLElement;
    if (batBar && batVal) {
      batBar.style.width = `${p.bat * 10}%`;
      batVal.textContent = `${p.bat}/10`;
    }

    const bowlBar = this.container.querySelector('#spotlight-bowl-bar') as HTMLElement;
    const bowlVal = this.container.querySelector('#spotlight-bowl-val') as HTMLElement;
    if (bowlBar && bowlVal) {
      bowlBar.style.width = `${p.bowl * 10}%`;
      bowlVal.textContent = `${p.bowl}/10`;
    }

    const fieldBar = this.container.querySelector('#spotlight-field-bar') as HTMLElement;
    const fieldVal = this.container.querySelector('#spotlight-field-val') as HTMLElement;
    if (fieldBar && fieldVal) {
      fieldBar.style.width = `${p.field * 10}%`;
      fieldVal.textContent = `${p.field}/10`;
    }

    const confBar = this.container.querySelector('#spotlight-conf-bar') as HTMLElement;
    const confVal = this.container.querySelector('#spotlight-conf-val') as HTMLElement;
    if (confBar && confVal) {
      confBar.style.width = `${(p.confidence || 6) * 10}%`;
      confVal.textContent = `${p.confidence || 6}/10`;
    }

    // Button state
    const lockBtn = this.container.querySelector('#btn-lock-fighter') as HTMLButtonElement;
    if (lockBtn) {
      if (this.draftedIds.has(p.id)) {
        const inA = this.teamA.some((s) => s.id === p.id);
        lockBtn.disabled = true;
        lockBtn.style.opacity = '0.5';
        lockBtn.style.cursor = 'not-allowed';
        lockBtn.textContent = inA ? '✓ IN YOUR SQUAD' : '✗ PICKED BY CPU';
      } else if (this.teamA.length >= this.teamSize) {
        lockBtn.disabled = true;
        lockBtn.style.opacity = '0.5';
        lockBtn.style.cursor = 'not-allowed';
        lockBtn.textContent = 'TEAM A SQUAD FULL';
      } else if (this.draftTurn !== 'teamA' || this.isLockingIn) {
        lockBtn.disabled = true;
        lockBtn.style.opacity = '0.5';
        lockBtn.style.cursor = 'not-allowed';
        lockBtn.textContent = 'WAITING FOR CPU...';
      } else {
        lockBtn.disabled = false;
        lockBtn.style.opacity = '1';
        lockBtn.style.cursor = 'pointer';
        lockBtn.textContent = '🔒 LOCK IN [SPACE / CLICK]';
      }
    }

    // Update 3D preview model
    if (this.human) {
      this.human.applyProfile(p);
      this.cameraTargetY = this.getPlayerHeadY(p);
    }
  }

  lockInPlayer() {
    if (this.isLockingIn || this.draftTurn !== 'teamA') return;
    if (this.teamA.length >= this.teamSize) return;

    const player = PLAYERS[this.highlightedIndex];
    if (!player || this.draftedIds.has(player.id)) return;

    this.isLockingIn = true;
    this.callbacks.onLockIn?.();

    // Visual lock stamp
    const stamp = this.container.querySelector('#spotlight-lock-stamp') as HTMLElement;
    if (stamp) stamp.style.display = 'block';

    const animIdx = Math.floor(Math.random() * 4);
    const animTitles = [
      '🎸 ROCKSTAR STRUM!',
      '💪 GULLY DAB!',
      '🕺 BALLE BALLE TWIRL!',
      '🎩 BAT FLIP HERO!',
    ];
    const animDescs = [
      `${player.name} shreds the willow like Jimmy Page!`,
      `${player.name} hits an untouchable street swagger dab!`,
      `${player.name} breaks into a 360 victory bhangra spin!`,
      `${player.name} tosses the bat, fumbles, and catches it like a boss!`,
    ];

    this.callbacks.onToast?.(animTitles[animIdx], animDescs[animIdx], 2200);

    const turnLabel = this.container.querySelector('#draft-turn-label') as HTMLElement;
    if (turnLabel) turnLabel.textContent = `${animTitles[animIdx]} Locking in...`;

    this.playFunnyAnimation(animIdx, () => {
      if (stamp) stamp.style.display = 'none';
      this.teamA.push(player);
      this.draftedIds.add(player.id);

      const cell = this.container.querySelector(`#mk-p-${player.id}`);
      if (cell) {
        cell.classList.remove('highlighted');
        cell.classList.add('picked', 'picked-team-a');
      }
      this.updateSquadLists();

      if (this.checkDraftDone()) {
        this.isLockingIn = false;
        return;
      }

      this.triggerCPUTurn();
    });
  }

  private triggerCPUTurn() {
    this.draftTurn = 'teamB';
    const turnLabel = this.container.querySelector('#draft-turn-label') as HTMLElement;
    if (turnLabel) turnLabel.textContent = 'CPU Thinking...';
    this.highlightPlayer(this.highlightedIndex);

    setTimeout(() => {
      const avail = PLAYERS.filter((p) => !this.draftedIds.has(p.id));
      if (avail.length === 0) {
        this.checkDraftDone();
        this.isLockingIn = false;
        return;
      }

      // CPU picks best remaining all-rounder considering all skills + confidence
      avail.sort(
        (a, b) =>
          b.bat + b.bowl + b.field + (b.confidence || 6) -
          (a.bat + a.bowl + a.field + (a.confidence || 6))
      );
      const cpuPick = avail[0];
      const cpuIdx = PLAYERS.indexOf(cpuPick);

      this.highlightPlayer(cpuIdx);

      const stamp = this.container.querySelector('#spotlight-lock-stamp') as HTMLElement;
      if (stamp) {
        stamp.textContent = 'CPU LOCKED! 🔒';
        stamp.style.display = 'block';
      }

      const animIdx = Math.floor(Math.random() * 4);
      const animTitles = [
        '🎸 CPU ROCKSTAR!',
        '💪 CPU GULLY DAB!',
        '🕺 CPU BALLE BALLE!',
        '🎩 CPU BAT FLIP!',
      ];
      this.callbacks.onToast?.(animTitles[animIdx], `CPU drafts ${cpuPick.name}!`, 1800);
      this.callbacks.onLockIn?.();

      this.playFunnyAnimation(animIdx, () => {
        if (stamp) {
          stamp.textContent = 'LOCKED! 🔒';
          stamp.style.display = 'none';
        }
        this.teamB.push(cpuPick);
        this.draftedIds.add(cpuPick.id);

        const cell = this.container.querySelector(`#mk-p-${cpuPick.id}`);
        if (cell) {
          cell.classList.remove('highlighted');
          cell.classList.add('picked', 'picked-team-b');
        }
        this.updateSquadLists();

        if (this.checkDraftDone()) {
          this.isLockingIn = false;
          return;
        }

        // Return turn to User
        this.draftTurn = 'teamA';
        this.updateTurnLabel();

        // Auto-move highlight to next undrafted player
        const nextUndrafted = PLAYERS.findIndex((p) => !this.draftedIds.has(p.id));
        if (nextUndrafted !== -1) {
          this.highlightPlayer(nextUndrafted);
        }
        this.isLockingIn = false;
      });
    }, 450);
  }

  private updateTurnLabel() {
    const turnLabel = this.container.querySelector('#draft-turn-label') as HTMLElement;
    if (turnLabel) {
      turnLabel.textContent = `Your Turn to Pick (${this.teamA.length + 1} of ${this.teamSize})`;
    }
  }

  autoFillRemaining() {
    if (this.isLockingIn) return;

    while (this.teamA.length < this.teamSize || this.teamB.length < this.teamSize) {
      const availA = PLAYERS.filter((p) => !this.draftedIds.has(p.id));
      if (availA.length === 0) break;
      if (this.teamA.length < this.teamSize) {
        const pA = availA[Math.floor(Math.random() * availA.length)];
        this.teamA.push(pA);
        this.draftedIds.add(pA.id);
        const cellA = this.container.querySelector(`#mk-p-${pA.id}`);
        if (cellA) cellA.classList.add('picked', 'picked-team-a');
      }

      const availB = PLAYERS.filter((p) => !this.draftedIds.has(p.id));
      if (availB.length === 0) break;
      if (this.teamB.length < this.teamSize) {
        const pB = availB[Math.floor(Math.random() * availB.length)];
        this.teamB.push(pB);
        this.draftedIds.add(pB.id);
        const cellB = this.container.querySelector(`#mk-p-${pB.id}`);
        if (cellB) cellB.classList.add('picked', 'picked-team-b');
      }
    }

    this.updateSquadLists();
    this.checkDraftDone();
    const lastA = this.teamA[this.teamA.length - 1];
    if (lastA) {
      this.highlightPlayer(PLAYERS.indexOf(lastA));
    }
  }

  private checkDraftDone(): boolean {
    if (this.teamA.length >= this.teamSize && this.teamB.length >= this.teamSize) {
      const turnLabel = this.container.querySelector('#draft-turn-label') as HTMLElement;
      if (turnLabel) {
        turnLabel.innerHTML = `<span style="color: #10b981; font-weight: 900;">⚔️ SQUADS READY! CLICK 'PROCEED TO ARENA' ➔</span>`;
      }
      const proceedBtn = this.container.querySelector('#btn-start-match-proceed') as HTMLElement;
      if (proceedBtn) proceedBtn.style.display = 'block';

      const lockBtn = this.container.querySelector('#btn-lock-fighter') as HTMLButtonElement;
      if (lockBtn) {
        lockBtn.disabled = true;
        lockBtn.style.opacity = '0.6';
        lockBtn.style.cursor = 'not-allowed';
        lockBtn.textContent = '✓ ALL SLOTS FILLED';
      }
      return true;
    }
    return false;
  }

  private completeDraft() {
    this.close();
    this.callbacks.onStartMatch?.({
      teamA: this.teamA,
      teamB: this.teamB,
      overs: this.overs,
      userToss: this.userToss,
      trialBallEnabled: this.trialBallEnabled,
      difficulty: this.difficulty,
      isNightMode: this.isNightMode,
    });
  }

  private updateSquadCounts() {
    const aCount = this.container.querySelector('#team-a-count') as HTMLElement;
    if (aCount) aCount.textContent = `${this.teamA.length} / ${this.teamSize} Picked`;
    const bCount = this.container.querySelector('#team-b-count') as HTMLElement;
    if (bCount) bCount.textContent = `${this.teamB.length} / ${this.teamSize} Picked`;
  }

  private updateSquadLists() {
    this.updateSquadCounts();

    const teamATags = this.container.querySelector('#team-a-roster-tags') as HTMLElement;
    if (teamATags) {
      teamATags.innerHTML = this.teamA
        .map(
          (p) => `
        <div style="background: rgba(255,255,255,0.06); border-left: 3px solid #3b82f6; border-radius: 4px; padding: 4px 6px; display: flex; justify-content: space-between; align-items: center; gap: 6px;">
          <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
            <img src="${p.avatarPixel}" style="width: 20px; height: 20px; border-radius: 3px; image-rendering: pixelated; object-fit: cover; flex-shrink: 0;">
            <span style="font-weight: 800; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</span>
          </div>
          <span style="font-size: 10px; color: #94a3b8; font-weight: 800; flex-shrink: 0;">${p.hasRage ? '🔥 ' : ''}B:${p.bat} Bw:${p.bowl}</span>
        </div>
      `
        )
        .join('');
    }

    const teamBTags = this.container.querySelector('#team-b-roster-tags') as HTMLElement;
    if (teamBTags) {
      teamBTags.innerHTML = this.teamB
        .map(
          (p) => `
        <div style="background: rgba(255,255,255,0.06); border-left: 3px solid #ef4444; border-radius: 4px; padding: 4px 6px; display: flex; justify-content: space-between; align-items: center; gap: 6px;">
          <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
            <img src="${p.avatarPixel}" style="width: 20px; height: 20px; border-radius: 3px; image-rendering: pixelated; object-fit: cover; flex-shrink: 0;">
            <span style="font-weight: 800; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</span>
          </div>
          <span style="font-size: 10px; color: #94a3b8; font-weight: 800; flex-shrink: 0;">${p.hasRage ? '🔥 ' : ''}B:${p.bat} Bw:${p.bowl}</span>
        </div>
      `
        )
        .join('');
    }
  }

  private handleKeyboard(e: KeyboardEvent) {
    if (this.isLockingIn) return;

    const COLS = 4;
    const col = this.highlightedIndex % COLS;
    const row = Math.floor(this.highlightedIndex / COLS);

    if (e.code === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      e.preventDefault();
      const newIdx = row * COLS + ((col + 1) % COLS);
      this.highlightPlayer(newIdx);
    } else if (e.code === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
      e.preventDefault();
      const newIdx = row * COLS + ((col - 1 + COLS) % COLS);
      this.highlightPlayer(newIdx);
    } else if (e.code === 'ArrowDown' || e.key.toLowerCase() === 's') {
      e.preventDefault();
      const newIdx = ((row + 1) % 4) * COLS + col;
      this.highlightPlayer(newIdx);
    } else if (e.code === 'ArrowUp' || e.key.toLowerCase() === 'w') {
      e.preventDefault();
      const newIdx = ((row - 1 + 4) % 4) * COLS + col;
      this.highlightPlayer(newIdx);
    } else if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (this.checkDraftDone()) {
        this.completeDraft();
      } else {
        this.lockInPlayer();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  private playFunnyAnimation(animIdx: number, onDone: () => void, duration = 1.45) {
    this.activeLockinAnim = {
      animIdx,
      startTime: performance.now() / 1000,
      duration,
      onDone,
    };
  }

  private render3DLoop() {
    if (!this.isActive) {
      this.animFrameId = null;
      return;
    }

    const now = performance.now();
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const timeSec = now / 1000;

    if (this.human) {
      if (this.activeLockinAnim) {
        const elapsed = timeSec - this.activeLockinAnim.startTime;
        const p = Math.min(1.0, elapsed / this.activeLockinAnim.duration);

        this.stepFunnyAnimation(this.activeLockinAnim.animIdx, elapsed, p, dt);

        if (p >= 1.0) {
          const cb = this.activeLockinAnim.onDone;
          this.activeLockinAnim = null;
          this.human.root.position.set(0, 0, 0);
          this.human.root.rotation.set(0, 0, 0);
          this.human.p = createPoseObj();
          if (cb) cb();
        }
      } else {
        this.stepIdleAnimation(timeSec, dt);
      }

      this.human.update(dt);
    }

    if (this.camera) {
      if (Math.abs(this.cameraTargetY - this.currentCamY) > 0.001) {
        this.currentCamY += (this.cameraTargetY - this.currentCamY) * 0.16;
      } else {
        this.currentCamY = this.cameraTargetY;
      }
      this.camera.position.set(0, this.currentCamY, 2.5);
      this.camera.lookAt(0, this.currentCamY, 0);
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }

    this.animFrameId = requestAnimationFrame(() => this.render3DLoop());
  }

  private stepIdleAnimation(t: number, _dt: number) {
    if (!this.human) return;
    this.human.root.position.y = Math.sin(t * 2.5) * 0.015;
    this.human.root.rotation.y = Math.sin(t * 1.2) * 0.18;

    this.human.p.spine[0] = 0.05 + Math.sin(t * 2) * 0.02;
    this.human.p.neck[0] = -0.05 + Math.sin(t * 2) * 0.02;
    this.human.p.neck[1] = Math.sin(t * 1.2) * 0.1;

    this.human.p.lSh[0] = 0.08;
    this.human.p.lSh[2] = 0.15;
    this.human.p.lEl[0] = -0.25 + Math.sin(t * 2.5) * 0.03;

    this.human.p.rSh[0] = -0.3;
    this.human.p.rSh[2] = -0.2;
    this.human.p.rEl[0] = -0.2;

    this.human.p.lHip[0] = 0;
    this.human.p.lHip[2] = 0.08;
    this.human.p.rHip[0] = 0;
    this.human.p.rHip[2] = -0.08;
    this.human.p.lKnee[0] = 0.05;
    this.human.p.rKnee[0] = 0.05;
  }

  private stepFunnyAnimation(idx: number, t: number, p: number, dt: number) {
    if (!this.human) return;

    if (idx === 0) {
      // 0: Rockstar Air-Guitar
      const strum = Math.sin(t * 26);
      const headbob = Math.sin(t * 13);
      this.human.root.rotation.y = 0.35 + Math.sin(t * 4) * 0.15;
      this.human.root.position.y = Math.abs(Math.sin(t * 8)) * 0.08;

      this.human.p.spine[0] = -0.4;
      this.human.p.spine[2] = 0.15;
      this.human.p.neck[0] = -0.35 + headbob * 0.45;

      this.human.p.lSh[0] = -1.3;
      this.human.p.lSh[2] = 0.55;
      this.human.p.lEl[0] = 1.35;

      this.human.p.rSh[0] = -0.55 + strum * 0.55;
      this.human.p.rSh[2] = -0.3;
      this.human.p.rEl[0] = 0.95 + strum * 0.4;

      this.human.p.lHip[2] = 0.25;
      this.human.p.rHip[2] = -0.25;
      this.human.p.rKnee[0] = Math.max(0, Math.sin(t * 8) * 0.5);
    } else if (idx === 1) {
      // 1: Muscle Flex & Gully Dab
      if (p < 0.48) {
        const shake = Math.sin(t * 32) * 0.05;
        this.human.root.position.y = 0.04;
        this.human.root.rotation.y = 0;
        this.human.p.spine[0] = -0.25;
        this.human.p.neck[0] = -0.15;
        this.human.p.neck[1] = Math.sin(t * 8) * 0.2;

        this.human.p.lSh[0] = 0.1;
        this.human.p.lSh[2] = 1.55 + shake;
        this.human.p.lEl[0] = 1.85;

        this.human.p.rSh[0] = 0.1;
        this.human.p.rSh[2] = -1.55 - shake;
        this.human.p.rEl[0] = 1.85;

        this.human.p.lKnee[0] = 0.2;
        this.human.p.rKnee[0] = 0.2;
      } else {
        this.human.root.position.y = 0;
        this.human.root.rotation.y = -0.3;

        this.human.p.spine[0] = 0.35;
        this.human.p.spine[1] = 0.35;
        this.human.p.spine[2] = 0.2;

        this.human.p.neck[0] = 0.65;
        this.human.p.neck[1] = 0.75;
        this.human.p.neck[2] = 0.2;

        this.human.p.lSh[0] = -1.35;
        this.human.p.lSh[1] = 0.4;
        this.human.p.lSh[2] = 0.2;
        this.human.p.lEl[0] = 1.7;

        this.human.p.rSh[0] = -2.3;
        this.human.p.rSh[1] = -0.3;
        this.human.p.rSh[2] = -1.1;
        this.human.p.rEl[0] = 0.05;

        this.human.p.lKnee[0] = 0.45;
        this.human.p.rKnee[0] = 0.15;
      }
    } else if (idx === 2) {
      // 2: Bhangra Twirl & Balle Balle
      const beat = Math.sin(t * 16);
      this.human.root.position.y = Math.abs(beat) * 0.2;
      this.human.root.rotation.y += dt * 6.2;

      this.human.p.spine[0] = -0.1;
      this.human.p.lSh[0] = -2.4 + Math.sin(t * 16) * 0.3;
      this.human.p.lSh[2] = 0.75 + Math.cos(t * 16) * 0.2;
      this.human.p.lEl[0] = 0.85;

      this.human.p.rSh[0] = -2.4 + Math.cos(t * 16) * 0.3;
      this.human.p.rSh[2] = -0.75 - Math.sin(t * 16) * 0.2;
      this.human.p.rEl[0] = 0.85;

      this.human.p.lKnee[0] = 0.3 + (beat > 0 ? beat * 0.8 : 0);
      this.human.p.rKnee[0] = 0.3 + (beat < 0 ? -beat * 0.8 : 0);

      this.human.p.neck[0] = -0.25 + Math.sin(t * 16) * 0.25;
      this.human.p.neck[1] = Math.sin(t * 8) * 0.3;
    } else {
      // 3: Bat Flip Fumble & Confident Recovery
      if (p < 0.38) {
        const panic = Math.sin(t * 24);
        this.human.root.position.y = 0;
        this.human.root.rotation.y = 0;
        this.human.p.neck[0] = -0.75;
        this.human.p.spine[0] = -0.3;

        this.human.p.lSh[0] = -1.2 + panic * 0.4;
        this.human.p.lSh[2] = 0.4;
        this.human.p.lEl[0] = 0.6;
        this.human.p.rSh[0] = -1.2 - panic * 0.4;
        this.human.p.rSh[2] = -0.4;
        this.human.p.rEl[0] = 0.6;
        this.human.p.lKnee[0] = 0.2 + Math.abs(panic) * 0.2;
        this.human.p.rKnee[0] = 0.2 + Math.abs(panic) * 0.2;
      } else if (p < 0.65) {
        this.human.p.neck[0] = 0.3;
        this.human.p.spine[0] = 0.4;
        this.human.p.lSh[0] = -0.8;
        this.human.p.lEl[0] = 1.5;
        this.human.p.rSh[0] = -0.8;
        this.human.p.rEl[0] = 1.5;
        this.human.p.lKnee[0] = 0.5;
        this.human.p.rKnee[0] = 0.5;
      } else {
        this.human.root.position.y = 0;
        this.human.root.rotation.y = 0.25;
        this.human.p.spine[0] = -0.1;
        this.human.p.spine[2] = 0.05;
        this.human.p.neck[0] = -0.15;
        this.human.p.neck[1] = -0.35;

        this.human.p.lSh[0] = 0.2;
        this.human.p.lSh[2] = 0.3;
        this.human.p.lEl[0] = 0.9;
        this.human.p.rSh[0] = -0.3;
        this.human.p.rSh[2] = -0.25;
        this.human.p.rEl[0] = 0.4;
        this.human.p.lKnee[0] = 0.1;
        this.human.p.rKnee[0] = 0.15;
      }
    }
  }
}
