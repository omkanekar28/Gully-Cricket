import * as THREE from 'three';
import { makeCanvasTex } from './textures';
import { COURT } from '../data/courtConfig';

export class NightModeManager {
  scene: THREE.Scene;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;

  isNight = false;

  // Night-specific visual groups
  nightGroup: THREE.Group;
  starPoints: THREE.Points | null = null;
  starOpacities: Float32Array | null = null;
  moonGroup: THREE.Group | null = null;
  floodlights: THREE.SpotLight[] = [];
  lanternLights: THREE.PointLight[] = [];
  buildingWindowMeshes: THREE.Mesh[] = [];

  // Saved daytime colors & intensities
  private daySkyColor = new THREE.Color(0x60a5fa);
  private dayFogColor = new THREE.Color(0x93c5fd);
  private dayFogNear = 65;
  private dayFogFar = 230;

  private nightSkyColor = new THREE.Color(0x060913); // Deep midnight Goan indigo
  private nightFogColor = new THREE.Color(0x0a1020);
  private nightFogNear = 45;
  private nightFogFar = 190;

  private daySunColor = new THREE.Color(0xfffbeb);
  private daySunIntensity = 1.3;
  private daySunPos = new THREE.Vector3(-18, 32, -8);
  private nightSunColor = new THREE.Color(0x93c5fd); // Moonlit directional cool blue
  private nightSunIntensity = 0.42;
  private nightSunPos = new THREE.Vector3(-28, 44, -20);

  private dayHemiSky = new THREE.Color(0xdbeafe);
  private dayHemiGround = new THREE.Color(0x78350f);
  private dayHemiIntensity = 0.9;

  private nightHemiSky = new THREE.Color(0x1e3a8a);
  private nightHemiGround = new THREE.Color(0x0f172a);
  private nightHemiIntensity = 0.35;

  private starTimer = 0;
  private porchLight: THREE.PointLight | null = null;

  constructor(scene: THREE.Scene, sunLight: THREE.DirectionalLight, hemiLight: THREE.HemisphereLight) {
    this.scene = scene;
    this.sunLight = sunLight;
    this.hemiLight = hemiLight;

    this.nightGroup = new THREE.Group();
    this.nightGroup.name = 'NightModeGroup';
    this.nightGroup.visible = false;
    this.scene.add(this.nightGroup);

    this.buildStars();
    this.buildMoon();
    this.buildFloodlightTowers();
    this.buildStreetLanterns();
    this.buildBuildingWindows();
    this.buildVehicleHeadlightBeams();
  }

  private buildStars() {
    const starCount = 550;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    this.starOpacities = new Float32Array(starCount);

    const starTex = makeCanvasTex(64, 64, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(224, 242, 254, 0.85)');
      grad.addColorStop(0.7, 'rgba(186, 230, 253, 0.3)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    for (let i = 0; i < starCount; i++) {
      // Hemisphere distribution above arena
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.85 + 0.15); // Above horizon
      const radius = 75 + Math.random() * 55;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Slight warm-white to icy-blue tints
      const isBlue = Math.random() > 0.4;
      colors[i * 3] = isBlue ? 0.85 : 1.0;
      colors[i * 3 + 1] = isBlue ? 0.92 : 0.98;
      colors[i * 3 + 2] = 1.0;

      this.starOpacities[i] = 0.5 + Math.random() * 0.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.4,
      vertexColors: true,
      map: starTex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.starPoints = new THREE.Points(geo, mat);
    this.nightGroup.add(this.starPoints);
  }

  private buildMoon() {
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(-28, 44, -20);

    // Glowing Moon Texture with soft craters
    const moonTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, 0, w, h);

      // Craters
      ctx.fillStyle = '#fde047';
      const craters = [
        [60, 80, 28],
        [140, 130, 36],
        [90, 170, 22],
        [180, 75, 20],
        [120, 50, 16],
      ];
      for (const [cx, cy, r] of craters) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const moonGeo = new THREE.SphereGeometry(1.85, 24, 24);
    const moonMat = new THREE.MeshBasicMaterial({
      map: moonTex,
      color: 0xfffbeb,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonGroup.add(moonMesh);

    // Moon Glow Halo Billboard
    const haloTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      grad.addColorStop(0.4, 'rgba(253, 224, 71, 0.18)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    const haloGeo = new THREE.PlaneGeometry(8.5, 8.5);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.lookAt(0, 0, 0);
    this.moonGroup.add(haloMesh);

    this.nightGroup.add(this.moonGroup);
  }

  private buildFloodlightTowers() {
    const towerConfigs = [
      // Tower 1: Batting End Left
      { x: -6.4, z: 9.8, target: new THREE.Vector3(0, 0, COURT.stumpsBatZ) },
      // Tower 2: Batting End Right
      { x: 6.4, z: 9.8, target: new THREE.Vector3(0, 0, COURT.stumpsBatZ) },
      // Tower 3: Bowling End Left
      { x: -6.4, z: -2.5, target: new THREE.Vector3(0, 0, COURT.stumpsBowlZ) },
      // Tower 4: Bowling End Right
      { x: 6.4, z: -2.5, target: new THREE.Vector3(0, 0, COURT.stumpsBowlZ) },
    ];

    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.7,
      metalness: 0.6,
    });
    const lampHousingMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
    });
    const lampLensMat = new THREE.MeshBasicMaterial({
      color: 0xffedd5, // Bright halogen glow
    });

    // Beam texture for volumetric light cone
    const beamTex = makeCanvasTex(64, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(255, 237, 213, 0.28)');
      grad.addColorStop(0.3, 'rgba(254, 243, 199, 0.14)');
      grad.addColorStop(0.7, 'rgba(254, 243, 199, 0.05)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    // Shared Volumetric Atmospheric Light Cone geometry & material
    const coneGeo = new THREE.CylinderGeometry(0.25, 3.8, 7.5, 16, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      color: 0xffedd5,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    towerConfigs.forEach((cfg) => {
      const tg = new THREE.Group();
      tg.position.set(cfg.x, 0, cfg.z);

      // Sturdy Galvanized Steel Mast (Height = 6.8m)
      const mastHeight = 6.8;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, mastHeight, 8), poleMat);
      mast.position.set(0, mastHeight / 2, 0);
      mast.castShadow = false;
      tg.add(mast);

      // Concrete Base Pedestal
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.55), poleMat);
      base.position.set(0, 0.175, 0);
      tg.add(base);

      // Crossbar Bracket at Top
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.12), poleMat);
      crossbar.position.set(0, mastHeight, 0);
      tg.add(crossbar);

      // Dual Halogen Floodlight Heads angled down toward pitch
      const signX = cfg.x > 0 ? -1 : 1;
      const signZ = cfg.target.z > cfg.z ? 1 : -1;

      for (const ox of [-0.42, 0.42]) {
        const headGrp = new THREE.Group();
        headGrp.position.set(ox, mastHeight - 0.05, 0);
        headGrp.rotation.x = 0.55 * signZ;
        headGrp.rotation.y = 0.45 * signX;

        // Housing box
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.22), lampHousingMat);
        headGrp.add(housing);

        // Glowing Halogen Face Lens
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), lampLensMat);
        lens.position.set(0, 0, 0.115);
        headGrp.add(lens);

        tg.add(headGrp);
      }

      // Volumetric Atmospheric Light Cone
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(signX * 1.5, mastHeight / 2, signZ * 1.5);
      cone.rotation.z = -signX * 0.35;
      cone.rotation.x = signZ * 0.35;
      tg.add(cone);

      // Directional Halogen SpotLight (High Performance: illuminate without incurring 4x PCFSoft shadow maps)
      const spot = new THREE.SpotLight(0xfff7ed, 2.2);
      spot.position.set(cfg.x, mastHeight, cfg.z);
      spot.target.position.copy(cfg.target);
      spot.angle = Math.PI / 4.0;
      spot.penumbra = 0.65;
      spot.decay = 1.35;
      spot.distance = 32;
      spot.castShadow = false;

      this.scene.add(spot.target);
      this.nightGroup.add(spot);
      this.floodlights.push(spot);

      this.nightGroup.add(tg);
    });
  }

  private buildStreetLanterns() {
    // 3 Wall Lanterns on the Left Laterite Coping
    const zPositions = [7.0, -1.5, -9.5];
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    zPositions.forEach((z) => {
      const g = new THREE.Group();
      g.position.set(-COURT.width / 2 - 0.05, COURT.wallHeight + 0.12, z);

      // Curved iron bracket
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), lanternMat);
      bracket.position.set(0.09, 0, 0);
      g.add(bracket);

      // Lantern body
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.22, 6), lanternMat);
      body.position.set(0.18, 0.11, 0);
      g.add(body);

      // Glowing filament
      const fil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), glowMat);
      fil.position.set(0.18, 0.11, 0);
      g.add(fil);

      // Point light casting warm amber pool on boundary paver
      const pLight = new THREE.PointLight(0xf59e0b, 0.75, 7.0, 1.6);
      pLight.position.set(0.24, 0.15, 0);
      g.add(pLight);
      this.lanternLights.push(pLight);

      this.nightGroup.add(g);
    });
  }

  private buildBuildingWindows() {
    // Warm incandescent glowing window panels for the right colonial building
    const windowMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, // Warm cozy glowing interior light
    });

    for (let z = -9; z <= 9; z += 4.5) {
      for (const y of [3.0, 6.5]) {
        const glowWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.28), windowMat);
        glowWindow.rotation.y = -Math.PI / 2;
        glowWindow.position.set(COURT.width / 2 + 2.14, y, z - 2.0);
        this.nightGroup.add(glowWindow);
        this.buildingWindowMeshes.push(glowWindow);
      }
    }

    // Warm ambient point light under the building eaves
    this.porchLight = new THREE.PointLight(0xfde047, 0.9, 14.0, 1.5);
    this.porchLight.position.set(COURT.width / 2 + 1.2, 5.0, -2.0);
    this.nightGroup.add(this.porchLight);
    this.lanternLights.push(this.porchLight);
  }

  private buildVehicleHeadlightBeams() {
    // Warm white headlight beams shining forward from parked cars onto parking asphalt
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const carBeams = [
      // Baleno Headlights
      { x: 3.4, z: -17.2 },
      { x: 2.1, z: -17.2 },
      // Endeavour Headlights
      { x: -2.0, z: -17.2 },
      { x: -3.6, z: -17.2 },
    ];

    const beamGeo = new THREE.ConeGeometry(1.6, 9.5, 12, 1, true);
    carBeams.forEach((c) => {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(c.x, 0.45, c.z - 4.5);
      beam.rotation.x = -Math.PI / 2 + 0.08;
      this.nightGroup.add(beam);
    });
  }

  setNightMode(enable: boolean) {
    this.isNight = enable;
    this.nightGroup.visible = enable;

    if (enable) {
      // 1. Sky & Fog
      this.scene.background = this.nightSkyColor;
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.copy(this.nightFogColor);
        this.scene.fog.near = this.nightFogNear;
        this.scene.fog.far = this.nightFogFar;
      }

      // 2. Sun -> Moonlight (align directional light to celestial moon to cast single unified shadow)
      this.sunLight.color.copy(this.nightSunColor);
      this.sunLight.intensity = this.nightSunIntensity;
      this.sunLight.position.copy(this.nightSunPos);

      // 3. Hemisphere Ambient
      this.hemiLight.color.copy(this.nightHemiSky);
      this.hemiLight.groundColor.copy(this.nightHemiGround);
      this.hemiLight.intensity = this.nightHemiIntensity;

      // 4. Floodlights & Street Lanterns Active
      this.floodlights.forEach((f) => (f.intensity = 2.2));
      this.lanternLights.forEach((l) => (l.intensity = l === this.porchLight ? 0.9 : 0.75));
    } else {
      // 1. Sky & Fog
      this.scene.background = this.daySkyColor;
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.copy(this.dayFogColor);
        this.scene.fog.near = this.dayFogNear;
        this.scene.fog.far = this.dayFogFar;
      }

      // 2. Sunlight
      this.sunLight.color.copy(this.daySunColor);
      this.sunLight.intensity = this.daySunIntensity;
      this.sunLight.position.copy(this.daySunPos);

      // 3. Hemisphere Ambient
      this.hemiLight.color.copy(this.dayHemiSky);
      this.hemiLight.groundColor.copy(this.dayHemiGround);
      this.hemiLight.intensity = this.dayHemiIntensity;

      // 4. Floodlights & Street Lanterns Inactive
      this.floodlights.forEach((f) => (f.intensity = 0));
      this.lanternLights.forEach((l) => (l.intensity = 0));
    }
  }

  toggleNightMode(): boolean {
    this.setNightMode(!this.isNight);
    return this.isNight;
  }

  update(dt: number) {
    if (!this.isNight) return;

    // Twinkling stars effect - throttled to ~15 Hz to eliminate GPU buffer upload stalls
    this.starTimer += dt;
    if (this.starTimer >= 0.066) {
      this.starTimer = 0;
      if (this.starPoints && this.starOpacities) {
        const colors = this.starPoints.geometry.attributes.color;
        const count = this.starOpacities.length;
        const now = performance.now() * 0.002;

        for (let i = 0; i < count; i += 7) {
          const pulse = 0.65 + Math.sin(now + i) * 0.35;
          colors.setXYZ(i, 0.85 * pulse, 0.92 * pulse, 1.0 * pulse);
        }
        colors.needsUpdate = true;
      }
    }
  }
}
