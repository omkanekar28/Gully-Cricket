import * as THREE from 'three';
import { CameraController } from './CameraController';
import { BocaDeVacaMonument, Environment, VehiclesManager, AudienceManager, createStumps } from './arena';
import { COURT } from '../data/courtConfig';
import { NightModeManager } from './NightMode';

export class World {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  cameraCtrl: CameraController;
  boca: BocaDeVacaMonument;
  env: Environment;
  vehicles: VehiclesManager;
  audience: AudienceManager;
  nightMode: NightModeManager;
  batStumps: THREE.Group;
  bowlStumps: THREE.Group;
  clock: THREE.Clock;

  get isNightMode(): boolean {
    return this.nightMode.isNight;
  }

  constructor(container: HTMLElement) {
    // 1. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // 2. Scene & Fog (Bright Sunny Goan Tropical Sky matching 1.0.0)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x60a5fa);
    this.scene.fog = new THREE.Fog(0x93c5fd, 65, 230);

    // 3. Lighting (Sunlight & Tropical Coastal Lighting)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x78350f, 0.9);
    this.scene.add(hemiLight);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.3);
    sun.position.set(-18, 32, -8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -25,
      right: 25,
      top: 25,
      bottom: -25,
      near: 1,
      far: 80,
    });
    sun.shadow.radius = 2.0;
    this.scene.add(sun);

    // 4. Camera Controller
    this.cameraCtrl = new CameraController();

    // 5. Build Arena Elements
    this.boca = new BocaDeVacaMonument();
    this.scene.add(this.boca.group);

    this.env = new Environment();
    this.scene.add(this.env.group);

    this.vehicles = new VehiclesManager();
    this.scene.add(this.vehicles.group);

    this.audience = new AudienceManager();
    this.scene.add(this.audience.group);

    // 6. Stumps
    this.batStumps = createStumps(COURT.stumpsBatZ);
    this.scene.add(this.batStumps);

    this.bowlStumps = createStumps(COURT.stumpsBowlZ);
    this.scene.add(this.bowlStumps);

    // 7. Night Mode Manager (Celestial Moon, Twinkling Stars, 4 Gully Floodlights, Building Lights)
    this.nightMode = new NightModeManager(this.scene, sun, hemiLight);

    this.clock = new THREE.Clock();
  }

  setNightMode(isNight: boolean) {
    this.nightMode.setNightMode(isNight);
  }

  toggleNightMode(): boolean {
    return this.nightMode.toggleNightMode();
  }

  update(dt: number) {
    const elapsed = this.clock.getElapsedTime();

    // Update Camera
    this.cameraCtrl.update(dt);

    // Update palm trees gentle breeze sway
    this.env.update(elapsed);

    // Update night lights & star twinkling
    this.nightMode.update(dt);

    // Update vehicle hazard lights if alarm triggered
    this.vehicles.update(dt);

    // Update audience reactions
    this.audience.update(dt);

    // Render 3D Scene
    this.renderer.render(this.scene, this.cameraCtrl.camera);
  }
}

