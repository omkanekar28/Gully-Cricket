import { BowlType } from './PitchMarker';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export interface ReleaseQuality {
  val: number;
  speedKmh: number;
  speedMult: number;
  quality: 'perfect' | 'slow' | 'fast';
  isSweetSpot: boolean;
}

export class BowlingMeter {
  active = false;
  locked = false;
  val = 0.5;
  dir = 1;
  speed = 2.2;

  start() {
    this.active = true;
    this.locked = false;
    this.val = 0.5;
    this.dir = 1;
  }

  reset() {
    this.active = false;
    this.locked = false;
    this.val = 0.5;
    this.dir = 1;
  }

  lock(): ReleaseQuality {
    this.locked = true;
    this.active = false;
    return this.evaluateRelease(8, 0, 'flat');
  }

  update(dt: number) {
    if (!this.active || this.locked) return;
    this.val += this.dir * this.speed * dt;
    if (this.val >= 1.0) {
      this.val = 1.0;
      this.dir = -1;
    } else if (this.val <= 0.0) {
      this.val = 0.0;
      this.dir = 1;
    }
  }

  evaluateRelease(
    bowlerSkill = 7,
    fatiguePercent = 0,
    bowlType: BowlType = 'flat'
  ): ReleaseQuality {
    const skillNorm = bowlerSkill / 10;
    const fatigueNorm = fatiguePercent / 100;
    const sweetHalf = lerp(0.12, 0.2, skillNorm) * (1 - fatigueNorm * 0.3);
    const dev = Math.abs(this.val - 0.5);

    let approxKmh = Math.round(38 * lerp(0.75, 1.28, this.val));
    if (bowlType === 'lofted') {
      approxKmh = Math.round(28 * lerp(0.75, 1.28, this.val));
    } else if (bowlType === 'flat') {
      approxKmh = Math.round(42 * lerp(0.75, 1.28, this.val));
    }

    const isSweetSpot = dev <= sweetHalf;
    let quality: 'perfect' | 'slow' | 'fast' = 'perfect';

    if (isSweetSpot) {
      quality = 'perfect';
    } else if (this.val < 0.5) {
      quality = 'slow';
    } else {
      quality = 'fast';
    }

    const speedMult = lerp(0.85, 1.25, this.val);

    return {
      val: this.val,
      speedKmh: approxKmh,
      speedMult,
      quality,
      isSweetSpot,
    };
  }
}

