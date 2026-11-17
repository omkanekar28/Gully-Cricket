import * as THREE from 'three';
import { Player } from '../data/players';
import { applyPlayerAccessories } from './PlayerAccessories';

export const JOINTS = [
  'pelvis', 'spine', 'neck', 'head',
  'lSh', 'lEl', 'rSh', 'rEl',
  'lHip', 'lKnee', 'rHip', 'rKnee'
] as const;

export type JointName = typeof JOINTS[number];
export type JointRotation = [number, number, number];
export type Pose = Record<JointName, JointRotation> & {
  pelvisOffset?: [number, number, number];
};

export function createPoseObj(): Pose {
  const p: Partial<Pose> = {};
  for (const n of JOINTS) {
    p[n] = [0, 0, 0];
  }
  p.lSh = [0, 0, 0.1];
  p.rSh = [0, 0, -0.1];
  p.lEl = [-0.15, 0, 0];
  p.rEl = [-0.15, 0, 0];
  p.pelvisOffset = [0, 0, 0];
  return p as Pose;
}

export interface HumanOptions {
  scene?: THREE.Scene | THREE.Group;
  scale?: number;
  skin?: number;
  shirt?: number;
  pants?: number;
  hair?: number;
  skinMat?: THREE.Material;
  shirtMat?: THREE.Material;
  pantsMat?: THREE.Material;
  hairMat?: THREE.Material;
  hasBat?: boolean;
}

export class Human {
  opt: HumanOptions;
  scale: number;
  skinMat: THREE.MeshStandardMaterial;
  shirtMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  hairMesh: THREE.Mesh;
  root: THREE.Group;
  j: Record<string, THREE.Group> = {};
  bat: THREE.Group | null = null;
  p: Pose;
  yaw: number = 0;
  yawT: number = 0;
  rate: number = 14;
  t: number = 0;
  mx: number = 0;
  mz: number = 0;
  walkPhase: number = 0;
  hand: 'right' | 'left' = 'right';
  playerData: Player | null = null;
  baseY: number = 0;
  basePos: THREE.Vector3 = new THREE.Vector3();
  yawBase: number = 0;
  swingState = {
    active: false,
    progress: 0,
    duration: 0.35,
    shotType: 'safe' as 'safe' | 'risky',
    hasConnected: false,
  };

  constructor(opt: HumanOptions = {}) {
    this.opt = opt;
    this.scale = opt.scale || 0.95;

    this.skinMat = (opt.skinMat as THREE.MeshStandardMaterial) ||
      new THREE.MeshStandardMaterial({ color: opt.skin || 0xdeb887, roughness: 0.55, metalness: 0.05 });
    this.shirtMat = (opt.shirtMat as THREE.MeshStandardMaterial) ||
      new THREE.MeshStandardMaterial({ color: opt.shirt || 0x3b82f6, roughness: 0.8 });
    this.pantsMat = (opt.pantsMat as THREE.MeshStandardMaterial) ||
      new THREE.MeshStandardMaterial({ color: opt.pants || 0x1e293b, roughness: 0.8 });
    this.hairMat = (opt.hairMat as THREE.MeshStandardMaterial) ||
      new THREE.MeshStandardMaterial({ color: opt.hair || 0x111827, roughness: 0.9 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827 });

    const root = (this.root = new THREE.Group());
    root.scale.setScalar(this.scale);
    if (opt.scene) {
      opt.scene.add(root);
    }

    const addGrp = (name: string, parent: THREE.Group, x: number, y: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      this.j[name] = g;
      return g;
    };

    const addMesh = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      parent: THREE.Group,
      x = 0,
      y = 0,
      z = 0
    ) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };

    // Pelvis & Legs
    const pel = addGrp('pelvis', root, 0, 1.0, 0);
    addMesh(new THREE.CylinderGeometry(0.14, 0.12, 0.22, 12), this.pantsMat, pel, 0, 0, 0);

    // Spine & Torso
    const sp = addGrp('spine', pel, 0, 0.1, 0);
    addMesh(new THREE.CylinderGeometry(0.18, 0.14, 0.44, 12), this.shirtMat, sp, 0, 0.22, 0);

    // Neck & Head
    const nk = addGrp('neck', sp, 0, 0.46, 0);
    addMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8), this.skinMat, nk, 0, 0.05, 0);

    const hd = addGrp('head', nk, 0, 0.1, 0);
    addMesh(new THREE.SphereGeometry(0.12, 14, 12), this.skinMat, hd, 0, 0.1, 0);

    // Hair / Cap with full back-of-head coverage down to neck
    this.hairMesh = addMesh(
      new THREE.SphereGeometry(0.125, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      this.hairMat,
      hd,
      0,
      0.12,
      0
    );
    // Back-of-head hemisphere reaching down to neck (phi = PI..2PI)
    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.124, 14, 10, Math.PI, Math.PI, Math.PI * 0.20, Math.PI * 0.56),
      this.hairMat
    );
    backHair.position.set(0, -0.02, 0);
    backHair.castShadow = true;
    this.hairMesh.add(backHair);

    // Stylized triangular hair locks at neckline
    const triGeo = new THREE.ConeGeometry(0.015, 0.036, 3);
    triGeo.rotateX(Math.PI * 0.90);
    const triCoords: [number, number, number, number][] = [
      [0, -0.090, -0.104, 0],
      [-0.026, -0.088, -0.098, -0.14],
      [0.026, -0.088, -0.098, 0.14],
      [-0.050, -0.082, -0.086, -0.28],
      [0.050, -0.082, -0.086, 0.28],
    ];
    for (const [tx, ty, tz, rz] of triCoords) {
      const tri = new THREE.Mesh(triGeo, this.hairMat);
      tri.position.set(tx, ty, tz);
      tri.rotation.z = rz;
      tri.castShadow = true;
      this.hairMesh.add(tri);
    }

    // Arms & Legs
    for (const [side, s] of [['l', 1], ['r', -1]] as const) {
      const sh = addGrp(side + 'Sh', sp, s * 0.22, 0.4, 0);
      addMesh(new THREE.SphereGeometry(0.06, 8, 8), this.shirtMat, sh);
      addMesh(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 8), this.shirtMat, sh, 0, -0.14, 0);

      const el = addGrp(side + 'El', sh, 0, -0.28, 0);
      addMesh(new THREE.SphereGeometry(0.04, 8, 8), this.skinMat, el);
      addMesh(new THREE.CylinderGeometry(0.038, 0.032, 0.26, 8), this.skinMat, el, 0, -0.13, 0);

      const hp = addGrp(side + 'Hip', pel, s * 0.09, -0.08, 0);
      addMesh(new THREE.CylinderGeometry(0.07, 0.055, 0.42, 10), this.pantsMat, hp, 0, -0.21, 0);

      const kn = addGrp(side + 'Knee', hp, 0, -0.42, 0);
      addMesh(new THREE.SphereGeometry(0.055, 8, 8), this.pantsMat, kn);
      addMesh(new THREE.CylinderGeometry(0.052, 0.042, 0.42, 10), this.pantsMat, kn, 0, -0.21, 0);
      // Shoe
      addMesh(new THREE.BoxGeometry(0.09, 0.07, 0.22), darkMat, kn, 0, -0.44, 0.04);
    }

    // Wooden Bat
    if (opt.hasBat) {
      const batGrp = (this.bat = new THREE.Group());
      this.j.rEl.add(batGrp);
      const batHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.25, 8), darkMat);
      batHandle.position.set(0, -0.15, 0);
      batGrp.add(batHandle);
      const batBlade = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.55, 0.045),
        new THREE.MeshLambertMaterial({ color: 0xd97706 })
      );
      batBlade.position.set(0, -0.52, 0);
      batBlade.castShadow = true;
      batGrp.add(batBlade);
      batGrp.position.set(0, -0.22, 0.05);
      batGrp.rotation.set(-0.15, 0.1, 0.15);
    }

    this.p = createPoseObj();
  }

  applyProfile(p: Player | null) {
    if (!p) return;
    this.playerData = p;
    if (this.hairMesh) this.hairMesh.visible = false;
    if (p.hand) this.setHand(p.hand);
    if (this.shirtMat && p.shirt !== undefined) this.shirtMat.color.setHex(p.shirt);
    if (this.pantsMat && p.pants !== undefined) this.pantsMat.color.setHex(p.pants);
    if (this.skinMat && p.skin !== undefined) {
      this.skinMat.color.setHex(p.skin);
      this.skinMat.roughness = 0.55;
      this.skinMat.metalness = 0.05;
    }
    if (this.hairMat && p.hair !== undefined) this.hairMat.color.setHex(p.hair);

    if (this.j && this.j.spine) {
      if (p.torsoScale) {
        const pelX = 1.0 + (p.torsoScale[0] - 1.0) * 0.75;
        const pelZ = 1.0 + (p.torsoScale[2] - 1.0) * 0.75;
        if (this.j.pelvis) {
          this.j.pelvis.scale.set(pelX, 1.0, pelZ);
        }
        this.j.spine.scale.set(p.torsoScale[0] / pelX, p.torsoScale[1], p.torsoScale[2] / pelZ);
      } else {
        this.j.spine.scale.set(1, 1, 1);
        if (this.j.pelvis) this.j.pelvis.scale.set(1, 1, 1);
      }
    }

    if (this.root) {
      const base = this.scale || 0.95;
      const hs = p.heightScale !== undefined ? p.heightScale : 1.0;
      this.root.scale.set(base * hs, base * hs, base * hs);
    }

    if (p) {
      applyPlayerAccessories(this, p);
    }
  }

  setHand(hand: 'left' | 'right') {
    this.hand = hand === 'left' ? 'left' : 'right';
    if (!this.bat) return;
    const s = this.hand === 'left' ? -1 : 1;
    (this.hand === 'left' ? this.j.lEl : this.j.rEl).add(this.bat);
    this.bat.position.set(0, -0.22, 0.05);
    this.bat.rotation.set(-0.15, 0.1 * s, 0.15 * s);
  }

  place(x: number, z: number, yaw: number) {
    this.root.position.set(x, 0, z);
    this.yaw = this.yawT = yaw;
    this.root.rotation.set(0, yaw, 0);
    this.p = createPoseObj();
    this.mx = 0;
    this.mz = 0;
    this.swingState = {
      active: false,
      progress: 0,
      duration: 0.54,
      shotType: 'safe',
      hasConnected: false,
    };
  }

  update(dt: number) {
    const k = 1 - Math.exp(-this.rate * dt);
    for (const n of JOINTS) {
      const r = this.j[n].rotation;
      const target = this.p[n];
      r.x += (target[0] - r.x) * k;
      r.y += (target[1] - r.y) * k;
      r.z += (target[2] - r.z) * k;
    }

    // Dynamic pelvis stride & crouch translation
    if (this.j.pelvis) {
      const targetOffset = this.p.pelvisOffset || [0, 0, 0];
      const curPos = this.j.pelvis.position;
      curPos.x += (targetOffset[0] - curPos.x) * k;
      curPos.y += ((1.0 + targetOffset[1]) - curPos.y) * k;
      curPos.z += (targetOffset[2] - curPos.z) * k;
    }

    this.yaw += (this.yawT - this.yaw) * Math.min(1, dt * 10);
    this.root.rotation.y = this.yaw;
    this.root.updateMatrixWorld(true);
  }
}

