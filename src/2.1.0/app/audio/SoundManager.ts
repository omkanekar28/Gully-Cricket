/**
 * Office Gully Cricket 2.1.0 - Procedural Web Audio Sound Engine
 * Synthesizes all audio effects locally (zero external audio file dependencies):
 * - Willow wood bat cracks (sweet-spot power hit vs defensive tap)
 * - Concrete terracotta paver ground bounces
 * - Sharmaji's Ford Endeavour & Baleno metal body hits + alarm sirens
 * - Gully plastic stumps rattling on clean bowled
 * - Audience cheering & clapping on 4s, collective groans on wickets
 * - Umpire whistles, dead-ball alerts, and UI lock-in sounds
 */

export class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private isMuted = false;
  private volume = 0.85;

  constructor() {
    // Lazy init on first user interaction
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Pre-generate 1-second white noise buffer for clicks, cracks & crowd clapping
      this.noiseBuffer = this.createNoiseBuffer(1.0);
    } catch {
      // Audio not supported in this environment
    }
  }

  private ensureContext(): boolean {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return !!this.ctx && !!this.masterGain;
  }

  private createNoiseBuffer(duration: number): AudioBuffer {
    if (!this.ctx) throw new Error('No audio context');
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  get muted(): boolean {
    return this.isMuted;
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      const targetGain = this.isMuted ? 0 : this.volume;
      this.masterGain.gain.setValueAtTime(targetGain, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  // =========================================================================
  // 1. BAT CRACK (Safe Wood Tap vs High-Power Boundary Drive)
  // =========================================================================
  playBatCrack(power = 70, isPowerHit = true) {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // A. High-frequency transient click (Leather seam hitting willow face)
    if (this.noiseBuffer) {
      const clickSrc = this.ctx.createBufferSource();
      clickSrc.buffer = this.noiseBuffer;

      const clickFilter = this.ctx.createBiquadFilter();
      clickFilter.type = 'bandpass';
      clickFilter.frequency.setValueAtTime(isPowerHit ? 1400 : 950, now);
      clickFilter.Q.setValueAtTime(isPowerHit ? 3.5 : 2.0, now);

      const clickGain = this.ctx.createGain();
      const clickVol = (isPowerHit ? 0.45 : 0.22) * (power / 100);
      clickGain.gain.setValueAtTime(clickVol, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + (isPowerHit ? 0.045 : 0.025));

      clickSrc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(this.masterGain);

      clickSrc.start(now);
      clickSrc.stop(now + 0.05);
    }

    // B. Resonant English Willow Body Tone (Wood fundamental vibration)
    const woodOsc = this.ctx.createOscillator();
    const woodGain = this.ctx.createGain();

    woodOsc.type = 'triangle';
    const baseFreq = isPowerHit ? 520 : 380;
    woodOsc.frequency.setValueAtTime(baseFreq, now);
    woodOsc.frequency.exponentialRampToValueAtTime(140, now + (isPowerHit ? 0.12 : 0.08));

    const woodVol = (isPowerHit ? 0.38 : 0.20) * (power / 100);
    woodGain.gain.setValueAtTime(woodVol, now);
    woodGain.gain.exponentialRampToValueAtTime(0.001, now + (isPowerHit ? 0.14 : 0.09));

    woodOsc.connect(woodGain);
    woodGain.connect(this.masterGain);

    woodOsc.start(now);
    woodOsc.stop(now + 0.15);

    // C. Sub-bass punch for aggressive power boundary drives (70%+ power)
    if (isPowerHit && power >= 65) {
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();

      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(130, now);
      subOsc.frequency.exponentialRampToValueAtTime(45, now + 0.09);

      const subVol = 0.35 * (power / 100);
      subGain.gain.setValueAtTime(subVol, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.10);

      subOsc.connect(subGain);
      subGain.connect(this.masterGain);

      subOsc.start(now);
      subOsc.stop(now + 0.11);
    }
  }

  // =========================================================================
  // 2. DEFENSIVE TAP (Dead bat pressed against front pad)
  // =========================================================================
  playDefensiveTap() {
    this.playBatCrack(35, false);
  }

  // =========================================================================
  // 3. CONCRETE / PAVER PITCH BOUNCE
  // =========================================================================
  playPaverBounce(impactSpeed = 5.0) {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const intensity = Math.min(1.0, Math.max(0.2, impactSpeed / 9.0));

    // A. Concrete stone thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.06);

    gain.gain.setValueAtTime(0.22 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.08);

    // B. Paving stone granular surface click
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, now);
      filter.Q.setValueAtTime(2.0, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.12 * intensity, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      noise.start(now);
      noise.stop(now + 0.04);
    }
  }

  // =========================================================================
  // 4. CAR IMPACT (Metallic thud when striking Endeavour or Baleno)
  // =========================================================================
  playCarHit() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Metallic body panel clank
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.20);

    // Sheet metal hollow resonance
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, now);
      filter.Q.setValueAtTime(4.0, now);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.25, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);

      noise.start(now);
      noise.stop(now + 0.13);
    }
  }

  // =========================================================================
  // 5. CAR ALARM SIREN (Sharmaji's SUV & Baleno dual-tone alarm)
  // =========================================================================
  playCarAlarm(pulses = 8) {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Play initial metallic hit thump
    this.playCarHit();

    // Alternating high/low piercing two-tone siren
    for (let i = 0; i < pulses; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      const f = i % 2 === 0 ? 940 : 720;
      const startTime = now + 0.12 + i * 0.30;
      osc.frequency.setValueAtTime(f, startTime);

      gain.gain.setValueAtTime(0.18, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.24);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + 0.26);
    }
  }

  // =========================================================================
  // 6. STUMPS RATTLE / CLEAN BOWLED (Plastic neon gully wickets clatter)
  // =========================================================================
  playStumpsRattle() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const freqs = [1400, 1150, 880, 620];
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'square';
      const t = now + idx * 0.035;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.4, t + 0.12);

      gain.gain.setValueAtTime(0.20, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  // =========================================================================
  // 7. AUDIENCE CHEER & CLAPPING ON 4s / VICTORY
  // =========================================================================
  playCrowdCheer(duration = 2.0) {
    if (!this.ensureContext() || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // A. Distant crowd roar (Filtered pink/white noise swell)
    const roarSrc = this.ctx.createBufferSource();
    roarSrc.buffer = this.noiseBuffer;
    roarSrc.loop = true;

    const roarFilter = this.ctx.createBiquadFilter();
    roarFilter.type = 'lowpass';
    roarFilter.frequency.setValueAtTime(600, now);
    roarFilter.frequency.exponentialRampToValueAtTime(1100, now + 0.6);
    roarFilter.frequency.exponentialRampToValueAtTime(450, now + duration);

    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.01, now);
    roarGain.gain.linearRampToValueAtTime(0.24, now + 0.35);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    roarSrc.connect(roarFilter);
    roarFilter.connect(roarGain);
    roarGain.connect(this.masterGain);

    roarSrc.start(now);
    roarSrc.stop(now + duration + 0.1);

    // B. Granular clapping bursts
    const numClaps = 12;
    for (let i = 0; i < numClaps; i++) {
      const clapTime = now + 0.15 + (i * (duration / numClaps)) + (Math.random() * 0.05);
      const clapOsc = this.ctx.createOscillator();
      const clapGain = this.ctx.createGain();

      clapOsc.type = 'triangle';
      clapOsc.frequency.setValueAtTime(900 + Math.random() * 300, clapTime);

      clapGain.gain.setValueAtTime(0.08, clapTime);
      clapGain.gain.exponentialRampToValueAtTime(0.001, clapTime + 0.03);

      clapOsc.connect(clapGain);
      clapGain.connect(this.masterGain);

      clapOsc.start(clapTime);
      clapOsc.stop(clapTime + 0.04);
    }
  }

  // =========================================================================
  // 8. WICKET GROAN & UMPIRE WHISTLE
  // =========================================================================
  playWicketReaction() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // A. Crowd collective disappointment groan ("Ooooh!")
    const groanOsc = this.ctx.createOscillator();
    const groanGain = this.ctx.createGain();

    groanOsc.type = 'triangle';
    groanOsc.frequency.setValueAtTime(220, now + 0.05);
    groanOsc.frequency.exponentialRampToValueAtTime(105, now + 0.9);

    groanGain.gain.setValueAtTime(0.01, now + 0.05);
    groanGain.gain.linearRampToValueAtTime(0.22, now + 0.25);
    groanGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    groanOsc.connect(groanGain);
    groanGain.connect(this.masterGain);

    groanOsc.start(now + 0.05);
    groanOsc.stop(now + 1.2);

    // B. Sharp umpire whistle blast
    const whistle1 = this.ctx.createOscillator();
    const whistle2 = this.ctx.createOscillator();
    const whistleGain = this.ctx.createGain();

    whistle1.type = 'sine';
    whistle2.type = 'sine';
    whistle1.frequency.setValueAtTime(2450, now);
    whistle2.frequency.setValueAtTime(2780, now);

    whistleGain.gain.setValueAtTime(0.18, now);
    whistleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    whistle1.connect(whistleGain);
    whistle2.connect(whistleGain);
    whistleGain.connect(this.masterGain);

    whistle1.start(now);
    whistle2.start(now);
    whistle1.stop(now + 0.38);
    whistle2.stop(now + 0.38);
  }

  // =========================================================================
  // 9. DEAD BALL ALERT BUZZER (3s window opportunity)
  // =========================================================================
  playDeadBallAlert() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(520, now + 0.08);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.24);
  }

  // =========================================================================
  // 10. UI & DRAFT LOCK-IN SOUND
  // =========================================================================
  playDraftLock() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  // =========================================================================
  // 11. BOWLING DELIVERY RELEASE (Subtle airy underarm whoosh)
  // =========================================================================
  playBowlingRelease() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.12);
    filter.Q.setValueAtTime(1.8, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.14);
  }

  // =========================================================================
  // 12. UI BUTTON CLICK
  // =========================================================================
  playClick() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.05);
  }
}
