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
  // 1. FORD ENDEAVOUR 3.2 4x4 - SUNSET METALLIC RED (Rugged Full-Size SUV)
  // Dimensions: 5.0m L x 2.15m W x 1.95m H (High Stance, Ground Clearance 0.44m)
  // Positioned at x = -2.5, z = -16.8, facing mostly forward into the arena
  // =========================================================================
  const fordGroup = new THREE.Group();
  fordGroup.position.set(-2.5, 0, -16.8);
  fordGroup.rotation.y = -0.24;

  const fordPaint = new THREE.MeshStandardMaterial({
    color: 0x85131a, // Rich Sunset Metallic Crimson Red
    roughness: 0.22,
    metalness: 0.65,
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

  // A. Heavy-Duty Underbody Frame & Skid Guard
  const fChassis = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.35, 4.8), blackTrim);
  fChassis.position.set(0, 0.36, 0);
  fordGroup.add(fChassis);

  // B. Muscular Main SUV Lower Body (with sculpted door panels & wheel wells)
  const fLowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.72, 4.90), fordPaint);
  fLowerBody.position.set(0, 0.76, 0);
  fLowerBody.castShadow = true;
  fordGroup.add(fLowerBody);

  // C. Flared Muscular Wheel Arches (Endeavour signature bold shoulders)
  for (const ax of [-1.08, 1.08]) {
    for (const az of [-1.55, 1.45]) {
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.08, 16, 1, false, 0, Math.PI), fordPaint);
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = ax > 0 ? Math.PI : 0;
      arch.position.set(ax, 0.44, az);
      fordGroup.add(arch);
    }
  }

  // D. Sculpted SUV Bonnet / Hood with Twin Power Bulges
  const fHood = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 1.70), fordPaint);
  fHood.position.set(0, 1.14, 1.55);
  fHood.rotation.x = -0.06;
  fHood.castShadow = true;
  fordGroup.add(fHood);

  // Twin Longitudinal Power Bulges on Hood
  for (const bx of [-0.52, 0.52]) {
    const bulge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 1.55), fordPaint);
    bulge.position.set(bx, 1.25, 1.55);
    bulge.rotation.x = -0.06;
    fordGroup.add(bulge);
  }

  // E. SUV Greenhouse / Cabin (3-Pane Privacy Glass Profile)
  const fCabin = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.82, 3.20), fordPaint);
  fCabin.position.set(0, 1.56, -0.28);
  fCabin.castShadow = true;
  fordGroup.add(fCabin);

  // Front Windshield (Raked Back)
  const fWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.84), glassMat);
  fWindshield.rotation.x = -0.56;
  fWindshield.position.set(0, 1.58, 1.34);
  fordGroup.add(fWindshield);

  // Dark Privacy Side Windows
  for (const sx of [-0.94, 0.94]) {
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 0.64), glassMat);
    sideGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    sideGlass.position.set(sx, 1.55, -0.28);
    fordGroup.add(sideGlass);

    // Chrome Window Beltline Trim
    const chromeBelt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 3.12), chromeMat);
    chromeBelt.position.set(sx + (sx > 0 ? 0.01 : -0.01), 1.22, -0.28);
    fordGroup.add(chromeBelt);

    // Chrome Door Handles (Front & Rear)
    for (const hz of [0.45, -0.55]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.16), chromeMat);
      handle.position.set(sx + (sx > 0 ? 0.03 : -0.03), 0.98, hz);
      fordGroup.add(handle);
    }
  }

  // Rear Windshield & High-Mounted Tailgate
  const fRearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.74), glassMat);
  fRearGlass.rotation.x = 0.28;
  fRearGlass.rotation.y = Math.PI;
  fRearGlass.position.set(0, 1.56, -1.90);
  fordGroup.add(fRearGlass);

  // F. Signature 3-Slat Hexagonal Chrome Front Grille
  const fGrilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.58, 0.14), chromeMat);
  fGrilleFrame.position.set(0, 0.92, 2.45);
  fordGroup.add(fGrilleFrame);

  const fGrilleMesh = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.50, 0.06), new THREE.MeshBasicMaterial({ map: honeycombTex }));
  fGrilleMesh.position.set(0, 0.92, 2.50);
  fordGroup.add(fGrilleMesh);

  // 3 Bold Horizontal Chrome Slats across Grille
  for (const sy of [0.77, 0.92, 1.07]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.05, 0.08), chromeMat);
    slat.position.set(0, sy, 2.53);
    fordGroup.add(slat);
  }

  // G. MASSIVE ACCURATE FORD BLUE OVAL LOGO (Centered on Grille, 0.82m x 0.41m)
  const fordLogoBadge = makeBadgeMesh(0.82, 0.41, 0.06, fordLogoTex);
  fordLogoBadge.position.set(0, 0.92, 2.58);
  fordGroup.add(fordLogoBadge);

  // H. Front Bumper with Massive Satin-Silver Skid Plate
  const fFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.46, 0.35), fordPaint);
  fFrontBumper.position.set(0, 0.44, 2.40);
  fordGroup.add(fFrontBumper);

  // Satin-Silver Faux Skid Plate Chin with 3 Vertical Reinforcing Strakes
  const fSkidPlate = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.32, 0.22), satinSilverMat);
  fSkidPlate.position.set(0, 0.36, 2.52);
  fordGroup.add(fSkidPlate);

  for (const sx of [-0.36, 0, 0.36]) {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.06), satinSilverMat);
    strake.position.set(sx, 0.36, 2.63);
    fordGroup.add(strake);
  }

  // Official "ENDEAVOUR" Bumper License Plate
  const fPlateBadge = makeBadgeMesh(0.68, 0.17, 0.04, endeavourPlateTex);
  fPlateBadge.position.set(0, 0.54, 2.59);
  fordGroup.add(fPlateBadge);

  // I. Headlight Assemblies: Inverted C-Shaped DRLs + Dual Bi-LED Projector Lenses
  for (const hx of [-0.92, 0.92]) {
    // Dark smoked chrome housing
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.28, 0.18), blackTrim);
    hlHousing.position.set(hx, 0.95, 2.44);
    hlHousing.rotation.y = hx > 0 ? -0.14 : 0.14;
    fordGroup.add(hlHousing);

    // Inverted C-shaped glowing white LED DRL guide tube
    const drlTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), fordDrlMat);
    drlTop.position.set(hx + (hx > 0 ? 0.04 : -0.04), 1.07, 2.52);
    drlTop.rotation.y = hx > 0 ? -0.14 : 0.14;
    fordGroup.add(drlTop);

    const drlVert = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.04), fordDrlMat);
    drlVert.position.set(hx + (hx > 0 ? 0.21 : -0.21), 0.95, 2.52);
    drlVert.rotation.y = hx > 0 ? -0.14 : 0.14;
    fordGroup.add(drlVert);

    const drlBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), fordDrlMat);
    drlBot.position.set(hx + (hx > 0 ? 0.04 : -0.04), 0.83, 2.52);
    drlBot.rotation.y = hx > 0 ? -0.14 : 0.14;
    fordGroup.add(drlBot);

    // Dual Bi-LED Projector Lenses
    const projLow = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), biLedLensMat);
    projLow.rotation.x = Math.PI / 2;
    projLow.position.set(hx + (hx > 0 ? -0.06 : 0.06), 0.95, 2.50);
    fordGroup.add(projLow);

    const projHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), biLedLensMat);
    projHigh.rotation.x = Math.PI / 2;
    projHigh.position.set(hx + (hx > 0 ? 0.08 : -0.08), 0.95, 2.50);
    fordGroup.add(projHigh);

    // Amber Hazard Blinker Eyebrow
    const fHaz = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.03, 0.05), hazardLightMat);
    fHaz.position.set(hx, 1.09, 2.51);
    fHaz.rotation.y = hx > 0 ? -0.14 : 0.14;
    fordGroup.add(fHaz);

    // Fog Lamp Bezels in Bumper
    const fogBezel = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.08), satinSilverMat);
    fogBezel.position.set(hx * 0.82, 0.40, 2.55);
    fordGroup.add(fogBezel);

    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), biLedLensMat);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(hx * 0.82, 0.40, 2.58);
    fordGroup.add(fogLens);
  }

  // J. Front Fender Chrome Air Vent Badge ("ENDEAVOUR 3.2 4x4")
  for (const vx of [-1.08, 1.08]) {
    const ventBadge = makeBadgeMesh(0.04, 0.14, 0.28, endeavourFenderTex);
    ventBadge.rotation.y = vx > 0 ? Math.PI / 2 : -Math.PI / 2;
    ventBadge.position.set(vx + (vx > 0 ? 0.01 : -0.01), 1.02, 1.05);
    fordGroup.add(ventBadge);
  }

  // K. Chrome Dual-Tone ORVM Side Mirrors with Amber LED Indicators
  for (const mx of [-1.15, 1.15]) {
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.08), blackTrim);
    mirrorStem.position.set(mx * 0.90, 1.34, 1.05);
    fordGroup.add(mirrorStem);

    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.16), chromeMat);
    mirrorCap.position.set(mx, 1.35, 1.05);
    fordGroup.add(mirrorCap);

    const mirrorBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.04), hazardLightMat);
    mirrorBlinker.position.set(mx, 1.34, 1.12);
    fordGroup.add(mirrorBlinker);
  }

  // L. Heavy-Duty Side Running Boards / Footsteps with Rubber Treads
  for (const sx of [-1.16, 1.16]) {
    const stepBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 2.75), blackTrim);
    stepBar.position.set(sx, 0.28, 0);
    fordGroup.add(stepBar);

    const stepAlu = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 2.55), satinSilverMat);
    stepAlu.position.set(sx, 0.32, 0);
    fordGroup.add(stepAlu);

    // Ribbed black tread grips
    for (let tz = -1.1; tz <= 1.1; tz += 0.24) {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.01, 0.08), blackTrim);
      grip.position.set(sx, 0.335, tz);
      fordGroup.add(grip);
    }
  }

  // M. Satin-Silver Tubular Roof Rails & Shark-Fin Antenna
  for (const rx of [-0.84, 0.84]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 10), satinSilverMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 2.05, -0.28);
    fordGroup.add(rail);

    // 3 Mounting Stanchions per side
    for (const rz of [-1.3, -0.28, 0.9]) {
      const stanchion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.12), blackTrim);
      stanchion.position.set(rx, 1.99, rz);
      fordGroup.add(stanchion);
    }
  }

  // Shark Fin Antenna
  const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), fordPaint);
  sharkFin.position.set(0, 2.05, -1.35);
  sharkFin.rotation.y = Math.PI / 4;
  fordGroup.add(sharkFin);

  // N. Large 18-Inch 6-Split-Spoke Diamond-Cut Off-Road Wheels
  for (const wx of [-1.06, 1.06]) {
    for (const wz of [-1.55, 1.45]) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, 0.44, wz);
      wheelGroup.rotation.z = Math.PI / 2;

      // Off-road all-terrain tire with deep tread
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.30, 24), wheelRubber);
      wheelGroup.add(tire);

      // Inner brake rotor & caliper
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.28, 16), satinSilverMat);
      wheelGroup.add(rotor);

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.31), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
      caliper.position.set(0.18, 0, 0);
      wheelGroup.add(caliper);

      // Diamond-cut 6-split-spoke alloy rim
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.31, 16), chromeMat);
      wheelGroup.add(rim);

      // 6 Twin Spokes
      for (let s = 0; s < 6; s++) {
        const spokeAngle = (s * Math.PI) / 3;
        const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.32), chromeMat);
        spoke1.position.set(0.12 * Math.cos(spokeAngle - 0.1), 0.12 * Math.sin(spokeAngle - 0.1), 0);
        spoke1.rotation.z = spokeAngle;
        wheelGroup.add(spoke1);

        const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.32), chromeMat);
        spoke2.position.set(0.12 * Math.cos(spokeAngle + 0.1), 0.12 * Math.sin(spokeAngle + 0.1), 0);
        spoke2.rotation.z = spokeAngle;
        wheelGroup.add(spoke2);
      }

      // Center Hub with Blue Ford Dot
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.33, 12), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
      wheelGroup.add(hub);

      fordGroup.add(wheelGroup);
    }
  }

  // O. Rear Tailgate with Full-Width Chrome "ENDEAVOUR" Applique Bar
  const fTailgateBar = makeBadgeMesh(1.58, 0.12, 0.04, endeavourPlateTex);
  fTailgateBar.rotation.y = Math.PI;
  fTailgateBar.position.set(0, 1.05, -2.46);
  fordGroup.add(fTailgateBar);

  // Rear Ruby Red LED Taillights
  for (const tx of [-0.88, 0.88]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.08), taillightMat);
    tl.position.set(tx, 1.05, -2.46);
    fordGroup.add(tl);

    const rHaz = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.09), hazardLightMat);
    rHaz.position.set(tx, 0.94, -2.46);
    fordGroup.add(rHaz);
  }

  // Rear Lower Bumper with Silver Skid Guard & Twin Exhausts
  const fRearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.44, 0.32), fordPaint);
  fRearBumper.position.set(0, 0.44, -2.40);
  fordGroup.add(fRearBumper);

  const fRearSkid = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.16), satinSilverMat);
  fRearSkid.position.set(0, 0.38, -2.52);
  fordGroup.add(fRearSkid);

  // Twin Chrome Exhaust Tips
  for (const ex of [-0.65, 0.65]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.26, -2.55);
    fordGroup.add(pipe);
  }

  vehiclesGroup.add(fordGroup);

  // =========================================================================
  // 2. MARUTI SUZUKI BALENO - PEARL ARCTIC WHITE (Aerodynamic Premium Hatchback)
  // Dimensions: 4.05m L x 1.86m W x 1.52m H ("Liquid Flow" Curves, Low Stance 0.28m)
  // Positioned at x = 2.5, z = -16.4, facing mostly forward into the arena
  // =========================================================================
  const balenoGroup = new THREE.Group();
  balenoGroup.position.set(2.5, 0, -16.4);
  balenoGroup.rotation.y = -0.21;

  const balenoPaint = new THREE.MeshStandardMaterial({
    color: 0xf4f6fa, // Pearl Arctic White
    roughness: 0.16,
    metalness: 0.18,
  });

  const nexaCrystalDrlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x93c5fd, // NEXA signature crystal blue-white glow
    emissiveIntensity: 1.8,
    roughness: 0.04,
  });

  const balenoProjectorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf1f5f9,
    emissiveIntensity: 1.5,
    roughness: 0.06,
  });

  // A. Aerodynamic Hatchback Underbody & Low Rocker Panels
  const bChassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 3.95), blackTrim);
  bChassis.position.set(0, 0.24, 0);
  balenoGroup.add(bChassis);

  // B. "Liquid Flow" Curving Lower Body
  const bLowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.58, 4.05), balenoPaint);
  bLowerBody.position.set(0, 0.56, 0);
  bLowerBody.castShadow = true;
  balenoGroup.add(bLowerBody);

  // Curved Shoulder Crease Line along the sides
  for (const sx of [-0.94, 0.94]) {
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 3.85), balenoPaint);
    shoulder.position.set(sx, 0.74, 0);
    balenoGroup.add(shoulder);

    // Chrome Window Beltline
    const bChromeBelt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 2.45), chromeMat);
    bChromeBelt.position.set(sx + (sx > 0 ? 0.01 : -0.01), 0.92, -0.15);
    balenoGroup.add(bChromeBelt);

    // Chrome Door Handles
    for (const hz of [0.40, -0.48]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.14), chromeMat);
      handle.position.set(sx + (sx > 0 ? 0.025 : -0.025), 0.76, hz);
      balenoGroup.add(handle);
    }
  }

  // C. Sloping Aerodynamic Bonnet / Hood
  const bHood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.16, 1.35), balenoPaint);
  bHood.position.set(0, 0.82, 1.35);
  bHood.rotation.x = -0.16; // Aerodynamic aggressive forward slope
  bHood.castShadow = true;
  balenoGroup.add(bHood);

  // D. Blacked-Out "Floating Roof" Greenhouse (Signature Baleno Style)
  const bCabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.64, 2.50), balenoPaint);
  bCabin.position.set(0, 1.20, -0.16);
  bCabin.castShadow = true;
  balenoGroup.add(bCabin);

  // Jet-Black A-Pillars, B-Pillars, and C-Pillars for the Floating Roof look
  for (const px of [-0.78, 0.78]) {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.08), glossBlack);
    aPillar.position.set(px, 1.20, 0.96);
    aPillar.rotation.x = -0.62;
    balenoGroup.add(aPillar);

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.60, 0.12), glossBlack);
    bPillar.position.set(px, 1.20, -0.10);
    balenoGroup.add(bPillar);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.60, 0.14), glossBlack);
    cPillar.position.set(px, 1.20, -1.18);
    cPillar.rotation.x = 0.52;
    balenoGroup.add(cPillar);
  }

  // Steeply Raked Aerodynamic Windshield
  const bWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.50, 0.74), glassMat);
  bWindshield.rotation.x = -0.66;
  bWindshield.position.set(0, 1.22, 1.05);
  balenoGroup.add(bWindshield);

  // Sloping Rear Hatch Window
  const bRearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.66), glassMat);
  bRearGlass.rotation.x = 0.54;
  bRearGlass.rotation.y = Math.PI;
  bRearGlass.position.set(0, 1.20, -1.42);
  balenoGroup.add(bRearGlass);

  // E. Integrated Sporty Rear Roof Lip Spoiler with High-Mount LED Brake Light
  const bSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 0.32), balenoPaint);
  bSpoiler.position.set(0, 1.54, -1.42);
  balenoGroup.add(bSpoiler);

  const bHighStop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  bHighStop.position.set(0, 1.54, -1.58);
  balenoGroup.add(bHighStop);

  // F. NEXA Wave Grille with Black Honeycomb Mesh
  const bGrille = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.36, 0.08), blackTrim);
  bGrille.position.set(0, 0.68, 2.02);
  balenoGroup.add(bGrille);

  const bGrilleMesh = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.30, 0.04), new THREE.MeshBasicMaterial({ map: honeycombTex }));
  bGrilleMesh.position.set(0, 0.68, 2.06);
  balenoGroup.add(bGrilleMesh);

  // G. Signature Chrome "Wave Smile" Trim (Connecting Grille to Headlights)
  const bChromeSmile = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.04, 0.10), chromeMat);
  bChromeSmile.position.set(0, 0.52, 2.06);
  balenoGroup.add(bChromeSmile);

  // H. MASSIVE ACCURATE CHROME SUZUKI "S" EMBLEM (0.54m x 0.54m Centered)
  const suzukiLogoBadge = makeBadgeMesh(0.54, 0.54, 0.05, suzukiLogoTex);
  suzukiLogoBadge.position.set(0, 0.68, 2.09);
  balenoGroup.add(suzukiLogoBadge);

  // I. Swept-Back Elongated Teardrop Headlights + 3-Block Crystal LED DRLs
  for (const hx of [-0.74, 0.74]) {
    // Teardrop swept-back housing
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.18), chromeMat);
    hlHousing.position.set(hx, 0.74, 2.02);
    hlHousing.rotation.y = hx > 0 ? -0.18 : 0.18;
    balenoGroup.add(hlHousing);

    // NEXA Signature 3-Block Crystal LED DRL Cubes
    for (let k = 0; k < 3; k++) {
      const crystalBlock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), nexaCrystalDrlMat);
      const kOffset = hx > 0 ? (-0.11 + k * 0.07) : (0.11 - k * 0.07);
      crystalBlock.position.set(hx + kOffset, 0.68, 2.08);
      crystalBlock.rotation.y = hx > 0 ? -0.18 : 0.18;
      balenoGroup.add(crystalBlock);
    }

    // High-Intensity Round Projector Headlamp Lens
    const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), balenoProjectorMat);
    projLens.rotation.x = Math.PI / 2;
    projLens.position.set(hx + (hx > 0 ? 0.06 : -0.06), 0.76, 2.07);
    balenoGroup.add(projLens);

    // Outer Amber Hazard Blinker
    const bHaz = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.06), hazardLightMat);
    bHaz.position.set(hx + (hx > 0 ? 0.18 : -0.18), 0.76, 2.00);
    bHaz.rotation.y = hx > 0 ? -0.18 : 0.18;
    balenoGroup.add(bHaz);
  }

  // J. Aerodynamic Front Bumper with Chin Lip & Wide Air Dam
  const bFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 0.30), balenoPaint);
  bFrontBumper.position.set(0, 0.38, 2.00);
  balenoGroup.add(bFrontBumper);

  // Lower Black Trapezoidal Air Dam
  const bLowerDam = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.08), blackTrim);
  bLowerDam.position.set(0, 0.32, 2.08);
  balenoGroup.add(bLowerDam);

  // Official "BALENO" License Plate
  const bPlateBadge = makeBadgeMesh(0.56, 0.14, 0.04, balenoPlateTex);
  bPlateBadge.position.set(0, 0.44, 2.14);
  balenoGroup.add(bPlateBadge);

  // Round Projector Fog Lamps in Sculpted Scoops
  for (const fx of [-0.66, 0.66]) {
    const fogHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.08), blackTrim);
    fogHousing.position.set(fx, 0.34, 2.08);
    balenoGroup.add(fogHousing);

    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), balenoProjectorMat);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(fx, 0.34, 2.12);
    balenoGroup.add(fogLens);
  }

  // K. Aerodynamic White Side Mirrors with Slim LED Blinker
  for (const mx of [-1.02, 1.02]) {
    const mStem = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.035, 0.06), glossBlack);
    mStem.position.set(mx * 0.90, 1.00, 0.85);
    balenoGroup.add(mStem);

    const mCap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.14), balenoPaint);
    mCap.position.set(mx, 1.01, 0.85);
    balenoGroup.add(mCap);

    const mBlinker = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.03), hazardLightMat);
    mBlinker.position.set(mx, 1.00, 0.91);
    balenoGroup.add(mBlinker);
  }

  // L. 16-Inch Precision Multi-Spoke Turbine Alloy Wheels
  for (const wx of [-0.94, 0.94]) {
    for (const wz of [-1.28, 1.25]) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, 0.33, wz);
      wheelGroup.rotation.z = Math.PI / 2;

      // Low-profile radial tire
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 20), wheelRubber);
      wheelGroup.add(tire);

      // Inner brake rotor & silver caliper
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.22, 14), satinSilverMat);
      wheelGroup.add(rotor);

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.24), satinSilverMat);
      caliper.position.set(0.14, 0, 0);
      wheelGroup.add(caliper);

      // Dual-tone turbine alloy rim
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.25, 12), chromeMat);
      wheelGroup.add(rim);

      // 8 Turbine Spoke blades
      for (let s = 0; s < 8; s++) {
        const spokeAngle = (s * Math.PI) / 4;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.03, 0.26), chromeMat);
        spoke.position.set(0.10 * Math.cos(spokeAngle), 0.10 * Math.sin(spokeAngle), 0);
        spoke.rotation.z = spokeAngle + 0.2; // Turbine spiral twist
        wheelGroup.add(spoke);
      }

      // Center Hub with Chrome Suzuki "S"
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.27, 10), glossBlack);
      wheelGroup.add(hub);

      balenoGroup.add(wheelGroup);
    }
  }

  // M. Rear Hatch with Full-Width Chrome Boot Strip & C-Shaped LED Taillights
  const bChromeBootStrip = makeBadgeMesh(1.36, 0.08, 0.03, balenoPlateTex);
  bChromeBootStrip.rotation.y = Math.PI;
  bChromeBootStrip.position.set(0, 0.88, -2.04);
  balenoGroup.add(bChromeBootStrip);

  for (const tx of [-0.76, 0.76]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), taillightMat);
    tl.position.set(tx, 0.82, -2.03);
    balenoGroup.add(tl);

    const rHaz = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.09), hazardLightMat);
    rHaz.position.set(tx, 0.82, -2.04);
    balenoGroup.add(rHaz);
  }

  // Rear Bumper with Lower Diffuser Lip
  const bRearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 0.26), balenoPaint);
  bRearBumper.position.set(0, 0.40, -1.98);
  balenoGroup.add(bRearBumper);

  const bDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.12, 0.08), blackTrim);
  bDiffuser.position.set(0, 0.26, -2.08);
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
