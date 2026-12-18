import * as THREE from 'three';
import { COURT } from '../data/courtConfig';
import { BowlType } from '../gameplay/PitchMarker';

export class Ball {
  mesh: THREE.Mesh;
  shadow: THREE.Mesh;
  group: THREE.Group;

  pos = new THREE.Vector3(0, 0.8, COURT.stumpsBowlZ);
  vel = new THREE.Vector3();
  live = false;
  isHit = false;
  isPopUpTrap = false;
  bounces = 0;
  bouncesBeforeCrease = 0;
  bouncesPostHit = 0;
  spinTurn = 0;
  deliveryType: BowlType = 'flat';

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();

    // 1. Red Leather Cricket Ball
    const ballGeo = new THREE.SphereGeometry(0.09, 24, 24);
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
      metalness: 0.2,
    });
    this.mesh = new THREE.Mesh(ballGeo, ballMat);
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    // White Seam
    const seamGeo = new THREE.TorusGeometry(0.091, 0.003, 8, 32);
    const seamMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.rotation.x = Math.PI / 2;
    this.mesh.add(seam);

    // 2. Ball Ground Shadow
    const shadowGeo = new THREE.CircleGeometry(0.12, 16);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.35,
    });
    this.shadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.group.add(this.shadow);

    scene.add(this.group);
    this.reset();
  }

  reset() {
    this.live = false;
    this.isHit = false;
    this.isPopUpTrap = false;
    this.bounces = 0;
    this.bouncesBeforeCrease = 0;
    this.bouncesPostHit = 0;
    this.spinTurn = 0;
    this.pos.set(0, 0.65, COURT.stumpsBowlZ + 0.3);
    this.vel.set(0, 0, 0);
    this.syncMesh();
    this.group.visible = false;
  }

  syncMesh() {
    this.mesh.position.copy(this.pos);
    this.shadow.position.set(this.pos.x, 0.018, this.pos.z);
    // Scale shadow with ball height
    const shadowScale = Math.max(0.2, 1.0 - this.pos.y * 0.25);
    this.shadow.scale.setScalar(shadowScale);
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(
      0.08,
      0.45 - this.pos.y * 0.12
    );
  }

  update(dt: number) {
    if (!this.live) return;

    // Spin ball rotation
    this.mesh.rotation.x += this.vel.z * dt * 2.0;
    this.mesh.rotation.y += this.vel.x * dt * 2.0;

    this.syncMesh();
  }
}

