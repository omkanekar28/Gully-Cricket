export interface TitleScreenCallbacks {
  onStart?: () => void;
  onToggleNight?: () => void;
}

export class TitleScreen {
  container: HTMLDivElement;
  callbacks: TitleScreenCallbacks;
  isActive = true;

  constructor(callbacks: TitleScreenCallbacks = {}) {
    this.callbacks = callbacks;
    this.container = document.createElement('div');
    this.container.id = 'screen-title';

    this.injectStyles();
    this.renderDOM();
    document.body.appendChild(this.container);

    this.wireEvents();
  }

  private injectStyles() {
    if (document.getElementById('gully-title-styles')) return;
    const style = document.createElement('style');
    style.id = 'gully-title-styles';
    style.textContent = `
      #screen-title {
        position: fixed;
        inset: 0;
        z-index: 800;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        padding: 36px 20px 48px 20px;
        box-sizing: border-box;
        font-family: "Bricolage Grotesque", system-ui, sans-serif;
        color: #f8fafc;
        user-select: none;
        cursor: pointer;
        pointer-events: auto;
        background: radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0) 30%, rgba(11, 15, 25, 0.45) 100%);
        transition: opacity 0.4s ease, visibility 0.4s ease;
      }
      #screen-title.fade-out {
        opacity: 0;
        pointer-events: none;
        visibility: hidden;
      }
      .title-top-badge {
        background: rgba(15, 23, 42, 0.88);
        border: 2px solid rgba(245, 158, 11, 0.5);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        padding: 16px 28px;
        border-radius: 20px;
        box-shadow: 0 12px 36px rgba(0,0,0,0.7), 0 0 24px rgba(245, 158, 11, 0.2);
        text-align: center;
        max-width: 640px;
        width: 100%;
        animation: floatTop 4s ease-in-out infinite alternate;
      }
      @keyframes floatTop {
        0% { transform: translateY(0px); }
        100% { transform: translateY(-6px); }
      }
      .title-heading {
        font-size: 32px;
        font-weight: 900;
        letter-spacing: 0.04em;
        margin: 0;
        background: linear-gradient(135deg, #fef08a 0%, #f59e0b 50%, #d97706 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-shadow: 0 0 30px rgba(245, 158, 11, 0.4);
      }
      .title-subtext {
        font-size: 13px;
        color: #cbd5e1;
        font-weight: 700;
        margin-top: 4px;
        letter-spacing: 0.02em;
      }
      .title-pills {
        display: flex;
        gap: 8px;
        justify-content: center;
        flex-wrap: wrap;
        margin-top: 10px;
        font-size: 10.5px;
        font-weight: 800;
      }
      .title-pill {
        background: rgba(30, 41, 59, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.12);
        padding: 3px 10px;
        border-radius: 999px;
        color: #94a3b8;
      }
      .title-cta-wrap {
        background: rgba(15, 23, 42, 0.92);
        border: 2px solid #f59e0b;
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        padding: 14px 36px;
        border-radius: 50px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 30px rgba(245, 158, 11, 0.45);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        animation: pulseCta 2s ease-in-out infinite;
      }
      @keyframes pulseCta {
        0%, 100% {
          transform: scale(1);
          box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 25px rgba(245, 158, 11, 0.35);
          border-color: #f59e0b;
        }
        50% {
          transform: scale(1.03);
          box-shadow: 0 14px 48px rgba(0,0,0,0.9), 0 0 40px rgba(245, 158, 11, 0.7);
          border-color: #fbbf24;
        }
      }
      .title-cta-main {
        font-size: 16px;
        font-weight: 900;
        letter-spacing: 0.06em;
        color: #fbbf24;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .title-cta-sub {
        font-size: 11px;
        color: #94a3b8;
        font-weight: 700;
        letter-spacing: 0.02em;
      }
    `;
    document.head.appendChild(style);
  }

  private renderDOM() {
    this.container.innerHTML = `
      <!-- Top Title Header -->
      <div class="title-top-badge">
        <h1 class="title-heading">🏏 OFFICE GULLY CRICKET 3D</h1>
        <div class="title-subtext">
          Boca De Vaca Arena • Panaji, Goa
        </div>
        <div class="title-pills">
          <span class="title-pill">🏛️ Goan Spring Lane</span>
          <span class="title-pill">🚗 Parked Cars & Alarms</span>
          <span class="title-pill">👥 Rock Spectators</span>
          <span class="title-pill">⚡ 12-Joint Stick Figures</span>
          <button id="btn-title-night-toggle" class="title-pill" style="cursor: pointer; background: rgba(245, 158, 11, 0.25); border: 1px solid #f59e0b; color: #fef08a; display: inline-flex; align-items: center; gap: 4px; pointer-events: auto;">
            🌙 Night Mode [N]
          </button>
        </div>
      </div>

      <!-- Bottom Pulsing Call-to-Action -->
      <div class="title-cta-wrap" id="btn-title-cta">
        <div class="title-cta-main">
          <span>⚡ PRESS [ENTER] OR CLICK TO START</span>
        </div>
        <div class="title-cta-sub">
          [Enter] or [Space] to begin • Cinematic stadium camera active
        </div>
      </div>
    `;
  }

  private wireEvents() {
    // Night Mode Toggle Pill
    const nightBtn = this.container.querySelector('#btn-title-night-toggle');
    nightBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleNight?.();
    });

    // Click anywhere on the title screen
    this.container.addEventListener('click', () => {
      if (this.isActive) {
        this.dismiss();
      }
    });

    // Keydown for Enter or Space or N for Night Mode
    window.addEventListener('keydown', (e) => {
      if (!this.isActive) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        this.callbacks.onToggleNight?.();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        this.dismiss();
      }
    });
  }

  updateNightButton(isNight: boolean) {
    const nightBtn = this.container.querySelector('#btn-title-night-toggle');
    if (nightBtn) {
      nightBtn.innerHTML = isNight
        ? '☀️ Day Mode [N]'
        : '🌙 Night Mode [N]';
    }
  }

  dismiss() {
    if (!this.isActive) return;
    this.isActive = false;
    this.container.classList.add('fade-out');
    setTimeout(() => {
      this.container.style.display = 'none';
    }, 400);
    this.callbacks.onStart?.();
  }

  open() {
    this.isActive = true;
    this.container.style.display = 'flex';
    this.container.classList.remove('fade-out');
  }

  close() {
    this.isActive = false;
    this.container.style.display = 'none';
  }
}

