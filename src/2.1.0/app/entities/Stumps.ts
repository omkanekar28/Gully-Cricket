import * as THREE from 'three';
import { COURT } from '../data/courtConfig';

export class StumpsManager {
  scene: THREE.Scene;
  batStumps: THREE.Group;
  bowlStumps: THREE.Group;
  batCrease: THREE.Mesh;
  bowlCrease: THREE.Mesh;

  stumpPillars: THREE.Mesh[] = [];
  bails: THREE.Mesh[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // Create Batting end & Bowling end Stumps
    this.batStumps = this.createStumpsGroup(COURT.stumpsBatZ);
    this.bowlStumps = this.createStumpsGroup(COURT.stumpsBowlZ);

    // Create White Crease Lines
    this.batCrease = this.createCreaseLine(COURT.stumpsBatZ - 0.4);
    this.bowlCrease = this.createCreaseLine(COURT.stumpsBowlZ + 0.4);

    scene.add(this.batStumps);
    scene.add(this.bowlStumps);
    scene.add(this.batCrease);
    scene.add(this.bowlCrease);
  }

  private createStumpsGroup(zPos: number): THREE.Group {
    const group = new THREE.Group();
    // Fluorescent Neon-Yellow Plastic Gully Stumps (Matching IRL Boca de Vaca photos!)
    const stumpMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.35,
      metalness: 0.1,
    });

    for (let i = -1; i <= 1; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12), stumpMat);
      s.position.set(i * 0.1, 0.36, 0);
      s.castShadow = true;
      group.add(s);
      this.stumpPillars.push(s);
    }

    const bail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 8), stumpMat);
    bail.rotation.z = Math.PI / 2;
    bail.position.set(0, 0.72, 0);
    group.add(bail);
    this.bails.push(bail);

    group.position.set(0, 0, zPos);
    return group;
  }

  private createCreaseLine(zPos: number): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(2.4, 0.08);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.015, zPos);
    return mesh;
  }

  rattleStumps() {
    // Play quick shake / rattle animation when bowled
    let count = 0;
    const initialRot = this.batStumps.rotation.x;
    const interval = setInterval(() => {
      count++;
      this.batStumps.rotation.x = initialRot + (Math.random() * 0.25 - 0.12);
      this.batStumps.rotation.z = Math.random() * 0.2 - 0.1;
      if (count > 12) {
        clearInterval(interval);
        this.resetStumps();
      }
    }, 40);
  }

  resetStumps() {
    this.batStumps.rotation.set(0, 0, 0);
    this.bowlStumps.rotation.set(0, 0, 0);
  }
}

