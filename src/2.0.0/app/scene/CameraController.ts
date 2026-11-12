import * as THREE from 'three';

export type CamMode = 'bat' | 'bowl' | 'side' | 'high';

export interface CamConfig {
  p: THREE.Vector3;
  t: THREE.Vector3;
}

export const CAM_VIEWS: Record<CamMode, CamConfig> = {
  // Behind batsman: elevated & moved back for spacious pitch depth & ball tracking
  bat: {
    p: new THREE.Vector3(0.25, 2.7, 13.72),
    t: new THREE.Vector3(0.0, 1.15, -2.5),
  },
  // Behind bowler: elevated higher so ball pitching & bounce are clearly visible over bowler
  bowl: {
    p: new THREE.Vector3(0.25, 3.85, -6.6),
    t: new THREE.Vector3(0.0, 1.05, 9.6),
  },
  // Side view
  side: {
    p: new THREE.Vector3(-5.2, 2.0, 5.0),
    t: new THREE.Vector3(0.0, 0.8, 6.0),
  },
  // High tactical view
  high: {
    p: new THREE.Vector3(0.0, 13.0, 15.0),
    t: new THREE.Vector3(0.0, 0.0, 1.0),
  },
};

export class CameraController {
  camera: THREE.PerspectiveCamera;
  currentMode: CamMode = 'bat';
  targetPos: THREE.Vector3;
  targetLook: THREE.Vector3;
  currentPos: THREE.Vector3;
  currentLook: THREE.Vector3;
  modes: CamMode[] = ['bat', 'bowl', 'side', 'high'];
  onModeChange?: (mode: CamMode, label: string) => void;

  constructor() {
    const isPortrait = window.innerWidth < window.innerHeight;
    const fov = isPortrait ? 72 : 56;
    this.camera = new THREE.PerspectiveCamera(
      fov,
      window.innerWidth / window.innerHeight,
      0.1,
      400
    );

    this.targetPos = new THREE.Vector3().copy(CAM_VIEWS.bat.p);
    this.targetLook = new THREE.Vector3().copy(CAM_VIEWS.bat.t);
    this.currentPos = new THREE.Vector3().copy(this.targetPos);
    this.currentLook = new THREE.Vector3().copy(this.targetLook);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);

    window.addEventListener('resize', this.onResize);
  }

  setMode(mode: CamMode) {
    if (!CAM_VIEWS[mode]) return;
    this.currentMode = mode;
    this.targetPos.copy(CAM_VIEWS[mode].p);
    this.targetLook.copy(CAM_VIEWS[mode].t);

    const labels: Record<CamMode, string> = {
      bat: 'Bat Cam',
      bowl: 'Bowl Cam',
      side: 'Side Cam',
      high: 'High Cam',
    };
    if (this.onModeChange) {
      this.onModeChange(mode, labels[mode]);
    }
  }

  cycleMode(): CamMode {
    const idx = (this.modes.indexOf(this.currentMode) + 1) % this.modes.length;
    const next = this.modes[idx];
    this.setMode(next);
    return next;
  }

  update(dt: number) {
    const lerpSpeed = Math.min(1.0, dt * 8.0);
    this.currentPos.lerp(this.targetPos, lerpSpeed);
    this.currentLook.lerp(this.targetLook, lerpSpeed);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  onResize = () => {
    const isPortrait = window.innerWidth < window.innerHeight;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.fov = isPortrait ? 72 : 56;
    this.camera.updateProjectionMatrix();
  };

  destroy() {
    window.removeEventListener('resize', this.onResize);
  }
}

