import { AIDifficulty } from '../data/matchConfig';

export interface SetupScreenSettings {
  toss: 'bat' | 'bowl';
  overs: number;
  teamSize: number;
  trialBallEnabled: boolean;
  difficulty: AIDifficulty;
  isNightMode?: boolean;
}

export interface SetupScreenCallbacks {
  onProceedToDraft?: (settings: SetupScreenSettings) => void;
}

export class SetupScreen {
  container: HTMLDivElement;
  howToPlayModal: HTMLDivElement;
  callbacks: SetupScreenCallbacks;

  toss: 'bat' | 'bowl' = 'bat';
  overs = 3;
  teamSize = 3;
  trialBallEnabled = true;
  difficulty: AIDifficulty = 'medium';
  isNightMode = false;
  isActive = false;

  constructor(callbacks: SetupScreenCallbacks = {}) {
    this.callbacks = callbacks;
    this.container = document.createElement('div');
    this.container.id = 'screen-setup';
    this.container.style.display = 'none';

    this.howToPlayModal = document.createElement('div');
    this.howToPlayModal.id = 'modal-how-to-play';
    this.howToPlayModal.style.display = 'none';

    this.injectStyles();
    this.renderDOM();
    this.renderHowToPlayDOM();

    document.body.appendChild(this.container);
    document.body.appendChild(this.howToPlayModal);
  }

  private injectStyles() {
    if (document.getElementById('gully-setup-styles')) return;
    const style = document.createElement('style');
    style.id = 'gully-setup-styles';
    style.textContent = `
      #screen-setup {
        position: fixed;
        inset: 0;
        background: rgba(11, 15, 25, 0.45);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        font-family: "Bricolage Grotesque", system-ui, sans-serif;
        color: #f8fafc;
        user-select: none;
        animation: fadeInSetup 0.3s ease-out;
      }
      @keyframes fadeInSetup {
        from { opacity: 0; transform: scale(0.98); }
        to { opacity: 1; transform: scale(1); }
      }
      #modal-how-to-play {
        position: fixed;
        inset: 0;
        background: rgba(11, 15, 25, 0.85);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        z-index: 1100;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        font-family: "Bricolage Grotesque", system-ui, sans-serif;
        color: #f8fafc;
        user-select: none;
      }
      #modal-how-to-play {
        z-index: 1100;
      }
      .setup-dialog {
        background: rgba(15, 23, 42, 0.96);
        border: 2px solid rgba(245, 158, 11, 0.5);
        border-radius: 20px;
        box-shadow: 0 16px 48px rgba(0,0,0,0.8), 0 0 32px rgba(245,158,11,0.25);
        max-width: 580px;
        width: 100%;
        max-height: 92vh;
        overflow-y: auto;
        padding: 24px 28px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .setup-card {
        background: rgba(30, 41, 59, 0.5);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 12px 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .setup-card h3 {
        margin: 0;
        font-size: 13px;
        font-weight: 800;
        color: #f59e0b;
        letter-spacing: 0.02em;
        text-transform: uppercase;
      }
      .setup-btn-grid {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .setup-opt-btn {
        flex: 1;
        min-width: 70px;
        padding: 8px 14px;
        background: rgba(15, 23, 42, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 8px;
        color: #cbd5e1;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.15s ease;
        text-align: center;
        font-family: inherit;
      }
      .setup-opt-btn:hover {
        border-color: #f59e0b;
        color: #f8fafc;
        background: rgba(245, 158, 11, 0.15);
      }
      .setup-opt-btn.active {
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.35), rgba(217, 119, 6, 0.4));
        border-color: #f59e0b;
        color: #ffffff;
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.4);
      }
      .btn-primary-action {
        width: 100%;
        padding: 13px;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: #0f172a;
        font-size: 15px;
        font-weight: 900;
        border: none;
        border-radius: 12px;
        cursor: pointer;
        box-shadow: 0 4px 20px rgba(245, 158, 11, 0.4);
        transition: all 0.15s ease;
        font-family: inherit;
        letter-spacing: 0.02em;
      }
      .btn-primary-action:hover {
        transform: translateY(-1px);
        box-shadow: 0 6px 24px rgba(245, 158, 11, 0.6);
      }
      .rules-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin: 14px 0;
        max-height: 55vh;
        overflow-y: auto;
        padding-right: 4px;
      }
      @media (max-width: 600px) {
        .rules-grid { grid-template-columns: 1fr; }
      }
      .rule-box {
        background: rgba(30, 41, 59, 0.5);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 10px;
        padding: 10px 12px;
      }
      .rule-box h4 {
        margin: 0 0 6px 0;
        font-size: 12px;
        font-weight: 900;
        color: #f59e0b;
      }
      .rule-box ul {
        margin: 0;
        padding-left: 14px;
        font-size: 11px;
        color: #cbd5e1;
        line-height: 1.45;
      }
      .rule-box li {
        margin-bottom: 4px;
      }
    `;
    document.head.appendChild(style);
  }

  private renderDOM() {
    this.container.innerHTML = `
      <div class="setup-dialog">
        <div style="text-align: center;">
          <h1 style="color: #f59e0b; font-size: 24px; font-weight: 900; margin: 0 0 4px 0; letter-spacing: 0.02em;">
            🏏 OFFICE GULLY CRICKET 3D
          </h1>
          <div style="color: #94a3b8; font-size: 13px; font-weight: 600;">
            Realistic 3D Gully Arena • Jointed Stick Figures • True Office Rules
          </div>
        </div>

        <button id="btn-open-rules" style="background: rgba(56, 189, 248, 0.15); border: 1px solid #38bdf8; color: #38bdf8; padding: 10px; border-radius: 10px; font-weight: 800; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; font-family: inherit;">
          📖 HOW TO PLAY & GULLY RULES
        </button>

        <!-- 1. Toss -->
        <div class="setup-card">
          <h3>1. Match Toss (Bat or Bowl First)</h3>
          <div class="setup-btn-grid" id="setup-toss-buttons">
            <button class="setup-opt-btn ${this.toss === 'bat' ? 'active' : ''}" data-toss="bat">🏏 Bat First</button>
            <button class="setup-opt-btn ${this.toss === 'bowl' ? 'active' : ''}" data-toss="bowl">⚡ Bowl First</button>
          </div>
        </div>

        <!-- 2. Overs -->
        <div class="setup-card">
          <h3>2. Match Overs</h3>
          <div class="setup-btn-grid" id="setup-overs-buttons">
            <button class="setup-opt-btn ${this.overs === 2 ? 'active' : ''}" data-overs="2">2 Overs</button>
            <button class="setup-opt-btn ${this.overs === 3 ? 'active' : ''}" data-overs="3">3 Overs</button>
            <button class="setup-opt-btn ${this.overs === 4 ? 'active' : ''}" data-overs="4">4 Overs</button>
            <button class="setup-opt-btn ${this.overs === 5 ? 'active' : ''}" data-overs="5">5 Overs</button>
          </div>
        </div>

        <!-- 3. Team Size -->
        <div class="setup-card">
          <h3>3. Team Size (Min = Overs, Max = 6)</h3>
          <div class="setup-btn-grid" id="setup-team-size-buttons"></div>
        </div>

        <!-- 4. Difficulty Level -->
        <div class="setup-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <h3>4. AI Difficulty</h3>
            <span id="setup-difficulty-desc" style="font-size: 11px; color: #94a3b8; font-weight: 600;">
              Balanced AI • Smart ground play & tight lengths
            </span>
          </div>
          <div class="setup-btn-grid" id="setup-difficulty-buttons">
            <button class="setup-opt-btn ${this.difficulty === 'easy' ? 'active' : ''}" data-diff="easy">🟢 Easy</button>
            <button class="setup-opt-btn ${this.difficulty === 'medium' ? 'active' : ''}" data-diff="medium">🟡 Medium</button>
            <button class="setup-opt-btn ${this.difficulty === 'hard' ? 'active' : ''}" data-diff="hard">🔴 Hard</button>
          </div>
        </div>

        <!-- 5. Match Lighting / Time of Day -->
        <div class="setup-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <h3>5. Match Lighting / Time of Day</h3>
            <span id="setup-lighting-desc" style="font-size: 11px; color: #94a3b8; font-weight: 600;">
              ${this.isNightMode ? '🌙 Night Match • 4 Halogen floodlights & starry sky' : '☀️ Day Match • Bright Goan tropical sunshine'}
            </span>
          </div>
          <div class="setup-btn-grid" id="setup-lighting-buttons">
            <button class="setup-opt-btn ${!this.isNightMode ? 'active' : ''}" data-light="day">☀️ Day Match</button>
            <button class="setup-opt-btn ${this.isNightMode ? 'active' : ''}" data-light="night">🌙 Night Match (Floodlights)</button>
          </div>
        </div>

        <!-- 6. House Rules -->
        <div class="setup-card">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 13px; font-weight: 800; color: #f8fafc;">Trial Ball on 1st Ball</div>
              <div style="font-size: 11px; color: #94a3b8;">Warm-up ball for innings opener (no score/wickets)</div>
            </div>
            <button id="btn-trial-toggle" class="setup-opt-btn ${this.trialBallEnabled ? 'active' : ''}" style="flex: 0 0 90px;">
              ${this.trialBallEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>

        <button id="btn-proceed-to-draft" class="btn-primary-action">
          Proceed to Draft ➔
        </button>
      </div>
    `;

    this.renderTeamSizeOptions();
    this.wireEvents();
  }

  private renderHowToPlayDOM() {
    this.howToPlayModal.innerHTML = `
      <div class="setup-dialog" style="max-width: 720px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 8px;">
          <h2 style="color: #f59e0b; font-size: 18px; margin: 0; font-weight: 900;">📖 HOW TO PLAY & GULLY RULES</h2>
          <button id="btn-close-rules-x" style="background: none; border: none; color: #ef4444; font-size: 18px; cursor: pointer; font-weight: 900;">✕</button>
        </div>

        <div class="rules-grid">
          <div class="rule-box">
            <h4>🏏 BATTING & DIRECTIONAL ARROWS</h4>
            <ul>
              <li><strong>⏳ 5s Prep Window:</strong> Before each delivery, move with <strong>WASD</strong> and tune power (20%-100%). Press <strong>[Space]</strong> to swing when the ball arrives!</li>
              <li><strong>▲ Straight Drive:</strong> Down the pitch towards the 4-run Front Wall.</li>
              <li><strong>▲+◄ / ▲+► Diagonals:</strong> Cover Drive (Off) or Mid-Wicket On-Drive into front gaps.</li>
              <li><strong>◄ / ► Side Touches:</strong> Safe deflection cuts along the pavers towards side walls.</li>
              <li><strong>🛡️ Defensive Block [F]:</strong> Dead-bat defensive push into the pavers (-25% Fatigue).</li>
            </ul>
          </div>

          <div class="rule-box">
            <h4>🏟️ WALL BOUNDARIES & GULLY RUNS</h4>
            <ul>
              <li><strong>🔴 Front Wall:</strong> 4 Runs (Must ground-bounce first!)</li>
              <li><strong>🔵 Far Side Walls:</strong> 2 Runs (Must ground-bounce first!)</li>
              <li><strong>🟢 Close Side Walls:</strong> 1 Run (Must ground-bounce first!)</li>
              <li><strong>🚫 Direct Wall Hit:</strong> Hitting ANY wall directly without a bounce = OUT!</li>
              <li><strong>⚠️ Over the Wall:</strong> Flying over the wall = OUT! (Lost ball penalty).</li>
            </ul>
          </div>

          <div class="rule-box">
            <h4>⚾ UNDERARM BOWLING & EXTRAS</h4>
            <ul>
              <li><strong>Underarm Only:</strong> Standing release, strictly ground bounce.</li>
              <li><strong>Wides:</strong> Outside lateral lines = +1 run & rebowl.</li>
              <li><strong>No-Ball:</strong> Above knee-height with 0 bounces = +1 run & rebowl.</li>
              <li><strong>Delivery Types:</strong> Flat Skid & Floater vs Leg-Spin & Off-Spin.</li>
            </ul>
          </div>

          <div class="rule-box">
            <h4>⚠️ 3-SECOND "CALL DEAD" RULE</h4>
            <ul>
              <li><strong>Double-Bounce Ball:</strong> If the ball bounces more than once before the crease, the batter can still hit it!</li>
              <li><strong>Batters Only:</strong> Exclusively for the batting team.</li>
              <li><strong>3s Reaction Window:</strong> Press <strong>[D]</strong> or click <strong>"CALL DEAD"</strong> to cancel the ball and rebowl!</li>
            </ul>
          </div>

          <div class="rule-box">
            <h4>🧤 FIELDING & CATCHES</h4>
            <ul>
              <li><strong>Direct Catch:</strong> Caught on the fly = OUT!</li>
              <li><strong>One-Drop Catch:</strong> Caught on 1 bounce = OUT! (Classic Gully One-Tip One-Hand).</li>
              <li><strong>Formations:</strong> Balanced, Close Wall Trap, or Deep Defense.</li>
            </ul>
          </div>

          <div class="rule-box">
            <h4>🔥 FATIGUE & RAGE MECHANIC</h4>
            <ul>
              <li><strong>Bowler Fatigue:</strong> Repeated spin deliveries cause accidental wides/no-balls.</li>
              <li><strong>Batter Fatigue:</strong> Excessive power swings increase mistimed slices into the air.</li>
              <li><strong>Rage Mode:</strong> Amrit, Darren, Om, and Shubham enter rage after consecutive failures!</li>
            </ul>
          </div>
        </div>

        <button id="btn-close-rules" class="btn-primary-action" style="padding: 10px;">
          Got It! Close ➔
        </button>
      </div>
    `;

    this.howToPlayModal.querySelector('#btn-close-rules')?.addEventListener('click', () => {
      this.howToPlayModal.style.display = 'none';
    });
    this.howToPlayModal.querySelector('#btn-close-rules-x')?.addEventListener('click', () => {
      this.howToPlayModal.style.display = 'none';
    });
  }

  private renderTeamSizeOptions() {
    const cont = this.container.querySelector('#setup-team-size-buttons');
    if (!cont) return;
    cont.innerHTML = '';

    const minSize = Math.max(2, this.overs);
    const maxSize = 6;

    if (this.teamSize < minSize) this.teamSize = minSize;
    if (this.teamSize > maxSize) this.teamSize = maxSize;

    for (let s = minSize; s <= maxSize; s++) {
      const btn = document.createElement('button');
      btn.className = `setup-opt-btn ${this.teamSize === s ? 'active' : ''}`;
      btn.textContent = `${s}v${s}`;
      btn.onclick = (e) => {
        e.stopPropagation();
        this.teamSize = s;
        this.renderTeamSizeOptions();
      };
      cont.appendChild(btn);
    }
  }

  private wireEvents() {
    // Open Rules Modal
    this.container.querySelector('#btn-open-rules')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.howToPlayModal.style.display = 'flex';
    });

    // Toss Buttons
    this.container.querySelectorAll('[data-toss]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toss = (btn as HTMLElement).dataset.toss as 'bat' | 'bowl';
        this.container.querySelectorAll('[data-toss]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Overs Buttons
    this.container.querySelectorAll('[data-overs]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.overs = parseInt((btn as HTMLElement).dataset.overs || '3', 10);
        this.container.querySelectorAll('[data-overs]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderTeamSizeOptions();
      });
    });

    // Difficulty Buttons
    const diffDesc = this.container.querySelector('#setup-difficulty-desc') as HTMLElement;
    const diffDescMap: Record<AIDifficulty, string> = {
      easy: 'Gentle AI • Forgiving bowling & relaxed batting',
      medium: 'Balanced AI • Smart ground play & tight lengths',
      hard: 'Gully Pro • Lethal yorkers, crafty spin & clinical gap shots',
    };
    this.container.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.difficulty = (btn as HTMLElement).dataset.diff as AIDifficulty;
        this.container.querySelectorAll('[data-diff]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (diffDesc) {
          diffDesc.textContent = diffDescMap[this.difficulty] || '';
        }
      });
    });

    // Match Lighting Buttons
    const lightDesc = this.container.querySelector('#setup-lighting-desc') as HTMLElement;
    this.container.querySelectorAll('[data-light]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.isNightMode = (btn as HTMLElement).dataset.light === 'night';
        this.container.querySelectorAll('[data-light]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (lightDesc) {
          lightDesc.textContent = this.isNightMode
            ? '🌙 Night Match • 4 Halogen floodlights & starry sky'
            : '☀️ Day Match • Bright Goan tropical sunshine';
        }
      });
    });

    // Trial Ball Toggle
    const trialBtn = this.container.querySelector('#btn-trial-toggle') as HTMLButtonElement;
    trialBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.trialBallEnabled = !this.trialBallEnabled;
      trialBtn.textContent = this.trialBallEnabled ? 'ENABLED' : 'DISABLED';
      trialBtn.classList.toggle('active', this.trialBallEnabled);
    });

    // Proceed to Draft Button
    this.container.querySelector('#btn-proceed-to-draft')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onProceedToDraft?.({
        toss: this.toss,
        overs: this.overs,
        teamSize: this.teamSize,
        trialBallEnabled: this.trialBallEnabled,
        difficulty: this.difficulty,
        isNightMode: this.isNightMode,
      });
    });
  }

  open() {
    this.isActive = true;
    this.container.style.display = 'flex';
  }

  close() {
    this.isActive = false;
    this.container.style.display = 'none';
    this.howToPlayModal.style.display = 'none';
  }
}

