import * as THREE from 'three';
import { COURT } from '../../data/courtConfig';
import { makeCanvasTex } from '../textures';

export interface PalmTreeInfo {
  group: THREE.Group;
  swayPhase: number;
  baseRotZ: number;
  baseRotX: number;
}

export class Environment {
  group: THREE.Group;
  palmTrees: PalmTreeInfo[] = [];

  constructor() {
    this.group = new THREE.Group();
    this.buildPitchAndGrounds();
    this.buildBoundaryWalls();
    this.buildBoundaryCurbAndPillars();
    this.buildColonialBuilding();
    this.buildPalmTrees();
  }

  private buildPitchAndGrounds() {
    // 1. Boca De Vaca Interlocking Pavers Texture
    const paverTex = makeCanvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = '#292524';
      c.fillRect(0, 0, w, h);

      const rows = 16;
      const cols = 8;
      const rowH = h / rows;
      const colW = w / cols;

      const terracottaTones = ['#8f3e2a', '#7a321f', '#9e4630', '#6e2b1b', '#843825'];
      const buffTones = ['#9ca3af', '#888f9a', '#787f8a', '#6b7280', '#a3a9b4'];

      for (let r = 0; r < rows; r++) {
        const isTerracotta = Math.floor(r / 2) % 2 === 0;
        const offset = (r % 2) * (colW / 2);
        for (let col = -1; col <= cols; col++) {
          const x = col * colW + offset;
          const y = r * rowH;
          const palette = isTerracotta ? terracottaTones : buffTones;
          c.fillStyle = palette[Math.floor(Math.random() * palette.length)];
          c.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

          c.fillStyle = 'rgba(255,255,255,0.06)';
          c.fillRect(x + 2, y + 2, colW - 4, 3);
          c.fillStyle = 'rgba(0,0,0,0.12)';
          c.fillRect(x + 2, y + rowH - 5, colW - 4, 3);

          if (Math.random() < 0.28) {
            c.fillStyle = '#166534';
            c.fillRect(x + Math.random() * (colW - 8), y + rowH - 3, 5, 2);
          }
        }
      }
    });
    paverTex.wrapS = paverTex.wrapT = THREE.RepeatWrapping;
    paverTex.repeat.set(5, 15);

    // Main Court Paver Mesh
    const courtLength = COURT.backWallZ - COURT.frontWallZ + 1.0;
    const groundGeo = new THREE.PlaneGeometry(COURT.width, courtLength);
    const groundMat = new THREE.MeshLambertMaterial({ map: paverTex });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, (COURT.frontWallZ + COURT.backWallZ) / 2);
    ground.receiveShadow = true;
    this.group.add(ground);

    // Parking Lot Ground beyond front boundary
    const parkingGeo = new THREE.PlaneGeometry(24.0, 16.0);
    const parkingMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const parkingGround = new THREE.Mesh(parkingGeo, parkingMat);
    parkingGround.rotation.x = -Math.PI / 2;
    parkingGround.position.set(0, -0.01, COURT.frontWallZ - 8.0);
    parkingGround.receiveShadow = true;
    this.group.add(parkingGround);

    // Left Garden Embankment
    const leftGardenGeo = new THREE.PlaneGeometry(16.0, 36.0);
    const leftGardenMat = new THREE.MeshStandardMaterial({ color: 0x2e4a2d, roughness: 0.95 });
    const leftGarden = new THREE.Mesh(leftGardenGeo, leftGardenMat);
    leftGarden.rotation.x = -Math.PI / 2;
    leftGarden.position.set(-COURT.width / 2 - 8.0, 0.75, 0);
    this.group.add(leftGarden);

    // Right Garden Embankment
    const rightGardenGeo = new THREE.PlaneGeometry(14.0, 36.0);
    const rightGardenMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 });
    const rightGarden = new THREE.Mesh(rightGardenGeo, rightGardenMat);
    rightGarden.rotation.x = -Math.PI / 2;
    rightGarden.position.set(COURT.width / 2 + 7.0, 0.5, 0);
    this.group.add(rightGarden);
  }

  private buildBoundaryWalls() {
    // Laterite Stone Texture
    const lateriteTex = makeCanvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#6b2c1d';
      c.fillRect(0, 0, w, h);

      const blockRows = 8;
      const blockCols = 4;
      const bh = h / blockRows;
      const bw = w / blockCols;
      const blockColors = ['#853725', '#742d1c', '#92402d', '#612417', '#7c3321'];

      for (let r = 0; r < blockRows; r++) {
        const off = (r % 2) * (bw / 2);
        for (let col = -1; col <= blockCols; col++) {
          const bx = col * bw + off;
          const by = r * bh;
          c.fillStyle = blockColors[Math.floor(Math.random() * blockColors.length)];
          c.fillRect(bx + 2, by + 2, bw - 4, bh - 4);

          for (let p = 0; p < 25; p++) {
            c.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.08)';
            c.fillRect(bx + 4 + Math.random() * (bw - 8), by + 4 + Math.random() * (bh - 8), 2, 2);
          }
        }
      }
    });
    lateriteTex.wrapS = lateriteTex.wrapT = THREE.RepeatWrapping;
    lateriteTex.repeat.set(6, 1.5);

    const lateriteMat = new THREE.MeshStandardMaterial({
      map: lateriteTex,
      roughness: 0.92,
      metalness: 0.05,
    });
    const copingMat = new THREE.MeshStandardMaterial({ color: 0xa88c7d, roughness: 0.85 });

    const sideWallLength = COURT.backWallZ - COURT.frontWallZ;
    const sideWallGeo = new THREE.BoxGeometry(0.45, COURT.wallHeight, sideWallLength);
    const sideCopingGeo = new THREE.BoxGeometry(0.55, 0.12, sideWallLength);

    // Left Wall
    const leftWall = new THREE.Mesh(sideWallGeo, lateriteMat);
    leftWall.position.set(-COURT.width / 2, COURT.wallHeight / 2, (COURT.frontWallZ + COURT.backWallZ) / 2);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.group.add(leftWall);

    const leftCoping = new THREE.Mesh(sideCopingGeo, copingMat);
    leftCoping.position.set(-COURT.width / 2, COURT.wallHeight + 0.06, (COURT.frontWallZ + COURT.backWallZ) / 2);
    this.group.add(leftCoping);

    // Right Wall
    const rightWall = new THREE.Mesh(sideWallGeo, lateriteMat);
    rightWall.position.set(COURT.width / 2, COURT.wallHeight / 2, (COURT.frontWallZ + COURT.backWallZ) / 2);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.group.add(rightWall);

    const rightCoping = new THREE.Mesh(sideCopingGeo, copingMat);
    rightCoping.position.set(COURT.width / 2, COURT.wallHeight + 0.06, (COURT.frontWallZ + COURT.backWallZ) / 2);
    this.group.add(rightCoping);

    // Midpoint Divider Markers (1-run vs 2-run boundary)
    const dividerGeo = new THREE.BoxGeometry(0.58, 0.13, 0.25);
    const dividerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

    const leftDivider = new THREE.Mesh(dividerGeo, dividerMat);
    leftDivider.position.set(-COURT.width / 2, COURT.wallHeight + 0.065, COURT.midZ);
    this.group.add(leftDivider);

    const rightDivider = new THREE.Mesh(dividerGeo, dividerMat);
    rightDivider.position.set(COURT.width / 2, COURT.wallHeight + 0.065, COURT.midZ);
    this.group.add(rightDivider);
  }

  private buildBoundaryCurbAndPillars() {
    const lateriteMat = new THREE.MeshStandardMaterial({ color: 0x7c3321, roughness: 0.92 });
    const copingMat = new THREE.MeshStandardMaterial({ color: 0xa88c7d, roughness: 0.85 });

    // Corner Pillars
    const pillarGeo = new THREE.BoxGeometry(0.65, COURT.wallHeight + 0.15, 0.65);
    const pillarCapGeo = new THREE.BoxGeometry(0.75, 0.12, 0.75);

    for (const sx of [-COURT.width / 2, COURT.width / 2]) {
      const pillar = new THREE.Mesh(pillarGeo, lateriteMat);
      pillar.position.set(sx, (COURT.wallHeight + 0.15) / 2, COURT.frontWallZ);
      pillar.castShadow = true;
      this.group.add(pillar);

      const cap = new THREE.Mesh(pillarCapGeo, copingMat);
      cap.position.set(sx, COURT.wallHeight + 0.15 + 0.06, COURT.frontWallZ);
      this.group.add(cap);
    }

    // 4-Run Boundary Curb Stone Segments (Red/White alternating)
    const curbSegments = 16;
    const curbSegmentWidth = COURT.width / curbSegments;
    const curbMatRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
    const curbMatWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });

    for (let i = 0; i < curbSegments; i++) {
      const curbX = -COURT.width / 2 + (i + 0.5) * curbSegmentWidth;
      const cMat = i % 2 === 0 ? curbMatRed : curbMatWhite;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(curbSegmentWidth - 0.02, 0.06, 0.35), cMat);
      seg.position.set(curbX, 0.03, COURT.frontWallZ);
      seg.receiveShadow = true;
      this.group.add(seg);
    }

    // Center 4-Run Marker Plaque
    const frontCenterMarker = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.07, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })
    );
    frontCenterMarker.position.set(0, 0.035, COURT.frontWallZ);
    frontCenterMarker.receiveShadow = true;
    this.group.add(frontCenterMarker);

    // Boundary Line Painted on Ground
    const boundaryLineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(COURT.width - 0.4, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    boundaryLineMesh.rotation.x = -Math.PI / 2;
    boundaryLineMesh.position.set(0, 0.016, COURT.frontWallZ + 0.25);
    this.group.add(boundaryLineMesh);
  }

  private buildColonialBuilding() {
    const g = new THREE.Group();
    g.position.set(COURT.width / 2 + 2.2, 0, -2.0);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.85 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 });

    const building = new THREE.Mesh(new THREE.BoxGeometry(4.0, 9.0, 24.0), wallMat);
    building.position.set(2.0, 4.5, 0);
    g.add(building);

    const eave = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 24.4), tileMat);
    eave.position.set(0.0, 9.0, 0);
    eave.rotation.z = -0.2;
    g.add(eave);

    for (let z = -9; z <= 9; z += 4.5) {
      for (const y of [3.0, 6.5]) {
        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 1.1), trimMat);
        winFrame.position.set(-0.02, y, z);
        g.add(winFrame);

        const glass = new THREE.Mesh(
          new THREE.PlaneGeometry(0.9, 1.3),
          new THREE.MeshBasicMaterial({ color: 0x1e293b })
        );
        glass.rotation.y = -Math.PI / 2;
        glass.position.set(-0.06, y, z);
        g.add(glass);

        const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.45), shutterMat);
        shutterL.position.set(-0.08, y, z - 0.7);
        g.add(shutterL);

        const shutterR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.45), shutterMat);
        shutterR.position.set(-0.08, y, z + 0.7);
        g.add(shutterR);
      }
    }
    this.group.add(g);
  }

  private buildPalmTrees() {
    const createTree = (x: number, z: number, scale = 1.0, rotY = 0, swayPhase = 0) => {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      group.rotation.y = rotY;
      group.scale.setScalar(scale);

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a4232, roughness: 0.9 });
      let currY = 0;
      let currX = 0;
      let currZ = 0;
      const numSegments = 7;
      const segHeight = 0.8;

      for (let i = 0; i < numSegments; i++) {
        const rTop = 0.22 - i * 0.015;
        const rBot = 0.25 - i * 0.015;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segHeight, 8), trunkMat);
        seg.position.set(currX, currY + segHeight / 2, currZ);
        const leanAngle = 0.04;
        seg.rotation.z = leanAngle;
        group.add(seg);
        currY += segHeight * 0.95;
        currX -= Math.sin(leanAngle) * segHeight;
      }

      const frondMat = new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        roughness: 0.6,
        side: THREE.DoubleSide,
      });
      const frondCount = 14;
      for (let i = 0; i < frondCount; i++) {
        const angle = (i / frondCount) * Math.PI * 2;
        const frond = new THREE.Group();
        frond.position.set(currX, currY, currZ);
        frond.rotation.y = angle;
        frond.rotation.z = 0.65;

        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.6, 4), frondMat);
        leaf.position.set(0, 1.2, 0);
        leaf.rotation.x = Math.PI;
        frond.add(leaf);
        group.add(frond);
      }

      this.palmTrees.push({
        group,
        swayPhase,
        baseRotZ: group.rotation.z,
        baseRotX: group.rotation.x,
      });
      this.group.add(group);
    };

    createTree(-COURT.width / 2 - 1.5, -12, 1.1, 0.4, 0.2);
    createTree(-COURT.width / 2 - 1.4, -5, 1.05, -0.3, 1.5);
    createTree(-COURT.width / 2 - 1.5, 2, 1.0, 0.2, 3.1);
    createTree(-COURT.width / 2 - 1.4, 8, 1.15, -0.5, 4.4);

    createTree(COURT.width / 2 + 1.4, -12, 1.05, -0.4, 0.9);
    createTree(COURT.width / 2 + 1.5, -5, 1.1, 0.3, 2.2);
    createTree(COURT.width / 2 + 1.4, 2, 1.0, -0.2, 3.8);
  }

  update(time: number) {
    // Sway palm trees gently in the Goan tropical breeze
    for (const tree of this.palmTrees) {
      const sway = Math.sin(time * 1.4 + tree.swayPhase) * 0.04;
      tree.group.rotation.z = tree.baseRotZ + sway;
      tree.group.rotation.x = tree.baseRotX + Math.cos(time * 1.1 + tree.swayPhase) * 0.02;
    }
  }
}

/**
 * Creates fluorescent neon-yellow plastic gully stumps
 */
export function createStumps(zPos: number): THREE.Group {
  const group = new THREE.Group();
  const stumpMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.35,
    metalness: 0.1,
  });
  const blackBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.8,
  });

  // Base stand
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.1), blackBaseMat);
  base.position.set(0, 0.02, 0);
  base.castShadow = true;
  group.add(base);

  // 3 Stumps
  const stumpH = 0.72;
  const stumpR = 0.016;
  for (const sx of [-0.11, 0, 0.11]) {
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(stumpR, stumpR, stumpH, 12), stumpMat);
    stump.position.set(sx, stumpH / 2 + 0.04, 0);
    stump.castShadow = true;
    group.add(stump);
  }

  // Bails
  const bailGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.12, 8);
  for (const bx of [-0.055, 0.055]) {
    const bail = new THREE.Mesh(bailGeo, stumpMat);
    bail.rotation.z = Math.PI / 2;
    bail.position.set(bx, stumpH + 0.048, 0);
    bail.castShadow = true;
    group.add(bail);
  }

  group.position.set(0, 0, zPos);
  return group;
}

