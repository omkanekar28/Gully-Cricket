export class BroadcastToastManager {
  private container: HTMLDivElement;
  private titleEl: HTMLDivElement;
  private descEl: HTMLDivElement;
  private hideTimer: any = null;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'broadcast-toast-container';
    this.container.style.position = 'fixed';
    this.container.style.top = '122px';
    this.container.style.left = '50%';
    this.container.style.transform = 'translateX(-50%) scale(0.95)';
    this.container.style.opacity = '0';
    this.container.style.pointerEvents = 'none';
    this.container.style.transition = 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
    this.container.style.background = 'rgba(15, 23, 42, 0.94)';
    this.container.style.color = '#f8fafc';
    this.container.style.padding = '10px 24px';
    this.container.style.borderRadius = '32px';
    this.container.style.border = '1px solid rgba(245, 158, 11, 0.6)';
    this.container.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(245, 158, 11, 0.25)';
    this.container.style.zIndex = '900';
    this.container.style.fontFamily = '"Bricolage Grotesque", system-ui, sans-serif';
    this.container.style.textAlign = 'center';
    this.container.style.backdropFilter = 'blur(10px)';
    (this.container.style as any).webkitBackdropFilter = 'blur(10px)';

    this.titleEl = document.createElement('div');
    this.titleEl.style.fontWeight = '900';
    this.titleEl.style.fontSize = '15px';
    this.titleEl.style.letterSpacing = '0.04em';
    this.titleEl.style.color = '#f59e0b';

    this.descEl = document.createElement('div');
    this.descEl.style.fontSize = '12px';
    this.descEl.style.color = '#e2e8f0';
    this.descEl.style.marginTop = '2px';

    this.container.appendChild(this.titleEl);
    this.container.appendChild(this.descEl);
    document.body.appendChild(this.container);
  }

  show(title: string, desc = '', duration = 1600) {
    if (this.hideTimer) clearTimeout(this.hideTimer);

    // Dynamically anchor cleanly below the top scoreboard HUD
    const hudEl = document.getElementById('gully-tv-hud');
    if (hudEl) {
      const rect = hudEl.getBoundingClientRect();
      this.container.style.top = `${Math.round(rect.bottom + 16)}px`;
    } else {
      this.container.style.top = '145px';
    }

    this.titleEl.textContent = title;
    this.descEl.textContent = desc;
    this.descEl.style.display = desc ? 'block' : 'none';

    // Context-sensitive colors
    if (title.includes('OUT') || title.includes('BOWLED') || title.includes('NO-BALL')) {
      this.titleEl.style.color = '#ef4444';
      this.container.style.borderColor = 'rgba(239, 68, 68, 0.7)';
      this.container.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(239, 68, 68, 0.3)';
    } else if (title.includes('4 RUNS') || title.includes('PERFECT')) {
      this.titleEl.style.color = '#10b981';
      this.container.style.borderColor = 'rgba(16, 185, 129, 0.7)';
      this.container.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(16, 185, 129, 0.3)';
    } else if (title.includes('2 RUNS') || title.includes('ONE RUN') || title.includes('1 RUN')) {
      this.titleEl.style.color = '#38bdf8';
      this.container.style.borderColor = 'rgba(56, 189, 248, 0.7)';
      this.container.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(56, 189, 248, 0.25)';
    } else {
      this.titleEl.style.color = '#f59e0b';
      this.container.style.borderColor = 'rgba(245, 158, 11, 0.6)';
      this.container.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(245, 158, 11, 0.25)';
    }

    this.container.style.opacity = '1';
    this.container.style.transform = 'translateX(-50%) scale(1.0)';

    this.hideTimer = setTimeout(() => {
      this.hide();
    }, duration);
  }

  hide() {
    this.container.style.opacity = '0';
    this.container.style.transform = 'translateX(-50%) scale(0.95)';
  }
}

export class DeadBallAlertUI {
  private container: HTMLDivElement;
  private radialEl: HTMLDivElement;
  private btnEl: HTMLButtonElement;
  onCallDead?: () => void;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'dead-ball-alert-ui';
    this.container.style.position = 'fixed';
    this.container.style.bottom = '85px';
    this.container.style.left = '50%';
    this.container.style.transform = 'translateX(-50%)';
    this.container.style.display = 'none';
    this.container.style.alignItems = 'center';
    this.container.style.gap = '14px';
    this.container.style.background = 'rgba(220, 38, 38, 0.92)';
    this.container.style.border = '2px solid #ffffff';
    this.container.style.color = '#ffffff';
    this.container.style.padding = '8px 20px';
    this.container.style.borderRadius = '32px';
    this.container.style.boxShadow = '0 0 25px rgba(220, 38, 38, 0.8)';
    this.container.style.zIndex = '950';
    this.container.style.fontFamily = '"Bricolage Grotesque", system-ui, sans-serif';
    this.container.style.fontSize = '14px';
    this.container.style.fontWeight = '800';

    const label = document.createElement('span');
    label.textContent = '⚠️ DOUBLE-BOUNCE DEAD BALL!';
    this.container.appendChild(label);

    this.radialEl = document.createElement('div');
    this.radialEl.style.width = '32px';
    this.radialEl.style.height = '32px';
    this.radialEl.style.borderRadius = '50%';
    this.radialEl.style.display = 'flex';
    this.radialEl.style.alignItems = 'center';
    this.radialEl.style.justifyContent = 'center';
    this.radialEl.style.background = '#ffffff';
    this.radialEl.style.color = '#dc2626';
    this.radialEl.style.fontWeight = '900';
    this.radialEl.style.fontSize = '14px';
    this.radialEl.textContent = '3';
    this.container.appendChild(this.radialEl);

    this.btnEl = document.createElement('button');
    this.btnEl.textContent = 'CALL DEAD (Press D)';
    this.btnEl.style.background = '#ffffff';
    this.btnEl.style.color = '#dc2626';
    this.btnEl.style.border = 'none';
    this.btnEl.style.padding = '6px 14px';
    this.btnEl.style.borderRadius = '16px';
    this.btnEl.style.fontWeight = '900';
    this.btnEl.style.cursor = 'pointer';
    this.btnEl.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
    this.btnEl.onclick = () => this.onCallDead?.();
    this.container.appendChild(this.btnEl);

    document.body.appendChild(this.container);
  }

  show(secondsLeft: number) {
    this.container.style.display = 'flex';
    this.updateSeconds(secondsLeft);
  }

  updateSeconds(secondsLeft: number) {
    this.radialEl.textContent = Math.ceil(secondsLeft).toString();
  }

  hide() {
    this.container.style.display = 'none';
  }
}

