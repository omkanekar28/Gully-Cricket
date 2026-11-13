import { ShotDirection } from '../gameplay/BatContact';
import { BowlType } from '../gameplay/PitchMarker';

export interface BottomControlsCallbacks {
  onSelectShot?: (dir: ShotDirection, swingNow: boolean) => void;
  onSelectBowlType?: (type: BowlType) => void;
  onUpdatePower?: (power: number) => void;
  onBowlAction?: () => void;
  onStepBatter?: (dx: number, dz: number) => void;
}

export class BottomControlsHUD {
  container: HTMLDivElement;
  selectedShot: ShotDirection = 'straight_drive';
  selectedBowlType: BowlType = 'flat';
  selectedPower = 70;
  isUserBatting = true;
  callbacks: BottomControlsCallbacks;

  constructor(callbacks: BottomControlsCallbacks = {}) {
    this.callbacks = callbacks;

    this.container = document.createElement('div');
    this.container.id = 'gully-bottom-hud';
    this.container.style.position = 'fixed';
    this.container.style.bottom = '12px';
    this.container.style.left = '50%';
    this.container.style.transform = 'translateX(-50%)';
    this.container.style.display = 'none';
    this.container.style.gap = '10px';
    this.container.style.alignItems = 'center';
    this.container.style.background = 'rgba(15, 23, 42, 0.92)';
    this.container.style.backdropFilter = 'blur(12px)';
    (this.container.style as any).webkitBackdropFilter = 'blur(12px)';
    this.container.style.padding = '8px 16px';
    this.container.style.borderRadius = '18px';
    this.container.style.border = '1px solid rgba(245, 158, 11, 0.4)';
    this.container.style.boxShadow = '0 8px 32px rgba(0,0,0,0.55)';
    this.container.style.zIndex = '100';
    this.container.style.maxWidth = '96vw';
    this.container.style.fontFamily = '"Bricolage Grotesque", system-ui, sans-serif';
    this.container.style.userSelect = 'none';

    document.body.appendChild(this.container);
    this.render();
  }

  setVisible(visible: boolean) {
    this.container.style.display = visible ? 'flex' : 'none';
  }

  setMode(isBatting: boolean) {
    this.isUserBatting = isBatting;
    this.render();
  }

  setSelectedShot(dir: ShotDirection) {
    this.selectedShot = dir;
    this.render();
  }

  setSelectedBowlType(type: BowlType) {
    this.selectedBowlType = type;
    this.render();
  }

  setPower(power: number) {
    this.selectedPower = power;
    const label = document.getElementById('hud-power-label');
    if (label) label.textContent = `${power}%`;
    const slider = document.getElementById('hud-power-slider') as HTMLInputElement;
    if (slider) slider.value = power.toString();
  }

  render() {
    if (this.isUserBatting) {
      this.renderBattingUI();
    } else {
      this.renderBowlingUI();
    }
  }

  private renderBattingUI() {
    const shots: { id: ShotDirection; label: string; sub: string; key: string }[] = [
      { id: 'straight_drive', label: '▲ STRAIGHT', sub: 'Drive', key: '▲ / 1' },
      { id: 'diagonal_off', label: '▲+◄ COVER', sub: 'Off Wall', key: '2' },
      { id: 'diagonal_leg', label: '▲+► ON-DRIVE', sub: 'Leg Wall', key: '3' },
      { id: 'side_touch_off', label: '◄ CUT', sub: 'Off Ground', key: '◄ / 4' },
      { id: 'side_touch_leg', label: '► FLICK', sub: 'Leg Ground', key: '► / 5' },
      { id: 'safe_recovery', label: '🛡️ BLOCK', sub: '-25% Fatigue', key: 'F / 6' },
    ];

    const shotsHtml = shots
      .map((s) => {
        const isActive = this.selectedShot === s.id;
        const bg = isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(30, 41, 59, 0.85)';
        const col = isActive ? '#0f172a' : '#f8fafc';
        const border = isActive ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.12)';
        const glow = isActive ? 'box-shadow: 0 0 14px rgba(245, 158, 11, 0.8);' : '';

        return `
          <button data-shot="${s.id}" style="
            background: ${bg};
            color: ${col};
            border: ${border};
            ${glow}
            padding: 5px 10px;
            border-radius: 8px;
            font-family: inherit;
            font-weight: 800;
            font-size: 11px;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1px;
            transition: all 0.15s ease;
          ">
            <span>${s.label}</span>
            <small style="font-size: 9px; opacity: 0.85; font-weight: 700;">${s.sub} [${s.key}]</small>
          </button>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center;">
        <div style="font-size: 10px; font-weight: 900; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em;">
          Shot Direction:
        </div>
        <div style="display: flex; gap: 4px; flex-wrap: wrap;">
          ${shotsHtml}
        </div>
        <div style="height: 24px; width: 1px; background: rgba(255,255,255,0.15); margin: 0 4px;"></div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="font-size: 10px; font-weight: 900; color: #94a3b8;">PWR:</span>
          <input type="range" id="hud-power-slider" min="20" max="100" value="${this.selectedPower}" style="
            width: 70px;
            height: 6px;
            accent-color: #f59e0b;
            cursor: pointer;
          ">
          <span id="hud-power-label" style="font-size: 11px; font-weight: 800; color: #f59e0b; min-width: 32px;">
            ${this.selectedPower}%
          </span>
        </div>
      </div>
    `;

    // Bind shot click handlers
    this.container.querySelectorAll('button[data-shot]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shotId = (btn as HTMLElement).dataset.shot as ShotDirection;
        this.selectedShot = shotId;
        this.callbacks.onSelectShot?.(shotId, false);
        this.render();
      });
    });

    // Bind power slider
    const slider = this.container.querySelector('#hud-power-slider') as HTMLInputElement;
    if (slider) {
      slider.addEventListener('input', (e) => {
        const val = parseInt((e.target as HTMLInputElement).value, 10);
        this.selectedPower = val;
        this.callbacks.onUpdatePower?.(val);
        const label = document.getElementById('hud-power-label');
        if (label) label.textContent = `${val}%`;
      });
    }
  }

  private renderBowlingUI() {
    const bowlTypes: { id: BowlType; label: string; key: string }[] = [
      { id: 'flat', label: '⚡ Flat Skid', key: '1' },
      { id: 'lofted', label: '🎈 Floater', key: '2' },
      { id: 'legspin', label: '🌀 Leg Spin', key: '3' },
      { id: 'offspin', label: '🌪️ Off Spin', key: '4' },
    ];

    const typesHtml = bowlTypes
      .map((b) => {
        const isActive = this.selectedBowlType === b.id;
        const bg = isActive ? 'linear-gradient(135deg, #0284c7, #0369a1)' : 'rgba(30, 41, 59, 0.85)';
        const col = '#ffffff';
        const border = isActive ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.12)';
        const glow = isActive ? 'box-shadow: 0 0 14px rgba(2, 132, 199, 0.8);' : '';

        return `
          <button data-bowl="${b.id}" style="
            background: ${bg};
            color: ${col};
            border: ${border};
            ${glow}
            padding: 6px 12px;
            border-radius: 8px;
            font-family: inherit;
            font-weight: 800;
            font-size: 11px;
            cursor: pointer;
            transition: all 0.15s ease;
            white-space: nowrap;
          ">
            <span>${b.label} [${b.key}]</span>
          </button>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center;">
        <!-- Left: Delivery Type Buttons -->
        <div style="display: flex; align-items: center; gap: 6px;">
          <div style="font-size: 10px; font-weight: 900; color: #94a3b8; text-transform: uppercase;">
            Delivery:
          </div>
          <div style="display: flex; gap: 4px;">
            ${typesHtml}
          </div>
        </div>

        <div style="height: 28px; width: 1px; background: rgba(255,255,255,0.15); margin: 0 2px;"></div>

        <!-- Center: Interactive Oscillating Bowling Speed & Timing Meter -->
        <div style="display: flex; flex-direction: column; gap: 3px; min-width: 220px;">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; font-size: 9px; font-weight: 800;">
            <span style="color: #94a3b8; letter-spacing: 0.05em;">SPEED & TIMING SLIDER</span>
            <span id="bowl-meter-status" style="color: #10b981; font-weight: 900;">🎯 READY • 38 km/h</span>
          </div>
          <div id="bowl-meter-track" style="
            position: relative;
            width: 100%;
            height: 12px;
            border-radius: 999px;
            background: linear-gradient(90deg, #0284c7 0%, #06b6d4 25%, #10b981 40%, #10b981 60%, #f59e0b 75%, #ef4444 100%);
            border: 2px solid rgba(255,255,255,0.3);
            overflow: visible;
            box-shadow: inset 0 2px 4px rgba(0,0,0,0.4);
          ">
            <div id="bowl-meter-sweetspot" style="
              position: absolute;
              top: 0;
              bottom: 0;
              left: 36%;
              width: 28%;
              background: rgba(255, 255, 255, 0.3);
              border-left: 1px dashed #ffffff;
              border-right: 1px dashed #ffffff;
              pointer-events: none;
            "></div>
            <div id="bowl-meter-needle" style="
              position: absolute;
              top: -5px;
              left: 50%;
              width: 6px;
              height: 22px;
              margin-left: -3px;
              border-radius: 3px;
              background: #ffffff;
              box-shadow: 0 0 10px #ffffff;
              transition: none;
            "></div>
          </div>
          <div style="display: flex; justify-content: space-between; width: 100%; font-size: 8px; color: #64748b; font-weight: 800;">
            <span>SLOW / FLOAT</span>
            <span style="color: #10b981;">🎯 PERFECT</span>
            <span>FAST / RUSHED</span>
          </div>
        </div>

        <div style="height: 28px; width: 1px; background: rgba(255,255,255,0.15); margin: 0 2px;"></div>

        <!-- Right: Action Button -->
        <button id="btn-bowl-action-trigger" style="
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #0f172a;
          border: 1px solid #ffffff;
          padding: 8px 16px;
          border-radius: 10px;
          font-family: inherit;
          font-weight: 900;
          font-size: 12px;
          cursor: pointer;
          box-shadow: 0 0 16px rgba(245, 158, 11, 0.6);
          min-width: 175px;
          white-space: nowrap;
          transition: all 0.15s ease;
        ">
          ⚾ START RUN-UP [SPACE]
        </button>
      </div>
    `;

    this.container.querySelectorAll('button[data-bowl]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const type = (btn as HTMLElement).dataset.bowl as BowlType;
        this.selectedBowlType = type;
        this.callbacks.onSelectBowlType?.(type);
        this.render();
      });
    });

    const actionBtn = this.container.querySelector('#btn-bowl-action-trigger');
    if (actionBtn) {
      actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onBowlAction?.();
      });
    }
  }

  updateBowlingMeterUI(
    meter: { active: boolean; locked: boolean; val: number },
    state: string,
    bowlerSkill = 6,
    fatigue = 0,
    bowlType: BowlType = 'flat'
  ) {
    if (this.isUserBatting) return;

    const needleEl = this.container.querySelector('#bowl-meter-needle') as HTMLElement;
    const statusEl = this.container.querySelector('#bowl-meter-status') as HTMLElement;
    const actionBtn = this.container.querySelector('#btn-bowl-action-trigger') as HTMLElement;
    const sweetspotEl = this.container.querySelector('#bowl-meter-sweetspot') as HTMLElement;

    if (!needleEl || !statusEl) return;

    const pct = Math.round(meter.val * 100);
    needleEl.style.left = `${pct}%`;

    const skillNorm = bowlerSkill / 10;
    const fatigueNorm = fatigue / 100;
    const sweetHalf = (0.12 + 0.08 * skillNorm) * (1 - fatigueNorm * 0.3);
    const dev = Math.abs(meter.val - 0.5);

    if (sweetspotEl) {
      const sweetLeftPct = Math.max(0, Math.round((0.5 - sweetHalf) * 100));
      const sweetWidthPct = Math.round(sweetHalf * 2 * 100);
      sweetspotEl.style.left = `${sweetLeftPct}%`;
      sweetspotEl.style.width = `${sweetWidthPct}%`;
    }

    let approxKmh = Math.round(38 * (0.75 + 0.53 * meter.val));
    if (bowlType === 'lofted') approxKmh = Math.round(28 * (0.75 + 0.53 * meter.val));
    else if (bowlType === 'flat') approxKmh = Math.round(42 * (0.75 + 0.53 * meter.val));

    if (meter.locked) {
      needleEl.style.transform = 'scale(1.35)';
      if (dev <= sweetHalf) {
        needleEl.style.boxShadow = '0 0 16px #10b981, 0 0 24px #10b981';
        needleEl.style.background = '#10b981';
        statusEl.textContent = `🎯 LOCKED • ${approxKmh} km/h (PERFECT!)`;
        statusEl.style.color = '#10b981';
      } else if (meter.val < 0.5) {
        needleEl.style.boxShadow = '0 0 14px #06b6d4, 0 0 20px #06b6d4';
        needleEl.style.background = '#06b6d4';
        statusEl.textContent = `🔒 LOCKED • ${approxKmh} km/h (FLOAT)`;
        statusEl.style.color = '#06b6d4';
      } else {
        needleEl.style.boxShadow = '0 0 14px #ef4444, 0 0 20px #ef4444';
        needleEl.style.background = '#ef4444';
        statusEl.textContent = `🔒 LOCKED • ${approxKmh} km/h (FAST)`;
        statusEl.style.color = '#ef4444';
      }
    } else {
      needleEl.style.transform = 'scale(1.0)';
      needleEl.style.boxShadow = '0 0 10px #ffffff';
      needleEl.style.background = '#ffffff';

      if (meter.active) {
        if (dev <= sweetHalf) {
          statusEl.textContent = `🎯 SWEET SPOT • ${approxKmh} km/h`;
          statusEl.style.color = '#10b981';
        } else if (meter.val < 0.5) {
          statusEl.textContent = `SLOW / FLOAT • ${approxKmh} km/h`;
          statusEl.style.color = '#06b6d4';
        } else {
          statusEl.textContent = `FAST / RUSHED • ${approxKmh} km/h`;
          statusEl.style.color = '#ef4444';
        }
      } else {
        statusEl.textContent = `READY • ${approxKmh} km/h`;
        statusEl.style.color = '#94a3b8';
      }
    }

    // Action button state styling & labels
    if (actionBtn) {
      if (state === 'IDLE') {
        actionBtn.innerHTML = `⚾ START RUN-UP [SPACE]`;
        actionBtn.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
        actionBtn.style.color = '#0f172a';
        actionBtn.style.boxShadow = '0 0 16px rgba(245, 158, 11, 0.6)';
      } else if (state === 'RUNUP') {
        actionBtn.innerHTML = `🎯 LOCK TIMING & BOWL [SPACE]`;
        actionBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        actionBtn.style.color = '#ffffff';
        actionBtn.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.9)';
      } else if (state === 'DELIVERING' || state === 'BOWLING') {
        actionBtn.innerHTML = `⚡ DELIVERING...`;
        actionBtn.style.background = 'rgba(51, 65, 85, 0.85)';
        actionBtn.style.color = '#94a3b8';
        actionBtn.style.boxShadow = 'none';
      }
    }
  }
}

