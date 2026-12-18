import * as THREE from 'three';
import { COURT } from '../data/courtConfig';

export type BowlType = 'flat' | 'lofted' | 'legspin' | 'offspin';
export type BowlLine = 'off' | 'middle' | 'leg';
export type BowlLength = 'short' | 'good' | 'yorker';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export class PitchMarkerManager {
  group: THREE.Group;
  markerArrow: THREE.Mesh;
  markerStem: THREE.Mesh;
  markerArrowMat: THREE.MeshBasicMaterial;
  timingRing: THREE.Mesh;
  aim = { x: -0.35, z: 6.8 };
  selectedBowlType: BowlType = 'flat';

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();

    // 1. Outer Ring
    const markerOuterRing = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.28, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    markerOuterRing.rotation.x = -Math.PI / 2;
    this.group.add(markerOuterRing);

    // 2. Inner Dot
    const markerInnerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    markerInnerDot.rotation.x = -Math.PI / 2;
    markerInnerDot.position.y = 0.002;
    this.group.add(markerInnerDot);

    // 3. Break Arrow Indicator (Shows pitch-break turn)
    this.markerArrowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    this.markerArrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.26, 12),
      this.markerArrowMat
    );
    this.markerArrow.rotation.x = Math.PI / 2;
    this.markerArrow.position.set(0, 0.003, 0.38);
    this.group.add(this.markerArrow);

    this.markerStem = new THREE.Mesh(
      new THREE.PlaneGeometry(0.035, 0.42),
      this.markerArrowMat
    );
    this.markerStem.rotation.x = -Math.PI / 2;
    this.markerStem.position.set(0, 0.0025, 0.18);
    this.group.add(this.markerStem);

    this.group.position.set(this.aim.x, 0.02, this.aim.z);
    this.group.visible = false;
    scene.add(this.group);

    // 4. Batting Timing Ring (Contracts to green sweet spot as delivery approaches)
    this.timingRing = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.48, 24),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    this.timingRing.rotation.x = -Math.PI / 2;
    this.timingRing.position.set(COURT.batX, 0.03, COURT.stumpsBatZ - 0.3);
    this.timingRing.visible = false;
    scene.add(this.timingRing);

    this.updateBreakArrow();
  }

  setAim(x: number, z: number) {
    this.aim.x = clamp(x, -1.2, 1.2);
    this.aim.z = clamp(z, 3.8, 9.6);
    this.group.position.set(this.aim.x, 0.02, this.aim.z);
    this.updateBreakArrow();
  }

  setBowlType(type: BowlType) {
    this.selectedBowlType = type;
    this.updateBreakArrow();
  }

  setDeliveryType(type: BowlType) {
    this.setBowlType(type);
  }

  getAimPosition() {
    return this.aim;
  }

  setAimPosition(x: number, z: number) {
    this.setAim(x, z);
  }

  setLine(line: BowlLine, isLefty = false) {
    const offSign = isLefty ? -1 : 1;
    if (line === 'off') this.aim.x = 0.55 * offSign;
    else if (line === 'leg') this.aim.x = -0.55 * offSign;
    else this.aim.x = 0.0;
    this.setAim(this.aim.x, this.aim.z);
  }

  setLength(len: BowlLength) {
    if (len === 'short') this.aim.z = 4.8;
    else if (len === 'yorker') this.aim.z = 9.2;
    else this.aim.z = 6.8;
    this.setAim(this.aim.x, this.aim.z);
  }

  updateBreakArrow() {
    if (this.selectedBowlType === 'legspin') {
      this.markerArrow.position.set(0.32, 0.003, 0.35);
      this.markerArrow.rotation.set(Math.PI / 2, 0, -Math.PI / 3.2);
      this.markerStem.position.set(0.16, 0.0025, 0.18);
      this.markerStem.rotation.set(-Math.PI / 2, 0, -Math.PI / 3.2);
      this.markerArrowMat.color.setHex(0xf59e0b);
    } else if (this.selectedBowlType === 'offspin') {
      this.markerArrow.position.set(-0.32, 0.003, 0.35);
      this.markerArrow.rotation.set(Math.PI / 2, 0, Math.PI / 3.2);
      this.markerStem.position.set(-0.16, 0.0025, 0.18);
      this.markerStem.rotation.set(-Math.PI / 2, 0, Math.PI / 3.2);
      this.markerArrowMat.color.setHex(0xf59e0b);
    } else {
      this.markerArrow.position.set(0, 0.003, 0.4);
      this.markerArrow.rotation.set(Math.PI / 2, 0, 0);
      this.markerStem.position.set(0, 0.0025, 0.2);
      this.markerStem.rotation.set(-Math.PI / 2, 0, 0);
      this.markerArrowMat.color.setHex(0x38bdf8);
    }
  }

  setVisible(visible: boolean) {
    this.group.visible = visible;
  }
}

