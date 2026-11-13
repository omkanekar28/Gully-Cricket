import * as THREE from 'three';
import { drawBadgeRoundRect } from '../textures';

export interface VehicleCollision {
  hit: boolean;
  carName: string;
}

// =========================================================================
// HIGH-RESOLUTION PROCEDURAL TEXTURES (Photorealistic Canvas Synthesis)
// =========================================================================

/**
 * 1. OFFICIAL FORD BLUE OVAL LOGO (1024x512 High-Definition)
 * Renders the authentic Ford Blue Oval badge:
 * - Multi-stop beveled chrome metallic rim
 * - Deep Ford Royal Cobalt Blue gradient background
 * - Concentric inner white highlight oval
 * - Iconic Spencerian cursive "Ford" script with 3D drop shadow
 * - Bold sub-model badge "ENDEAVOUR"
 */
function createFordLogoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 512);
  ctx.save();
  ctx.translate(512, 256);

  // 1. Outer chrome beveled rim
  ctx.beginPath();
  ctx.ellipse(0, 0, 492, 240, 0, 0, Math.PI * 2);
  const chromeGrad = ctx.createLinearGradient(-492, -240, 492, 240);
  chromeGrad.addColorStop(0.0, '#ffffff');
  chromeGrad.addColorStop(0.18, '#94a3b8');
  chromeGrad.addColorStop(0.5, '#f8fafc');
  chromeGrad.addColorStop(0.82, '#64748b');
  chromeGrad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = chromeGrad;
  ctx.fill();

  // 2. Dark chrome shadow groove
  ctx.beginPath();
  ctx.ellipse(0, 0, 468, 220, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // 3. Inner chrome highlight ring
  ctx.beginPath();
  ctx.ellipse(0, 0, 452, 204, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  // 4. Deep Ford Royal Blue gradient background
  ctx.beginPath();
  ctx.ellipse(0, 0, 440, 192, 0, 0, Math.PI * 2);
  const blueGrad = ctx.createRadialGradient(-60, -50, 40, 0, 0, 440);
  blueGrad.addColorStop(0.0, '#2563eb');
  blueGrad.addColorStop(0.35, '#1d4ed8');
  blueGrad.addColorStop(0.75, '#002677');
  blueGrad.addColorStop(1.0, '#00133d');
  ctx.fillStyle = blueGrad;
  ctx.fill();

  // 5. Inner white pinstripe oval
  ctx.beginPath();
  ctx.ellipse(0, 0, 396, 152, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 8;
  ctx.stroke();

  // 6. Iconic cursive "Ford" emblem script
  ctx.shadowColor = 'rgba(0, 8, 30, 0.95)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 210px "Brush Script MT", "Segoe Script", "Lucida Calligraphy", "Dancing Script", cursive, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ford', -18, 14);

  // 7. Bold sub-model badge "ENDEAVOUR"
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.font = '900 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  (ctx as any).letterSpacing = '18px';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.95)';
  ctx.fillText('ENDEAVOUR', 0, 138);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 2. ENDEAVOUR BUMPER / TAILGATE PLATE BADGE
 */
function createEndeavourPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);

  // Outer plate with metallic silver border
  drawBadgeRoundRect(ctx, 4, 4, 504, 120, 12);
  const borderGrad = ctx.createLinearGradient(0, 0, 512, 128);
  borderGrad.addColorStop(0, '#ffffff');
  borderGrad.addColorStop(0.5, '#64748b');
  borderGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = borderGrad;
  ctx.fill();

  // Inner black background
  drawBadgeRoundRect(ctx, 10, 10, 492, 108, 8);
  ctx.fillStyle = '#090d16';
  ctx.fill();

  // Mini Ford blue oval badge on left
  ctx.save();
  ctx.translate(64, 64);
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1d4ed8';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 22px cursive, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ford', 0, 2);
  ctx.restore();

  // Embossed bold "ENDEAVOUR" chrome typography
  ctx.font = '900 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  (ctx as any).letterSpacing = '14px';
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ENDEAVOUR', 300, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 3. ENDEAVOUR FRONT FENDER AIR VENT BADGE
 */
function createEndeavourFenderBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 128);

  // Chrome vent housing
  drawBadgeRoundRect(ctx, 4, 4, 248, 120, 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  // Dark vent insert
  drawBadgeRoundRect(ctx, 12, 12, 232, 104, 10);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // Horizontal gills
  for (let y = 28; y <= 72; y += 14) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(24, y, 208, 6);
  }

  // Red/Chrome "ENDEAVOUR 3.2 4WD"
  ctx.font = '900 20px sans-serif';
  (ctx as any).letterSpacing = '4px';
  ctx.fillStyle = '#ef4444';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ENDEAVOUR', 128, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 4. ICONIC CHROME SUZUKI "S" EMBLEM (512x512 High-Definition)
 * Renders the authentic geometric Suzuki "S" emblem:
 * - Sharp 45° chamfered upper and lower bars
 * - Bold central diagonal cross-blade
 * - Beveled metallic chrome specular reflections
 * - NEXA dark carbon honeycomb backing plate
 * - High-contrast "SUZUKI BALENO" bold typography
 */
function createSuzukiLogoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);
  ctx.save();
  ctx.translate(256, 256);

  // 1. Rounded square backing plate with dark carbon gradient
  drawBadgeRoundRect(ctx, -240, -240, 480, 480, 56);
  const bgGrad = ctx.createLinearGradient(-240, -240, 240, 240);
  bgGrad.addColorStop(0, '#090d16');
  bgGrad.addColorStop(0.5, '#1e293b');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // 2. High-contrast chrome bevel perimeter ring
  drawBadgeRoundRect(ctx, -230, -230, 460, 460, 48);
  const ringGrad = ctx.createLinearGradient(-230, -230, 230, 230);
  ringGrad.addColorStop(0, '#ffffff');
  ringGrad.addColorStop(0.3, '#94a3b8');
  ringGrad.addColorStop(0.7, '#f8fafc');
  ringGrad.addColorStop(1, '#475569');
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 8;
  ctx.stroke();

  // 3. Subtle red sporty accent ring
  drawBadgeRoundRect(ctx, -218, -218, 436, 436, 40);
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Iconic Suzuki "S" mark with chrome gradient & 3D shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 6;

  const sGrad = ctx.createLinearGradient(-180, -200, 180, 200);
  sGrad.addColorStop(0.0, '#ffffff');
  sGrad.addColorStop(0.2, '#e2e8f0');
  sGrad.addColorStop(0.45, '#94a3b8');
  sGrad.addColorStop(0.7, '#f8fafc');
  sGrad.addColorStop(1.0, '#64748b');
  ctx.fillStyle = sGrad;

  // Top chevron slash of the "S":
  ctx.beginPath();
  ctx.moveTo(125, -175);
  ctx.lineTo(-45, -175);
  ctx.lineTo(-125, -85);
  ctx.lineTo(-15, -85);
  ctx.lineTo(25, -130);
  ctx.lineTo(88, -130);
  ctx.closePath();
  ctx.fill();

  // Center diagonal blade of the "S":
  ctx.beginPath();
  ctx.moveTo(-125, -85);
  ctx.lineTo(125, 85);
  ctx.lineTo(45, 85);
  ctx.lineTo(-75, -45);
  ctx.closePath();
  ctx.fill();

  // Bottom chevron slash of the "S":
  ctx.beginPath();
  ctx.moveTo(-125, 175);
  ctx.lineTo(45, 175);
  ctx.lineTo(125, 85);
  ctx.lineTo(15, 85);
  ctx.lineTo(-25, 130);
  ctx.lineTo(-88, 130);
  ctx.closePath();
  ctx.fill();

  // Highlight chamfer lines
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(125, -175);
  ctx.lineTo(-45, -175);
  ctx.lineTo(-125, -85);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-125, 175);
  ctx.lineTo(45, 175);
  ctx.lineTo(125, 85);
  ctx.stroke();

  // High-contrast "SUZUKI" bold typography below the "S"
  ctx.font = '900 46px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  (ctx as any).letterSpacing = '14px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SUZUKI', 6, 176);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 5. BALENO FRONT BUMPER / TAILGATE LICENSE PLATE
 */
function createBalenoPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);

  // Outer plate with chrome border
  drawBadgeRoundRect(ctx, 4, 4, 504, 120, 12);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  // Inner white/cream plate background
  drawBadgeRoundRect(ctx, 10, 10, 492, 108, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // NEXA blue left accent strip
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(10, 10, 24, 108);

  // Mini Suzuki "S" on the left
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S', 64, 64);

  // Bold "BALENO" modern typography
  ctx.font = '900 52px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  (ctx as any).letterSpacing = '16px';
  ctx.fillStyle = '#090d16';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BALENO', 285, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 6. RADIATOR HONEYCOMB GRILLE TEXTURE
 */
function createHoneycombTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;

  const hexSize = 14;
  for (let y = -hexSize; y < 128 + hexSize; y += hexSize * 1.5) {
    for (let x = -hexSize; x < 128 + hexSize; x += hexSize * Math.sqrt(3)) {
      const cx = x + ((Math.floor(y / (hexSize * 1.5)) % 2) * (hexSize * Math.sqrt(3)) / 2);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const hx = cx + hexSize * 0.55 * Math.cos(angle);
        const hy = y + hexSize * 0.55 * Math.sin(angle);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fillStyle = '#020617';
      ctx.fill();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  return tex;
}

// =========================================================================
// 3D CAR MESH BUILDERS
// =========================================================================

let vehiclesGroup: THREE.Group;
let hazardLightMat: THREE.MeshStandardMaterial;
let vehiclesVisible = true;

function buildVehicles(): THREE.Group {
  vehiclesGroup = new THREE.Group();
  vehiclesGroup.position.set(0, 0, 0);
  vehiclesGroup.visible = true;

  // Global flashing amber hazard light material
  hazardLightMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.25,
  });

  // Shared automotive materials
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x070b14,
    roughness: 0.06,
    metalness: 0.88,
    transparent: true,
    opacity: 0.94,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.12,
    metalness: 0.95,
  });

  const satinSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.32,
    metalness: 0.78,
  });

  const blackTrim = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.85,
  });

  const glossBlack = new THREE.MeshStandardMaterial({
    color: 0x05070d,
    roughness: 0.18,
    metalness: 0.55,
  });

  const wheelRubber = new THREE.MeshStandardMaterial({
    color: 0x181e28,
    roughness: 0.94,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x991b1b,
    emissiveIntensity: 0.8,
    roughness: 0.15,
  });

  // Generate high-resolution procedural textures
  const fordLogoTex = createFordLogoTexture();
  const endeavourPlateTex = createEndeavourPlateTexture();
  const endeavourFenderTex = createEndeavourFenderBadgeTexture();
  const suzukiLogoTex = createSuzukiLogoTexture();
  const balenoPlateTex = createBalenoPlateTexture();
  const honeycombTex = createHoneycombTexture();

  // Multi-material badge helper for box geometry (Face 4 = +Z front face)
  function makeBadgeMesh(w: number, h: number, d: number, tex: THREE.CanvasTexture) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const badgeFaceMat = new THREE.MeshBasicMaterial({ map: tex });
    const mats = [chromeMat, chromeMat, chromeMat, chromeMat, badgeFaceMat, chromeMat];
    return new THREE.Mesh(geo, mats);
  }

  // =========================================================================
  // 1. FORD ENDEAVOUR 3.2 4x4 — DEEP METALLIC CRIMSON RED
  //    Boxy, tall 7-seater premium SUV, 3 rows of seating
  //    Overall: ~5.0m L x 2.15m W x 2.1m H, ground clearance ~0.22m
  //    Positioned at x = -2.5, z = -16.8
  // =========================================================================
  const fordGroup = new THREE.Group();
  fordGroup.position.set(-2.5, 0, -16.8);
  fordGroup.rotation.y = -0.24;

  const fordPaint = new THREE.MeshStandardMaterial({
    color: 0x7d1414, // Deep metallic crimson red
    roughness: 0.20,
    metalness: 0.68,
  });

  const fordDrlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xdbeafe,
    emissiveIntensity: 1.8,
    roughness: 0.05,
  });

  const biLedLensMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xbae6fd,
    emissiveIntensity: 1.6,
    roughness: 0.05,
  });

  // ---- A. UNDERBODY FRAME & SKID GUARD ----
  // Ground clearance ~0.22m: chassis bottom at y=0, top at y=0.22
  const fChassis = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.22, 4.90), blackTrim);
  fChassis.position.set(0, 0.11, 0);
  fordGroup.add(fChassis);

  // ---- B. MAIN LOWER BODY (tall, wide, boxy) ----
  // Lower body block from y=0.22 to y=1.10 — height 0.88m
  const fLowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.88, 4.90), fordPaint);
  fLowerBody.position.set(0, 0.66, 0);
  fLowerBody.castShadow = true;
  fordGroup.add(fLowerBody);

  // ---- C. WHEEL ARCH FLARES (bold muscular shoulders) ----
  for (const ax of [-1.08, 1.08]) {
    for (const az of [-1.60, 1.50]) {
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 0.10, 18, 1, false, 0, Math.PI),
        fordPaint
      );
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = ax > 0 ? Math.PI : 0;
      arch.position.set(ax, 0.52, az);
      fordGroup.add(arch);
    }
  }

  // ---- D. WIDE, FLAT HOOD with mild crease lines ----
  // Hood sits at y=1.12 (top of lower body), extends forward
  const fHood = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.12, 1.75), fordPaint);
  fHood.position.set(0, 1.14, 1.60);
  fHood.rotation.x = -0.04; // very mild slope
  fHood.castShadow = true;
  fordGroup.add(fHood);

  // Longitudinal hood crease lines (subtle)
  for (const bx of [-0.55, 0.55]) {
    const crease = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 1.60), fordPaint);
    crease.position.set(bx, 1.21, 1.60);
    crease.rotation.x = -0.04;
    fordGroup.add(crease);
  }

  // ---- E. TALL UPRIGHT CABIN — 3-ROW SEATING (very boxy, square profile) ----
  // Cabin: 2.00m W x 1.10m H x 3.30m L — representing 3 full rows
  const fCabin = new THREE.Mesh(new THREE.BoxGeometry(2.00, 1.10, 3.30), fordPaint);
  fCabin.position.set(0, 1.65, -0.30);
  fCabin.castShadow = true;
  fordGroup.add(fCabin);

  // Cabin roof is flat/near-flat (upright boxy SUV style)
  const fRoof = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.08, 3.30), fordPaint);
  fRoof.position.set(0, 2.21, -0.30);
  fordGroup.add(fRoof);

  // ---- FRONT WINDSHIELD (upright, tall) ----
  const fWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.90, 1.00), glassMat);
  fWindshield.rotation.x = -0.28; // only slightly raked
  fWindshield.position.set(0, 1.72, 1.52);
  fordGroup.add(fWindshield);

  // ---- REAR WINDSHIELD ----
  const fRearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.80, 0.90), glassMat);
  fRearGlass.rotation.x = 0.20;
  fRearGlass.rotation.y = Math.PI;
  fRearGlass.position.set(0, 1.68, -1.96);
  fordGroup.add(fRearGlass);

  // ---- 3 ROWS OF SIDE WINDOWS (each side) ----
  // Row window positions along z-axis: front, mid, rear
  const windowRowZ = [0.80, -0.18, -1.08]; // front, middle (3rd), rear
  const windowRowW = [0.90, 0.80, 0.80]; // widths
  for (const sx of [-1.01, 1.01]) {
    for (let r = 0; r < 3; r++) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(windowRowW[r], 0.72),
        glassMat
      );
      win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      win.position.set(sx, 1.72, windowRowZ[r]);
      fordGroup.add(win);
    }

    // Chrome window beltline spanning all 3 rows
    const chromeBelt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.028, 3.20), chromeMat);
    chromeBelt.position.set(sx + (sx > 0 ? 0.01 : -0.01), 1.24, -0.28);
    fordGroup.add(chromeBelt);

    // Chrome door handles — 3 doors (front, mid, rear)
    for (const hz of [0.78, -0.18, -1.08]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.18), chromeMat);
      handle.position.set(sx + (sx > 0 ? 0.03 : -0.03), 1.08, hz);
      fordGroup.add(handle);
    }
  }

  // ---- F. SIGNATURE 3-BAR CHROME HORIZONTAL GRILLE (DEFINING ENDEAVOUR FEATURE) ----
  // Chrome outer grille frame — wide, tall, prominent
  const fGrilleFrame = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.68, 0.16), chromeMat);
  fGrilleFrame.position.set(0, 0.96, 2.46);
  fordGroup.add(fGrilleFrame);

  // Dark grille backing mesh
  const fGrilleBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.90, 0.60, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x050a12, roughness: 0.9 })
  );
  fGrilleBack.position.set(0, 0.96, 2.49);
  fordGroup.add(fGrilleBack);

  // 3 THICK HORIZONTAL CHROME BARS — the hallmark Endeavour 3-bar grille
  // Each bar spans nearly the full width (1.86m), is 0.10m tall, and protrudes 0.07m
  const grilleSlatY = [0.80, 0.96, 1.12]; // bottom, mid, top bars
  for (const sy of grilleSlatY) {
    const slatBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.10, 0.09), chromeMat);
    slatBar.position.set(0, sy, 2.54);
    fordGroup.add(slatBar);
  }

  // ---- G. FORD BLUE OVAL LOGO — BIG, 0.9m x 0.45m, centered on grille ----
  const fordLogoBadge = makeBadgeMesh(0.90, 0.45, 0.07, fordLogoTex);
  fordLogoBadge.position.set(0, 0.96, 2.60);
  fordGroup.add(fordLogoBadge);

  // ---- H. FRONT BUMPER with satin-silver skid plate ----
  const fFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.52, 0.38), fordPaint);
  fFrontBumper.position.set(0, 0.46, 2.42);
  fordGroup.add(fFrontBumper);

  // Satin-silver skid plate chin
  const fSkidPlate = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.34, 0.24), satinSilverMat);
  fSkidPlate.position.set(0, 0.36, 2.54);
  fordGroup.add(fSkidPlate);

  for (const sx of [-0.42, 0, 0.42]) {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.07), satinSilverMat);
    strake.position.set(sx, 0.36, 2.65);
    fordGroup.add(strake);
  }

  // "ENDEAVOUR" bumper plate badge
  const fPlateBadge = makeBadgeMesh(0.72, 0.18, 0.04, endeavourPlateTex);
  fPlateBadge.position.set(0, 0.60, 2.60);
  fordGroup.add(fPlateBadge);

  // ---- I. HEADLIGHTS — Boomerang/C-shaped LED DRLs wrapping front corners ----
  for (const hx of [-0.94, 0.94]) {
    const side = hx > 0 ? 1 : -1;

    // Dark smoked chrome housing — wide and tall
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.20), blackTrim);
    hlHousing.position.set(hx, 1.02, 2.44);
    hlHousing.rotation.y = side * -0.16;
    fordGroup.add(hlHousing);

    // C-shaped / boomerang LED DRL — 3 segments forming the C
    // Top horizontal arm
    const drlTop = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.045, 0.045), fordDrlMat);
    drlTop.position.set(hx + side * 0.03, 1.17, 2.52);
    drlTop.rotation.y = side * -0.16;
    fordGroup.add(drlTop);

    // Vertical connecting bar (outer edge)
    const drlVert = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.045), fordDrlMat);
    drlVert.position.set(hx + side * 0.24, 1.02, 2.52);
    drlVert.rotation.y = side * -0.16;
    fordGroup.add(drlVert);

    // Bottom horizontal arm
    const drlBot = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.045, 0.045), fordDrlMat);
    drlBot.position.set(hx + side * 0.03, 0.87, 2.52);
    drlBot.rotation.y = side * -0.16;
    fordGroup.add(drlBot);

    // Corner wrap (wrapping around the front corner)
    const drlCorner = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.14), fordDrlMat);
    drlCorner.position.set(hx + side * 0.26, 1.02, 2.46);
    drlCorner.rotation.y = side * -0.16;
    fordGroup.add(drlCorner);

    // Dual Bi-LED Projector Lenses (inside the C-shape)
    const projLow = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 16), biLedLensMat);
    projLow.rotation.x = Math.PI / 2;
    projLow.position.set(hx - side * 0.05, 0.98, 2.51);
    fordGroup.add(projLow);

    const projHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.055, 16), biLedLensMat);
    projHigh.rotation.x = Math.PI / 2;
    projHigh.position.set(hx + side * 0.09, 1.08, 2.51);
    fordGroup.add(projHigh);

    // Amber hazard blinker eyebrow (above DRL top arm)
    const fHaz = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.055), hazardLightMat);
    fHaz.position.set(hx, 1.21, 2.51);
    fHaz.rotation.y = side * -0.16;
    fordGroup.add(fHaz);

    // Fog lamp bezels in bumper
    const fogBezel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.09), satinSilverMat);
    fogBezel.position.set(hx * 0.80, 0.42, 2.56);
    fordGroup.add(fogBezel);

    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 12), biLedLensMat);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(hx * 0.80, 0.42, 2.60);
    fordGroup.add(fogLens);
  }

  // ---- J. FENDER AIR VENT BADGES ----
  for (const vx of [-1.08, 1.08]) {
    const ventBadge = makeBadgeMesh(0.04, 0.14, 0.28, endeavourFenderTex);
    ventBadge.rotation.y = vx > 0 ? Math.PI / 2 : -Math.PI / 2;
    ventBadge.position.set(vx + (vx > 0 ? 0.01 : -0.01), 1.08, 1.10);
    fordGroup.add(ventBadge);
  }

  // ---- K. CHROME ORVM SIDE MIRRORS (chrome caps, large) ----
  for (const mx of [-1.18, 1.18]) {
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.09), blackTrim);
    mirrorStem.position.set(mx * 0.90, 1.44, 1.10);
    fordGroup.add(mirrorStem);

    // Chrome mirror cap
    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.18), chromeMat);
    mirrorCap.position.set(mx, 1.45, 1.10);
    fordGroup.add(mirrorCap);

    const mirrorBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.028, 0.045), hazardLightMat);
    mirrorBlinker.position.set(mx, 1.44, 1.18);
    fordGroup.add(mirrorBlinker);
  }

  // ---- L. HEAVY-DUTY RUNNING BOARDS / SIDE STEPS ----
  for (const sx of [-1.18, 1.18]) {
    const stepBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 2.90), blackTrim);
    stepBar.position.set(sx, 0.30, 0);
    fordGroup.add(stepBar);

    const stepAlu = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 2.68), satinSilverMat);
    stepAlu.position.set(sx, 0.345, 0);
    fordGroup.add(stepAlu);

    // Ribbed tread grips
    for (let tz = -1.20; tz <= 1.20; tz += 0.26) {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.09), blackTrim);
      grip.position.set(sx, 0.360, tz);
      fordGroup.add(grip);
    }
  }

  // ---- M. ROOF RAILS & SHARK-FIN ANTENNA ----
  for (const rx of [-0.88, 0.88]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 3.10, 10), satinSilverMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 2.26, -0.30);
    fordGroup.add(rail);

    for (const rz of [-1.40, -0.30, 0.95]) {
      const stanchion = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.13), blackTrim);
      stanchion.position.set(rx, 2.20, rz);
      fordGroup.add(stanchion);
    }
  }

  const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 4), fordPaint);
  sharkFin.position.set(0, 2.26, -1.40);
  sharkFin.rotation.y = Math.PI / 4;
  fordGroup.add(sharkFin);

  // ---- N. 18-INCH 6-SPOKE DIAMOND-CUT ALLOY WHEELS ----
  for (const wx of [-1.09, 1.09]) {
    for (const wz of [-1.60, 1.50]) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, 0.50, wz);
      wheelGroup.rotation.z = Math.PI / 2;

      // All-terrain tire (taller)
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 24), wheelRubber);
      wheelGroup.add(tire);

      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.30, 16), satinSilverMat);
      wheelGroup.add(rotor);

      const caliper = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.15, 0.32),
        new THREE.MeshStandardMaterial({ color: 0xdc2626 })
      );
      caliper.position.set(0.20, 0, 0);
      wheelGroup.add(caliper);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.33, 16), chromeMat);
      wheelGroup.add(rim);

      // 6 twin spokes (diamond-cut)
      for (let s = 0; s < 6; s++) {
        const spokeAngle = (s * Math.PI) / 3;
        const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.34), chromeMat);
        spoke1.position.set(0.13 * Math.cos(spokeAngle - 0.1), 0.13 * Math.sin(spokeAngle - 0.1), 0);
        spoke1.rotation.z = spokeAngle;
        wheelGroup.add(spoke1);

        const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.34), chromeMat);
        spoke2.position.set(0.13 * Math.cos(spokeAngle + 0.1), 0.13 * Math.sin(spokeAngle + 0.1), 0);
        spoke2.rotation.z = spokeAngle;
        wheelGroup.add(spoke2);
      }

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.35, 12),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })
      );
      wheelGroup.add(hub);

      fordGroup.add(wheelGroup);
    }
  }

  // ---- O. REAR TAILGATE — C-shaped taillights, full-width chrome trim ----
  // Full-width chrome trim bar across tailgate
  const fTailgateChrome = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.10, 0.06), chromeMat);
  fTailgateChrome.position.set(0, 1.10, -2.46);
  fordGroup.add(fTailgateChrome);

  // "ENDEAVOUR" applique badge centered on tailgate chrome bar
  const fTailgateBadge = makeBadgeMesh(1.60, 0.12, 0.05, endeavourPlateTex);
  fTailgateBadge.rotation.y = Math.PI;
  fTailgateBadge.position.set(0, 1.10, -2.49);
  fordGroup.add(fTailgateBadge);

  // C-shaped taillights (rear)
  for (const tx of [-0.90, 0.90]) {
    const side = tx > 0 ? 1 : -1;

    // Taillight housing
    const tlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.09), blackTrim);
    tlHousing.position.set(tx, 1.46, -2.46);
    fordGroup.add(tlHousing);

    // C-shape: top arm
    const tlTop = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.08), taillightMat);
    tlTop.position.set(tx, 1.68, -2.47);
    fordGroup.add(tlTop);

    // C-shape: vertical bar (outer)
    const tlVert = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.08), taillightMat);
    tlVert.position.set(tx + side * 0.14, 1.46, -2.47);
    fordGroup.add(tlVert);

    // C-shape: bottom arm
    const tlBot = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.08), taillightMat);
    tlBot.position.set(tx, 1.24, -2.47);
    fordGroup.add(tlBot);

    // Amber hazard section
    const rHaz = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.09), hazardLightMat);
    rHaz.position.set(tx - side * 0.04, 1.46, -2.47);
    fordGroup.add(rHaz);
  }

  // Rear lower bumper with silver skid guard & twin exhausts
  const fRearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.48, 0.34), fordPaint);
  fRearBumper.position.set(0, 0.46, -2.42);
  fordGroup.add(fRearBumper);

  const fRearSkid = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.26, 0.18), satinSilverMat);
  fRearSkid.position.set(0, 0.38, -2.54);
  fordGroup.add(fRearSkid);

  for (const ex of [-0.68, 0.68]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.15, 12), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.28, -2.57);
    fordGroup.add(pipe);
  }

  vehiclesGroup.add(fordGroup);

  // =========================================================================
  // 2. MARUTI SUZUKI BALENO — PEARL ARCTIC WHITE
  //    Low, wide, aerodynamic premium hatchback
  //    Overall: ~4.05m L x 1.86m W x 1.47m H, ground clearance 0.17m
  //    Positioned at x = 2.5, z = -16.4
  // =========================================================================
  const balenoGroup = new THREE.Group();
  balenoGroup.position.set(2.5, 0, -16.4);
  balenoGroup.rotation.y = -0.21;

  const balenoPaint = new THREE.MeshStandardMaterial({
    color: 0xf4f6fa, // Pearl Arctic White with slight blue pearl
    roughness: 0.14,
    metalness: 0.20,
  });

  const nexaCrystalDrlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x93c5fd,
    emissiveIntensity: 1.8,
    roughness: 0.04,
  });

  const balenoProjectorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf1f5f9,
    emissiveIntensity: 1.5,
    roughness: 0.06,
  });

  // ---- A. UNDERBODY ----
  // Ground clearance ~0.17m: chassis from y=0 to y=0.17
  const bChassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.17, 3.95), blackTrim);
  bChassis.position.set(0, 0.085, 0);
  balenoGroup.add(bChassis);

  // ---- B. LOWER BODY — wide, low, sporty ----
  // Lower body: y=0.17 to y=0.68, height=0.51m
  const bLowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.51, 4.05), balenoPaint);
  bLowerBody.position.set(0, 0.425, 0);
  bLowerBody.castShadow = true;
  balenoGroup.add(bLowerBody);

  // Curved shoulder crease lines on sides
  for (const sx of [-0.94, 0.94]) {
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 3.85), balenoPaint);
    shoulder.position.set(sx, 0.60, 0);
    balenoGroup.add(shoulder);

    // Chrome window beltline
    const bChromeBelt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 2.40), chromeMat);
    bChromeBelt.position.set(sx + (sx > 0 ? 0.01 : -0.01), 0.78, -0.14);
    balenoGroup.add(bChromeBelt);

    // Chrome door handles (2 doors + hatch)
    for (const hz of [0.42, -0.46]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.14), chromeMat);
      handle.position.set(sx + (sx > 0 ? 0.025 : -0.025), 0.64, hz);
      balenoGroup.add(handle);
    }
  }

  // ---- C. SWEPT-BACK AERODYNAMIC HOOD with creases ----
  // Hood slopes aggressively forward — sporty proportion
  const bHood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 1.40), balenoPaint);
  bHood.position.set(0, 0.72, 1.36);
  bHood.rotation.x = -0.18; // aggressive forward slope
  bHood.castShadow = true;
  balenoGroup.add(bHood);

  // Hood crease lines (swept-back aerodynamic style)
  for (const bx of [-0.46, 0.46]) {
    const crease = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, 1.28), balenoPaint);
    crease.position.set(bx, 0.79, 1.30);
    crease.rotation.x = -0.18;
    balenoGroup.add(crease);
  }

  // ---- D. LOW, SLEEK CABIN — clearly a hatchback, NOT a sedan ----
  // Cabin: 1.60m W x 0.72m H x 2.45m L — low roofline, sporty
  const bCabin = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.72, 2.45), balenoPaint);
  bCabin.position.set(0, 1.08, -0.18);
  bCabin.castShadow = true;
  balenoGroup.add(bCabin);

  // Blacked-out floating roof (signature Baleno style)
  // Roof tapers toward rear
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.07, 2.30), balenoPaint);
  bRoof.position.set(0, 1.455, -0.22);
  balenoGroup.add(bRoof);

  // Jet-black A/B/C pillars for the floating roof look
  for (const px of [-0.80, 0.80]) {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 0.09), glossBlack);
    aPillar.position.set(px, 1.08, 0.94);
    aPillar.rotation.x = -0.64;
    balenoGroup.add(aPillar);

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 0.13), glossBlack);
    bPillar.position.set(px, 1.08, -0.12);
    balenoGroup.add(bPillar);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 0.16), glossBlack);
    cPillar.position.set(px, 1.08, -1.14);
    cPillar.rotation.x = 0.54;
    balenoGroup.add(cPillar);
  }

  // Steeply raked aerodynamic windshield
  const bWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.78), glassMat);
  bWindshield.rotation.x = -0.68;
  bWindshield.position.set(0, 1.10, 1.02);
  balenoGroup.add(bWindshield);

  // Sloping rear hatch window (hatchback characteristic)
  const bRearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.70), glassMat);
  bRearGlass.rotation.x = 0.58;
  bRearGlass.rotation.y = Math.PI;
  bRearGlass.position.set(0, 1.08, -1.44);
  balenoGroup.add(bRearGlass);

  // 2-row side windows (front + rear passenger)
  const bWinZ = [0.56, -0.44];
  const bWinW = [0.90, 0.78];
  for (const sx of [-0.81, 0.81]) {
    for (let r = 0; r < 2; r++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(bWinW[r], 0.60), glassMat);
      win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      win.position.set(sx, 1.10, bWinZ[r]);
      balenoGroup.add(win);
    }
  }

  // ---- E. INTEGRATED REAR ROOF LIP SPOILER ----
  const bSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 0.30), balenoPaint);
  bSpoiler.position.set(0, 1.49, -1.44);
  balenoGroup.add(bSpoiler);

  const bHighStop = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.03, 0.045),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  bHighStop.position.set(0, 1.49, -1.60);
  balenoGroup.add(bHighStop);

  // ---- F. WIDE TRAPEZOIDAL FRONT GRILLE — nearly full width, chrome-accented ----
  // Grille outer chrome frame — wide, trapezoidal
  const bGrilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.38, 0.10), chromeMat);
  bGrilleFrame.position.set(0, 0.60, 2.03);
  balenoGroup.add(bGrilleFrame);

  // Grille mesh backing (dark)
  const bGrilleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.30, 0.05),
    new THREE.MeshBasicMaterial({ map: honeycombTex })
  );
  bGrilleMesh.position.set(0, 0.60, 2.07);
  balenoGroup.add(bGrilleMesh);

  // Chrome "wave smile" lower trim connecting grille to headlights
  const bChromeSmile = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.045, 0.12), chromeMat);
  bChromeSmile.position.set(0, 0.46, 2.07);
  balenoGroup.add(bChromeSmile);

  // Chrome upper grille bar accent
  const bUpperBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.038, 0.10), chromeMat);
  bUpperBar.position.set(0, 0.78, 2.03);
  balenoGroup.add(bUpperBar);

  // ---- G. MASSIVE SUZUKI "S" BADGE — 0.55m x 0.55m, raised prominently ----
  const suzukiLogoBadge = makeBadgeMesh(0.55, 0.55, 0.055, suzukiLogoTex);
  suzukiLogoBadge.position.set(0, 0.60, 2.10);
  balenoGroup.add(suzukiLogoBadge);

  // ---- H. SWEPT-BACK BOOMERANG LED PROJECTOR HEADLIGHTS ----
  for (const hx of [-0.76, 0.76]) {
    const side = hx > 0 ? 1 : -1;

    // Swept-back teardrop housing
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.20), chromeMat);
    hlHousing.position.set(hx, 0.72, 2.02);
    hlHousing.rotation.y = side * -0.20;
    balenoGroup.add(hlHousing);

    // 3-block crystal LED DRL cubes (boomerang shape)
    for (let k = 0; k < 3; k++) {
      const crystalBlock = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.045), nexaCrystalDrlMat);
      const kOffset = side > 0 ? (-0.12 + k * 0.08) : (0.12 - k * 0.08);
      crystalBlock.position.set(hx + kOffset, 0.66, 2.09);
      crystalBlock.rotation.y = side * -0.20;
      balenoGroup.add(crystalBlock);
    }

    // Boomerang DRL arm (outer sweep)
    const drlArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.035), nexaCrystalDrlMat);
    drlArm.position.set(hx + side * 0.06, 0.78, 2.08);
    drlArm.rotation.y = side * -0.20;
    drlArm.rotation.z = side * 0.18;
    balenoGroup.add(drlArm);

    // High-intensity round projector headlamp lens
    const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 16), balenoProjectorMat);
    projLens.rotation.x = Math.PI / 2;
    projLens.position.set(hx + side * 0.06, 0.74, 2.08);
    balenoGroup.add(projLens);

    // Outer amber hazard blinker
    const bHaz = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.16, 0.065), hazardLightMat);
    bHaz.position.set(hx + side * 0.20, 0.74, 2.00);
    bHaz.rotation.y = side * -0.20;
    balenoGroup.add(bHaz);
  }

  // ---- I. SPORTY LOWER FRONT BUMPER with wide air dam ----
  const bFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.38, 0.32), balenoPaint);
  bFrontBumper.position.set(0, 0.36, 2.00);
  balenoGroup.add(bFrontBumper);

  // Wide lower air dam (trapezoidal, full-width character)
  const bLowerDam = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.09), blackTrim);
  bLowerDam.position.set(0, 0.28, 2.09);
  balenoGroup.add(bLowerDam);

  // Central duct mesh in air dam
  const bAirDuctMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.80, 0.14, 0.05),
    new THREE.MeshBasicMaterial({ map: honeycombTex })
  );
  bAirDuctMesh.position.set(0, 0.28, 2.12);
  balenoGroup.add(bAirDuctMesh);

  // "BALENO" license plate badge
  const bPlateBadge = makeBadgeMesh(0.58, 0.14, 0.04, balenoPlateTex);
  bPlateBadge.position.set(0, 0.46, 2.15);
  balenoGroup.add(bPlateBadge);

  // Round projector fog lamps in sculpted scoops
  for (const fx of [-0.68, 0.68]) {
    const fogHousing = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.17, 0.09), blackTrim);
    fogHousing.position.set(fx, 0.32, 2.09);
    balenoGroup.add(fogHousing);

    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.045, 12), balenoProjectorMat);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(fx, 0.32, 2.13);
    balenoGroup.add(fogLens);
  }

  // ---- J. AERODYNAMIC SIDE MIRRORS (white body-color) ----
  for (const mx of [-1.02, 1.02]) {
    const mStem = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.038, 0.065), glossBlack);
    mStem.position.set(mx * 0.90, 0.88, 0.86);
    balenoGroup.add(mStem);

    const mCap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.15), balenoPaint);
    mCap.position.set(mx, 0.89, 0.86);
    balenoGroup.add(mCap);

    const mBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.022, 0.032), hazardLightMat);
    mBlinker.position.set(mx, 0.88, 0.92);
    balenoGroup.add(mBlinker);
  }

  // ---- K. 16-INCH PRECISION MULTI-SPOKE TURBINE ALLOY WHEELS ----
  for (const wx of [-0.94, 0.94]) {
    for (const wz of [-1.28, 1.26]) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, 0.33, wz);
      wheelGroup.rotation.z = Math.PI / 2;

      // Low-profile radial tire (smaller than Endeavour)
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 20), wheelRubber);
      wheelGroup.add(tire);

      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.22, 14), satinSilverMat);
      wheelGroup.add(rotor);

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.24), satinSilverMat);
      caliper.position.set(0.14, 0, 0);
      wheelGroup.add(caliper);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.25, 12), chromeMat);
      wheelGroup.add(rim);

      // 8 turbine spoke blades
      for (let s = 0; s < 8; s++) {
        const spokeAngle = (s * Math.PI) / 4;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.03, 0.26), chromeMat);
        spoke.position.set(0.10 * Math.cos(spokeAngle), 0.10 * Math.sin(spokeAngle), 0);
        spoke.rotation.z = spokeAngle + 0.2;
        wheelGroup.add(spoke);
      }

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.27, 10), glossBlack);
      wheelGroup.add(hub);

      balenoGroup.add(wheelGroup);
    }
  }

  // ---- L. REAR HATCH — full-width chrome boot strip, C-shaped taillights ----
  const bChromeBootStrip = makeBadgeMesh(1.40, 0.08, 0.035, balenoPlateTex);
  bChromeBootStrip.rotation.y = Math.PI;
  bChromeBootStrip.position.set(0, 0.78, -2.05);
  balenoGroup.add(bChromeBootStrip);

  for (const tx of [-0.78, 0.78]) {
    const side = tx > 0 ? 1 : -1;

    // C-shape taillight housing
    const tlTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.09), taillightMat);
    tlTop.position.set(tx, 0.96, -2.04);
    balenoGroup.add(tlTop);

    const tlVert = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.09), taillightMat);
    tlVert.position.set(tx + side * 0.12, 0.80, -2.04);
    balenoGroup.add(tlVert);

    const tlBot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.09), taillightMat);
    tlBot.position.set(tx, 0.64, -2.04);
    balenoGroup.add(tlBot);

    const rHaz = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.09), hazardLightMat);
    rHaz.position.set(tx - side * 0.04, 0.80, -2.05);
    balenoGroup.add(rHaz);
  }

  // Rear bumper with diffuser lip
  const bRearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.38, 0.28), balenoPaint);
  bRearBumper.position.set(0, 0.38, -1.98);
  balenoGroup.add(bRearBumper);

  const bDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.13, 0.09), blackTrim);
  bDiffuser.position.set(0, 0.24, -2.09);
  balenoGroup.add(bDiffuser);

  vehiclesGroup.add(balenoGroup);
  return vehiclesGroup;
}

// =========================================================================
// VEHICLES MANAGER (Visibility, Collision Detection & Car Alarms)
// =========================================================================

export class VehiclesManager {
  group: THREE.Group;
  vehiclesVisible = true;
  hazardLightMat: THREE.MeshStandardMaterial | null = null;
  carAlarmActive = false;
  carAlarmTimer = 0;
  onAlarmTriggered?: (carName: string) => void;

  constructor() {
    this.group = buildVehicles();
    this.hazardLightMat = hazardLightMat;
    this.setVisible(true);
  }

  setVisible(visible: boolean) {
    this.vehiclesVisible = visible;
    vehiclesVisible = visible;
    this.group.visible = visible;
  }

  toggleVisible(): boolean {
    this.setVisible(!this.vehiclesVisible);
    return this.vehiclesVisible;
  }

  triggerAlarm(carName: string) {
    if (!this.vehiclesVisible) return;
    this.carAlarmActive = true;
    this.carAlarmTimer = 3.0;
    this.playAlarmSound();
    if (this.onAlarmTriggered) {
      this.onAlarmTriggered(carName);
    }
  }

  playAlarmSound() {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      for (let i = 0; i < 7; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const f = i % 2 === 0 ? 920 : 720;
        osc.frequency.setValueAtTime(f, now + i * 0.32);
        gain.gain.setValueAtTime(0.18, now + i * 0.32);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.32 + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.32);
        osc.stop(now + i * 0.32 + 0.28);
      }
    } catch {
      // Audio not supported in this context
    }
  }

  update(dt: number) {
    if (this.carAlarmActive) {
      this.carAlarmTimer -= dt;
      if (this.hazardLightMat) {
        const flash = Math.sin(Date.now() * 0.02) > 0;
        this.hazardLightMat.emissive.setHex(flash ? 0xf59e0b : 0x000000);
        this.hazardLightMat.emissiveIntensity = flash ? 2.5 : 0;
      }
      if (this.carAlarmTimer <= 0) {
        this.carAlarmActive = false;
        if (this.hazardLightMat) {
          this.hazardLightMat.emissive.setHex(0x000000);
          this.hazardLightMat.emissiveIntensity = 0;
        }
      }
    }
  }

  checkCollision(ballPos: THREE.Vector3): VehicleCollision {
    if (!this.vehiclesVisible) return { hit: false, carName: '' };

    // Ford Endeavour: centered around x = -2.5, z in [-19.5, -14.2], y in [0, 2.5]
    if (
      ballPos.x >= -3.8 &&
      ballPos.x <= -1.2 &&
      ballPos.z <= -14.2 &&
      ballPos.z >= -19.5 &&
      ballPos.y <= 2.5
    ) {
      return { hit: true, carName: 'Ford Endeavour' };
    }

    // Suzuki Baleno: centered around x = 2.4, z in [-18.5, -14.2], y in [0, 2.0]
    if (
      ballPos.x >= 1.2 &&
      ballPos.x <= 3.6 &&
      ballPos.z <= -14.2 &&
      ballPos.z >= -18.5 &&
      ballPos.y <= 2.0
    ) {
      return { hit: true, carName: 'Suzuki Baleno' };
    }

    return { hit: false, carName: '' };
  }
}
