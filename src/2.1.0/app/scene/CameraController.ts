import * as THREE from 'three';

export type CamMode = 'bat' | 'bowl' | 'side' | 'high' | 'cinematic';

export interface CamConfig {
  p: THREE.Vector3;
  t: THREE.Vector3;
}

export const CAM_VIEWS: Record<Exclude<CamMode, 'cinematic'>, CamConfig> = {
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
  cinematicTime = 0;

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
    this.currentMode = mode;
    if (mode === 'cinematic') {
      if (this.onModeChange) {
        this.onModeChange('cinematic', 'Cinematic Cam');
      }
      return;
    }

    const view = (CAM_VIEWS as any)[mode];
    if (!view) return;
    this.targetPos.copy(view.p);
    this.targetLook.copy(view.t);

    const labels: Record<CamMode, string> = {
      bat: 'Bat Cam',
      bowl: 'Bowl Cam',
      side: 'Side Cam',
      high: 'High Cam',
      cinematic: 'Cinematic Cam',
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
    if (this.currentMode === 'cinematic') {
      this.updateCinematic(dt);
      return;
    }

    const lerpSpeed = Math.min(1.0, dt * 8.0);
    this.currentPos.lerp(this.targetPos, lerpSpeed);
    this.currentLook.lerp(this.targetLook, lerpSpeed);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  private updateCinematic(dt: number) {
    this.cinematicTime += dt * 0.22; // Smooth, slow majestic pace
    const t = this.cinematicTime;

    // Sweeping orbital figure path showcasing the full Boca De Vaca stadium:
    // Z sweeps from -14 (cars & pavilion) to +13 (batsman crease & back wall)
    // Lateral X sweeps from -7.2 to +7.8 (showing audience rocks on right and lane on left)
    // Vertical Y undulates gracefully between 3.2m and 5.8m
    const posX = Math.sin(t) * 7.8;
    const posZ = Math.cos(t * 0.72) * 13.8 + 0.5;
    const posY = 3.6 + Math.sin(t * 1.45) * 1.5;

    // Look-at point dynamically sweeps between the pitch landmarks:
    // Tracks batsman at Z ≈ 11, pitch center at Z ≈ 5, and bowler / cars at Z ≈ -4
    const lookX = Math.sin(t * 0.85) * 1.6;
    const lookZ = Math.sin(t * 0.72) * 6.5 + 4.5;
    const lookY = 1.1 + Math.sin(t * 0.5) * 0.3;

    this.targetPos.set(posX, posY, posZ);
    this.targetLook.set(lookX, lookY, lookZ);

    const lerpSpeed = Math.min(1.0, dt * 3.5);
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

