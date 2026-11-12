import * as THREE from 'three';
import { Human } from '../../entities/Human';
import { makeCanvasTex } from '../textures';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const V3 = THREE.Vector3;

const audienceGroup = new THREE.Group();
audienceGroup.name = "AudienceGroup";
audienceGroup.visible = true;

const yellowPolkaDotTex = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#111827';
  const dotR = 8;
  const step = 42;
  for (let y = 0; y < h + step; y += step) {
    for (let x = 0; x < w + step; x += step) {
      const ox = (Math.floor(y / step) % 2) * (step / 2);
      ctx.beginPath();
      ctx.arc((x + ox) % w, y % h, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
});
const yellowPolkaDotMat = new THREE.MeshStandardMaterial({ map: yellowPolkaDotTex, roughness: 0.8 });

let audS1: Human | null = null;  // Sitting 1
let audS2: Human | null = null;  // Sitting 2
let audSt1: Human | null = null; // Standing 1
let audSt2: Human | null = null; // Standing 2

let activeAudienceEmote: { type: string; elapsed: number; duration: number } | null = null;
let audienceAnimTimer: number = 0;

function buildAudience() {
  // 1. THE BIG ROCK FORMATION (grey, smooth deterministic displacement = no cracks)
  const rockGroup = new THREE.Group();
  rockGroup.position.set(-8.8, 0.72, 4.8);
  rockGroup.rotation.y = 0.12;

  const rockMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0.0,
    flatShading: true
  });
  const rockMeshes = [];

  // Noise depends only on position, so duplicate vertices of a non-indexed
  // polyhedron always move identically (this is what removes the glitchy gaps).
  function rockNoise(x, y, z, s) {
    return (
      Math.sin(x * 2.1 + s) * Math.sin(y * 1.7 + s * 1.9) * 0.50 +
      Math.sin(z * 2.9 + s * 0.7) * Math.sin(x * 3.3 + s * 2.3) * 0.30 +
      Math.sin(y * 5.1 + z * 4.3 + s * 3.1) * 0.20
    );
  }

  function makeRock(R: number, sx: number, sy: number, sz: number, px: number, py: number, pz: number, seed: number, plateau: number, rough: number) {
    let geo: any = new THREE.IcosahedronGeometry(1, 4);
    if (geo.index) geo = geo.toNonIndexed();
    const pos = geo.attributes.position;
    const cut = plateau * R;

    for (let i = 0; i < pos.count; i++) {
      const ox = pos.getX(i), oy = pos.getY(i), oz = pos.getZ(i);
      const len = Math.hypot(ox, oy, oz) || 1;
      const dx = ox / len, dy = oy / len, dz = oz / len;
      const r = R * (1 + rough * rockNoise(dx * 1.6, dy * 1.6, dz * 1.6, seed));
      let y = dy * r;
      if (y > cut) y = cut + (y - cut) * 0.18; // flatten the top into a sit/stand surface
      pos.setXYZ(i, dx * r, y, dz * r);
    }

    // Per-face grey shading (lighter on top-facing faces, slight random variation)
    const colors = new Float32Array(pos.count * 3);
    for (let f = 0; f < pos.count; f += 3) {
      const ax = pos.getX(f),     ay = pos.getY(f),     az = pos.getZ(f);
      const bx = pos.getX(f + 1), by = pos.getY(f + 1), bz = pos.getZ(f + 1);
      const cx = pos.getX(f + 2), cyv = pos.getY(f + 2), cz = pos.getZ(f + 2);
      const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
      const e2x = cx - ax, e2y = cyv - ay, e2z = cz - az;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const nlen = Math.hypot(nx, ny, nz) || 1;
      const up = ny / nlen;

      let h = Math.sin((f / 3) * 12.9898 + seed * 78.233) * 43758.5453;
      h = h - Math.floor(h);

      const shade = 0.20 + h * 0.09 + Math.max(0, up) * 0.07 +
                    clamp((ay + by + cyv) / 3, -0.5, 1.5) * 0.02;
      for (let k = 0; k < 3; k++) {
        const o = (f + k) * 3;
        colors[o] = shade * 0.98;
        colors[o + 1] = shade;
        colors[o + 2] = shade * 1.04;
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const m = new THREE.Mesh(geo, rockMat);
    m.scale.set(sx, sy, sz);
    m.position.set(px, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    rockGroup.add(m);
    rockMeshes.push(m);
    return m;
  }

  //        R     sx    sy    sz     px     py    pz    seed plateau rough
  makeRock(2.2, 1.00, 0.62, 1.20, -1.00, 0.55,  0.00, 1.3, 0.55, 0.10); // main mass / standing plateau
  makeRock(1.3, 1.00, 0.55, 1.10,  1.40, 0.50,  0.30, 4.7, 0.50, 0.10); // front sitting ledge
  makeRock(1.5, 1.00, 0.70, 1.10, -2.40, 0.45, -0.80, 7.1, 0.55, 0.12); // rear shoulder
  // Base rubble (plateau 9 = no flattening)
  makeRock(0.7, 1.20, 0.65, 1.00, -0.20, 0.10,  2.10, 2.2, 9, 0.14);
  makeRock(0.6, 1.20, 0.65, 1.00,  2.10, 0.10, -1.30, 5.5, 9, 0.14);
  makeRock(0.8, 1.20, 0.65, 1.00, -2.80, 0.15,  1.60, 8.3, 9, 0.14);
  makeRock(0.7, 1.20, 0.65, 1.00, -2.50, 0.15, -2.00, 3.9, 9, 0.14);

  audienceGroup.add(rockGroup);
  rockGroup.updateMatrixWorld(true);

  // Find the rock's surface height at (x, z) so people never sink into it
  const _rockRay = new THREE.Raycaster();
  const _rockDown = new V3(0, -1, 0);
  function rockTopAt(x, z) {
    _rockRay.set(new V3(x, 12, z), _rockDown);
    const hits = _rockRay.intersectObjects(rockMeshes, false);
    return hits.length ? hits[0].point.y : 0.75;
  }

  function placeAudience(h, x, z, seated, yaw) {
    h.yawBase = yaw;
    h.yaw = h.yawT = yaw;
    let surf;
    if (seated) {
      // Thighs point forward, so take the higher of the seat point and a point ahead of it
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      surf = Math.max(rockTopAt(x, z), rockTopAt(x + fx * 0.25 * h.scale, z + fz * 0.25 * h.scale));
      h.baseY = surf - 0.82 * h.scale;
    } else {
      surf = rockTopAt(x, z);
      h.baseY = surf - 0.03;
    }
    h.basePos = new V3(x, h.baseY, z);
    h.root.position.copy(h.basePos);
  }

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827 });
  const glassTintMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.35 });

  // -------------------------------------------------------------------
  // 1) SITTING 1
  // -------------------------------------------------------------------
  const s1HairMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.75 });
  audS1 = new Human({
    scene: audienceGroup,
    scale: 0.78,
    skin: 0xf8d3bc,
    shirt: 0xf43f5e,
    pants: 0xf8fafc,
    hairMat: s1HairMat
  });
  const s1Hem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.24, 12), audS1.shirtMat);
  s1Hem.position.set(0, -0.06, 0);
  audS1.j.spine.add(s1Hem);

  const topBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.022, 0.02), darkMat);
  topBar1.position.set(0, 0.12, 0.13);
  audS1.j.head.add(topBar1);

  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 8, 16, Math.PI), darkMat);
    rim.rotation.z = Math.PI;
    rim.position.set(s * 0.052, 0.12, 0.13);
    audS1.j.head.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.040, 16), glassTintMat);
    lens.position.set(s * 0.052, 0.08, 0.13);
    audS1.j.head.add(lens);

    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.14), darkMat);
    temple.position.set(s * 0.095, 0.12, 0.06);
    audS1.j.head.add(temple);
  }

  const s1Tie = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.010, 6, 12), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
  s1Tie.position.set(0, 0.04, -0.132);
  s1Tie.rotation.y = Math.PI / 2;
  audS1.j.head.add(s1Tie);

  const s1BackHair = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), s1HairMat);
  s1BackHair.position.set(0, 0.08, -0.10);
  audS1.j.head.add(s1BackHair);

  const s1Plume = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.28, 8), s1HairMat);
  s1Plume.position.set(0, -0.08, -0.155);
  s1Plume.rotation.x = -0.14;
  audS1.j.head.add(s1Plume);

  placeAudience(audS1, -7.40, 5.30, true, Math.PI / 2 + 0.15);

  // -------------------------------------------------------------------
  // 2) SITTING 2
  // -------------------------------------------------------------------
  const s2HairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.70 });
  audS2 = new Human({
    scene: audienceGroup,
    scale: 0.86,
    skin: 0x8d5b38,
    shirt: 0x18181b,
    pants: 0x60a5fa,
    hairMat: s2HairMat
  });

  const whiteFrameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const whiteBridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.015), whiteFrameMat);
  whiteBridge.position.set(0, 0.105, 0.13);
  audS2.j.head.add(whiteBridge);

  for (const s of [-1, 1]) {
    const cRim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 20), whiteFrameMat);
    cRim.position.set(s * 0.054, 0.105, 0.13);
    audS2.j.head.add(cRim);

    const cGlass = new THREE.Mesh(new THREE.CircleGeometry(0.048, 16), glassTintMat);
    cGlass.position.set(s * 0.054, 0.105, 0.13);
    audS2.j.head.add(cGlass);

    const wTemple = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.14), whiteFrameMat);
    wTemple.position.set(s * 0.105, 0.105, 0.06);
    audS2.j.head.add(wTemple);
  }

  const bowlDome = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), s2HairMat);
  bowlDome.position.set(0, 0.12, 0);
  audS2.j.head.add(bowlDome);

  const bowlBangs = new THREE.Mesh(new THREE.CylinderGeometry(0.134, 0.138, 0.06, 16, 1, false, -Math.PI * 0.35, Math.PI * 0.7), s2HairMat);
  bowlBangs.position.set(0, 0.11, 0);
  audS2.j.head.add(bowlBangs);

  const bowlCurtain = new THREE.Mesh(new THREE.CylinderGeometry(0.134, 0.165, 0.24, 16, 1, true, Math.PI * 0.18, Math.PI * 1.64), s2HairMat);
  bowlCurtain.position.set(0, 0.02, 0);
  audS2.j.head.add(bowlCurtain);

  const bowlTrim = new THREE.Mesh(new THREE.TorusGeometry(0.164, 0.015, 6, 16, Math.PI * 1.64), s2HairMat);
  bowlTrim.rotation.x = Math.PI / 2;
  bowlTrim.rotation.z = Math.PI * 0.18;
  bowlTrim.position.set(0, -0.10, 0);
  audS2.j.head.add(bowlTrim);

  placeAudience(audS2, -7.30, 4.30, true, Math.PI / 2 - 0.05);

  // -------------------------------------------------------------------
  // 3) STANDING 1
  // -------------------------------------------------------------------
  audSt1 = new Human({
    scene: audienceGroup,
    scale: 1.12,
    skin: 0xf5c8b0,
    shirt: 0x64748b,
    pants: 0x1e3a8a,
    hair: 0x27272a
  });

  const beardMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.9 });
  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.14), beardMat);
  beard.position.set(0, 0.02, 0.06);
  audSt1.j.head.add(beard);

  const slickHair = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.20), beardMat);
  slickHair.position.set(0, 0.14, -0.06);
  audSt1.j.head.add(slickHair);

  const redBandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  const hBand = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 24), redBandMat);
  hBand.rotation.x = Math.PI / 2;
  hBand.position.set(0, 0.13, 0.02);
  audSt1.j.head.add(hBand);

  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.05), audSt1.shirtMat);
  pouch.position.set(0, 0.16, 0.13);
  audSt1.j.spine.add(pouch);

  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 8, 16), audSt1.shirtMat);
  hoodCollar.rotation.x = 0.35;
  hoodCollar.position.set(0, 0.44, -0.08);
  audSt1.j.spine.add(hoodCollar);

  placeAudience(audSt1, -8.70, 5.25, false, Math.PI / 2 + 0.10);

  // -------------------------------------------------------------------
  // 4) STANDING 2
  // -------------------------------------------------------------------
  const st2HairMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.85 });
  audSt2 = new Human({
    scene: audienceGroup,
    scale: 0.90,
    skin: 0xf8d3bc,
    shirtMat: yellowPolkaDotMat,
    pants: 0x18181b,
    hairMat: st2HairMat
  });

  const hairTie = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12), new THREE.MeshStandardMaterial({ color: 0xec4899 }));
  hairTie.position.set(0, 0.05, -0.135);
  hairTie.rotation.y = Math.PI / 2;
  audSt2.j.head.add(hairTie);

  const plume1 = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.046, 0.16, 8), st2HairMat);
  plume1.position.set(0, -0.01, -0.17);
  plume1.rotation.x = -0.45;
  audSt2.j.head.add(plume1);

  const plume2 = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.022, 0.16, 8), st2HairMat);
  plume2.position.set(0, -0.13, -0.19);
  plume2.rotation.x = 0.20;
  audSt2.j.head.add(plume2);

  const foreheadTendril = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.14, 6), st2HairMat);
  foreheadTendril.position.set(0.045, 0.11, 0.125);
  foreheadTendril.rotation.z = -0.32;
  foreheadTendril.rotation.x = 0.22;
  audSt2.j.head.add(foreheadTendril);

  const foreheadTendril2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.11, 6), st2HairMat);
  foreheadTendril2.position.set(0.02, 0.12, 0.128);
  foreheadTendril2.rotation.z = -0.15;
  foreheadTendril2.rotation.x = 0.18;
  audSt2.j.head.add(foreheadTendril2);

  placeAudience(audSt2, -8.55, 4.10, false, Math.PI / 2 - 0.10);

  setAudienceBasePoses();
}

function setAudienceBasePoses() {
  if (!audS1 || !audS2 || !audSt1 || !audSt2) return;

  // Reset Sitting 1 pose: seated on rock ledge, legs hanging down
  audS1.p.lHip = [-1.55, 0, 0]; audS1.p.rHip = [-1.55, 0, 0];
  audS1.p.lKnee = [1.55, 0, 0]; audS1.p.rKnee = [1.55, 0, 0];
  audS1.p.lSh = [-0.25, 0, 0.15]; audS1.p.rSh = [-0.25, 0, -0.15];
  audS1.p.lEl = [0.65, 0, 0]; audS1.p.rEl = [0.65, 0, 0];
  audS1.p.spine = [0.08, 0, 0]; audS1.p.neck = [-0.05, 0, 0];

  // Reset Sitting 2 pose: seated on rock ledge, relaxed posture
  audS2.p.lHip = [-1.52, 0, 0]; audS2.p.rHip = [-1.48, 0, 0];
  audS2.p.lKnee = [1.50, 0, 0]; audS2.p.rKnee = [1.52, 0, 0];
  audS2.p.lSh = [-0.28, 0, 0.18]; audS2.p.rSh = [-0.28, 0, -0.18];
  audS2.p.lEl = [0.70, 0, 0]; audS2.p.rEl = [0.70, 0, 0];
  audS2.p.spine = [0.06, 0, 0]; audS2.p.neck = [-0.04, 0, 0];

  // Reset Standing 1 pose: upright tall stance
  audSt1.p.lHip = [-0.05, 0, 0]; audSt1.p.rHip = [-0.05, 0, 0];
  audSt1.p.lKnee = [0.05, 0, 0]; audSt1.p.rKnee = [0.05, 0, 0];
  audSt1.p.lSh = [0.05, 0, 0]; audSt1.p.rSh = [0.05, 0, 0];
  audSt1.p.lEl = [-0.15, 0, 0]; audSt1.p.rEl = [-0.15, 0, 0];
  audSt1.p.spine = [-0.05, 0, 0]; audSt1.p.neck = [-0.05, 0, 0];

  // Reset Standing 2 pose: upright active stance
  audSt2.p.lHip = [-0.05, 0, 0]; audSt2.p.rHip = [-0.05, 0, 0];
  audSt2.p.lKnee = [0.05, 0, 0]; audSt2.p.rKnee = [0.05, 0, 0];
  audSt2.p.lSh = [0.05, 0, 0]; audSt2.p.rSh = [0.05, 0, 0];
  audSt2.p.lEl = [-0.15, 0, 0]; audSt2.p.rEl = [-0.15, 0, 0];
  audSt2.p.spine = [-0.05, 0, 0]; audSt2.p.neck = [-0.05, 0, 0];
}

let audienceVisible = true;

// Trigger reactive emote
function triggerAudienceEmote(type: string, customDuration: number | null = null) {
  if (!audienceVisible) return;
  if (audSt1 && audSt2) {
    audSt1.yawT = audSt1.yawBase;
    audSt2.yawT = audSt2.yawBase;
    audSt1.root.position.y = audSt1.baseY;
    audSt2.root.position.y = audSt2.baseY;
    setAudienceBasePoses();
  }
  const durations: Record<string, number> = {
    celebrate: 2.5,
    cheer: 2.0,
    fight: 3.0,
    tantrum: 2.5,
    car_hit: 2.8,
  };
  const dur = customDuration || durations[type] || 2.4;
  activeAudienceEmote = {
    type: type,
    elapsed: 0,
    duration: dur,
  };
}

// Update audience animation loop
function updateAudience(dt) {
  if (!audienceVisible || !audS1 || !audS2 || !audSt1 || !audSt2) return;
  audienceAnimTimer += dt;
  const t = audienceAnimTimer;

  if (activeAudienceEmote) {
    activeAudienceEmote.elapsed += dt;
    const elapsed = activeAudienceEmote.elapsed;
    const p = Math.min(1.0, elapsed / activeAudienceEmote.duration);
    const emType = activeAudienceEmote.type;

    if (emType === 'celebrate' || emType === 'cheer') {
      // 1. Standing 1: High energetic fist-pumps & jumping
      const jump1 = Math.abs(Math.sin(elapsed * 12)) * 0.22;
      audSt1.root.position.y = audSt1.baseY + jump1;
      audSt1.p.rSh[0] = -2.4 + Math.sin(elapsed * 12) * 0.3;
      audSt1.p.rSh[2] = -0.3;
      audSt1.p.rEl[0] = 0.4;
      audSt1.p.lSh[0] = -1.2 + Math.cos(elapsed * 12) * 0.3;
      audSt1.p.lSh[2] = 0.5;
      audSt1.p.lEl[0] = 1.2;
      audSt1.p.lKnee[0] = jump1 * 1.8;
      audSt1.p.rKnee[0] = jump1 * 1.8;
      audSt1.p.neck[0] = -0.25 + Math.sin(elapsed * 12) * 0.2;

      // 2. Standing 2: Cheering hops with both arms raised overhead
      const jump2 = Math.abs(Math.cos(elapsed * 12)) * 0.18;
      audSt2.root.position.y = audSt2.baseY + jump2;
      audSt2.p.lSh[0] = -2.3 + Math.sin(elapsed * 10) * 0.3;
      audSt2.p.lSh[2] = 0.7;
      audSt2.p.lEl[0] = 0.5;
      audSt2.p.rSh[0] = -2.3 + Math.cos(elapsed * 10) * 0.3;
      audSt2.p.rSh[2] = -0.7;
      audSt2.p.rEl[0] = 0.5;
      audSt2.p.neck[0] = -0.3;

      // 3. Sitting 1: Rapid clapping and happy head nods
      const clap = Math.sin(elapsed * 24);
      audS1.p.lSh[0] = -0.85; audS1.p.lSh[2] = 0.38 + clap * 0.22; audS1.p.lEl[0] = 1.65;
      audS1.p.rSh[0] = -0.85; audS1.p.rSh[2] = -0.38 - clap * 0.22; audS1.p.rEl[0] = 1.65;
      audS1.p.spine[0] = 0.1 + Math.sin(elapsed * 12) * 0.08;
      audS1.p.neck[0] = -0.15;

      // 4. Sitting 2: Raising both arms in victory wave & kicking legs
      audS2.p.lSh[0] = -2.2; audS2.p.lSh[2] = 0.65; audS2.p.lEl[0] = 0.3;
      audS2.p.rSh[0] = -2.2; audS2.p.rSh[2] = -0.65; audS2.p.rEl[0] = 0.3;
      const kick = Math.sin(elapsed * 8) * 0.35;
      audS2.p.lKnee[0] = 1.1 + kick;
      audS2.p.rKnee[0] = 1.1 - kick;

    } else if (emType === 'fight') {
      // Hilarious angry arguing between Standing 1 and Standing 2!
      // They turn to face each other:
      audSt1.yawT = audSt1.yawBase - 0.75;
      audSt2.yawT = audSt2.yawBase + 0.75;

      // Standing 1: Leans forward angrily, throws left arm out, points right finger furiously
      audSt1.p.spine[0] = 0.28;
      audSt1.p.lSh[0] = -0.7; audSt1.p.lSh[2] = 0.85; audSt1.p.lEl[0] = 0.6;
      audSt1.p.rSh[0] = -1.3 + Math.sin(elapsed * 14) * 0.25;
      audSt1.p.rSh[1] = -0.35;
      audSt1.p.rEl[0] = 0.15;
      audSt1.p.neck[1] = Math.sin(elapsed * 16) * 0.4;

      // Standing 2: Hand on hip, leaning forward stomping, furiously shaking right fist
      audSt2.root.position.y = audSt2.baseY + Math.abs(Math.sin(elapsed * 10)) * 0.08;
      audSt2.p.spine[0] = 0.22;
      audSt2.p.lSh[0] = 0.35; audSt2.p.lSh[2] = 0.35; audSt2.p.lEl[0] = 1.85;
      audSt2.p.rSh[0] = -1.6 + Math.sin(elapsed * 22) * 0.35;
      audSt2.p.rSh[2] = -0.25;
      audSt2.p.rEl[0] = 1.25;
      audSt2.p.neck[1] = -Math.sin(elapsed * 18) * 0.45;

      // Sitting 1: Epic facepalm with right hand on forehead, shaking head in embarrassment
      audS1.p.rSh[0] = -2.1; audS1.p.rSh[2] = -0.4; audS1.p.rEl[0] = 1.75;
      audS1.p.lSh[0] = -0.2; audS1.p.lEl[0] = 0.8;
      audS1.p.neck[0] = 0.35;
      audS1.p.neck[1] = Math.sin(elapsed * 6) * 0.25;
      audS1.p.spine[0] = 0.2;

      // Sitting 2: Points at them, slaps knee laughing hysterically
      audS2.p.rSh[0] = -1.2; audS2.p.rSh[1] = -0.4; audS2.p.rEl[0] = 0.3;
      audS2.p.lSh[0] = -0.4; audS2.p.lEl[0] = 1.3;
      audS2.p.neck[0] = -0.35 + Math.sin(elapsed * 12) * 0.2;
      audS2.p.spine[0] = -0.15 + Math.sin(elapsed * 12) * 0.15;

    } else if (emType === 'tantrum') {
      // Disbelief / agony (catch dropped / clean bowled)
      // Standing 1: Hands clutching head in utter despair, leaning backward
      audSt1.p.lSh[0] = -2.25; audSt1.p.lSh[2] = 0.85; audSt1.p.lEl[0] = 1.5;
      audSt1.p.rSh[0] = -2.25; audSt1.p.rSh[2] = -0.85; audSt1.p.rEl[0] = 1.5;
      audSt1.p.spine[0] = -0.3;
      audSt1.p.neck[0] = -0.55;

      // Standing 2: Stomping both feet, fists shaking down in frustration
      audSt2.root.position.y = audSt2.baseY + Math.abs(Math.sin(elapsed * 14)) * 0.08;
      audSt2.p.lSh[0] = 0.2; audSt2.p.lSh[2] = 0.6; audSt2.p.lEl[0] = 1.1 + Math.sin(elapsed * 22) * 0.25;
      audSt2.p.rSh[0] = 0.2; audSt2.p.rSh[2] = -0.6; audSt2.p.rEl[0] = 1.1 + Math.cos(elapsed * 22) * 0.25;
      audSt2.p.neck[0] = 0.25;

      // Sitting 1: Hands over mouth gasping
      audS1.p.lSh[0] = -1.8; audS1.p.lSh[2] = 0.45; audS1.p.lEl[0] = 1.85;
      audS1.p.rSh[0] = -1.8; audS1.p.rSh[2] = -0.45; audS1.p.rEl[0] = 1.85;
      audS1.p.neck[0] = -0.2;

      // Sitting 2: Leaning forward waving hands down in exasperation
      audS2.p.spine[0] = 0.35;
      audS2.p.lSh[0] = -0.9 + Math.sin(elapsed * 8) * 0.3; audS2.p.lEl[0] = 0.7;
      audS2.p.rSh[0] = -0.9 + Math.cos(elapsed * 8) * 0.3; audS2.p.rEl[0] = 0.7;

    } else if (emType === 'car_hit') {
      // Ball smashed into Sharmaji's Ford or Baleno!
      // Standing 1 & 2 duck down behind rock, peeking and pointing at cars
      audSt1.root.position.y = audSt1.baseY - 0.22;
      audSt1.p.rSh[0] = -1.4; audSt1.p.rSh[1] = 0.4; audSt1.p.rEl[0] = 0.2;
      audSt1.p.neck[0] = 0.25; audSt1.p.neck[1] = 0.45;

      audSt2.root.position.y = audSt2.baseY - 0.22;
      audSt2.p.lSh[0] = -1.4; audSt2.p.lSh[1] = 0.3; audSt2.p.lEl[0] = 0.2;
      audSt2.p.neck[0] = 0.25; audSt2.p.neck[1] = 0.40;

      // Sitting 1: Covers face giggling
      audS1.p.lSh[0] = -1.8; audS1.p.rSh[0] = -1.8;
      audS1.p.lEl[0] = 1.8; audS1.p.rEl[0] = 1.8;

      // Sitting 2: Clapping at the car alarm siren
      const clap2 = Math.sin(elapsed * 20);
      audS2.p.lSh[0] = -0.9; audS2.p.lSh[2] = 0.4 + clap2 * 0.2; audS2.p.lEl[0] = 1.6;
      audS2.p.rSh[0] = -0.9; audS2.p.rSh[2] = -0.4 - clap2 * 0.2; audS2.p.rEl[0] = 1.6;
    }

    if (p >= 1.0) {
      activeAudienceEmote = null;
      audSt1.yawT = audSt1.yawBase;
      audSt2.yawT = audSt2.yawBase;
      audSt1.root.position.y = audSt1.baseY;
      audSt2.root.position.y = audSt2.baseY;
      setAudienceBasePoses();
    }
  } else {
    // Idle Natural Ambient Animations
    const sway = Math.sin(t * 1.5);
    // Sitting 1: gentle leg dangle & breathing
    audS1.p.lKnee[0] = 1.55 + sway * 0.08;
    audS1.p.rKnee[0] = 1.55 - sway * 0.08;
    audS1.p.spine[0] = 0.08 + Math.sin(t * 2) * 0.02;

    // Sitting 2: gentle leg dangle & head track
    audS2.p.lKnee[0] = 1.50 - sway * 0.07;
    audS2.p.rKnee[0] = 1.52 + sway * 0.07;
    audS2.p.neck[1] = Math.sin(t * 0.8) * 0.08;

    // Standing 1 & Standing 2: breathing & slight weight shifts
    audSt1.p.spine[0] = -0.05 + Math.sin(t * 1.8) * 0.02;
    audSt1.p.neck[1] = Math.sin(t * 0.6) * 0.06;

    audSt2.p.spine[0] = -0.05 + Math.sin(t * 2.2) * 0.02;
    audSt2.p.neck[1] = Math.cos(t * 0.7) * 0.06;
  }

  // Update humanoid figures
  audS1.update(dt);
  audS2.update(dt);
  audSt1.update(dt);
  audSt2.update(dt);
}

export class AudienceManager {
  group: THREE.Group;
  audienceVisible = true;

  constructor() {
    this.group = audienceGroup;
    buildAudience();
    this.setVisible(true);
  }

  setVisible(visible: boolean) {
    this.audienceVisible = visible;
    audienceVisible = visible;
    this.group.visible = visible;
  }

  toggleVisible(): boolean {
    this.setVisible(!this.audienceVisible);
    return this.audienceVisible;
  }

  triggerEmote(type: string, customDuration: number | null = null) {
    if (!this.audienceVisible) return;
    triggerAudienceEmote(type, customDuration);
  }

  update(dt: number) {
    if (!this.audienceVisible) return;
    updateAudience(dt);
  }
}
