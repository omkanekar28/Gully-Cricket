import * as THREE from 'three';
import { Human } from './Human';
import { Player } from '../data/players';
import { makeCanvasTex } from '../scene/textures';

// =========================================================================
// REUSABLE ACCESSORY MATERIALS & CACHES
// =========================================================================

const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
const smileTeethMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const metalGoldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
const metalBronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.80, roughness: 0.30 });
const metalSilverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.20 });
const glassLensMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.35 });
const silverHairMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.65 });
const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
const slateStrapMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
const crocsBeigeMat = new THREE.MeshStandardMaterial({ color: 0xd6c7a1, roughness: 0.7 });
const crocsCyanMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.6 });
const redAccentMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

// =========================================================================
// PROCEDURAL CHEST GRAPHIC CANVAS TEXTURES
// =========================================================================

// 1. One Piece Luffy Graphic (Nihal)
const onePieceTex = makeCanvasTex(256, 128, (ctx, w, h) => {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ONE PIECE', w / 2, 42);
  // Straw hat Jolly Roger skull
  ctx.beginPath();
  ctx.arc(w / 2, 88, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.fillRect(w / 2 - 24, 76, 48, 6);
  ctx.beginPath();
  ctx.arc(w / 2, 76, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(w / 2 - 14, 73, 28, 4);
});

// 2. Palm Tree Graphic Box (Ralph)
const palmTreeTex = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(16, 16, w - 32, h - 32);
  ctx.fillStyle = '#111827';
  ctx.font = '900 24px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PALM TREE', w / 2, 52);
  // Palm tree silhouette
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(w / 2, 210);
  ctx.quadraticCurveTo(w / 2 - 14, 130, w / 2 + 10, 80);
  ctx.stroke();
  // Fronds
  ctx.lineWidth = 6;
  const fronds = [[-55, -20], [-65, 10], [55, -20], [65, 10], [0, -45]];
  for (const [fx, fy] of fronds) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + 10, 80);
    ctx.quadraticCurveTo(w / 2 + 10 + fx * 0.5, 80 + fy * 0.5, w / 2 + 10 + fx, 80 + fy);
    ctx.stroke();
  }
});

// 3. Portugal Crest Badge (Neeraj)
const portugalCrestTex = makeCanvasTex(128, 128, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  // Gold cross
  ctx.fillStyle = '#eab308';
  ctx.fillRect(48, 16, 32, 96);
  ctx.fillRect(16, 48, 96, 32);
  // Red shield
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(64, 64, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(58, 58, 12, 12);
});

// 4. Horizontal Burgundy/White Striped Polo (Sweenal)
const sweenalStripeTex = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#6b1d2f';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f8fafc';
  const stripeH = 22;
  const step = 44;
  for (let y = 0; y < h; y += step) {
    ctx.fillRect(0, y, w, stripeH);
  }
});

// 5. Vertical Yellow/White Striped Shirt (Prasad)
const prasadStripeTex = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  const stripeW = 16;
  const step = 32;
  for (let x = 0; x < w; x += step) {
    ctx.fillRect(x, 0, stripeW, h);
  }
});

// 6. Geometric Chest Motif (Om)
const omGraphicTex = makeCanvasTex(128, 128, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 56, 56);
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(64, 64, 10, 0, Math.PI * 2);
  ctx.fill();
});

// Helper to track newly created groups on human instance for clean removal
function trackGrp(human: Human, parent: THREE.Group, x = 0, y = 0, z = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  if (!(human as any)._customAccessories) {
    (human as any)._customAccessories = [];
  }
  (human as any)._customAccessories.push(g);
  return g;
}

function addMesh(
  parent: THREE.Group,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  parent.add(m);
  return m;
}

// =========================================================================
// UNIVERSAL FACIAL FEATURE ATTACHMENT (EYES, BROWS, NOSE, EARS, SMILE)
// =========================================================================

interface FaceOptions {
  smiling?: boolean;
  browColor?: THREE.Material;
  hasEarrings?: 'left' | 'right' | 'both';
}

function attachFaceFeatures(
  head: THREE.Group,
  human: Human,
  skinMat: THREE.Material,
  opts: FaceOptions = {}
) {
  const g = trackGrp(human, head, 0, 0, 0);
  const browMat = opts.browColor || human.hairMat || darkMat;

  // 1. Eyes (Sclera + Dark Pupils)
  for (const s of [-1, 1]) {
    // White Sclera
    addMesh(g, new THREE.BoxGeometry(0.024, 0.016, 0.008), scleraMat, s * 0.046, 0.096, 0.116);
    // Dark Pupil
    addMesh(g, new THREE.BoxGeometry(0.014, 0.014, 0.010), eyeMat, s * 0.046, 0.096, 0.118);

    // Eyebrows
    addMesh(g, new THREE.BoxGeometry(0.034, 0.009, 0.010), browMat, s * 0.046, 0.116, 0.119, 0, 0, s * -0.08);

    // Ears
    const ear = addMesh(g, new THREE.CylinderGeometry(0.018, 0.016, 0.038, 8), skinMat, s * 0.124, 0.095, 0);
    ear.rotation.z = Math.PI / 2;

    // Earring stud/hoop
    if (
      (opts.hasEarrings === 'left' && s === -1) ||
      (opts.hasEarrings === 'right' && s === 1) ||
      opts.hasEarrings === 'both'
    ) {
      addMesh(g, new THREE.TorusGeometry(0.010, 0.003, 6, 12), metalGoldMat, s * 0.128, 0.080, 0, 0, Math.PI / 2);
    }
  }

  // 2. Nose Bridge & Tip
  addMesh(g, new THREE.BoxGeometry(0.016, 0.028, 0.018), skinMat, 0, 0.076, 0.126);

  // 3. Smiling Teeth
  if (opts.smiling) {
    addMesh(g, new THREE.BoxGeometry(0.048, 0.012, 0.008), smileTeethMat, 0, 0.038, 0.119);
  }
}

// =========================================================================
// MODULAR ACCESSORY BUILDERS
// =========================================================================

function attachSpectacles(
  head: THREE.Group,
  human: Human,
  frameMat = darkMat,
  isRound = false
) {
  const g = trackGrp(human, head, 0, 0, 0);

  // Center Bridge
  addMesh(g, new THREE.BoxGeometry(0.026, 0.010, 0.010), frameMat, 0, 0.096, 0.134);

  // Frames & Glass Lenses
  for (const s of [-1, 1]) {
    if (isRound) {
      addMesh(g, new THREE.TorusGeometry(0.026, 0.006, 6, 16), frameMat, s * 0.050, 0.096, 0.134);
      addMesh(g, new THREE.CircleGeometry(0.024, 14), glassLensMat, s * 0.050, 0.096, 0.135);
    } else {
      addMesh(g, new THREE.BoxGeometry(0.056, 0.036, 0.008), frameMat, s * 0.050, 0.096, 0.134);
      addMesh(g, new THREE.PlaneGeometry(0.048, 0.030), glassLensMat, s * 0.050, 0.096, 0.139);
    }
    // Temples extending to ears
    addMesh(g, new THREE.BoxGeometry(0.008, 0.008, 0.13), frameMat, s * 0.082, 0.096, 0.068);
  }
}

function attachWatch(armEl: THREE.Group, human: Human, isRect = false, isMetallic = false) {
  const g = trackGrp(human, armEl, 0, -0.21, 0);
  const strapMat = isMetallic ? metalGoldMat : darkMat;
  const faceMat = isMetallic ? metalGoldMat : metalSilverMat;

  addMesh(g, new THREE.CylinderGeometry(0.040, 0.040, 0.036, 12), strapMat, 0, 0, 0);

  if (isRect) {
    addMesh(g, new THREE.BoxGeometry(0.034, 0.044, 0.014), darkMat, 0, 0, 0.042);
    addMesh(g, new THREE.BoxGeometry(0.026, 0.034, 0.004), metalSilverMat, 0, 0, 0.048);
  } else {
    addMesh(g, new THREE.CylinderGeometry(0.024, 0.024, 0.014, 14), faceMat, 0, 0, 0.040, Math.PI / 2);
  }
}

function attachKara(armEl: THREE.Group, human: Human, mat = metalGoldMat) {
  const g = trackGrp(human, armEl, 0, -0.21, 0);
  addMesh(g, new THREE.TorusGeometry(0.044, 0.011, 8, 20), mat, 0, 0, 0, Math.PI / 2);
}

function attachMustache(
  head: THREE.Group,
  human: Human,
  hairMat: THREE.Material,
  w = 0.084,
  h = 0.018,
  d = 0.018
) {
  const g = trackGrp(human, head, 0, 0.048, 0.121);
  addMesh(g, new THREE.BoxGeometry(w, h, d), hairMat, 0, 0, 0);
  // Subtle tapered tips without drooping walrus wings
  addMesh(g, new THREE.BoxGeometry(w * 0.22, h * 0.75, d * 0.8), hairMat, -w * 0.44, -h * 0.15, 0);
  addMesh(g, new THREE.BoxGeometry(w * 0.22, h * 0.75, d * 0.8), hairMat, w * 0.44, -h * 0.15, 0);
}

function attachBeard(
  head: THREE.Group,
  human: Human,
  hairMat: THREE.Material,
  hasChin = true,
  hasJaw = true,
  thickness = 0.020
) {
  const g = trackGrp(human, head, 0, 0, 0);

  if (hasJaw) {
    // Mandible jaw wrap along lower jawline (safely below y = 0.050, never near eyes y = 0.096!)
    for (const s of [-1, 1]) {
      addMesh(g, new THREE.BoxGeometry(0.018, 0.038, 0.028), hairMat, s * 0.112, 0.068, 0.014);
      addMesh(
        g,
        new THREE.BoxGeometry(0.022, thickness, 0.072),
        hairMat,
        s * 0.096,
        0.032,
        0.038,
        0.22,
        s * -0.28,
        s * -0.12
      );
      addMesh(
        g,
        new THREE.BoxGeometry(0.022, thickness, 0.060),
        hairMat,
        s * 0.060,
        0.006,
        0.088,
        0.15,
        s * -0.45,
        s * -0.18
      );
    }
  }

  if (hasChin) {
    // Chin goatee tuft
    addMesh(g, new THREE.BoxGeometry(0.054, 0.034, 0.036), hairMat, 0, -0.008, 0.116);
    addMesh(g, new THREE.BoxGeometry(0.046, 0.022, 0.048), hairMat, 0, -0.022, 0.094, -0.15, 0, 0);
  }
}

/**
 * Full connected short beard matching IRL players:
 * - Sideburns in front of ears
 * - Mandible jawline wrap connecting sideburns to chin
 * - Solid chin goatee & under-chin wrap
 * - Mouth-to-jaw vertical connectors uniting mustache with chin
 * - Proportional upper-lip mustache
 * - ALL geometry is strictly at y <= 0.052, safely 4.5+ cm below the eyes (y = 0.096)!
 */
function attachFullShortBeard(
  head: THREE.Group,
  human: Human,
  hairMat: THREE.Material,
  opts: {
    mustacheW?: number;
    jawThickness?: number;
    chinW?: number;
    hasGoatee?: boolean;
    hasConnectors?: boolean;
  } = {}
) {
  const g = trackGrp(human, head, 0, 0, 0);

  const mW = opts.mustacheW ?? 0.088;
  const chinW = opts.chinW ?? 0.058;
  const thick = opts.jawThickness ?? 0.020;
  const hasGoatee = opts.hasGoatee ?? true;
  const hasConnectors = opts.hasConnectors ?? true;

  // 1. Sideburns (in front of each ear, from hairline y=0.095 down to jaw y=0.050)
  for (const s of [-1, 1]) {
    addMesh(g, new THREE.BoxGeometry(0.018, 0.046, 0.032), hairMat, s * 0.112, 0.072, 0.014);
  }

  // 2. Jawline Ramps (angled from below ears forward-and-down along jaw)
  for (const s of [-1, 1]) {
    // Mandible angle (under ear to mid-jaw)
    addMesh(
      g,
      new THREE.BoxGeometry(0.022, thick + 0.006, 0.075),
      hairMat,
      s * 0.098,
      0.036,
      0.035,
      0.22,
      s * -0.25,
      s * -0.12
    );

    // Forward jaw (mid-jaw toward chin)
    addMesh(
      g,
      new THREE.BoxGeometry(0.022, thick + 0.006, 0.060),
      hairMat,
      s * 0.060,
      0.006,
      0.086,
      0.15,
      s * -0.45,
      s * -0.18
    );
  }

  // 3. Chin Goatee & Under-Chin (omitted when hasGoatee is false)
  if (hasGoatee && chinW > 0) {
    // Front chin pad
    addMesh(g, new THREE.BoxGeometry(chinW, 0.036, 0.038), hairMat, 0, -0.006, 0.116);
    // Lower chin tip & under-jaw
    addMesh(g, new THREE.BoxGeometry(chinW * 0.85, 0.026, 0.055), hairMat, 0, -0.024, 0.092, -0.15, 0, 0);
  }

  // 4. Mouth-to-Jaw Connectors (connects outer edges of mustache down to chin/jaw)
  if (hasConnectors) {
    for (const s of [-1, 1]) {
      addMesh(g, new THREE.BoxGeometry(0.012, 0.030, 0.014), hairMat, s * (mW * 0.38), 0.024, 0.119);
    }
  }

  // 5. Trimmed Mustache (clean horizontal band above mouth at y = 0.048, z = 0.122)
  addMesh(g, new THREE.BoxGeometry(mW, 0.018, 0.016), hairMat, 0, 0.048, 0.122);
}

/**
 * Back-of-head hair coverage down to neck level with stylized neckline triangles.
 * Eliminates the "swimming cap / skullcap" appearance from behind.
 */
function attachBackHair(
  head: THREE.Group,
  human: Human,
  hairMat: THREE.Material,
  opts: {
    length?: 'short' | 'medium' | 'long' | 'fade';
    radius?: number;
    triangleCount?: number;
    yOffset?: number;
  } = {}
) {
  const g = trackGrp(human, head, 0, 0, 0);
  const r = opts.radius ?? 0.124;
  const length = opts.length ?? 'medium';

  // 1. Back-of-head occipital hemisphere (from phi = PI to 2*PI, covering z <= 0 down to neck)
  const thetaLen = length === 'fade' ? Math.PI * 0.50 : length === 'long' ? Math.PI * 0.64 : Math.PI * 0.56;
  addMesh(
    g,
    new THREE.SphereGeometry(r, 16, 12, Math.PI, Math.PI, Math.PI * 0.20, thetaLen),
    hairMat,
    0,
    0.10 + (opts.yOffset ?? 0),
    0
  );

  // 2. Nape wrap hugging transition between occiput and neck
  const napeY = length === 'fade' ? 0.042 : length === 'long' ? 0.015 : 0.030;
  const napeZ = length === 'fade' ? -0.096 : length === 'long' ? -0.105 : -0.100;
  addMesh(g, new THREE.BoxGeometry(0.130, 0.038, 0.035), hairMat, 0, napeY + 0.014, napeZ);

  // 3. Stylized triangular hair locks pointing down onto the nape of the neck
  const count = opts.triangleCount ?? 5;
  const triGeo = new THREE.ConeGeometry(0.015, 0.036, 3);
  triGeo.rotateX(Math.PI * 0.90);

  if (count === 3) {
    const coords: [number, number, number, number][] = [
      [0, napeY, napeZ - 0.004, 0],
      [-0.030, napeY + 0.006, napeZ + 0.008, -0.18],
      [0.030, napeY + 0.006, napeZ + 0.008, 0.18],
    ];
    for (const [tx, ty, tz, rz] of coords) {
      addMesh(g, triGeo, hairMat, tx, ty, tz, 0, 0, rz);
    }
  } else {
    const coords: [number, number, number, number][] = [
      [0, napeY - 0.002, napeZ - 0.004, 0],
      [-0.026, napeY + 0.003, napeZ + 0.003, -0.14],
      [0.026, napeY + 0.003, napeZ + 0.003, 0.14],
      [-0.052, napeY + 0.010, napeZ + 0.014, -0.28],
      [0.052, napeY + 0.010, napeZ + 0.014, 0.28],
    ];
    for (const [tx, ty, tz, rz] of coords) {
      addMesh(g, triGeo, hairMat, tx, ty, tz, 0, 0, rz);
    }
  }
}

function attachPoloCollar(spine: THREE.Group, human: Human, collarColor: number | THREE.Material) {
  const g = trackGrp(human, spine, 0, 0, 0);
  const colMat =
    typeof collarColor === 'number'
      ? new THREE.MeshStandardMaterial({ color: collarColor, roughness: 0.75 })
      : collarColor;

  // Left & right folded collar wings
  addMesh(g, new THREE.BoxGeometry(0.068, 0.016, 0.090), colMat, -0.076, 0.44, 0.055, 0.15, 0.25, -0.15);
  addMesh(g, new THREE.BoxGeometry(0.068, 0.016, 0.090), colMat, 0.076, 0.44, 0.055, 0.15, -0.25, 0.15);

  // Placket with buttons
  addMesh(g, new THREE.BoxGeometry(0.036, 0.12, 0.012), colMat, 0, 0.36, 0.146);
  addMesh(g, new THREE.SphereGeometry(0.007, 6, 6), whiteTrimMat, 0, 0.39, 0.154);
  addMesh(g, new THREE.SphereGeometry(0.007, 6, 6), whiteTrimMat, 0, 0.34, 0.154);
}

function attachMandarinCollar(spine: THREE.Group, human: Human, color: number) {
  const g = trackGrp(human, spine, 0, 0, 0);
  const colMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });

  // Stand-up collar band
  addMesh(g, new THREE.CylinderGeometry(0.084, 0.088, 0.046, 14, 1, true), colMat, 0, 0.45, 0);

  // Placket with 3 white buttons
  addMesh(g, new THREE.BoxGeometry(0.032, 0.18, 0.010), colMat, 0, 0.33, 0.146);
  for (let i = 0; i < 3; i++) {
    addMesh(g, new THREE.SphereGeometry(0.006, 6, 6), whiteTrimMat, 0, 0.38 - i * 0.05, 0.154);
  }
}

function attachBelt(pelvis: THREE.Group, human: Human, buckleMat = metalSilverMat) {
  const g = trackGrp(human, pelvis, 0, 0.01, 0);
  addMesh(g, new THREE.CylinderGeometry(0.144, 0.140, 0.038, 14), darkMat, 0, 0, 0);
  addMesh(g, new THREE.BoxGeometry(0.050, 0.038, 0.014), buckleMat, 0, 0, 0.142);
  addMesh(g, new THREE.BoxGeometry(0.034, 0.024, 0.016), darkMat, 0, 0, 0.143);
}

function attachCrocs(kneeGrp: THREE.Group, human: Human, crocMat: THREE.Material, strapMat = darkMat) {
  const g = trackGrp(human, kneeGrp, 0, -0.44, 0.04);
  // Croc clog shape
  const clog = addMesh(g, new THREE.BoxGeometry(0.11, 0.075, 0.23), crocMat, 0, 0, 0);
  // Ankle strap
  addMesh(g, new THREE.TorusGeometry(0.055, 0.008, 6, 12, Math.PI), strapMat, 0, 0.024, -0.04, Math.PI * 0.35);
}

function attachChestDecal(
  spine: THREE.Group,
  human: Human,
  tex: THREE.Texture,
  w = 0.24,
  h = 0.24,
  y = 0.28
) {
  const g = trackGrp(human, spine, 0, 0, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    roughness: 0.8,
  });
  addMesh(g, new THREE.PlaneGeometry(w, h), mat, 0, y, 0.146);
}

// =========================================================================
// 16 INDIVIDUAL PLAYER BUILDERS (CALLED BY REAL NAMES)
// =========================================================================

/** 1. AMRIT — Opening Blaster (Mustard Polo, athletic runner, parted bangs, mustache & goatee) */
export function applyAmrit(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  attachFaceFeatures(hd, human, human.skinMat);

  // Custom textured crop with distinct parted fringe bangs
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.126, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat, 0, 0.122, 0);
  addMesh(hg, new THREE.BoxGeometry(0.15, 0.045, 0.14), hairMat, 0, 0.142, 0.015, 0.1);
  addMesh(hg, new THREE.BoxGeometry(0.070, 0.045, 0.075), hairMat, 0.055, 0.118, 0.088, 0.15, 0, -0.22);
  addMesh(hg, new THREE.BoxGeometry(0.054, 0.038, 0.065), hairMat, -0.048, 0.120, 0.086, 0.12, 0, 0.18);
  addMesh(hg, new THREE.BoxGeometry(0.018, 0.055, 0.032), hairMat, -0.124, 0.08, 0.02);
  addMesh(hg, new THREE.BoxGeometry(0.018, 0.055, 0.032), hairMat, 0.124, 0.08, 0.02);
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Mustache + chin goatee
  attachMustache(hd, human, hairMat, 0.086, 0.024, 0.024);
  attachBeard(hd, human, hairMat, true, false);

  // Golden Polo collar wings & buttons
  attachPoloCollar(sp, human, 0xf59e0b);
}

/** 2. DARREN — Power Enforcer (Solid heavy build, broad round belly, short buzz crop, full connected short beard, beige crocs) */
export function applyDarren(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Solid, wide power-lifter athletic frame with authentic belly
  human.j.lSh.scale.set(1.25, 1.0, 1.22);
  human.j.rSh.scale.set(1.25, 1.0, 1.22);
  human.j.lHip.scale.set(1.20, 1.0, 1.18);
  human.j.rHip.scale.set(1.20, 1.0, 1.18);

  // Heavier power torso with natural round belly matching IRL photo
  const bg = trackGrp(human, sp, 0, 0.15, 0.04);
  const belly = addMesh(bg, new THREE.SphereGeometry(0.18, 12, 10), human.shirtMat);
  belly.scale.set(1.16, 0.94, 1.16);

  attachFaceFeatures(hd, human, human.skinMat);

  // Short cropped buzz cut / fade hugging broad head (strictly above forehead, zero eye clipping)
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.124, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.38), hairMat, 0, 0.124, 0);
  addMesh(hg, new THREE.BoxGeometry(0.18, 0.025, 0.15), hairMat, 0, 0.138, 0.01);
  attachBackHair(hd, human, hairMat, { length: 'fade' });

  // Full heavy beard of small length cleanly wrapping jawline, chin, and mustache with ZERO eye intrusion
  attachFullShortBeard(hd, human, hairMat, { mustacheW: 0.092, chinW: 0.062, jawThickness: 0.024 });

  // Beige crocs on both feet
  attachCrocs(human.j.lKnee, human, crocsBeigeMat);
  attachCrocs(human.j.rKnee, human, crocsBeigeMat);
}

/** 3. MAVERICK — Chaos All-Rounder (Short curly cropped hair, full beard of small length, fatter husky build, big radiant smile, hoodie cords, cyan-strap crocs) */
export function applyMaverick(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Fatter, husky solid build matching IRL photo
  human.j.lSh.scale.set(1.22, 1.0, 1.20);
  human.j.rSh.scale.set(1.22, 1.0, 1.20);
  human.j.lHip.scale.set(1.18, 1.0, 1.16);
  human.j.rHip.scale.set(1.18, 1.0, 1.16);

  // Natural husky torso volume with slight belly
  const bg = trackGrp(human, sp, 0, 0.15, 0.035);
  const belly = addMesh(bg, new THREE.SphereGeometry(0.175, 12, 10), human.shirtMat);
  belly.scale.set(1.14, 0.92, 1.14);

  // Big radiant smile with teeth
  attachFaceFeatures(hd, human, human.skinMat, { smiling: true });

  // Wide contagious grin enhancement (prominent white teeth)
  const fg = trackGrp(human, hd, 0, 0, 0);
  addMesh(fg, new THREE.BoxGeometry(0.052, 0.014, 0.010), smileTeethMat, 0, 0.038, 0.120);

  // Full beard of small length like his IRL photo (connecting jawline, chin, sideburns, and mustache)
  attachFullShortBeard(hd, human, hairMat, { mustacheW: 0.092, chinW: 0.058, jawThickness: 0.022 });

  // AUTHENTIC SHORT CURLY HAIR: Hugs the skull naturally without mushrooming
  const hg = trackGrp(human, hd, 0, 0, 0);
  // 1. Crown cap conforming to skull curve (head sphere is r=0.12 at y=0.10)
  addMesh(hg, new THREE.SphereGeometry(0.126, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat, 0, 0.114, -0.012);
  // 2. Rear volume hugging back of head down to neck
  addMesh(hg, new THREE.BoxGeometry(0.20, 0.13, 0.08), hairMat, 0, 0.09, -0.076);
  // 3. Side hair above ears
  addMesh(hg, new THREE.BoxGeometry(0.022, 0.07, 0.10), hairMat, -0.114, 0.095, -0.02);
  addMesh(hg, new THREE.BoxGeometry(0.022, 0.07, 0.10), hairMat, 0.114, 0.095, -0.02);
  // 4. Subtle textured curls across top and sides
  const curlOffsets: [number, number, number][] = [
    [-0.06, 0.222, 0.01],
    [0.06, 0.222, 0.01],
    [0.0, 0.228, 0.02],
    [-0.04, 0.224, -0.04],
    [0.04, 0.224, -0.04],
    [0.0, 0.220, -0.07],
    [-0.07, 0.198, -0.05],
    [0.07, 0.198, -0.05],
  ];
  for (const [cx, cy, cz] of curlOffsets) {
    addMesh(hg, new THREE.SphereGeometry(0.022, 6, 6), hairMat, cx, cy, cz);
  }
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Chest accessories: neckband earphones with dangling cords & earbuds + red/white jersey print
  const cg = trackGrp(human, sp, 0, 0, 0);
  // Neckband collar wire around back of neck
  addMesh(cg, new THREE.TorusGeometry(0.088, 0.006, 6, 16, Math.PI * 1.1), darkMat, 0, 0.45, -0.01, Math.PI * 0.12);
  // Left & right dangling cords down chest
  addMesh(cg, new THREE.CylinderGeometry(0.003, 0.003, 0.20, 6), darkMat, -0.046, 0.33, 0.150, 0, 0, 0.04);
  addMesh(cg, new THREE.CylinderGeometry(0.003, 0.003, 0.20, 6), darkMat, 0.046, 0.33, 0.150, 0, 0, -0.04);
  // White earbud tips dangling near chest
  addMesh(cg, new THREE.SphereGeometry(0.008, 6, 6), whiteTrimMat, -0.042, 0.23, 0.152);
  addMesh(cg, new THREE.SphereGeometry(0.008, 6, 6), whiteTrimMat, 0.042, 0.23, 0.152);
  // Red graphic print slash on chest (from IRL Devil's Finest shirt)
  addMesh(cg, new THREE.BoxGeometry(0.12, 0.008, 0.004), redAccentMat, -0.025, 0.375, 0.152);
  addMesh(cg, new THREE.BoxGeometry(0.08, 0.006, 0.004), whiteTrimMat, -0.035, 0.360, 0.152);

  // Black crocs with cyan ankle straps
  attachCrocs(human.j.lKnee, human, darkMat, crocsCyanMat);
  attachCrocs(human.j.rKnee, human, darkMat, crocsCyanMat);
}

/** 4. MELROY — Beach Striker (Shoulder-length flowing wavy locks, muscular arms, goatee) */
export function applyMelroy(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Tall athletic V-taper with muscular biceps
  human.j.lSh.scale.set(1.15, 1.06, 1.15);
  human.j.rSh.scale.set(1.15, 1.06, 1.15);
  human.j.lEl.scale.set(1.18, 1.0, 1.18);
  human.j.rEl.scale.set(1.18, 1.0, 1.18);

  attachFaceFeatures(hd, human, human.skinMat);

  // SHOULDER-LENGTH FLOWING WAVY HAIR
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.132, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat, 0, 0.124, -0.02);
  addMesh(hg, new THREE.BoxGeometry(0.18, 0.06, 0.18), hairMat, 0, 0.135, -0.04, -0.12);
  // Cascading side hair curtains falling past the jaw
  addMesh(hg, new THREE.CylinderGeometry(0.032, 0.045, 0.24, 8), hairMat, -0.122, 0.02, -0.02, 0, 0, 0.16);
  addMesh(hg, new THREE.CylinderGeometry(0.032, 0.045, 0.24, 8), hairMat, 0.122, 0.02, -0.02, 0, 0, -0.16);
  // Flowing rear locks reaching past neck onto back of shirt
  addMesh(hg, new THREE.BoxGeometry(0.19, 0.26, 0.07), hairMat, 0, -0.02, -0.115, -0.15);
  addMesh(hg, new THREE.CylinderGeometry(0.045, 0.065, 0.22, 8), hairMat, 0, -0.11, -0.11, -0.2);
  attachBackHair(hd, human, hairMat, { length: 'long' });

  // Goatee & mustache
  attachMustache(hd, human, hairMat, 0.086, 0.024, 0.024);
  attachBeard(hd, human, hairMat, true, false);

  // White crewneck collar trim on grey tee
  const cg = trackGrp(human, sp, 0, 0, 0);
  addMesh(cg, new THREE.TorusGeometry(0.082, 0.012, 6, 16), whiteTrimMat, 0, 0.44, 0, Math.PI / 2);
}

/** 5. NEERAJ — Portuguese Slinger (Very tall, slim, 90s curtain bangs, neat trimmed mustache, gold earring, Portugal jersey) */
export function applyNeeraj(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Very slender, tall build with long limbs
  human.j.lSh.scale.set(0.88, 1.08, 0.88);
  human.j.rSh.scale.set(0.88, 1.08, 0.88);
  human.j.lHip.scale.set(0.88, 1.12, 0.88);
  human.j.rHip.scale.set(0.88, 1.12, 0.88);

  attachFaceFeatures(hd, human, human.skinMat, { hasEarrings: 'left' });

  // 90s CENTER-PARTED CURTAIN BANGS: Parted in center, flipped cleanly to the sides (well above mustache)
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.126, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat, 0, 0.124, 0);
  addMesh(hg, new THREE.BoxGeometry(0.055, 0.052, 0.035), hairMat, -0.068, 0.115, 0.108, 0.05, 0.20, 0.22);
  addMesh(hg, new THREE.BoxGeometry(0.055, 0.052, 0.035), hairMat, 0.068, 0.115, 0.108, 0.05, -0.20, -0.22);
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Neat, thin, trimmed youthful mustache matching his IRL photo (clean, no droop)
  const mg = trackGrp(human, hd, 0, 0.050, 0.122);
  addMesh(mg, new THREE.BoxGeometry(0.064, 0.013, 0.010), hairMat, 0, 0, 0);
  addMesh(mg, new THREE.BoxGeometry(0.012, 0.009, 0.008), hairMat, -0.034, -0.002, 0);
  addMesh(mg, new THREE.BoxGeometry(0.012, 0.009, 0.008), hairMat, 0.034, -0.002, 0);

  // Portugal jersey V-neck collar & chest crest
  const cg = trackGrp(human, sp, 0, 0, 0);
  addMesh(cg, new THREE.BoxGeometry(0.09, 0.016, 0.012), metalGoldMat, 0, 0.43, 0.144);
  addMesh(cg, new THREE.BoxGeometry(0.06, 0.014, 0.012), darkMat, 0, 0.40, 0.145);
  attachChestDecal(sp, human, portugalCrestTex, 0.14, 0.14, 0.30);
}

/** 6. NIHAL — Gear 5 Hitter (High-Volume Pompadour / quiff with realistic curved shape & flow, full short beard, One Piece logo, smartwatch) */
export function applyNihal(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  attachFaceFeatures(hd, human, human.skinMat);

  // REALISTIC VOLUMINOUS QUIFF / POMPADOUR (Organic curved silhouette, zero boxy cap shape)
  const hg = trackGrp(human, hd, 0, 0, 0);

  // 1. Natural skull-following base dome
  addMesh(hg, new THREE.SphereGeometry(0.128, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.50), hairMat, 0, 0.118, -0.01);

  // 2. Main voluminous pompadour crest (curved ellipsoid flowing upward and back)
  const crest = addMesh(hg, new THREE.SphereGeometry(0.110, 16, 12), hairMat, 0, 0.182, 0.022, -0.14, 0, 0);
  crest.scale.set(1.12, 0.82, 1.32);

  // 3. Front quiff sweep (organic upward lift above forehead with rounded curve, no flat cap visor)
  const frontQuiff = addMesh(hg, new THREE.SphereGeometry(0.082, 14, 10), hairMat, 0, 0.186, 0.062, 0.20, 0, 0);
  frontQuiff.scale.set(1.18, 0.74, 1.05);

  // 4. Textured hair locks along crown (subtle rounded cylinders breaking up the crest into natural hair strands)
  const waveCoords: [number, number, number, number, number, number][] = [
    [-0.045, 0.218, 0.040, 0.15, 0.12, 0.15],
    [0.045, 0.218, 0.040, 0.15, -0.12, -0.15],
    [-0.035, 0.226, -0.010, -0.10, 0.08, 0.10],
    [0.035, 0.226, -0.010, -0.10, -0.08, -0.10],
    [0.0, 0.212, -0.060, -0.22, 0, 0],
  ];
  for (const [wx, wy, wz, rx, ry, rz] of waveCoords) {
    const lock = addMesh(hg, new THREE.CylinderGeometry(0.018, 0.026, 0.08, 8), hairMat, wx, wy, wz, rx, ry, rz);
    lock.scale.set(1.1, 0.6, 1.1);
  }

  // 5. Back occipital taper hugging the head down to neck
  addMesh(hg, new THREE.SphereGeometry(0.122, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat, 0, 0.095, -0.04);

  // 6. Smooth tapered side fades
  addMesh(hg, new THREE.CylinderGeometry(0.024, 0.032, 0.08, 8), hairMat, -0.118, 0.105, 0.01);
  addMesh(hg, new THREE.CylinderGeometry(0.024, 0.032, 0.08, 8), hairMat, 0.118, 0.105, 0.01);
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Full beard of small length like his IRL photo (connected sideburns, jawline, chin, and mustache)
  attachFullShortBeard(hd, human, hairMat, { mustacheW: 0.088, chinW: 0.056, jawThickness: 0.022 });

  // White One Piece chest logo print
  attachChestDecal(sp, human, onePieceTex, 0.28, 0.14, 0.30);

  // Black rectangular smartwatch on left wrist
  attachWatch(human.j.lEl, human, true, false);
}

/** 7. OM — The Mastermind (Dark rectangular glasses, dense curly mop, full connected short beard, sports watch) */
export function applyOm(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  attachFaceFeatures(hd, human, human.skinMat);

  // DENSE CURLY MOP: Multi-cluster bumpy curly texture
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.142, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat, 0, 0.124, 0.01);
  addMesh(hg, new THREE.BoxGeometry(0.17, 0.06, 0.16), hairMat, 0, 0.148, 0.015, 0.08);
  for (let a = 0; a < Math.PI * 2; a += 0.8) {
    const cx = Math.cos(a) * 0.09;
    const cz = Math.sin(a) * 0.08;
    addMesh(hg, new THREE.SphereGeometry(0.038, 6, 6), hairMat, cx, 0.160, cz);
  }
  attachBackHair(hd, human, hairMat, { length: 'medium', radius: 0.138 });

  // Dark-rimmed rectangular spectacles with clear lenses
  attachSpectacles(hd, human, darkMat, false);

  // Full beard of small length with sideburns, jawline, and goatee 100% connected
  attachFullShortBeard(hd, human, hairMat, { mustacheW: 0.088, chinW: 0.058, jawThickness: 0.022 });

  // Geometric chest graphic
  attachChestDecal(sp, human, omGraphicTex, 0.16, 0.16, 0.31);

  // Black sports watch on left wrist
  attachWatch(human.j.lEl, human, false, false);
}

/** 8. PRABHAKAR — Executive Anchor (Tall lean poise, mandarin collar, side-part comb-over, belt, smartwatch, NO facial hair) */
export function applyPrabhakar(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const pel = human.j.pelvis;
  const hairMat = human.hairMat || darkMat;

  // Tall lean executive build
  human.j.lSh.scale.set(0.90, 1.08, 0.90);
  human.j.rSh.scale.set(0.90, 1.08, 0.90);

  attachFaceFeatures(hd, human, human.skinMat);

  // SLEEK EXECUTIVE SIDE-PART COMB-OVER
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.126, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat, 0, 0.120, 0);
  addMesh(hg, new THREE.BoxGeometry(0.16, 0.038, 0.16), hairMat, 0.025, 0.138, 0.01, 0, 0, -0.12);
  addMesh(hg, new THREE.BoxGeometry(0.012, 0.025, 0.15), darkMat, -0.055, 0.138, 0.01);
  attachBackHair(hd, human, hairMat, { length: 'fade' });

  // Clean-shaven executive face - completely NO facial hair matching his IRL photo

  // Sage green mandarin band collar & button placket
  attachMandarinCollar(sp, human, 0x657d48);

  // Black leather belt with gold buckle
  attachBelt(pel, human, metalGoldMat);

  // Circular smartwatch on left wrist
  attachWatch(human.j.lEl, human, false, false);

  // Red thread/bracelet on right wrist
  const wg = trackGrp(human, human.j.rEl, 0, -0.21, 0);
  addMesh(wg, new THREE.TorusGeometry(0.040, 0.005, 6, 14), new THREE.MeshStandardMaterial({ color: 0xdc2626 }), 0, 0, 0, Math.PI / 2);
}

/** 9. PRADEEP — Classic Gentleman (Broad frame, thick horizontal mustache, comb-back, linen shirt, sports watch) */
export function applyPradeep(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const pel = human.j.pelvis;
  const hairMat = human.hairMat || darkMat;

  // Broad gentleman frame
  human.j.lSh.scale.set(1.18, 0.98, 1.18);
  human.j.rSh.scale.set(1.18, 0.98, 1.18);

  attachFaceFeatures(hd, human, human.skinMat);

  // CLASSIC GENTLEMAN COMB-BACK
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.126, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat, 0, 0.122, 0);
  addMesh(hg, new THREE.CylinderGeometry(0.13, 0.135, 0.065, 14), hairMat, 0, 0.136, -0.02, -0.15);
  addMesh(hg, new THREE.BoxGeometry(0.16, 0.038, 0.14), hairMat, 0, 0.138, 0.01);
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Thick, classic horizontal mustache (defining feature)
  attachMustache(hd, human, hairMat, 0.112, 0.035, 0.032);

  // Dress shirt folded collar & chest pocket
  attachPoloCollar(sp, human, 0xe2d9cc);
  const cg = trackGrp(human, sp, 0, 0, 0);
  addMesh(cg, new THREE.BoxGeometry(0.055, 0.055, 0.012), new THREE.MeshStandardMaterial({ color: 0xd8cbba }), 0.075, 0.32, 0.146);

  // Black sports watch on left wrist
  attachWatch(human.j.lEl, human, false, false);

  // Dark belt with silver buckle
  attachBelt(pel, human, metalSilverMat);
}

/** 10. PRASAD — Agile Wall (Balding crown, full connected short beard, yellow vertical stripes, thick golden wrist kara) */
export function applyPrasad(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  attachFaceFeatures(hd, human, human.skinMat, { smiling: true });

  // Receding / balding hair: high receding hairline & temples, short crop on crown, sides and back
  // (strictly behind z <= 0.06 on sides, completely away from the eyes at y=0.096, z=0.116)
  const hg = trackGrp(human, hd, 0, 0, 0);
  // Short thin top crop shifted back to leave receding forehead bare
  addMesh(hg, new THREE.SphereGeometry(0.123, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.36), hairMat, 0, 0.124, -0.02);
  addMesh(hg, new THREE.BoxGeometry(0.16, 0.022, 0.12), hairMat, 0, 0.136, -0.02);
  // Smooth horseshoe coverage down to neck level with neckline triangles
  attachBackHair(hd, human, hairMat, { length: 'fade' });

  // Full beard of small length cleanly wrapping jawline, chin, and mustache like IRL photo
  attachFullShortBeard(hd, human, hairMat, { mustacheW: 0.088, chinW: 0.058, jawThickness: 0.022 });

  // Thick golden kara (metallic bangle) on right wrist (defining accessory)
  attachKara(human.j.rEl, human, metalGoldMat);

  // Yellow & white vertical striped shirt decal & collar
  attachPoloCollar(sp, human, 0xfef08a);
  attachChestDecal(sp, human, prasadStripeTex, 0.32, 0.38, 0.22);
}

/** 11. RALPH — Palm Tree Finisher (Muscular stocky build, crew cut with slight top length, small tight beard, NO goatee) */
export function applyRalph(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Solid, muscular, stocky build
  human.j.lSh.scale.set(1.24, 0.98, 1.24);
  human.j.rSh.scale.set(1.24, 0.98, 1.24);
  human.j.lEl.scale.set(1.18, 1.0, 1.18);
  human.j.rEl.scale.set(1.18, 1.0, 1.18);

  attachFaceFeatures(hd, human, human.skinMat);

  // CREW CUT WITH VISIBLE LENGTH ON TOP (Full skull coverage, definite top length, sharp fade)
  const hg = trackGrp(human, hd, 0, 0, 0);
  // Full skull hair dome eliminating baldness
  addMesh(hg, new THREE.SphereGeometry(0.126, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.50), hairMat, 0, 0.116, 0);
  // Top crew cut block with slight height/length
  addMesh(hg, new THREE.BoxGeometry(0.162, 0.036, 0.155), hairMat, 0, 0.218, 0.005);
  // Crisp front hairline above forehead
  addMesh(hg, new THREE.BoxGeometry(0.140, 0.024, 0.028), hairMat, 0, 0.198, 0.082, 0.15, 0, 0);
  // Faded sides & back down to neck with neckline triangles
  addMesh(hg, new THREE.BoxGeometry(0.016, 0.085, 0.14), hairMat, -0.118, 0.125, -0.01);
  addMesh(hg, new THREE.BoxGeometry(0.016, 0.085, 0.14), hairMat, 0.118, 0.125, -0.01);
  attachBackHair(hd, human, hairMat, { length: 'fade' });

  // Small tight beard along jawline & mustache, NO GOATEE (clean chin)
  attachFullShortBeard(hd, human, hairMat, {
    mustacheW: 0.076,
    jawThickness: 0.014,
    hasGoatee: false,
    hasConnectors: false,
  });

  // White Palm Tree graphic box badge on chest
  attachChestDecal(sp, human, palmTreeTex, 0.24, 0.24, 0.28);

  // Dark crocs
  attachCrocs(human.j.lKnee, human, darkMat);
  attachCrocs(human.j.rKnee, human, darkMat);
}

/** 12. SAHIL — Racing Striker (Tall athletic build, high forehead, horizontal red & blue chest stripes, big smile) */
export function applySahil(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Tall athletic build with long legs
  human.j.lHip.scale.set(1.0, 1.14, 1.0);
  human.j.rHip.scale.set(1.0, 1.14, 1.0);

  attachFaceFeatures(hd, human, human.skinMat, { smiling: true });

  // High athletic forehead: hair pushed back along crown with upward spiky crop
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.BoxGeometry(0.15, 0.042, 0.13), hairMat, 0, 0.138, -0.025, -0.08);
  for (const [sx, sz] of [[-0.035, -0.01], [0.035, -0.01], [0, -0.03], [0, 0.01]]) {
    addMesh(hg, new THREE.ConeGeometry(0.025, 0.045, 5), hairMat, sx, 0.158, sz, 0.15, 0, sx * 1.5);
  }
  attachBackHair(hd, human, hairMat, { length: 'fade' });

  // Subtle neat mustache, clean chin
  attachMustache(hd, human, hairMat, 0.072, 0.016, 0.016);

  // Dual horizontal chest racing stripes (red & royal blue)
  const cg = trackGrp(human, sp, 0, 0, 0);
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb });
  addMesh(cg, new THREE.BoxGeometry(0.26, 0.026, 0.014), redMat, 0, 0.36, 0.146);
  addMesh(cg, new THREE.BoxGeometry(0.26, 0.026, 0.014), blueMat, 0, 0.32, 0.146);
}

/** 13. SHUBHAM — Speed Machine (Long layered hair almost covering eyes, clean-shaven sharp jaw, all-black athletic look) */
export function applyShubham(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Athletic runner frame
  human.j.lSh.scale.set(1.06, 1.02, 1.06);
  human.j.rSh.scale.set(1.06, 1.02, 1.06);

  attachFaceFeatures(hd, human, human.skinMat, { smiling: true });

  // LONG LAYERED HAIR ALMOST COVERING EYES
  const hg = trackGrp(human, hd, 0, 0, 0);

  // 1. Skull cap and full voluminous top
  addMesh(hg, new THREE.SphereGeometry(0.128, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat, 0, 0.118, -0.01);
  const crown = addMesh(hg, new THREE.SphereGeometry(0.115, 14, 10), hairMat, 0, 0.165, 0.01, 0.10, 0, 0);
  crown.scale.set(1.12, 0.75, 1.25);

  // 2. Long layered bangs cascading down forehead, ALMOST COVERING THE EYES (eyes are at y = 0.096, z = 0.116)
  // Left sweeping long strand (sweeps down across left eye to y ~ 0.092)
  const strandL1 = addMesh(hg, new THREE.BoxGeometry(0.038, 0.084, 0.016), hairMat, -0.046, 0.120, 0.125, 0.22, 0.08, 0.18);
  strandL1.scale.set(1.0, 1.0, 0.85);
  // Center-left front fringe (reaching right over eye level at y ~ 0.096)
  addMesh(hg, new THREE.BoxGeometry(0.034, 0.078, 0.016), hairMat, -0.018, 0.122, 0.128, 0.20, 0.04, 0.08);
  // Center-right front fringe falling over brow/eye (y ~ 0.094)
  addMesh(hg, new THREE.BoxGeometry(0.036, 0.080, 0.016), hairMat, 0.018, 0.120, 0.128, 0.20, -0.05, -0.06);
  // Right sweeping long strand (almost covering right eye at y ~ 0.092)
  const strandR2 = addMesh(hg, new THREE.BoxGeometry(0.040, 0.088, 0.016), hairMat, 0.052, 0.118, 0.124, 0.24, -0.10, -0.18);
  strandR2.scale.set(1.0, 1.0, 0.85);

  // 3. Long side locks sweeping down past ears framing the face
  addMesh(hg, new THREE.BoxGeometry(0.024, 0.120, 0.065), hairMat, -0.118, 0.080, 0.030, 0.12, 0, 0.10);
  addMesh(hg, new THREE.BoxGeometry(0.024, 0.120, 0.065), hairMat, 0.118, 0.080, 0.030, 0.12, 0, -0.10);
  // Lower side curtain tufts falling toward jawline
  addMesh(hg, new THREE.CylinderGeometry(0.014, 0.022, 0.10, 8), hairMat, -0.115, 0.035, 0.040, 0.15, 0, 0.12);
  addMesh(hg, new THREE.CylinderGeometry(0.014, 0.022, 0.10, 8), hairMat, 0.115, 0.035, 0.040, 0.15, 0, -0.12);

  // 4. Flowing back hair covering nape of neck
  addMesh(hg, new THREE.BoxGeometry(0.185, 0.130, 0.065), hairMat, 0, 0.072, -0.095, -0.12, 0, 0);
  addMesh(hg, new THREE.CylinderGeometry(0.035, 0.055, 0.12, 8), hairMat, 0, 0.018, -0.090, -0.18, 0, 0);
  attachBackHair(hd, human, hairMat, { length: 'long' });

  // Clean-shaven sharp athletic jawline (NO facial hair!)
  const cg = trackGrp(human, sp, 0, 0, 0);
  addMesh(cg, new THREE.TorusGeometry(0.082, 0.012, 6, 16), darkMat, 0, 0.44, 0, Math.PI / 2);

  // Athletic running shoes with white soles
  const lShoe = trackGrp(human, human.j.lKnee, 0, -0.46, 0.04);
  addMesh(lShoe, new THREE.BoxGeometry(0.095, 0.022, 0.225), whiteTrimMat, 0, -0.02, 0);
  const rShoe = trackGrp(human, human.j.rKnee, 0, -0.46, 0.04);
  addMesh(rShoe, new THREE.BoxGeometry(0.095, 0.022, 0.225), whiteTrimMat, 0, -0.02, 0);
}

/** 14. SWEENAL — Lionheart Anchor (Stocky broad frame, horizontal maroon striped polo, wavy hair, goatee) */
export function applySweenal(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Stocky, broad chest and waist
  human.j.lSh.scale.set(1.28, 0.96, 1.28);
  human.j.rSh.scale.set(1.28, 0.96, 1.28);
  human.j.lHip.scale.set(1.26, 0.94, 1.26);
  human.j.rHip.scale.set(1.26, 0.94, 1.26);

  attachFaceFeatures(hd, human, human.skinMat);

  // Wavy dark hair with natural volume
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.134, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), hairMat, 0, 0.124, 0);
  addMesh(hg, new THREE.BoxGeometry(0.165, 0.052, 0.155), hairMat, 0, 0.144, 0.015, 0.06);
  attachBackHair(hd, human, hairMat, { length: 'medium', radius: 0.132 });

  // Trimmed mustache & goatee chin stubble
  attachMustache(hd, human, hairMat, 0.084, 0.024, 0.024);
  attachBeard(hd, human, hairMat, true, false);

  // Horizontal maroon & white striped polo with white collar
  attachPoloCollar(sp, human, whiteTrimMat);
  attachChestDecal(sp, human, sweenalStripeTex, 0.32, 0.38, 0.22);
}

/** 15. SWEETEN — Kurta Magician (Cream kurta, signature silver fringe streak, moderately stocky build, neat chinstrap beard, backpack strap, gold earring) */
export function applySweeten(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Moderately stockier frame (noticeably fatter than athletic players, but less heavy than Darren and Maverick)
  human.j.lSh.scale.set(1.12, 1.0, 1.12);
  human.j.rSh.scale.set(1.12, 1.0, 1.12);
  human.j.lHip.scale.set(1.10, 1.0, 1.10);
  human.j.rHip.scale.set(1.10, 1.0, 1.10);

  // Soft kurta torso volume (moderate belly, softer than Darren's heavy power belly)
  const kg = trackGrp(human, sp, 0, 0.15, 0.03);
  const belly = addMesh(kg, new THREE.SphereGeometry(0.160, 12, 10), human.shirtMat);
  belly.scale.set(1.08, 0.92, 1.08);

  attachFaceFeatures(hd, human, human.skinMat, { smiling: true, hasEarrings: 'left' });

  // Dark hair with SIGNATURE HIGH-CONTRAST SILVER-WHITE STREAK
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.128, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat, 0, 0.122, 0);
  addMesh(hg, new THREE.BoxGeometry(0.16, 0.048, 0.15), hairMat, 0, 0.140, 0.01);
  addMesh(hg, new THREE.BoxGeometry(0.08, 0.045, 0.06), hairMat, 0.03, 0.122, 0.09, 0, 0, -0.15);
  // SIGNATURE SILVER-WHITE STREAK: High contrast on front-left parting!
  const streakMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  addMesh(hg, new THREE.BoxGeometry(0.052, 0.068, 0.042), streakMat, -0.048, 0.122, 0.114, 0.1, 0, 0.24);
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Full connected neat chinstrap beard & mustache (connecting along jaw and chin)
  attachFullShortBeard(hd, human, hairMat, { mustacheW: 0.082, chinW: 0.052, jawThickness: 0.018 });

  // Cream traditional Kurta mandarin collar & button placket
  attachMandarinCollar(sp, human, 0xf5ede0);

  // Grey backpack strap slung diagonally across chest from right shoulder
  const cg = trackGrp(human, sp, 0, 0, 0);
  addMesh(cg, new THREE.BoxGeometry(0.046, 0.46, 0.016), slateStrapMat, 0.02, 0.24, 0.144, 0, 0, 0.30);
}

/** 16. TRAVIS — Precision Sniper (Towering height, rectangular glasses, heavy forward fringe, goatee) */
export function applyTravis(human: Human) {
  const hd = human.j.head;
  const sp = human.j.spine;
  const hairMat = human.hairMat || darkMat;

  // Towering frame with long limbs
  human.j.lHip.scale.set(0.96, 1.20, 0.96);
  human.j.rHip.scale.set(0.96, 1.20, 0.96);
  human.j.lSh.scale.set(0.98, 1.14, 0.98);
  human.j.rSh.scale.set(0.98, 1.14, 0.98);

  attachFaceFeatures(hd, human, human.skinMat);

  // Thick dark hair with heavy forward-swept bangs covering upper forehead
  const hg = trackGrp(human, hd, 0, 0, 0);
  addMesh(hg, new THREE.SphereGeometry(0.126, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat, 0, 0.122, 0);
  addMesh(hg, new THREE.BoxGeometry(0.165, 0.052, 0.155), hairMat, 0, 0.144, 0.02, 0.1);
  addMesh(hg, new THREE.BoxGeometry(0.12, 0.052, 0.065), hairMat, 0, 0.118, 0.098, 0.18);
  attachBackHair(hd, human, hairMat, { length: 'medium' });

  // Modern silver/clear rectangular spectacles with clear lenses
  attachSpectacles(hd, human, metalSilverMat, false);

  // Short trimmed goatee & mustache
  attachMustache(hd, human, hairMat, 0.084, 0.024, 0.024);
  attachBeard(hd, human, hairMat, true, false);

  // Light grey polo shirt collar
  attachPoloCollar(sp, human, 0xcbd5e1);
}

// =========================================================================
// MAIN ENTRY POINT: CALLED BY NAME, OBJECT, OR ID
// =========================================================================

const ID_TO_NAME: Record<number, string> = {
  1: 'Amrit',
  2: 'Darren',
  3: 'Maverick',
  4: 'Melroy',
  5: 'Neeraj',
  6: 'Nihal',
  7: 'Om',
  8: 'Prabhakar',
  9: 'Pradeep',
  10: 'Prasad',
  11: 'Ralph',
  12: 'Sahil',
  13: 'Shubham',
  14: 'Sweenal',
  15: 'Sweeten',
  16: 'Travis',
};

export function applyPlayerAccessories(
  human: Human,
  player: Player | string | number
): void {
  // 1. Clean up any previous dynamic accessories
  if ((human as any)._customAccessories) {
    for (const g of (human as any)._customAccessories) {
      if (g.parent) g.parent.remove(g);
    }
  }
  (human as any)._customAccessories = [];

  // Reset joint scales
  if (human.j.lSh) human.j.lSh.scale.set(1, 1, 1);
  if (human.j.rSh) human.j.rSh.scale.set(1, 1, 1);
  if (human.j.lEl) human.j.lEl.scale.set(1, 1, 1);
  if (human.j.rEl) human.j.rEl.scale.set(1, 1, 1);
  if (human.j.lHip) human.j.lHip.scale.set(1, 1, 1);
  if (human.j.rHip) human.j.rHip.scale.set(1, 1, 1);
  if (human.j.lKnee) human.j.lKnee.scale.set(1, 1, 1);
  if (human.j.rKnee) human.j.rKnee.scale.set(1, 1, 1);

  // Hide generic hair cap — each player has their own custom sculpted hairstyle or bald head
  if (human.hairMesh) human.hairMesh.visible = false;

  // Resolve player name
  let name = '';
  if (typeof player === 'string') {
    name = player;
  } else if (typeof player === 'object' && player && player.name) {
    name = player.name;
  } else if (typeof player === 'number') {
    name = ID_TO_NAME[player] || '';
  }

  // Dispatch cleanly by name
  switch (name) {
    case 'Amrit':
      applyAmrit(human);
      break;
    case 'Darren':
      applyDarren(human);
      break;
    case 'Maverick':
      applyMaverick(human);
      break;
    case 'Melroy':
      applyMelroy(human);
      break;
    case 'Neeraj':
      applyNeeraj(human);
      break;
    case 'Nihal':
      applyNihal(human);
      break;
    case 'Om':
      applyOm(human);
      break;
    case 'Prabhakar':
      applyPrabhakar(human);
      break;
    case 'Pradeep':
      applyPradeep(human);
      break;
    case 'Prasad':
      applyPrasad(human);
      break;
    case 'Ralph':
      applyRalph(human);
      break;
    case 'Sahil':
      applySahil(human);
      break;
    case 'Shubham':
      applyShubham(human);
      break;
    case 'Sweenal':
      applySweenal(human);
      break;
    case 'Sweeten':
      applySweeten(human);
      break;
    case 'Travis':
      applyTravis(human);
      break;
    default:
      break;
  }
}
