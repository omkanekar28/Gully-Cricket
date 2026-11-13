import * as THREE from 'three';
import { drawBadgeRoundRect } from '../textures';

export interface VehicleCollision {
  hit: boolean;
  carName: string;
}

function createFordLogoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 256);

  ctx.save();
  ctx.translate(256, 128);

  // Outer chrome beveled rim
  ctx.beginPath();
  ctx.ellipse(0, 0, 246, 120, 0, 0, Math.PI * 2);
  const chromeGrad = ctx.createLinearGradient(-246, -120, 246, 120);
  chromeGrad.addColorStop(0.0, '#ffffff');
  chromeGrad.addColorStop(0.2, '#94a3b8');
  chromeGrad.addColorStop(0.5, '#f8fafc');
  chromeGrad.addColorStop(0.8, '#64748b');
  chromeGrad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = chromeGrad;
  ctx.fill();

  // Dark chrome groove
  ctx.beginPath();
  ctx.ellipse(0, 0, 234, 110, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // Inner chrome highlight ring
  ctx.beginPath();
  ctx.ellipse(0, 0, 226, 102, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  // Deep Ford Royal Blue gradient background
  ctx.beginPath();
  ctx.ellipse(0, 0, 220, 96, 0, 0, Math.PI * 2);
  const blueGrad = ctx.createRadialGradient(-30, -25, 20, 0, 0, 220);
  blueGrad.addColorStop(0.0, '#1d4ed8');
  blueGrad.addColorStop(0.35, '#003399');
  blueGrad.addColorStop(0.85, '#001a4e');
  blueGrad.addColorStop(1.0, '#000f2e');
  ctx.fillStyle = blueGrad;
  ctx.fill();

  // Inner white pinstripe ellipse
  ctx.beginPath();
  ctx.ellipse(0, 0, 196, 76, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Iconic cursive "Ford" emblem script
  ctx.shadowColor = 'rgba(0, 8, 24, 0.95)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 104px "Brush Script MT", "Segoe Script", "Lucida Calligraphy", "Dancing Script", cursive, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ford', -10, 8);

  // Bold sub-model badge "ENDEAVOUR"
  ctx.shadowBlur = 0;
  ctx.font = '900 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.letterSpacing = '10px';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.fillText('ENDEAVOUR', 0, 68);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// 2. MASSIVE SUZUKI "S" EMBLEM LOGO TEXTURE (512x512 High-Res)
function createSuzukiLogoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 512);

  ctx.save();
  ctx.translate(256, 256);

  // Rounded square badge with dark carbon gradient
  drawBadgeRoundRect(ctx, -236, -236, 472, 472, 54);
  const bgGrad = ctx.createLinearGradient(-236, -236, 236, 236);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.5, '#1e293b');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // High-contrast red accent perimeter
  drawBadgeRoundRect(ctx, -226, -226, 452, 452, 46);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 7;
  ctx.stroke();

  // Chrome inner bevel ring
  drawBadgeRoundRect(ctx, -215, -215, 430, 430, 40);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Iconic Suzuki "S" mark with chrome gradient & red drop shadow
  ctx.shadowColor = 'rgba(220, 38, 38, 0.75)';
  ctx.shadowBlur = 14;

  const sGrad = ctx.createLinearGradient(-160, -180, 160, 180);
  sGrad.addColorStop(0.0, '#ffffff');
  sGrad.addColorStop(0.25, '#e2e8f0');
  sGrad.addColorStop(0.5, '#94a3b8');
  sGrad.addColorStop(0.75, '#f8fafc');
  sGrad.addColorStop(1.0, '#64748b');
  ctx.fillStyle = sGrad;

  // Top chevron slash:
  ctx.beginPath();
  ctx.moveTo(115, -170);
  ctx.lineTo(-45, -170);
  ctx.lineTo(-115, -85);
  ctx.lineTo(-12, -85);
  ctx.lineTo(25, -125);
  ctx.lineTo(82, -125);
  ctx.closePath();
  ctx.fill();

  // Center diagonal blade:
  ctx.beginPath();
  ctx.moveTo(-115, -85);
  ctx.lineTo(115, 85);
  ctx.lineTo(42, 85);
  ctx.lineTo(-72, -45);
  ctx.closePath();
  ctx.fill();

  // Bottom chevron slash:
  ctx.beginPath();
  ctx.moveTo(-115, 170);
  ctx.lineTo(45, 170);
  ctx.lineTo(115, 85);
  ctx.lineTo(12, 85);
  ctx.lineTo(-25, 125);
  ctx.lineTo(-82, 125);
  ctx.closePath();
  ctx.fill();

  // High-contrast "SUZUKI" bold typography below the "S"
  ctx.shadowBlur = 0;
  ctx.font = '900 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.letterSpacing = '14px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SUZUKI', 5, 176);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

let vehiclesGroup: THREE.Group;
let hazardLightMat: THREE.MeshStandardMaterial;
let vehiclesVisible = true;

function buildVehicles(): THREE.Group {
  vehiclesGroup = new THREE.Group();
  vehiclesGroup.position.set(0, 0, 0);
  vehiclesGroup.visible = true;

  hazardLightMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.25
  });

  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.88, transparent: true, opacity: 0.94 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
  const blackTrim = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.82 });
  const wheelRubber = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });

  // Generate high-resolution logo textures
  const fordLogoTex = createFordLogoTexture();
  const suzukiLogoTex = createSuzukiLogoTexture();

  // Multi-material badge helper for box geometry (Face 4 = +Z front face)
  function makeBadgeMesh(w, h, d, tex) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const badgeFaceMat = new THREE.MeshBasicMaterial({ map: tex });
    const mats = [chromeMat, chromeMat, chromeMat, chromeMat, badgeFaceMat, chromeMat];
    return new THREE.Mesh(geo, mats);
  }

  // ===================================================================
  // 1. DARK RED FORD ENDEAVOUR (Full-size Luxury Rugged 7-Seater SUV)
  // Positioned at z = -16.8 (nose reaches boundary at z = -14.45), mostly bottom-facing with subtle left rotation (-0.24 rad / -14°)
  // ===================================================================
  const fordGroup = new THREE.Group();
  fordGroup.position.set(-2.5, 0, -16.8);
  fordGroup.rotation.y = -0.24; // Mostly bottom-facing, just a little left rotation

  const fordPaint = new THREE.MeshStandardMaterial({
    color: 0x781212, // Rich Dark Metallic Burgundy / Deep Red
    roughness: 0.22,
    metalness: 0.58
  });

  const fordDrlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xa5f3fc, // Glowing Ice Cyan / Bright White
    emissiveIntensity: 1.6,
    roughness: 0.08
  });

  const biLedLensMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.3,
    roughness: 0.05
  });

  // SUV Lower Chassis
  const fordBody = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.85, 4.85), fordPaint);
  fordBody.position.set(0, 0.72, 0);
  fordBody.castShadow = true;
  fordGroup.add(fordBody);

  // SUV Greenhouse / Cabin
  const fordCabin = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.82, 3.10), fordPaint);
  fordCabin.position.set(0, 1.54, -0.25);
  fordCabin.castShadow = true;
  fordGroup.add(fordCabin);

  // Windshield & Windows
  const fWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.82), glassMat);
  fWindshield.rotation.x = -0.58;
  fWindshield.position.set(0, 1.54, 1.35);
  fordGroup.add(fWindshield);

  const fRearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.76), glassMat);
  fRearGlass.rotation.x = 0.28;
  fRearGlass.rotation.y = Math.PI;
  fRearGlass.position.set(0, 1.54, -1.82);
  fordGroup.add(fRearGlass);

  // Hexagonal Chrome Front Grille
  const fGrille = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 0.10), chromeMat);
  fGrille.position.set(0, 0.88, 2.44);
  fordGroup.add(fGrille);

  // 3 Horizontal Chrome Slats across Grille
  for (const sy of [0.74, 0.88, 1.02]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.035, 0.12), chromeMat);
    slat.position.set(0, sy, 2.45);
    fordGroup.add(slat);
  }

  // MASSIVE FORD LOGO (0.92m x 0.46m on front grille & bumper!)
  const fordLogoBadge = makeBadgeMesh(0.92, 0.46, 0.06, fordLogoTex);
  fordLogoBadge.position.set(0, 0.88, 2.50);
  fordGroup.add(fordLogoBadge);

  // HEADLIGHTS: Signature Endeavour C-Shaped DRLs + Dual Bi-LED Projectors!
  for (const hx of [-0.88, 0.88]) {
    // Dark smoked chrome housing
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.10), blackTrim);
    hlHousing.position.set(hx, 0.92, 2.43);
    fordGroup.add(hlHousing);

    // C-shaped LED DRL light guide (wrapping top, outer vertical, and bottom)
    const topDrl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.04), fordDrlMat);
    topDrl.position.set(hx + (hx > 0 ? 0.03 : -0.03), 1.04, 2.48);
    fordGroup.add(topDrl);

    const vertDrl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.20, 0.04), fordDrlMat);
    vertDrl.position.set(hx + (hx > 0 ? 0.18 : -0.18), 0.92, 2.48);
    fordGroup.add(vertDrl);

    const botDrl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.04), fordDrlMat);
    botDrl.position.set(hx + (hx > 0 ? 0.03 : -0.03), 0.80, 2.48);
    fordGroup.add(botDrl);

    // Dual Bi-LED Projector Lenses inside the C-bracket
    const projLow = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), biLedLensMat);
    projLow.rotation.x = Math.PI / 2;
    projLow.position.set(hx + (hx > 0 ? -0.05 : 0.05), 0.92, 2.46);
    fordGroup.add(projLow);

    const projHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), biLedLensMat);
    projHigh.rotation.x = Math.PI / 2;
    projHigh.position.set(hx + (hx > 0 ? 0.07 : -0.07), 0.92, 2.46);
    fordGroup.add(projHigh);

    // Amber Hazard Turn Indicator Strip along upper brow
    const haz = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.05), hazardLightMat);
    haz.position.set(hx, 1.05, 2.47);
    fordGroup.add(haz);
  }

  // Front Bumper with Satin-Silver Skid Plate
  const fFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.42, 0.30), fordPaint);
  fFrontBumper.position.set(0, 0.42, 2.38);
  fordGroup.add(fFrontBumper);

  const fSkid = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.24, 0.18), chromeMat);
  fSkid.position.set(0, 0.34, 2.48);
  fordGroup.add(fSkid);

  // Embossed Endeavour bumper bar
  const fEmboss = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.04), chromeMat);
  fEmboss.position.set(0, 0.50, 2.50);
  fordGroup.add(fEmboss);

  // Fog lamps in bumper
  for (const fx of [-0.75, 0.75]) {
    const fogBezel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.08), chromeMat);
    fogBezel.position.set(fx, 0.38, 2.48);
    fordGroup.add(fogBezel);

    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), biLedLensMat);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(fx, 0.38, 2.50);
    fordGroup.add(fogLens);
  }

  // Chrome Roof Rails
  for (const rx of [-0.82, 0.82]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 8), chromeMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 2.02, -0.25);
    fordGroup.add(rail);
  }

  // Running Boards / Footsteps with silver grips
  for (const fx of [-1.12, 1.12]) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.06, 2.6), blackTrim);
    step.position.set(fx, 0.28, 0);
    fordGroup.add(step);

    const stepPad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 2.3), chromeMat);
    stepPad.position.set(fx, 0.315, 0);
    fordGroup.add(stepPad);
  }

  // Large Off-Road SUV Wheels
  for (const wx of [-1.04, 1.04]) {
    for (const wz of [-1.50, 1.50]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.28, 20), wheelRubber);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.40, wz);
      fordGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.29, 12), chromeMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.40, wz);
      fordGroup.add(rim);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.30, 8), blackTrim);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(wx, 0.40, wz);
      fordGroup.add(cap);
    }
  }

  // Rear Taillights
  for (const tx of [-0.88, 0.88]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    tl.position.set(tx, 0.96, -2.43);
    fordGroup.add(tl);

    const rHaz = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.09), hazardLightMat);
    rHaz.position.set(tx, 0.84, -2.43);
    fordGroup.add(rHaz);
  }

  vehiclesGroup.add(fordGroup);

  // ===================================================================
  // 2. SUZUKI BALENO ARCTIC WHITE (Aerodynamic Modern Premium Hatchback)
  // Positioned at z = -16.4 (nose reaches boundary at z = -14.42), mostly bottom-facing with subtle left rotation (-0.21 rad / -12°)
  // ===================================================================
  const balenoGroup = new THREE.Group();
  balenoGroup.position.set(2.5, 0, -16.4);
  balenoGroup.rotation.y = -0.21; // Mostly bottom-facing, just a little left rotation

  const balenoPaint = new THREE.MeshStandardMaterial({
    color: 0xf8fafc, // Arctic Pearl White
    roughness: 0.18,
    metalness: 0.22
  });

  const nexaCrystalDrlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x93c5fd, // NEXA signature crystal blue-white glow
    emissiveIntensity: 1.6,
    roughness: 0.05
  });

  const balenoProjectorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf1f5f9,
    emissiveIntensity: 1.3,
    roughness: 0.08
  });

  const floatingPillarMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.4,
    metalness: 0.7
  });

  // Hatchback Lower Body
  const bBody = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.65, 4.05), balenoPaint);
  bBody.position.set(0, 0.58, 0);
  bBody.castShadow = true;
  balenoGroup.add(bBody);

  // Floating Roof & Cabin
  const bCabin = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.62, 2.45), balenoPaint);
  bCabin.position.set(0, 1.20, -0.15);
  bCabin.castShadow = true;
  balenoGroup.add(bCabin);

  // Blacked-out A, B, and C Pillars (NEXA Floating Roof)
  for (const px of [-0.78, 0.78]) {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.60, 0.08), floatingPillarMat);
    aPillar.position.set(px, 1.20, 0.95);
    balenoGroup.add(aPillar);

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.60, 0.10), floatingPillarMat);
    bPillar.position.set(px, 1.20, -0.10);
    balenoGroup.add(bPillar);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.60, 0.12), floatingPillarMat);
    cPillar.position.set(px, 1.20, -1.15);
    balenoGroup.add(cPillar);
  }

  // Windows
  const bWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.70), glassMat);
  bWindshield.rotation.x = -0.65;
  bWindshield.position.set(0, 1.20, 1.08);
  balenoGroup.add(bWindshield);

  const bRearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.40, 0.62), glassMat);
  bRearGlass.rotation.x = 0.55;
  bRearGlass.rotation.y = Math.PI;
  bRearGlass.position.set(0, 1.18, -1.38);
  balenoGroup.add(bRearGlass);

  // Sporty Rear Roof Lip Spoiler
  const bSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 0.28), balenoPaint);
  bSpoiler.position.set(0, 1.52, -1.40);
  balenoGroup.add(bSpoiler);

  const bSpoilerBrake = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  bSpoilerBrake.position.set(0, 1.52, -1.54);
  balenoGroup.add(bSpoilerBrake);

  // NEXA Wave Honeycomb Front Grille
  const bGrille = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 0.08), blackTrim);
  bGrille.position.set(0, 0.66, 2.02);
  balenoGroup.add(bGrille);

  // Chrome Wave Smile connecting grille to headlights
  const bChromeSmile = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.035, 0.09), chromeMat);
  bChromeSmile.position.set(0, 0.52, 2.04);
  balenoGroup.add(bChromeSmile);

  // MASSIVE SUZUKI LOGO (0.68m x 0.68m on front grille & bumper!)
  const suzukiLogoBadge = makeBadgeMesh(0.68, 0.68, 0.05, suzukiLogoTex);
  suzukiLogoBadge.position.set(0, 0.68, 2.07);
  balenoGroup.add(suzukiLogoBadge);

  // HEADLIGHTS: Swept-Back + NEXA Signature 3-Block Crystal LED DRLs!
  for (const hx of [-0.72, 0.72]) {
    // Swept-back housing angled with fender
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.14), chromeMat);
    hlHousing.position.set(hx, 0.72, 2.01);
    hlHousing.rotation.y = hx > 0 ? -0.16 : 0.16;
    balenoGroup.add(hlHousing);

    // NEXA Signature 3-Block Crystal LED DRLs (3 discrete glowing jewel cubes!)
    for (let k = 0; k < 3; k++) {
      const crystalBlock = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.035), nexaCrystalDrlMat);
      const kOffset = hx > 0 ? (-0.09 + k * 0.06) : (0.09 - k * 0.06);
      crystalBlock.position.set(hx + kOffset, 0.66, 2.06);
      balenoGroup.add(crystalBlock);
    }

    // High-Intensity Round Projector Headlamp Unit
    const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), balenoProjectorMat);
    projLens.rotation.x = Math.PI / 2;
    projLens.position.set(hx + (hx > 0 ? 0.06 : -0.06), 0.74, 2.05);
    balenoGroup.add(projLens);

    // Hazard Blinker in outer swept corner
    const bHaz = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.06), hazardLightMat);
    bHaz.position.set(hx + (hx > 0 ? 0.15 : -0.15), 0.74, 1.98);
    balenoGroup.add(bHaz);
  }

  // Aerodynamic Front Bumper with Chin Lip
  const bFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.34, 0.25), balenoPaint);
  bFrontBumper.position.set(0, 0.36, 1.98);
  balenoGroup.add(bFrontBumper);

  const bLowerIntake = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.14, 0.06), blackTrim);
  bLowerIntake.position.set(0, 0.30, 2.04);
  balenoGroup.add(bLowerIntake);

  // Fog lamps in bumper
  for (const fx of [-0.62, 0.62]) {
    const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12), balenoProjectorMat);
    fog.rotation.x = Math.PI / 2;
    fog.position.set(fx, 0.32, 2.04);
    balenoGroup.add(fog);
  }

  // Sporty Low-Profile Wheels with Precision Dual-Tone Rims
  for (const wx of [-0.92, 0.92]) {
    for (const wz of [-1.25, 1.25]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18), wheelRubber);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.32, wz);
      balenoGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.23, 10), chromeMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.32, wz);
      balenoGroup.add(rim);
    }
  }

  // Rear Taillights
  for (const tx of [-0.74, 0.74]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    tl.position.set(tx, 0.78, -2.02);
    balenoGroup.add(tl);

    const rHaz = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.09), hazardLightMat);
    rHaz.position.set(tx, 0.78, -2.03);
    balenoGroup.add(rHaz);
  }

  vehiclesGroup.add(balenoGroup);
  return vehiclesGroup;
}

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
    // By default, vehicles are enabled on startup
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
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    } catch (e) {}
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

    // Ford Endeavour: centered around x = -2.5, z in [-19.5, -14.2], y in [0, 2.4]
    if (ballPos.x >= -3.8 && ballPos.x <= -1.2 && ballPos.z <= -14.2 && ballPos.z >= -19.5 && ballPos.y <= 2.5) {
      return { hit: true, carName: 'Ford Endeavour' };
    }

    // Suzuki Baleno: centered around x = 2.4, z in [-18.5, -14.2], y in [0, 2.0]
    if (ballPos.x >= 1.2 && ballPos.x <= 3.6 && ballPos.z <= -14.2 && ballPos.z >= -18.5 && ballPos.y <= 2.0) {
      return { hit: true, carName: 'Suzuki Baleno' };
    }

    return { hit: false, carName: '' };
  }
}
