import * as THREE from 'three';
import { makeCanvasTex } from '../textures';

export class BocaDeVacaMonument {
  group: THREE.Group;

  constructor() {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 16.5);
    this.buildMonument();
    this.buildIronGates();
    this.buildSecurityBooth();
    this.buildJungleHill();
  }

  private buildMonument() {
    const g = this.group;
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf3e8c8, roughness: 0.85 }); // Pale cream plaster
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    const darkRecessMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x059669,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5, metalness: 0.4 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    // 1. Lower Water Basin Pool
    const poolWallMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const poolBase = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.5, 2.8), poolWallMat);
    poolBase.position.set(0, 0.25, -1.0);
    g.add(poolBase);

    const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), waterMat);
    waterSurface.rotation.x = -Math.PI / 2;
    waterSurface.position.set(0, 0.45, -1.0);
    g.add(waterSurface);

    const poolFence = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 0.05), ironMat);
    poolFence.position.set(0, 0.75, 0.35);
    g.add(poolFence);

    const bowlPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.4, 16), poolWallMat);
    bowlPlinth.position.set(0, 0.6, -0.9);
    g.add(bowlPlinth);

    const copperBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.35, 0.45, 16), copperMat);
    copperBowl.position.set(0, 0.95, -0.9);
    g.add(copperBowl);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), copperMat);
    spout.rotation.x = Math.PI / 2;
    spout.position.set(0, 1.55, -0.15);
    g.add(spout);

    const streamMat = new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.75 });
    const waterStream = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.65, 8), streamMat);
    waterStream.position.set(0, 1.25, -0.55);
    waterStream.rotation.x = 0.45;
    g.add(waterStream);

    // 2. Main Facade Wall
    const mainWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 0.6), stoneMat);
    mainWall.position.set(0, 2.2, 0.1);
    g.add(mainWall);

    for (const sx of [-2.6, 2.6]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.8), trimMat);
      pil.position.set(sx, 2.3, 0.1);
      g.add(pil);
    }

    // 3. Two "Owl-Eye" Circular Portals
    for (const ox of [-0.95, 0.95]) {
      const archOuter = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 12, 24), trimMat);
      archOuter.position.set(ox, 2.45, -0.22);
      g.add(archOuter);

      const aper = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), darkRecessMat);
      aper.position.set(ox, 2.45, -0.23);
      g.add(aper);
    }

    // 4. Blue & Yellow Historic Signboard: "BOCA DE VACA SPRING TUNNEL"
    const signTex = makeCanvasTex(512, 64, (c, w, h) => {
      c.fillStyle = '#facc15';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#1e3a8a';
      c.font = 'bold 28px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('BOCA DE VACA SPRING TUNNEL', w / 2, h / 2);
      c.strokeStyle = '#1e3a8a';
      c.lineWidth = 4;
      c.strokeRect(2, 2, w - 4, h - 4);
    });
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.45),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signMesh.position.set(0, 3.85, -0.22);
    g.add(signMesh);

    // 5. Upper Arched Pediment with Sacred Cow (Nandi) Relief Medallion
    const pediment = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 0.5, 32, 1, false, 0, Math.PI),
      stoneMat
    );
    pediment.rotation.z = Math.PI / 2;
    pediment.rotation.y = Math.PI / 2;
    pediment.position.set(0, 4.4, 0.1);
    g.add(pediment);

    const medallionRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 12, 32), trimMat);
    medallionRing.position.set(0, 5.2, -0.18);
    g.add(medallionRing);

    const nandiTex = makeCanvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#94a3b8';
      c.beginPath();
      c.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#334155';
      c.font = 'bold 84px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('🐂', w / 2, h / 2);
    });
    const medallionMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 32),
      new THREE.MeshBasicMaterial({ map: nandiTex })
    );
    medallionMesh.position.set(0, 5.2, -0.2);
    g.add(medallionMesh);

    // Finials
    for (const fx of [-2.6, 2.6]) {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 12), trimMat);
      finial.position.set(fx, 4.9, 0.1);
      g.add(finial);
    }
  }

  private buildIronGates() {
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const railingMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });

    // White railing barrier between pitch and pavilion
    const railing = new THREE.Group();
    railing.position.set(0, 0, -2.4);

    const barTop = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.08, 0.08), railingMat);
    barTop.position.set(0, 0.95, 0);
    railing.add(barTop);

    const barMid = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.06, 0.06), railingMat);
    barMid.position.set(0, 0.5, 0);
    railing.add(barMid);

    for (let x = -5.2; x <= 5.2; x += 0.45) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), ironMat);
      post.position.set(x, 0.475, 0);
      railing.add(post);
    }
    this.group.add(railing);
  }

  private buildSecurityBooth() {
    const g = new THREE.Group();
    g.position.set(-6.2, 0, -0.5);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 2.2), wallMat);
    cabin.position.set(0, 1.2, 0);
    g.add(cabin);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.0, 4), roofMat);
    roof.position.set(0, 2.9, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);

    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), darkMat);
    win.position.set(0, 1.4, -1.11);
    g.add(win);

    this.group.add(g);
  }

  private buildJungleHill() {
    const jungleGroup = new THREE.Group();
    jungleGroup.position.set(0, 0, 5.5);

    const colors = [0x14532d, 0x166534, 0x15803d, 0x1e3a1e, 0x0f291e];
    for (let i = 0; i < 40; i++) {
      const x = (Math.random() - 0.5) * 32;
      const z = Math.random() * 14;
      const y = 3.5 + Math.random() * 7 + z * 0.4;
      const radius = 2.6 + Math.random() * 2.4;
      const col = colors[Math.floor(Math.random() * colors.length)];
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 8, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })
      );
      m.position.set(x, y, z);
      jungleGroup.add(m);
    }
    this.group.add(jungleGroup);
  }
}

