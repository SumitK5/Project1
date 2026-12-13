import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  bpToWorldX,
  bpToWorldZ,
  FLOORS,
  FLOOR_MAP,
  FT_TO_M,
  getRoomById,
  LIGHTING_PRESETS,
  worldToBpX,
  worldToBpZ,
} from '../architecture/blueprints';
import {
  computeRoomLightOutput,
  createDefaultRoomLighting,
  RoomLightingMap,
  updateRoomDimmer,
} from '../architecture/lighting';
import {
  findNearestDoor,
  getFloorElevationAt,
  getRoomAtPosition,
  resolveContinuousStairElevation,
  resolveWalkMovement,
} from '../architecture/physics';
import { evaluateTourAt, getTourById } from '../architecture/tours';
import {
  CameraMode,
  FinishPaletteId,
  FloorId,
  LightingPresetId,
  RoomLightState,
  TourDefinition,
  ViewFloorSelection,
} from '../architecture/types';
import { buildCompleteHouse, BuiltHouse } from './houseBuilder';
import { ArchitecturalMaterialSet, createArchitecturalMaterials } from './materials';

const F = FT_TO_M;

export interface EngineHudSnapshot {
  cameraMode: CameraMode;
  viewFloor: ViewFloorSelection;
  activeFloor: FloorId;
  currentRoomId: string;
  currentRoomName: string;
  currentRoomDims: string;
  playerBpX: number;
  playerBpZ: number;
  playerYaw: number;
  nearbyDoor: { id: string; label: string; isOpen: boolean } | null;
  blockedByDoorLabel: string | null;
  tourProgress: number;
  tourPlaying: boolean;
  tourCaption: string;
  tourRoomName: string;
  isRecording: boolean;
  rayReflectionsEnabled: boolean;
  isSoftwareGl: boolean;
}

export interface HouseEngineCallbacks {
  onHudUpdate: (snap: EngineHudSnapshot) => void;
  onVideoRecorded: (blobUrl: string, filename: string) => void;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Creates a vertical gradient architectural sky dome with procedural crisp Night Mode starfield */
function createSkyDome(): {
  mesh: THREE.Mesh;
  setColors: (topHex: string, horizonHex: string, starIntensity: number) => void;
} {
  const uniforms = {
    topColor: { value: new THREE.Color('#6B9AD4') },
    horizonColor: { value: new THREE.Color('#F3DFC8') },
    starIntensity: { value: 0.0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform float starIntensity;
      varying vec3 vWorldPos;

      float hash31(vec3 p) {
        p = fract(p * vec3(443.8975, 397.2973, 491.1871));
        p += dot(p, p.yxz + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        float t = pow(max(h, 0.0), 0.52);
        vec3 col = mix(horizonColor, topColor, t);

        if (starIntensity > 0.02 && h > 0.08) {
          vec3 grid = floor(dir * 135.0);
          float rnd = hash31(grid);
          if (rnd > 0.992) {
            float bright = smoothstep(0.992, 0.9995, rnd) * smoothstep(0.08, 0.35, h);
            col += vec3(0.88, 0.93, 1.0) * bright * starIntensity * 1.15;
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(140, 28, 18), mat);
  return {
    mesh,
    setColors: (topHex: string, horizonHex: string, starIntensity: number) => {
      uniforms.topColor.value.set(topHex);
      uniforms.horizonColor.value.set(horizonHex);
      uniforms.starIntensity.value = starIntensity;
    },
  };
}

export class HouseEngine {
  private container: HTMLElement;
  private callbacks: HouseEngineCallbacks;
  public readonly isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mats: ArchitecturalMaterialSet;
  private house: BuiltHouse;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private skyDome: ReturnType<typeof createSkyDome>;
  private pmremEnvTex: THREE.Texture;
  private cubeRenderTarget: THREE.WebGLCubeRenderTarget | null = null;
  private cubeCamera: THREE.CubeCamera | null = null;

  // View & architecture state
  private cameraMode: CameraMode = 'orbit';
  private viewFloor: ViewFloorSelection = 'all';
  private activeWalkFloor: FloorId = 'first';
  private explodedTarget = 0;
  private explodedCurrent = 0;
  private showCeilingsOverride = true;
  private interiorLedsEnabled = true;
  private rayReflectionsEnabled = true;
  private lightingPreset: LightingPresetId = 'morning';
  private roomLighting: RoomLightingMap = createDefaultRoomLighting();
  private autoOpenDoors = false;

  // Smooth orbit camera transition target (cancelled on user drag)
  private camTransition: {
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } = {
    active: false,
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
  };

  // First-person walkthrough physics state (blueprint feet)
  private playerBpX = 20.6;
  private playerBpZ = 26.8;
  private playerFootYFt = 12.0;
  private playerYaw = -0.25;
  private playerPitch = -0.04;
  private walkVelX = 0;
  private walkVelZ = 0;
  private walkBobPhase = 0;
  private blockedByDoorLabel: string | null = null;
  private blockedDoorTimer = 0;

  // Input state
  private keys = new Set<string>();
  private joyMoveX = 0; // -1..1 (strafe right)
  private joyMoveY = 0; // -1..1 (forward)
  private isPointerLooking = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private raycaster = new THREE.Raycaster();

  // Homeowner Walkthrough Tour state
  private activeTour: TourDefinition = getTourById('tour-full-building');
  private tourPlaying = false;
  private tourProgress = 0;
  private tourSpeed = 1.0;
  private tourCaption = '';
  private tourRoomName = '';
  private tourSmoothLook = new THREE.Vector3();
  private tourLastFloor: FloorId | null = null;

  // MediaRecorder video export
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording = false;

  // Loop & throttling
  private disposed = false;
  private frameId = 0;
  private lastTickTime = performance.now();
  private lastHudEmit = 0;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: HouseEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || 1280, container.clientHeight || 800);
    container.appendChild(this.renderer.domElement);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
    }

    // Scene & Environment IBL
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#E8DAC8', 0.009);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmremEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.pmremEnvTex;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    // Sky dome
    this.skyDome = createSkyDome();
    this.scene.add(this.skyDome.mesh);

    // Camera (clean near plane 0.08m so interiors never clip walls/doors!)
    const aspect = (container.clientWidth || 1280) / (container.clientHeight || 800);
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.08, 260);
    this.camera.position.set(12.5, 11.2, 16.5);

    // Orbit controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 4.6, 0.5);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 42;
    this.controls.addEventListener('start', () => {
      this.camTransition.active = false;
    });
    this.controls.update();

    // Lighting rig (blueprint East-West-North-South aligned sun + Hemisphere fill)
    this.hemiLight = new THREE.HemisphereLight('#C5DDF5', '#8B7967', 0.72);
    this.hemiLight.position.set(0, 30, 0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#FFE4C2', 2.8);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 75;
    const d = 16;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Procedural PBR Materials & Complete 4-Floor House
    this.mats = createArchitecturalMaterials(this.renderer, this.isSoftwareGl, 'alabaster-teak');
    this.house = buildCompleteHouse(this.mats, this.isSoftwareGl);
    this.scene.add(this.house.root);

    // Real-time GPU CubeCamera reflection probe (Ray-traced reflection effect on marble & mirrors)
    if (!this.isSoftwareGl) {
      this.cubeRenderTarget = new THREE.WebGLCubeRenderTarget(128, {
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
      });
      this.cubeCamera = new THREE.CubeCamera(0.2, 80, this.cubeRenderTarget);
      this.cubeCamera.position.set(bpToWorldX(22.0), (12.0 + 4.5) * F, bpToWorldZ(21.0));
      this.scene.add(this.cubeCamera);
    }

    this.setLightingPreset('morning');
    this.applyVisibilityAndCeilings();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
      this.updateReflectionProbe();
    }

    // Event bindings
    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Emit initial HUD snapshot and start render loop
    this.emitHudSnapshot(true);
    this.tick();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('webglcontextlost', this.onContextLost);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    this.keys.add(e.code);

    if (e.code === 'KeyE') {
      this.toggleNearestDoor();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;

    if (this.cameraMode === 'walk') {
      this.isPointerLooking = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isPointerLooking || this.cameraMode !== 'walk') return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    this.applyLookDelta(dx * 0.0042, dy * 0.0036);
  };

  private onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y,
    );
    this.isPointerLooking = false;

    // Clean click (< 6px drag) raycasts against interactive doors to open/close them!
    if (moved < 6) {
      this.tryClickDoor(e.clientX, e.clientY);
    }
  };

  private tryClickDoor(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_mouseNdc, this.camera);
    const visibleClickables = this.house.doorClickables.filter((m) => {
      let p: THREE.Object3D | null = m;
      while (p) {
        if (!p.visible) return false;
        p = p.parent;
      }
      return true;
    });
    const hits = this.raycaster.intersectObjects(visibleClickables, false);
    if (hits.length > 0) {
      const doorId = hits[0].object.userData?.doorId as string | undefined;
      if (doorId) {
        this.toggleDoorById(doorId);
      }
    }
  }

  public applyLookDelta(dYaw: number, dPitch: number): void {
    this.playerYaw -= dYaw;
    this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - dPitch, -0.78, 0.72);
  }

  public setJoystickMove(strafeX: number, forwardY: number): void {
    this.joyMoveX = THREE.MathUtils.clamp(strafeX, -1, 1);
    this.joyMoveY = THREE.MathUtils.clamp(forwardY, -1, 1);
  }

  public toggleDoorById(doorId: string): void {
    const ctrl = this.house.doorControllers.find((d) => d.spec.id === doorId);
    if (!ctrl) return;
    ctrl.targetOpen = ctrl.targetOpen > 0.5 ? 0 : 1;
    this.blockedByDoorLabel = null;
    this.emitHudSnapshot(true);
  }

  public setAllDoorsOpen(open: boolean): void {
    for (const d of this.house.doorControllers) {
      d.targetOpen = open ? 1 : 0;
    }
    this.emitHudSnapshot(true);
  }

  public toggleNearestDoor(): void {
    const nearest = findNearestDoor(this.activeWalkFloor, this.playerBpX, this.playerBpZ, 6.5);
    if (nearest) {
      this.toggleDoorById(nearest.door.id);
    }
  }

  public setAutoOpenDoors(enabled: boolean): void {
    this.autoOpenDoors = enabled;
  }

  public setViewFloor(selection: ViewFloorSelection): void {
    this.viewFloor = selection;
    if (selection !== 'all') {
      this.activeWalkFloor = selection;
      if (this.cameraMode === 'orbit' || this.cameraMode === 'top') {
        const elevM = FLOOR_MAP[selection].elevationFt * F;
        this.camTransition.active = true;
        this.camTransition.target.set(0, elevM + 0.6, 0);
        if (this.cameraMode === 'top') {
          this.camTransition.pos.set(0.01, elevM + 19.2, 0.35);
        } else {
          this.camTransition.pos.set(10.2, elevM + 9.6, 12.2);
        }
      } else if (this.cameraMode === 'walk') {
        const spawnRoom = FLOOR_MAP[selection].rooms[0];
        this.teleportToRoom(spawnRoom.id, 'walk');
      }
    } else {
      if (this.cameraMode === 'top') {
        this.cameraMode = 'orbit';
        this.camera.fov = 48;
        this.camera.updateProjectionMatrix();
      }
      if (this.cameraMode === 'orbit') {
        this.camTransition.active = true;
        this.camTransition.pos.set(12.5, 11.2, 16.5);
        this.camTransition.target.set(0, 4.6, 0.5);
      }
    }
    this.applyVisibilityAndCeilings();
    this.emitHudSnapshot(true);
  }

  public setExplodedFactor(factor01: number): void {
    this.explodedTarget = THREE.MathUtils.clamp(factor01, 0, 1);
    if (this.explodedTarget > 0.02) {
      this.viewFloor = 'all';
      if (this.cameraMode === 'top') {
        this.cameraMode = 'orbit';
        this.camera.fov = 48;
        this.camera.updateProjectionMatrix();
      }
      if (this.cameraMode === 'orbit') {
        this.camTransition.active = true;
        this.camTransition.pos.set(16.5, 16.0, 21.0);
        this.camTransition.target.set(0, 8.2, 0.5);
      }
    }
    this.applyVisibilityAndCeilings();
  }

  public setCameraMode(mode: CameraMode): void {
    if (mode === this.cameraMode) return;
    this.cameraMode = mode;

    if (mode === 'walk') {
      this.tourPlaying = false;
      this.camTransition.active = false;
      this.controls.enabled = false;
      this.explodedTarget = 0;
      this.camera.fov = 64;
      this.camera.updateProjectionMatrix();
      if (this.viewFloor !== 'all') {
        this.activeWalkFloor = this.viewFloor;
      }
      const room = FLOOR_MAP[this.activeWalkFloor].rooms[0];
      this.playerBpX = room.spawnPoint.x;
      this.playerBpZ = room.spawnPoint.z;
      this.playerFootYFt = getFloorElevationAt(this.activeWalkFloor, this.playerBpX, this.playerBpZ);
      this.playerYaw = room.spawnYaw;
      this.playerPitch = -0.04;
      this.walkVelX = 0;
      this.walkVelZ = 0;
      this.camera.position.set(
        bpToWorldX(this.playerBpX),
        (this.playerFootYFt + 5.4) * F,
        bpToWorldZ(this.playerBpZ),
      );
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.set(this.playerPitch, this.playerYaw, 0);
    } else if (mode === 'tour') {
      this.camTransition.active = false;
      this.controls.enabled = false;
      this.explodedTarget = 0;
      this.tourLastFloor = null;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.applyTourPoseNow(true, 0.016);
    } else if (mode === 'top') {
      this.tourPlaying = false;
      this.controls.enabled = true;
      this.explodedTarget = 0;
      this.camera.fov = 42;
      this.camera.updateProjectionMatrix();
      const targetFloor = this.viewFloor === 'all' ? this.activeWalkFloor : this.viewFloor;
      this.viewFloor = targetFloor;
      this.activeWalkFloor = targetFloor;
      const elevM = FLOOR_MAP[targetFloor].elevationFt * F;
      this.camTransition.active = true;
      this.camTransition.target.set(0, elevM + 0.5, 0);
      this.camTransition.pos.set(0.01, elevM + 19.2, 0.35);
    } else {
      // Orbit
      this.tourPlaying = false;
      this.controls.enabled = true;
      this.camera.fov = 48;
      this.camera.updateProjectionMatrix();
      this.camTransition.active = true;
      if (this.viewFloor === 'all') {
        this.camTransition.pos.set(12.5, 11.2, 16.5);
        this.camTransition.target.set(0, 4.6, 0.5);
      } else {
        const elevM = FLOOR_MAP[this.viewFloor].elevationFt * F;
        this.camTransition.pos.set(10.2, elevM + 9.6, 12.2);
        this.camTransition.target.set(0, elevM + 1.2, 0);
      }
    }

    this.applyVisibilityAndCeilings();
    this.emitHudSnapshot(true);
  }

  public teleportToRoom(roomId: string, modeOverride?: CameraMode): void {
    const room = getRoomById(roomId);
    if (!room) return;

    this.activeWalkFloor = room.floor;
    this.playerBpX = room.spawnPoint.x;
    this.playerBpZ = room.spawnPoint.z;
    this.playerFootYFt = getFloorElevationAt(room.floor, this.playerBpX, this.playerBpZ);
    this.playerYaw = room.spawnYaw;
    this.playerPitch = -0.05;

    const targetMode = modeOverride ?? (this.cameraMode === 'walk' ? 'walk' : 'orbit');

    if (targetMode === 'walk') {
      this.cameraMode = 'walk';
      this.tourPlaying = false;
      this.controls.enabled = false;
      this.explodedTarget = 0;
      this.camera.fov = 64;
      this.camera.updateProjectionMatrix();
    } else {
      this.cameraMode = 'orbit';
      this.viewFloor = room.floor;
      this.controls.enabled = true;
      this.camera.fov = 48;
      this.camera.updateProjectionMatrix();
      const elevM = FLOOR_MAP[room.floor].elevationFt * F;
      const rx = bpToWorldX(room.center.x);
      const rz = bpToWorldZ(room.center.z);
      this.camTransition.active = true;
      this.camTransition.target.set(rx, elevM + 1.1, rz);
      this.camTransition.pos.set(rx + 4.8, elevM + 5.8, rz + 5.4);
    }

    this.applyVisibilityAndCeilings();
    this.emitHudSnapshot(true);
  }

  public startTour(tourId: string, autoPlay = true): void {
    this.activeTour = getTourById(tourId);
    this.tourProgress = 0;
    this.tourPlaying = autoPlay;
    this.cameraMode = 'tour';
    this.controls.enabled = false;
    this.explodedTarget = 0;
    this.tourLastFloor = null;
    this.camera.fov = 58;
    this.camera.updateProjectionMatrix();

    if (this.activeTour.floor !== 'all') {
      this.activeWalkFloor = this.activeTour.floor;
    }
    this.applyVisibilityAndCeilings();
    this.applyTourPoseNow(true, 0.016);
    this.emitHudSnapshot(true);
  }

  public setTourPlaying(playing: boolean): void {
    if (this.cameraMode !== 'tour') {
      this.startTour(this.activeTour.id, playing);
      return;
    }
    this.tourPlaying = playing;
    if (playing && this.tourProgress >= 0.995) {
      this.tourProgress = 0;
      this.tourLastFloor = null;
      this.applyTourPoseNow(true, 0.016);
    }
    this.emitHudSnapshot(true);
  }

  public scrubTour(progress01: number): void {
    this.tourProgress = THREE.MathUtils.clamp(progress01, 0, 1);
    if (this.cameraMode !== 'tour') {
      this.cameraMode = 'tour';
      this.controls.enabled = false;
      this.explodedTarget = 0;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.applyVisibilityAndCeilings();
    }
    this.applyTourPoseNow(true, 0.016);
    this.emitHudSnapshot(true);
  }

  public setTourSpeed(speed: number): void {
    this.tourSpeed = speed;
  }

  public setLightingPreset(presetId: LightingPresetId): void {
    this.lightingPreset = presetId;
    const p = LIGHTING_PRESETS[presetId];

    // Convert blueprint compass azimuth (0=N:+X, 90=E:+Z, 180=S:-X, 270=W:-Z) & elevation to 3D sun vector
    const az = THREE.MathUtils.degToRad(p.sunAzimuthDeg);
    const el = THREE.MathUtils.degToRad(p.sunElevationDeg);
    const radius = 34;
    const sunX = Math.cos(el) * Math.cos(az) * radius;
    const sunY = Math.sin(el) * radius;
    const sunZ = Math.cos(el) * Math.sin(az) * radius;

    this.sunLight.position.set(sunX, sunY, sunZ);
    this.sunLight.color.set(p.sunColor);
    this.sunLight.intensity = p.sunIntensity;

    this.hemiLight.color.set(p.hemiSky);
    this.hemiLight.groundColor.set(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;

    this.scene.environmentIntensity = p.envIntensity;
    this.skyDome.setColors(p.skyTop, p.skyHorizon, p.starIntensity);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.set(p.fogColor);
    }
    this.renderer.toneMappingExposure = p.exposure;
    this.updateInteriorLightingLevels();
    this.updateReflectionProbe();
  }

  public setInteriorLeds(enabled: boolean): void {
    this.interiorLedsEnabled = enabled;
    this.updateInteriorLightingLevels();
  }

  public setRoomLighting(roomId: string, patch: Partial<RoomLightState>): void {
    this.roomLighting = updateRoomDimmer(this.roomLighting, roomId, patch);
    this.updateInteriorLightingLevels();
  }

  public setRoomLightingMap(nextMap: RoomLightingMap): void {
    this.roomLighting = { ...nextMap };
    this.updateInteriorLightingLevels();
  }

  public setFinishPalette(paletteId: FinishPaletteId): void {
    this.mats.applyPalette(paletteId);
    this.updateReflectionProbe();
  }

  public setRayReflections(enabled: boolean): void {
    this.rayReflectionsEnabled = enabled;
    if (enabled && !this.isSoftwareGl && this.cubeRenderTarget) {
      this.updateReflectionProbe();
    } else {
      this.mats.setEnvReflectionMap(this.pmremEnvTex);
    }
    this.emitHudSnapshot(true);
  }

  public setShowCeilings(show: boolean): void {
    this.showCeilingsOverride = show;
    this.applyVisibilityAndCeilings();
  }

  private updateInteriorLightingLevels(): void {
    const p = LIGHTING_PRESETS[this.lightingPreset];
    const mult = this.interiorLedsEnabled ? p.interiorLedBoost : 0.08;
    // Update shared furniture LED accents (headboard backlights, kitchen under-cabinet, TV halo, pooja jaali)
    this.mats.setLedBoost(this.interiorLedsEnabled ? p.interiorLedBoost : 0.06);

    // Update each individual room's LED cove strip dimmer, recessed downlight dimmer, and real-time PointLight!
    for (const [roomId, ctrl] of Object.entries(this.house.roomLights)) {
      const state = this.roomLighting[roomId] ?? { ledStrip: 0.85, recessed: 0.78 };
      const out = computeRoomLightOutput(
        state,
        this.lightingPreset,
        this.interiorLedsEnabled,
        ctrl.areaSqFt,
      );
      ctrl.ledStripMat.emissiveIntensity = out.stripEmissive;
      ctrl.recessedBulbMat.emissiveIntensity = out.recessedEmissive;
      ctrl.pointLight.intensity = out.pointLightIntensity;
      ctrl.pointLight.color.set(out.lightColorHex);
    }

    for (const rect of this.house.rectLights) {
      rect.intensity = 1.9 * mult;
    }

    // Update Night Mode & Dusk architectural exterior facade lights (sconces, slab-edge LEDs, wall washers)
    const extBoost = p.exteriorNightBoost;
    this.house.exteriorNightLedMat.emissiveIntensity = extBoost > 0.1 ? 0.35 + extBoost * 1.55 : 0.08;
    const isNightExteriorVisible = extBoost > 0.25;
    this.house.exteriorNightLights.forEach((extLight, idx) => {
      // On software WebGL, keep 2 balanced facade wash lights instead of all 4 for silky framerates
      const allowOnDevice = !this.isSoftwareGl || idx % 2 === 0;
      extLight.visible = isNightExteriorVisible && allowOnDevice;
      extLight.intensity = extBoost * 3.4;
    });
  }

  private updateReflectionProbe(): void {
    if (this.isSoftwareGl || !this.cubeCamera || !this.cubeRenderTarget) return;
    if (!this.rayReflectionsEnabled) {
      this.mats.setEnvReflectionMap(this.pmremEnvTex);
      return;
    }
    this.cubeCamera.update(this.renderer, this.scene);
    this.mats.setEnvReflectionMap(this.cubeRenderTarget.texture);
  }

  private applyVisibilityAndCeilings(): void {
    const isInsideView = this.cameraMode === 'walk' || this.cameraMode === 'tour';
    const isTopPlan = this.cameraMode === 'top';
    const isExploded = !isInsideView && this.explodedTarget > 0.02;

    for (const floor of FLOORS) {
      const fg = this.house.floorGroups[floor.id];
      const cg = this.house.ceilingGroups[floor.id];
      const lg = this.house.lightGroups[floor.id];

      if (isInsideView) {
        fg.visible = true;
        cg.visible = true;
        lg.visible = floor.id === this.activeWalkFloor;
      } else if (this.viewFloor === 'all' && !isTopPlan) {
        fg.visible = true;
        // Hide ceiling/rooftop slabs during Explode Stack so each separated floor opens up cleanly!
        cg.visible = !isExploded && this.showCeilingsOverride;
        lg.visible = true;
      } else {
        // Segregated single-floor cutaway / Plan 3D mode: show ONLY the selected floor with ceiling removed
        const target = this.viewFloor === 'all' ? this.activeWalkFloor : this.viewFloor;
        const isSelected = floor.id === target;
        fg.visible = isSelected;
        cg.visible = false;
        lg.visible = isSelected;
      }
    }

    // Turn off ground exterior context & upper exterior facade design cleanly during Explode Stack mode!
    this.house.exteriorGroup.visible =
      !isExploded && (isInsideView || this.viewFloor === 'all' || this.viewFloor === 'ground');
    this.house.upperFacadeGroup.visible = !isExploded && (isInsideView || this.viewFloor === 'all');

    // Smart active-light budget: keep GPU rich (<= 10 PointLights) and software WebGL snappy (<= 4 PointLights)
    let activeSwCount = 0;
    for (const ctrl of Object.values(this.house.roomLights)) {
      let want = false;
      if (isInsideView) {
        want = ctrl.floor === this.activeWalkFloor;
      } else if (this.viewFloor === 'all' && !isTopPlan) {
        want = ctrl.isWindowShowcase;
      } else {
        const target = this.viewFloor === 'all' ? this.activeWalkFloor : this.viewFloor;
        want = ctrl.floor === target;
      }
      if (want && this.isSoftwareGl) {
        if (ctrl.isWindowShowcase || activeSwCount < 4) {
          want = activeSwCount < 4;
          if (want) activeSwCount++;
        } else {
          want = false;
        }
      }
      ctrl.pointLight.visible = want;
    }
  }

  /** Record the live WebGL walkthrough / Vlogging POV into a real downloadable .webm video */
  public toggleVideoRecording(): void {
    if (this.isRecording) {
      this.stopRecording();
    } else {
      this.startRecording();
    }
  }

  private startRecording(): void {
    if (typeof MediaRecorder === 'undefined' || !this.renderer.domElement.captureStream) {
      return;
    }
    try {
      const stream = this.renderer.domElement.captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: mime });
      this.mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          this.recordedChunks.push(ev.data);
        }
      };
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const safeName = `${this.activeTour.id}-walkthrough.webm`;
        this.callbacks.onVideoRecorded(url, safeName);
      };
      this.mediaRecorder.start(250);
      this.isRecording = true;

      // If in tour mode and paused, automatically start playing while recording
      if (this.cameraMode === 'tour' && !this.tourPlaying) {
        this.tourPlaying = true;
      }
      this.emitHudSnapshot(true);
    } catch {
      this.isRecording = false;
    }
  }

  private stopRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    this.isRecording = false;
    this.emitHudSnapshot(true);
  }

  private applyTourPoseNow(immediate = false, dt = 0.016): void {
    const pose = evaluateTourAt(this.activeTour, this.tourProgress);
    const floorChanged = this.tourLastFloor !== pose.floor;
    this.activeWalkFloor = pose.floor;
    this.playerBpX = pose.x;
    this.playerBpZ = pose.z;
    this.tourCaption = pose.caption;
    this.tourRoomName = pose.roomName;

    if (floorChanged) {
      this.tourLastFloor = pose.floor;
      this.applyVisibilityAndCeilings();
    }

    // Generously pre-open doors well ahead along the Homeowner Walkthrough path (including top-of-stairs arrival doors!)
    const footYFt = pose.eyeYFt - 5.4;
    for (const dc of this.house.doorControllers) {
      const doorFloorElev = FLOOR_MAP[dc.spec.floor].elevationFt;
      if (dc.spec.floor !== pose.floor && Math.abs(doorFloorElev - footYFt) > 4.2) continue;
      const dist = Math.hypot(pose.x - dc.spec.hingeX, pose.z - dc.spec.hingeZ);
      const lookDist = Math.hypot(pose.lookX - dc.spec.hingeX, pose.lookZ - dc.spec.hingeZ);
      if (dist < 9.5 || lookDist < 6.5) {
        dc.targetOpen = 1;
        // On direct scrub or chapter jump, open nearby doors right away so lens never sees a closed door
        if (immediate && dist < 5.0) {
          dc.currentOpen = 1;
          for (const p of dc.pivots) {
            p.pivot.rotation.y = p.closedRotY + p.swingDelta;
          }
        }
      }
    }

    const wx = bpToWorldX(pose.x);
    const wy = pose.eyeYFt * F;
    const wz = bpToWorldZ(pose.z);

    _vecA.set(bpToWorldX(pose.lookX), pose.lookYFt * F, bpToWorldZ(pose.lookZ));

    if (immediate || pose.isFloorCut) {
      this.camera.position.set(wx, wy, wz);
      this.tourSmoothLook.copy(_vecA);
    } else {
      // Calm, grounded human head-turn damping (smooth & natural across rooms AND continuous stair climbs!)
      this.camera.position.set(wx, wy, wz);
      const lookLambda = 5.5;
      this.tourSmoothLook.x = THREE.MathUtils.damp(this.tourSmoothLook.x, _vecA.x, lookLambda, dt);
      this.tourSmoothLook.y = THREE.MathUtils.damp(this.tourSmoothLook.y, _vecA.y, lookLambda, dt);
      this.tourSmoothLook.z = THREE.MathUtils.damp(this.tourSmoothLook.z, _vecA.z, lookLambda, dt);
    }

    this.camera.lookAt(this.tourSmoothLook);
    this.playerYaw = Math.atan2(-(pose.lookX - pose.x), -(pose.lookZ - pose.z));
  }

  private updateWalkPhysics(dt: number): void {
    // Combine keyboard WASD/Arrows + virtual phone joystick
    let forward = 0;
    let strafe = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;

    forward += this.joyMoveY;
    strafe += this.joyMoveX;

    // Keyboard Q/E or Left/Right turn support if desired — here A/D strafe naturally
    const mag = Math.hypot(forward, strafe);
    if (mag > 1) {
      forward /= mag;
      strafe /= mag;
    }

    // Human realistic indoor walking speed: ~6.2 ft/s (~1.9 m/s), Shift = brisk 9.0 ft/s
    const maxSpeedFt = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 9.0 : 6.2;

    // Camera forward vector in blueprint XZ plane (yaw=0 looks along -Z)
    const fwdX = -Math.sin(this.playerYaw);
    const fwdZ = -Math.cos(this.playerYaw);
    const rightX = Math.cos(this.playerYaw);
    const rightZ = -Math.sin(this.playerYaw);

    const targetVx = (fwdX * forward + rightX * strafe) * maxSpeedFt;
    const targetVz = (fwdZ * forward + rightZ * strafe) * maxSpeedFt;

    // Smooth physical inertia & floor friction
    const accelLambda = mag > 0.05 ? 11.0 : 14.0;
    this.walkVelX = THREE.MathUtils.damp(this.walkVelX, targetVx, accelLambda, dt);
    this.walkVelZ = THREE.MathUtils.damp(this.walkVelZ, targetVz, accelLambda, dt);

    // Optional proximity auto-open doors if enabled
    if (this.autoOpenDoors) {
      const near = findNearestDoor(this.activeWalkFloor, this.playerBpX, this.playerBpZ, 4.5);
      if (near) {
        const ctrl = this.house.doorControllers.find((d) => d.spec.id === near.door.id);
        if (ctrl && ctrl.targetOpen < 0.5) ctrl.targetOpen = 1;
      }
    }

    // Check current stair state so collider floor matches stair ascent/descent cleanly
    const preStair = resolveContinuousStairElevation(
      this.activeWalkFloor,
      this.playerBpX,
      this.playerBpZ,
      this.playerFootYFt,
    );
    const colliderFloor: FloorId =
      preStair.onStairs && preStair.stairOwnerFloor ? preStair.stairOwnerFloor : this.activeWalkFloor;

    // Build live door open map for solid closed-door collision physics
    const doorOpenMap: Record<string, number> = {};
    for (const d of this.house.doorControllers) {
      if (d.spec.floor === colliderFloor) {
        doorOpenMap[d.spec.id] = d.currentOpen;
      }
    }

    const res = resolveWalkMovement(
      this.playerBpX,
      this.playerBpZ,
      this.walkVelX * dt,
      this.walkVelZ * dt,
      colliderFloor,
      doorOpenMap,
    );

    const movedDist = Math.hypot(res.x - this.playerBpX, res.z - this.playerBpZ);
    this.playerBpX = res.x;
    this.playerBpZ = res.z;

    if (res.blockedDoorId) {
      const dc = this.house.doorControllers.find((d) => d.spec.id === res.blockedDoorId);
      this.blockedByDoorLabel = dc?.spec.label ?? 'Closed Door';
      this.blockedDoorTimer = 1.6;
    } else if (this.blockedDoorTimer > 0) {
      this.blockedDoorTimer -= dt;
      if (this.blockedDoorTimer <= 0) {
        this.blockedByDoorLabel = null;
      }
    }

    // Continuous multi-floor stair climbing: smoothly lifts eye elevation & transitions floor seamlessly!
    const stairState = resolveContinuousStairElevation(
      this.activeWalkFloor,
      this.playerBpX,
      this.playerBpZ,
      this.playerFootYFt,
    );
    this.playerFootYFt = stairState.elevationFt;

    if (stairState.floorId !== this.activeWalkFloor) {
      this.activeWalkFloor = stairState.floorId;
      this.applyVisibilityAndCeilings();
      this.emitHudSnapshot(true);
    }

    // Realistic human walking head-bob proportional to actual ground speed
    const actualSpeed = dt > 0.001 ? movedDist / dt : 0;
    if (actualSpeed > 0.6) {
      this.walkBobPhase += dt * actualSpeed * (stairState.onStairs ? 1.85 : 1.45);
    } else {
      this.walkBobPhase = THREE.MathUtils.damp(this.walkBobPhase, 0, 6, dt);
    }
    const bobFt = actualSpeed > 0.6 ? Math.sin(this.walkBobPhase) * (stairState.onStairs ? 0.075 : 0.11) : 0;

    // Position first-person camera at realistic eye height (5.4 ft above floor/stair surface)
    const targetCamY = (this.playerFootYFt + 5.4 + bobFt) * F;

    this.camera.position.x = bpToWorldX(this.playerBpX);
    this.camera.position.z = bpToWorldZ(this.playerBpZ);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamY, 12, dt);

    // Compute clean look target from yaw & pitch (zero gimbal lock)
    const cosP = Math.cos(this.playerPitch);
    _vecB.set(
      this.camera.position.x - Math.sin(this.playerYaw) * cosP,
      this.camera.position.y + Math.sin(this.playerPitch),
      this.camera.position.z - Math.cos(this.playerYaw) * cosP,
    );
    this.camera.lookAt(_vecB);
  }

  private updateDoorsAndExploded(dt: number): void {
    // Smooth exponential spring animation on every hinged door leaf
    for (const dc of this.house.doorControllers) {
      if (Math.abs(dc.currentOpen - dc.targetOpen) > 0.001) {
        dc.currentOpen = THREE.MathUtils.damp(dc.currentOpen, dc.targetOpen, 7.5, dt);
        for (const p of dc.pivots) {
          p.pivot.rotation.y = p.closedRotY + p.swingDelta * dc.currentOpen;
        }
      }
    }

    // Smooth vertical exploded-floor separation
    if (Math.abs(this.explodedCurrent - this.explodedTarget) > 0.0005) {
      this.explodedCurrent = THREE.MathUtils.damp(
        this.explodedCurrent,
        this.explodedTarget,
        6.5,
        dt,
      );
      const extraGapFt = this.explodedCurrent * 10.5;
      for (const floor of FLOORS) {
        this.house.floorGroups[floor.id].position.y =
          (floor.elevationFt + floor.index * extraGapFt) * F;
      }
    }
  }

  private emitHudSnapshot(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudEmit < 120) return; // <= 8Hz throttled React updates
    this.lastHudEmit = now;

    const floorId: FloorId =
      this.cameraMode === 'walk' || this.cameraMode === 'tour'
        ? this.activeWalkFloor
        : this.viewFloor === 'all'
          ? this.activeWalkFloor
          : this.viewFloor;

    const room = getRoomAtPosition(floorId, this.playerBpX, this.playerBpZ);
    const near = findNearestDoor(floorId, this.playerBpX, this.playerBpZ, 5.8);
    const nearCtrl = near
      ? this.house.doorControllers.find((d) => d.spec.id === near.door.id)
      : null;

    this.callbacks.onHudUpdate({
      cameraMode: this.cameraMode,
      viewFloor: this.viewFloor,
      activeFloor: floorId,
      currentRoomId: room?.id ?? FLOOR_MAP[floorId].rooms[0].id,
      currentRoomName: this.cameraMode === 'tour' && this.tourRoomName ? this.tourRoomName : (room?.name ?? FLOOR_MAP[floorId].name),
      currentRoomDims: room?.dimensionsLabel ?? "32' × 38' Plot",
      playerBpX: this.playerBpX,
      playerBpZ: this.playerBpZ,
      playerYaw: this.playerYaw,
      nearbyDoor: near && nearCtrl
        ? {
            id: near.door.id,
            label: near.door.label,
            isOpen: nearCtrl.targetOpen > 0.5,
          }
        : null,
      blockedByDoorLabel: this.blockedByDoorLabel,
      tourProgress: this.tourProgress,
      tourPlaying: this.tourPlaying,
      tourCaption: this.tourCaption,
      tourRoomName: this.tourRoomName,
      isRecording: this.isRecording,
      rayReflectionsEnabled: this.rayReflectionsEnabled,
      isSoftwareGl: this.isSoftwareGl,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    if (!sync) {
      this.frameId = window.setTimeout(cb, 85);
      return;
    }
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 6);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 6);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = Math.max(0.001, (now - this.lastTickTime) / 1000);
    const dt = Math.min(0.08, rawDt);
    const tourDt = Math.min(0.55, rawDt);
    this.lastTickTime = now;

    this.updateDoorsAndExploded(dt);

    if (this.cameraMode === 'walk') {
      this.updateWalkPhysics(dt);
    } else if (this.cameraMode === 'tour') {
      if (this.tourPlaying) {
        this.tourProgress += (tourDt * this.tourSpeed) / this.activeTour.durationSec;
        if (this.tourProgress >= 1) {
          this.tourProgress = 1;
          this.tourPlaying = false;
          if (this.isRecording) {
            this.stopRecording();
          }
        }
        this.applyTourPoseNow(false, tourDt);
      }
    } else {
      // Smooth orbit/top camera transitions
      if (this.camTransition.active) {
        const k = 6.5;
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTransition.pos.x, k, dt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTransition.pos.y, k, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTransition.pos.z, k, dt);
        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camTransition.target.x, k, dt);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camTransition.target.y, k, dt);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camTransition.target.z, k, dt);
        if (this.camera.position.distanceTo(this.camTransition.pos) < 0.08) {
          this.camTransition.active = false;
        }
      }
      this.controls.update();
      // Keep blueprint radar synced to orbit focus point
      this.playerBpX = worldToBpX(this.controls.target.x);
      this.playerBpZ = worldToBpZ(this.controls.target.z);
    }

    this.renderer.render(this.scene, this.camera);
    this.emitHudSnapshot(false);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public handleResize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('webglcontextlost', this.onContextLost);

    if (this.isRecording) {
      this.stopRecording();
    }

    this.controls.dispose();
    this.mats.dispose();
    this.house.exteriorNightLedMat.dispose();
    for (const ctrl of Object.values(this.house.roomLights)) {
      ctrl.ledStripMat.dispose();
      ctrl.recessedBulbMat.dispose();
    }
    this.pmremEnvTex.dispose();
    this.cubeRenderTarget?.dispose();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });

    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
