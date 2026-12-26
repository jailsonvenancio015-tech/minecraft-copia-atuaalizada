/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * World Block: Orbis — High-Performance Offline Three.js Engine
 * Features:
 *  - Hytale WorldGen V2 (Zones 1-4, biome-up terrain, slope strata, caves,
 *    Zone 4 subterranean jungles, contextual prefabs, optional floating islands)
 *  - Single 1024x1024 merged atlas (900+ blocks: core + 673 MCX + custom)
 *  - Dynamic Hytale zone sky/fog/light color cross-fading
 *  - V48-style vertex-colored Horizon LOD skirt extending vistas seamlessly
 *  - 35+ Build Tools with mirror, repeat, undo/redo, ghost preview
 *  - Procedural Structure Builder (F7) with live preview box
 *  - 1st/3rd person PlayerAvatar with custom 64x64/64x32/HD skins
 *  - Pooled zero-GC particle bursts, procedural Web Audio foley
 *  - Full software-WebGL (SwiftShader) guard with afterDraw pacing
 */

import * as THREE from 'three';
import type {
  BlockDef,
  CameraPerspective,
  GameMode,
  HytaleZoneId,
  PerfConfig,
  StructureBuildConfig,
  TimeMode,
  WeatherMode,
  WorldConfig,
  WorldSaveData,
} from '../../types/game.ts';
import {
  BLOCK_SIZE,
  CHUNK_SIZE,
  isSolidBlock,
  WORLD_MAX_Y,
} from '../blocks.ts';
import {
  computeChunkPriority,
  computeDoubleJumpVelocity,
  computeFallDamage,
  computeJumpVelocity,
  computeWaterDepthOverlay,
  type WaterOverlayState,
} from '../physics.ts';
import {
  DEFAULT_BUILD_CONFIG,
  generateShapeCells,
  type BuildToolConfig,
} from '../buildTools.ts';
import {
  generateStructureBlueprint,
  getStructureBounds,
} from '../structureBuilder.ts';
import { WorldGenerator } from '../worldgen/worldGen.ts';
import { ZONE_PALETTES } from '../worldgen/zones.ts';
import { SoundEngine } from './audio.ts';
import { ChunkAtlasManager, generateSpecialBlockCanvas } from './ChunkMesher.ts';
import { PlayerAvatar } from './PlayerAvatar.ts';

export type EngineMode = 'title' | 'loading' | 'playing' | 'paused';

export interface HudSnapshot {
  mode: EngineMode;
  gameMode: GameMode;
  worldName: string;
  fps: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  zoneId: HytaleZoneId;
  zoneName: string;
  zoneTier: string;
  zoneAccent: string;
  biomeName: string;
  timeMode: TimeMode;
  weather: WeatherMode;
  perspective: CameraPerspective;
  flying: boolean;
  noclip: boolean;
  crouching: boolean;
  flashlight: boolean;
  pointerLocked: boolean;
  hp: number;
  maxHp: number;
  food: number;
  maxFood: number;
  waterOverlay: WaterOverlayState;
  targetBlockId: number;
  targetBlockName: string;
  targetDistance: number;
  loadedChunks: number;
  queuedChunks: number;
  changesCount: number;
  loadProgress: number; // 0..1
  buildMode: string;
  buildAnchorSet: boolean;
  undoCount: number;
  redoCount: number;
  structurePreviewActive: boolean;
  deathFlash: boolean;
  toastText: string;
  activeEffect: string;
}

interface ChunkEntry {
  key: string;
  cx: number;
  cz: number;
  group: THREE.Group;
  opaqueMesh: THREE.Mesh | null;
  specialGroup: THREE.Group | null;
}

interface VoxelChange {
  id: number;
  s?: string | number;
}

interface ParticleItem {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

const DEFAULT_WORLD_CONFIG: WorldConfig = {
  seed: 202604,
  worldType: 'orbis',
  biomePreference: 'mixed',
  startZone: 'emerald_grove',
  zoneScale: 1.0,
  mountainStrength: 1.0,
  riverStrength: 1.0,
  caveDensity: 1.0,
  enableSubJungle: true,
  enableFloatingIslands: true,
  enableTrees: true,
  enableStructures: true,
  enableDecor: true,
  enableCaves: true,
  enableRavines: true,
  terrainScale: 1.0,
  seaLevel: 16,
  startTime: 0,
};

function chunkKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}
function blockKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

export class GameEngine {
  private readonly container: HTMLElement;
  private readonly onHudUpdate: (snap: HudSnapshot) => void;
  private readonly onAutoSave: (save: WorldSaveData) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private flashlight!: THREE.PointLight;
  private cloudGroup = new THREE.Group();
  private horizonMesh: THREE.Mesh | null = null;
  private highlightMesh!: THREE.LineSegments;
  private structurePreviewBox!: THREE.LineSegments;
  private buildGhostGroup = new THREE.Group();
  private waterGroup = new THREE.Group();

  private atlas!: ChunkAtlasManager;
  private avatar!: PlayerAvatar;
  private audio = new SoundEngine();

  private isSoftwareGl = false;
  private rafId: number | null = null;
  private timerId: number | null = null;
  private disposed = false;
  private lastFrameMs = 0;
  private hudTimer = 0;
  private fpsSamples = 0;
  private fpsAccum = 0;
  private currentFps = 60;

  // World & Registry
  private registry: Record<number, BlockDef> = {};
  private worldName = 'Orbis';
  private worldConfig: WorldConfig = { ...DEFAULT_WORLD_CONFIG };
  private worldGen: WorldGenerator;
  private perf: PerfConfig;
  private changes = new Map<string, VoxelChange>();
  private chunks = new Map<string, ChunkEntry>();
  private chunkQueue: Array<{ cx: number; cz: number; key: string }> = [];
  private queuedSet = new Set<string>();
  private lastPlayerChunkKey = '';
  private lastHorizonCenterX = 99999;
  private lastHorizonCenterZ = 99999;

  // Shared Geometries & Materials for special blocks
  private sharedBoxGeo = new THREE.BoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
  private sharedSlabGeo = new THREE.BoxGeometry(BLOCK_SIZE, BLOCK_SIZE * 0.5, BLOCK_SIZE);
  private sharedCrossGeo: THREE.BufferGeometry;
  private specialMatCache = new Map<number, THREE.Material>();
  private liquidWaterMat!: THREE.MeshStandardMaterial;
  private liquidLavaMat!: THREE.MeshStandardMaterial;
  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleItem[] = [];
  private particleCursor = 0;

  // Scratch math (zero GC in hot loop!)
  private readonly _v1 = new THREE.Vector3();
  private readonly _v2 = new THREE.Vector3();
  private readonly _v3 = new THREE.Vector3();
  private readonly _m4 = new THREE.Matrix4();
  private readonly _cSky = new THREE.Color(0x76b8f2);
  private readonly _cFog = new THREE.Color(0x9fd0f5);
  private readonly _cSun = new THREE.Color(0xfff5db);
  private readonly _cHemiSky = new THREE.Color(0x9dd4ff);
  private readonly _cHemiGround = new THREE.Color(0x4b6e3c);
  private readonly _cTarget = new THREE.Color();

  // State machine
  private mode: EngineMode = 'title';
  private gameMode: GameMode = 'creative';
  private timeMode: TimeMode = 0;
  private weather: WeatherMode = 'clear';
  private perspective: CameraPerspective = 'first';
  private pointerLocked = false;
  private draggingLook = false;
  private lastMouseX = 0;
  private lastMouseY = 0;

  // Player state
  private px = 0;
  private py = 44;
  private pz = 0;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private yaw = 0.6;
  private pitch = -0.15;
  private onGround = false;
  private flying = false;
  private noclip = false;
  private crouching = false;
  private flashlightOn = false;
  private jumpsUsed = 0;
  private peakFallY = 0;
  private wasInWater = false;
  private airSec = 15;
  private hp = 20;
  private maxHp = 20;
  private food = 20;
  private maxFood = 20;
  private walkDist = 0;
  private stepDist = 0;
  private respawnPoint: { x: number; y: number; z: number } | null = null;
  private deathFlashTimer = 0;
  private activeEffect = '';
  private toastText = '';
  private toastTimer = 0;
  private autoSaveTimer = 0;
  private tourTime = 0;
  private lastActionMs = 0;
  private zoomHeld = false;
  private baseTitleY = 88;

  // Hotbar & Tools
  private hotbar: number[] = [4, 2, 5, 95, 9, 176, 150, 40];
  private selectedSlot = 0;
  private buildMode = 'normal';
  private buildAnchor: { x: number; y: number; z: number } | null = null;
  private buildConfig: BuildToolConfig = { ...DEFAULT_BUILD_CONFIG };
  private undoStack: Array<Array<{ x: number; y: number; z: number; prev: VoxelChange | undefined; next: VoxelChange | undefined }>> = [];
  private redoStack: Array<Array<{ x: number; y: number; z: number; prev: VoxelChange | undefined; next: VoxelChange | undefined }>> = [];
  private structureConfig: StructureBuildConfig | null = null;
  private targetHit: { bx: number; by: number; bz: number; nx: number; ny: number; nz: number; dist: number; id: number } | null = null;

  // Input state
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private loadingExpectedChunks = 9;
  private loadingBuiltChunks = 0;
  private resizeObs: ResizeObserver | null = null;

  constructor(opts: {
    container: HTMLElement;
    registry: Record<number, BlockDef>;
    perf: PerfConfig;
    onHudUpdate: (snap: HudSnapshot) => void;
    onAutoSave: (save: WorldSaveData) => void;
  }) {
    this.container = opts.container;
    this.registry = opts.registry;
    this.perf = opts.perf;
    this.onHudUpdate = opts.onHudUpdate;
    this.onAutoSave = opts.onAutoSave;
    this.audio.enabled = opts.perf.audio;

    this.worldGen = new WorldGenerator(this.worldConfig);
    this.sharedCrossGeo = this.createCrossGeometry();

    this.initRenderer();
    this.initScene();
    this.initParticles();
    this.bindEvents();

    // Immediate gorgeous Title Screen flyover world
    this.buildHorizonLod(0, 0);
    this.enqueueChunksAround(0, 0, this.isSoftwareGl ? 1 : Math.min(3, this.perf.renderDist));
    this.lastFrameMs = performance.now();
    this.scheduleNextFrame();
  }

  private createCrossGeometry(): THREE.BufferGeometry {
    const s = BLOCK_SIZE * 0.48;
    const h = BLOCK_SIZE;
    const verts = new Float32Array([
      -s, 0, -s,   s, 0, s,    s, h, s,   -s, 0, -s,   s, h, s,   -s, h, -s,
      -s, 0, s,    s, 0, -s,   s, h, -s,  -s, 0, s,    s, h, -s,  -s, h, s,
    ]);
    const uvs = new Float32Array([
      0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1,
      0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  private initRenderer(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    // Detect software WebGL early before configuring shadows/AA
    let software = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
        if (/swiftshader|llvmpipe|software/i.test(name)) software = true;
      }
    } catch {
      software = false;
    }
    this.isSoftwareGl = software;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !software,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = (this.perf.exposure || 1.08) * 1.15;
    const dpr = software ? 0.75 : Math.min(window.devicePixelRatio || 1, 2) * ((this.perf.pixelRatio || 100) / 100);
    this.renderer.setPixelRatio(Math.max(0.5, dpr));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !software && Boolean(this.perf.shadows);
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('tabindex', '0');
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());

    this.container.innerHTML = '';
    this.container.appendChild(canvas);

    this.atlas = new ChunkAtlasManager(software ? 1 : this.renderer.capabilities.getMaxAnisotropy(), software);
  }

  private initScene(): void {
    this.scene = new THREE.Scene();
    this.scene.background = this._cSky.clone();
    this.scene.fog = new THREE.FogExp2(this._cFog.getHex(), 0.0052);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(this.perf.fov || 75, w / Math.max(1, h), 0.25, 680);

    // Warm/cool contrast radiant Hytale daylight rig (Three.js r155+ physical units)
    this.hemiLight = new THREE.HemisphereLight(0xbbe4ff, 0x628250, 1.55);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6e0, 2.55);
    this.sunLight.position.set(60, 120, 48);
    this.sunLight.castShadow = !this.isSoftwareGl && this.perf.shadows;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.04;
    const d = 56;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.flashlight = new THREE.PointLight(0xfff0cc, 0, 26, 1.5);
    this.scene.add(this.flashlight);

    // Shared liquid materials
    this.liquidWaterMat = new THREE.MeshStandardMaterial({
      color: 0x2689c7,
      transparent: true,
      opacity: 0.72,
      roughness: 0.14,
      metalness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.liquidLavaMat = new THREE.MeshStandardMaterial({
      color: 0xff6b1a,
      emissive: 0xff4500,
      emissiveIntensity: 0.85,
      roughness: 0.35,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    // Voxel clouds layer
    this.buildClouds();
    this.scene.add(this.cloudGroup);
    this.scene.add(this.waterGroup);

    // Player articulated avatar
    this.avatar = new PlayerAvatar({ showNametag: false });
    this.avatar.root.visible = false;
    this.scene.add(this.avatar.root);

    // Block target highlight outline
    const edges = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(BLOCK_SIZE + 0.04, BLOCK_SIZE + 0.04, BLOCK_SIZE + 0.04),
    );
    this.highlightMesh = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
    );
    this.highlightMesh.visible = false;
    this.scene.add(this.highlightMesh);

    // Structure preview wireframe box (F7)
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    this.structurePreviewBox = new THREE.LineSegments(
      boxEdges,
      new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.9 }),
    );
    this.structurePreviewBox.visible = false;
    this.scene.add(this.structurePreviewBox);

    this.scene.add(this.buildGhostGroup);
  }

  private buildClouds(): void {
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
    });
    const geo = new THREE.BoxGeometry(18, 3.2, 12);
    const mesh = new THREE.InstancedMesh(geo, cloudMat, 28);
    let seed = 409;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    };
    for (let i = 0; i < 28; i++) {
      this._v1.set((rnd() - 0.5) * 420, 146 + rnd() * 22, (rnd() - 0.5) * 420);
      this._v2.set(0.8 + rnd() * 1.9, 0.7 + rnd() * 0.6, 0.8 + rnd() * 1.8);
      this._m4.compose(this._v1, new THREE.Quaternion(), this._v2);
      mesh.setMatrixAt(i, this._m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    this.cloudGroup.add(mesh);
  }

  private initParticles(): void {
    const maxP = 180;
    const geo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(geo, mat, maxP);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < maxP; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 1,
        color: new THREE.Color(0xffffff),
      });
      this._m4.makeTranslation(0, -999, 0);
      this.particleMesh.setMatrixAt(i, this._m4);
      this.particleMesh.setColorAt(i, new THREE.Color(0xffffff));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);
  }

  private spawnParticles(wx: number, wy: number, wz: number, colorHex: number, count = 8): void {
    if (!this.perf.particlesOn) return;
    const baseColor = new THREE.Color(colorHex);
    const n = Math.min(count, 20);
    for (let i = 0; i < n; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;
      p.active = true;
      p.x = wx + (Math.random() - 0.5) * 1.4;
      p.y = wy + (Math.random() - 0.5) * 1.2;
      p.z = wz + (Math.random() - 0.5) * 1.4;
      p.vx = (Math.random() - 0.5) * 6.5;
      p.vy = 2.5 + Math.random() * 5.5;
      p.vz = (Math.random() - 0.5) * 6.5;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.35;
      p.size = 0.65 + Math.random() * 0.7;
      p.color.copy(baseColor).offsetHSL(0, 0, (Math.random() - 0.5) * 0.14);
    }
  }

  private updateParticles(dt: number): void {
    let any = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      any = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this._m4.makeTranslation(0, -999, 0);
        this.particleMesh.setMatrixAt(i, this._m4);
        continue;
      }
      p.vy -= 18 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const sc = p.size * (1 - p.life / p.maxLife);
      this._m4.makeScale(sc, sc, sc);
      this._m4.setPosition(p.x, p.y, p.z);
      this.particleMesh.setMatrixAt(i, this._m4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (any) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  // ===== V48-style Horizon LOD Skirt for expansive Hytale vistas =====
  private buildHorizonLod(centerBx: number, centerBz: number): void {
    if (!this.perf.simRender) {
      if (this.horizonMesh) {
        this.horizonMesh.visible = false;
      }
      return;
    }
    this.lastHorizonCenterX = centerBx;
    this.lastHorizonCenterZ = centerBz;

    if (this.horizonMesh) {
      this.scene.remove(this.horizonMesh);
      this.horizonMesh.geometry.dispose();
      (this.horizonMesh.material as THREE.Material).dispose();
      this.horizonMesh = null;
    }

    const segs = this.isSoftwareGl ? 32 : 44;
    const step = 6; // blocks per LOD quad
    const half = (segs * step) / 2;
    const effectiveDist = this.isSoftwareGl ? 1 : this.perf.renderDist;
    const activeRadius = (effectiveDist + 0.35) * CHUNK_SIZE;
    const positions = new Float32Array((segs + 1) * (segs + 1) * 3);
    const colors = new Float32Array((segs + 1) * (segs + 1) * 3);
    const indices: number[] = [];
    const colTmp = new THREE.Color();

    let vi = 0;
    for (let gz = 0; gz <= segs; gz++) {
      for (let gx = 0; gx <= segs; gx++) {
        const bx = Math.round(centerBx - half + gx * step);
        const bz = Math.round(centerBz - half + gz * step);
        const col = this.worldGen.getColumn(bx, bz);
        const distFromEdge = Math.max(Math.abs(bx - centerBx), Math.abs(bz - centerBz)) - activeRadius;
        const edgeDip = distFromEdge < step * 1.5 ? 1.2 : 0.25;
        const yBlocks = Math.max(col.surfaceY, this.worldGen.seaLevel) - edgeDip;

        positions[vi * 3] = bx * BLOCK_SIZE;
        positions[vi * 3 + 1] = yBlocks * BLOCK_SIZE;
        positions[vi * 3 + 2] = bz * BLOCK_SIZE;

        // Zone & elevation color tinting
        if (col.surfaceY < this.worldGen.seaLevel) {
          colTmp.setHex(col.zone === 'devastated_lands' ? 0xd9480f : col.zone === 'borea' ? 0x99c8e8 : 0x2674ad);
        } else if (col.zone === 'howling_sands') {
          colTmp.setHex(col.biome === 'sands_mesa' || col.biome === 'sands_canyon' ? 0xb55d3c : 0xd4b274);
        } else if (col.zone === 'borea') {
          colTmp.setHex(col.slope > 1.7 ? 0x6b7785 : 0xd9e8f5);
        } else if (col.zone === 'devastated_lands') {
          colTmp.setHex(col.biome === 'devastated_obsidian' ? 0x262133 : 0x453937);
        } else if (col.biome === 'emerald_cherry') {
          colTmp.setHex(0xd992aa);
        } else if (col.biome === 'emerald_autumn') {
          colTmp.setHex(0xb8763a);
        } else {
          colTmp.setHex(col.slope > 2.0 ? 0x737373 : 0x4f8a42);
        }
        colors[vi * 3] = colTmp.r;
        colors[vi * 3 + 1] = colTmp.g;
        colors[vi * 3 + 2] = colTmp.b;
        vi++;
      }
    }

    for (let gz = 0; gz < segs; gz++) {
      for (let gx = 0; gx < segs; gx++) {
        const bx = centerBx - half + (gx + 0.5) * step;
        const bz = centerBz - half + (gz + 0.5) * step;
        // Skip interior squares already covered by high-detail voxel chunks
        if (Math.abs(bx - centerBx) < activeRadius - step && Math.abs(bz - centerBz) < activeRadius - step) {
          continue;
        }
        const a = gz * (segs + 1) + gx;
        const b = a + 1;
        const c = a + segs + 1;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    if (indices.length === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    this.horizonMesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.horizonMesh);
  }

  // ===== World Lifecycle =====
  loadWorld(save: WorldSaveData): void {
    this.clearChunks();
    this.worldName = save.name;
    this.worldConfig = { ...DEFAULT_WORLD_CONFIG, ...save.config };
    this.worldGen = new WorldGenerator(this.worldConfig);
    this.changes.clear();
    for (const [k, v] of save.changes || []) {
      this.changes.set(k, v);
    }
    this.gameMode = save.config.sv?.mode || 'creative';
    this.timeMode = save.timeMode ?? save.config.startTime ?? 0;
    this.weather = save.weather || 'clear';
    this.undoStack = [];
    this.redoStack = [];
    this.buildAnchor = null;

    if (save.playerPos) {
      this.px = save.playerPos.x;
      this.py = save.playerPos.y;
      this.pz = save.playerPos.z;
      this.yaw = save.playerPos.yaw;
      this.pitch = save.playerPos.pitch;
      this.flying = Boolean(save.playerPos.flying);
    } else {
      const sp = this.worldGen.findSpawnPoint();
      this.px = (sp.x + 0.5) * BLOCK_SIZE;
      this.py = sp.y * BLOCK_SIZE;
      this.pz = (sp.z + 0.5) * BLOCK_SIZE;
      this.yaw = 0.5;
      this.pitch = -0.1;
      this.flying = Boolean(this.worldConfig.startFlying);
    }
    this.respawnPoint = save.respawnPoint || { x: this.px, y: this.py, z: this.pz };
    this.vx = this.vy = this.vz = 0;
    this.hp = save.config.sv?.hp ?? 20;
    this.food = save.config.sv?.food ?? 20;
    this.airSec = this.perf.waterAirSec || 15;
    this.peakFallY = this.py;

    const pcx = Math.floor(this.px / (CHUNK_SIZE * BLOCK_SIZE));
    const pcz = Math.floor(this.pz / (CHUNK_SIZE * BLOCK_SIZE));
    this.lastPlayerChunkKey = chunkKey(pcx, pcz);

    const loadRadius = this.isSoftwareGl ? Math.min(2, this.perf.renderDist) : Math.min(3, this.perf.renderDist);
    this.loadingExpectedChunks = (loadRadius * 2 + 1) * (loadRadius * 2 + 1);
    this.loadingBuiltChunks = 0;
    this.mode = 'loading';
    document.body.dataset.state = 'loading';

    this.buildHorizonLod(Math.floor(this.px / BLOCK_SIZE), Math.floor(this.pz / BLOCK_SIZE));
    this.enqueueChunksAround(pcx, pcz, this.isSoftwareGl ? Math.min(2, this.perf.renderDist) : this.perf.renderDist);
    // Synchronously build immediate 3x3 ring around spawn so frame 1 is solid!
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        this.buildChunk(pcx + dx, pcz + dz);
        this.loadingBuiltChunks++;
      }
    }

    this.mode = 'playing';
    document.body.dataset.state = 'playing';
    this.clearHeldInputs();
    this.pushHudSnapshot();
    this.showToast(`Bem-vindo a ${save.name}`);
  }

  enterTitleMode(): void {
    this.exitPointerLock();
    this.clearHeldInputs();
    this.mode = 'title';
    document.body.dataset.state = 'title';
    this.avatar.root.visible = false;
    this.highlightMesh.visible = false;
    this.structurePreviewBox.visible = false;
    this.pushHudSnapshot();
  }

  setPaused(paused: boolean): void {
    if (this.mode === 'title' || this.mode === 'loading') return;
    if (paused) {
      this.exitPointerLock();
      this.clearHeldInputs();
      this.mode = 'paused';
      document.body.dataset.state = 'paused';
    } else {
      this.mode = 'playing';
      document.body.dataset.state = 'playing';
      this.clearHeldInputs();
      this.renderer.domElement.focus();
    }
    this.pushHudSnapshot();
  }

  resumeFromModal(): void {
    if (this.mode === 'playing') {
      this.clearHeldInputs();
      this.renderer.domElement.focus();
    }
  }

  requestPointerLock(): void {
    if (this.mode !== 'playing') return;
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // ignore if blocked by iframe/browser
    }
  }

  exitPointerLock(): void {
    try {
      if (document.pointerLockElement) document.exitPointerLock?.();
    } catch {
      // ignore
    }
  }

  private clearHeldInputs(): void {
    this.keys.clear();
    this.draggingLook = false;
    this.touchMove.x = 0;
    this.touchMove.y = 0;
  }

  // ===== Getters / Setters for React UI =====
  syncRegistry(reg: Record<number, BlockDef>): void {
    this.registry = reg;
    this.atlas.markRegistryDirty();
    this.specialMatCache.clear();
    // Rebuild loaded chunks lightly when custom blocks change
    for (const entry of this.chunks.values()) {
      this.enqueueChunk(entry.cx, entry.cz);
    }
  }

  applyPerfConfig(perf: PerfConfig): void {
    const oldDist = this.perf.renderDist;
    this.perf = perf;
    this.audio.enabled = perf.audio;
    this.renderer.toneMappingExposure = (perf.exposure || 1.08) * 1.15;
    const dpr = this.isSoftwareGl ? 0.75 : Math.min(window.devicePixelRatio || 1, 2) * ((perf.pixelRatio || 100) / 100);
    this.renderer.setPixelRatio(Math.max(0.5, dpr));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && Boolean(perf.shadows);
    this.sunLight.castShadow = !this.isSoftwareGl && Boolean(perf.shadows);
    this.cloudGroup.visible = perf.clouds;
    if (this.horizonMesh) this.horizonMesh.visible = perf.simRender;
    if (oldDist !== perf.renderDist) {
      const pcx = Math.floor(this.px / (CHUNK_SIZE * BLOCK_SIZE));
      const pcz = Math.floor(this.pz / (CHUNK_SIZE * BLOCK_SIZE));
      this.enqueueChunksAround(pcx, pcz, this.isSoftwareGl ? Math.min(2, perf.renderDist) : perf.renderDist);
      this.buildHorizonLod(Math.floor(this.px / BLOCK_SIZE), Math.floor(this.pz / BLOCK_SIZE));
    }
  }

  setSkin(dataUrl: string, model: 'classic' | 'slim'): void {
    this.avatar.setSkin(dataUrl, model);
  }

  setHotbar(hotbar: number[], selectedSlot: number): void {
    this.hotbar = hotbar.slice(0, 8);
    this.selectedSlot = Math.max(0, Math.min(7, selectedSlot));
    this.pushHudSnapshot();
  }

  setGameMode(gm: GameMode): void {
    this.gameMode = gm;
    if (gm === 'survival') this.flying = false;
    this.showToast(gm === 'creative' ? 'Modo Criativo' : 'Modo Sobrevivência');
    this.pushHudSnapshot();
  }

  setTimeMode(t: TimeMode): void {
    this.timeMode = t;
    this.pushHudSnapshot();
  }

  setWeather(w: WeatherMode): void {
    this.weather = w;
    this.pushHudSnapshot();
  }

  setBuildMode(mode: string, opts?: Partial<BuildToolConfig>): void {
    this.buildMode = mode;
    this.buildAnchor = null;
    if (opts) this.buildConfig = { ...this.buildConfig, ...opts };
    this.clearGhostPreview();
    this.showToast(`Construção: ${mode}`);
    this.pushHudSnapshot();
  }

  setStructurePreview(cfg: StructureBuildConfig | null): void {
    this.structureConfig = cfg;
    if (!cfg) {
      this.structurePreviewBox.visible = false;
    }
    this.pushHudSnapshot();
  }

  placeCurrentStructure(): boolean {
    if (!this.structureConfig) return false;
    const bp = generateStructureBlueprint(this.structureConfig);
    const originX = Math.floor(this.px / BLOCK_SIZE + Math.sin(this.yaw) * 14);
    const originZ = Math.floor(this.pz / BLOCK_SIZE + Math.cos(this.yaw) * -14);
    const baseY = this.worldGen.getSurfaceHeight(originX, originZ) + 1;

    const ops: Array<{ x: number; y: number; z: number; prev: VoxelChange | undefined; next: VoxelChange | undefined }> = [];
    if (this.structureConfig.flatten) {
      const b = getStructureBounds(this.structureConfig);
      for (let x = -b.rx; x <= b.rx; x++) {
        for (let z = -b.rz; z <= b.rz; z++) {
          for (let y = baseY - 4; y < baseY; y++) {
            const wx = originX + x;
            const wz = originZ + z;
            if (this.getBlockId(wx, y, wz) === 0) {
              ops.push({ x: wx, y, z: wz, prev: this.changes.get(blockKey(wx, y, wz)), next: { id: 2 } });
            }
          }
          for (let y = baseY; y <= baseY + 6; y++) {
            const wx = originX + x;
            const wz = originZ + z;
            if (this.getBlockId(wx, y, wz) !== 0) {
              ops.push({ x: wx, y, z: wz, prev: this.changes.get(blockKey(wx, y, wz)), next: { id: 0 } });
            }
          }
        }
      }
    }

    for (const v of bp) {
      const wx = originX + v.x;
      const wy = baseY + v.y;
      const wz = originZ + v.z;
      if (wy < 1 || wy >= WORLD_MAX_Y) continue;
      ops.push({ x: wx, y: wy, z: wz, prev: this.changes.get(blockKey(wx, wy, wz)), next: { id: v.id } });
    }
    this.commitBatch(ops);
    this.structureConfig = null;
    this.structurePreviewBox.visible = false;
    this.audio.playPlace('stone');
    this.showToast(`Estrutura construída (${bp.length} blocos)`);
    return true;
  }

  undo(): void {
    const batch = this.undoStack.pop();
    if (!batch) {
      this.showToast('Nada para desfazer');
      return;
    }
    const touched = new Set<string>();
    for (let i = batch.length - 1; i >= 0; i--) {
      const op = batch[i];
      const k = blockKey(op.x, op.y, op.z);
      if (op.prev) this.changes.set(k, op.prev);
      else this.changes.delete(k);
      this.markBlockDirty(op.x, op.z, touched);
    }
    this.redoStack.push(batch);
    this.rebuildTouchedChunks(touched);
    this.showToast(`Desfeito (${batch.length} blocos)`);
  }

  redo(): void {
    const batch = this.redoStack.pop();
    if (!batch) {
      this.showToast('Nada para refazer');
      return;
    }
    const touched = new Set<string>();
    for (const op of batch) {
      const k = blockKey(op.x, op.y, op.z);
      if (op.next) this.changes.set(k, op.next);
      else this.changes.delete(k);
      this.markBlockDirty(op.x, op.z, touched);
    }
    this.undoStack.push(batch);
    this.rebuildTouchedChunks(touched);
    this.showToast(`Refeito (${batch.length} blocos)`);
  }

  teleportToZone(targetZone: HytaleZoneId): void {
    const bx = Math.floor(this.px / BLOCK_SIZE);
    const bz = Math.floor(this.pz / BLOCK_SIZE);
    for (let r = 0; r <= 960; r += 32) {
      const steps = r === 0 ? 1 : 12;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const tx = Math.round(bx + Math.cos(a) * r);
        const tz = Math.round(bz + Math.sin(a) * r);
        if (this.worldGen.getZoneAt(tx, tz) === targetZone) {
          const sy = this.worldGen.getSurfaceHeight(tx, tz);
          this.teleportToBlocks(tx, Math.max(this.worldGen.seaLevel + 2, sy + 2), tz);
          this.audio.playTeleport();
          this.showToast(`Teleportado para ${ZONE_PALETTES[targetZone].name}`);
          return;
        }
      }
    }
    this.showToast('Zona não encontrada por perto.');
  }

  teleportToBlocks(bx: number, by: number, bz: number): void {
    this.px = (bx + 0.5) * BLOCK_SIZE;
    this.py = by * BLOCK_SIZE;
    this.pz = (bz + 0.5) * BLOCK_SIZE;
    this.vx = this.vy = this.vz = 0;
    this.peakFallY = this.py;
    const pcx = Math.floor(bx / CHUNK_SIZE);
    const pcz = Math.floor(bz / CHUNK_SIZE);
    this.enqueueChunksAround(pcx, pcz, this.isSoftwareGl ? Math.min(2, this.perf.renderDist) : this.perf.renderDist);
    this.buildHorizonLod(bx, bz);
    this.pushHudSnapshot();
  }

  toggleFly(): void {
    this.flying = !this.flying;
    if (this.flying) this.vy = 0;
    this.showToast(this.flying ? 'Voo ativado' : 'Voo desativado');
    this.pushHudSnapshot();
  }

  togglePerspective(): void {
    this.perspective =
      this.perspective === 'first'
        ? 'third_back'
        : this.perspective === 'third_back'
          ? 'third_front'
          : 'first';
    this.pushHudSnapshot();
  }

  toggleFlashlight(): void {
    this.flashlightOn = !this.flashlightOn;
    this.showToast(this.flashlightOn ? 'Lanterna ligada' : 'Lanterna desligada');
  }

  healPlayer(): void {
    this.hp = this.maxHp;
    this.showToast('Vida restaurada');
  }

  feedPlayer(): void {
    this.food = this.maxFood;
    this.showToast('Fome restaurada');
  }

  setRespawnHere(): void {
    this.respawnPoint = { x: this.px, y: this.py, z: this.pz };
    this.showToast('Ponto de respawn definido');
  }

  respawnPlayer(): void {
    const sp = this.respawnPoint || { x: 0, y: 40, z: 0 };
    this.px = sp.x;
    this.py = sp.y;
    this.pz = sp.z;
    this.vx = this.vy = this.vz = 0;
    this.hp = this.maxHp;
    this.food = this.maxFood;
    this.airSec = this.perf.waterAirSec || 15;
    this.audio.playTeleport();
    this.showToast('Respawn concluído');
  }

  setTouchMove(x: number, y: number): void {
    this.touchMove.x = x;
    this.touchMove.y = y;
  }

  triggerTouchAction(action: 'jump' | 'break' | 'place'): void {
    if (action === 'jump') this.performJump();
    else if (action === 'break') this.breakTargetedBlock();
    else this.placeTargetedBlock();
  }

  buildSaveSnapshot(): WorldSaveData {
    return {
      name: this.worldName,
      savedAt: Date.now(),
      lastPlayed: Date.now(),
      config: { ...this.worldConfig },
      changes: Array.from(this.changes.entries()),
      playerPos: {
        x: this.px,
        y: this.py,
        z: this.pz,
        yaw: this.yaw,
        pitch: this.pitch,
        flying: this.flying,
      },
      respawnPoint: this.respawnPoint,
      timeMode: this.timeMode,
      weather: this.weather,
    };
  }

  showToast(text: string): void {
    this.toastText = text;
    this.toastTimer = 2.6;
  }

  // ===== Block Lookup & Chunks =====
  private getBlockId = (wx: number, wy: number, wz: number): number => {
    if (wy < 0 || wy >= WORLD_MAX_Y) return 0;
    const ch = this.changes.get(blockKey(wx, wy, wz));
    if (ch !== undefined) return ch.id;
    return this.worldGen.getBlock(wx, wy, wz);
  };

  private isOpaqueInAtlas = (def: BlockDef | undefined): boolean => {
    if (!def || def.item) return false;
    if (def.shape && def.shape !== 'full') return false;
    if (def.transparent || def.cutout) return false;
    return true;
  };

  private markBlockDirty(wx: number, wz: number, set: Set<string>): void {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    set.add(chunkKey(cx, cz));
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    if (lx === 0) set.add(chunkKey(cx - 1, cz));
    if (lx === CHUNK_SIZE - 1) set.add(chunkKey(cx + 1, cz));
    if (lz === 0) set.add(chunkKey(cx, cz - 1));
    if (lz === CHUNK_SIZE - 1) set.add(chunkKey(cx, cz + 1));
  }

  private rebuildTouchedChunks(touched: Set<string>): void {
    for (const k of touched) {
      const [cx, cz] = k.split(',').map(Number);
      if (this.chunks.has(k)) this.buildChunk(cx, cz);
    }
  }

  private commitBatch(
    ops: Array<{ x: number; y: number; z: number; prev: VoxelChange | undefined; next: VoxelChange | undefined }>,
  ): void {
    if (ops.length === 0) return;
    const touched = new Set<string>();
    for (const op of ops) {
      const k = blockKey(op.x, op.y, op.z);
      if (op.next) this.changes.set(k, op.next);
      else this.changes.delete(k);
      this.markBlockDirty(op.x, op.z, touched);
    }
    this.undoStack.push(ops);
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack = [];
    this.rebuildTouchedChunks(touched);
  }

  private enqueueChunk(cx: number, cz: number): void {
    const k = chunkKey(cx, cz);
    if (this.queuedSet.has(k)) return;
    this.queuedSet.add(k);
    this.chunkQueue.push({ cx, cz, key: k });
  }

  private enqueueChunksAround(pcx: number, pcz: number, radius: number): void {
    const r = Math.max(2, Math.min(8, radius));
    const lookDx = Math.sin(this.yaw);
    const lookDz = -Math.cos(this.yaw);

    // Prune far chunks
    for (const [k, entry] of this.chunks) {
      if (Math.max(Math.abs(entry.cx - pcx), Math.abs(entry.cz - pcz)) > r + 1) {
        this.disposeChunk(entry);
        this.chunks.delete(k);
      }
    }

    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const cx = pcx + dx;
        const cz = pcz + dz;
        const k = chunkKey(cx, cz);
        if (!this.chunks.has(k)) {
          this.enqueueChunk(cx, cz);
        }
      }
    }

    this.chunkQueue.sort(
      (a, b) =>
        computeChunkPriority(a.cx, a.cz, pcx, pcz, lookDx, lookDz) -
        computeChunkPriority(b.cx, b.cz, pcx, pcz, lookDx, lookDz),
    );
  }

  private getSpecialMaterial(def: BlockDef): THREE.Material {
    const cached = this.specialMatCache.get(def.id);
    if (cached) return cached;

    if (def.id === 10) return this.liquidWaterMat;
    if (def.id === 12) return this.liquidLavaMat;

    const isPlant = def.shape === 'cross' || def.cutout;
    const isLeaf =
      (def.id >= 50 && def.id <= 59) ||
      (def.id >= 110 && def.id <= 115) ||
      def.id === 68 ||
      /folha/i.test(def.name);
    const hasEmbeddedTex = Boolean(def.texture && def.texture.startsWith('data:image'));
    const useProceduralTex = !hasEmbeddedTex && !isPlant;
    const matProps = {
      color: hasEmbeddedTex || useProceduralTex ? 0xffffff : def.color,
      transparent: Boolean(def.transparent || def.id === 9 || def.id === 25 || def.id === 250) && !isLeaf,
      opacity: def.id === 9 ? 0.52 : def.id === 25 ? 0.78 : def.id === 250 ? 0.82 : (def.opacity ?? 1),
      emissive: def.emitLight || def.emissive ? new THREE.Color(def.emissive || def.color) : new THREE.Color(0x000000),
      emissiveIntensity: def.emitLight || def.emissive ? 0.65 : 0,
      side: isPlant || isLeaf ? THREE.DoubleSide : THREE.FrontSide,
      alphaTest: isLeaf ? 0.35 : isPlant ? 0.25 : 0,
    };
    const mat: THREE.MeshLambertMaterial | THREE.MeshStandardMaterial = this.isSoftwareGl
      ? new THREE.MeshLambertMaterial(matProps)
      : new THREE.MeshStandardMaterial({
          ...matProps,
          roughness: def.id === 25 || def.id === 9 ? 0.15 : 0.82,
          metalness: def.id === 250 ? 0.25 : 0.04,
        });

    if (hasEmbeddedTex && def.texture) {
      const img = new Image();
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.needsUpdate = true;
        mat.map = tex;
        mat.needsUpdate = true;
      };
      img.src = def.texture;
    } else if (useProceduralTex) {
      const texCanvas = generateSpecialBlockCanvas(def);
      const tex = new THREE.CanvasTexture(texCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      mat.map = tex;
      mat.needsUpdate = true;
    }

    this.specialMatCache.set(def.id, mat);
    return mat;
  }

  private buildChunk(cx: number, cz: number): void {
    const k = chunkKey(cx, cz);
    const existing = this.chunks.get(k);
    if (existing) {
      this.disposeChunk(existing);
      this.chunks.delete(k);
    }

    const group = new THREE.Group();
    const { opaqueMesh, specialCells } = this.atlas.buildOpaqueTerrainMesh(
      cx,
      cz,
      this.registry,
      this.getBlockId,
      this.isOpaqueInAtlas,
      !this.isSoftwareGl && this.perf.shadows,
    );

    if (opaqueMesh) {
      group.add(opaqueMesh);
    }

    // Group special cells (water, lava, glass, leaves, plants, crystals, slabs) by block ID into InstancedMeshes!
    let specialGroup: THREE.Group | null = null;
    if (specialCells.length > 0) {
      specialGroup = new THREE.Group();
      const byId = new Map<number, Array<{ wx: number; wy: number; wz: number }>>();
      for (const cell of specialCells) {
        const def = this.registry[cell.id];
        if (!def || def.item) continue;
        // Skip interior buried water/lava faces for massive FPS boost
        if (cell.id === 10 || cell.id === 12) {
          if (this.getBlockId(cell.wx, cell.wy + 1, cell.wz) === cell.id) continue;
        }
        let arr = byId.get(cell.id);
        if (!arr) {
          arr = [];
          byId.set(cell.id, arr);
        }
        arr.push(cell);
      }

      for (const [id, list] of byId) {
        const def = this.registry[id];
        if (!def) continue;
        const geo =
          def.shape === 'cross'
            ? this.sharedCrossGeo
            : def.shape === 'slab'
              ? this.sharedSlabGeo
              : this.sharedBoxGeo;
        const mat = this.getSpecialMaterial(def);
        const im = new THREE.InstancedMesh(geo, mat, list.length);
        const isPlant = def.shape === 'cross';
        const isLiquid = id === 10 || id === 12;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          const cxw = (c.wx + 0.5) * BLOCK_SIZE;
          const czw = (c.wz + 0.5) * BLOCK_SIZE;
          const cyw = isPlant
            ? c.wy * BLOCK_SIZE
            : def.shape === 'slab'
              ? c.wy * BLOCK_SIZE + BLOCK_SIZE * 0.25
              : isLiquid
                ? (c.wy + 0.44) * BLOCK_SIZE
                : (c.wy + 0.5) * BLOCK_SIZE;
          this._m4.makeTranslation(cxw, cyw, czw);
          if (isLiquid) {
            this._m4.scale(this._v1.set(1, 0.88, 1));
          }
          im.setMatrixAt(i, this._m4);
        }
        im.instanceMatrix.needsUpdate = true;
        specialGroup.add(im);
      }
      group.add(specialGroup);
    }

    this.scene.add(group);
    this.chunks.set(k, { key: k, cx, cz, group, opaqueMesh, specialGroup });
  }

  private disposeChunk(entry: ChunkEntry): void {
    this.scene.remove(entry.group);
    if (entry.opaqueMesh) {
      entry.opaqueMesh.geometry.dispose();
    }
    // Special geometries and materials are shared & cached, no per-chunk disposal needed
  }

  private clearChunks(): void {
    for (const entry of this.chunks.values()) {
      this.disposeChunk(entry);
    }
    this.chunks.clear();
    this.chunkQueue = [];
    this.queuedSet.clear();
  }

  // ===== Raycast & Block Interaction =====
  private updateTargetBlock(): void {
    if (this.mode !== 'playing') {
      this.targetHit = null;
      this.highlightMesh.visible = false;
      return;
    }

    const origin = this.camera.position;
    this.camera.getWorldDirection(this._v1).normalize();
    const maxDist = 11 * BLOCK_SIZE;
    const step = 0.2;

    let prevBx = Math.floor(origin.x / BLOCK_SIZE);
    let prevBy = Math.floor(origin.y / BLOCK_SIZE);
    let prevBz = Math.floor(origin.z / BLOCK_SIZE);

    this.targetHit = null;
    for (let d = 0.3; d <= maxDist; d += step) {
      const rx = origin.x + this._v1.x * d;
      const ry = origin.y + this._v1.y * d;
      const rz = origin.z + this._v1.z * d;
      const bx = Math.floor(rx / BLOCK_SIZE);
      const by = Math.floor(ry / BLOCK_SIZE);
      const bz = Math.floor(rz / BLOCK_SIZE);
      if (bx === prevBx && by === prevBy && bz === prevBz) continue;

      const id = this.getBlockId(bx, by, bz);
      const def = this.registry[id];
      if (id > 0 && id !== 10 && id !== 12 && def && !def.item) {
        this.targetHit = {
          bx,
          by,
          bz,
          nx: prevBx - bx,
          ny: prevBy - by,
          nz: prevBz - bz,
          dist: d / BLOCK_SIZE,
          id,
        };
        this.highlightMesh.position.set(
          (bx + 0.5) * BLOCK_SIZE,
          (by + 0.5) * BLOCK_SIZE,
          (bz + 0.5) * BLOCK_SIZE,
        );
        this.highlightMesh.visible = true;
        return;
      }
      prevBx = bx;
      prevBy = by;
      prevBz = bz;
    }
    this.highlightMesh.visible = false;
  }

  private breakTargetedBlock(): void {
    if (!this.targetHit || this.mode !== 'playing') return;
    const now = performance.now();
    if (now - this.lastActionMs < (this.perf.actionDelay || 90)) return;
    this.lastActionMs = now;

    const { bx, by, bz, id } = this.targetHit;
    if (id === 1 && this.gameMode === 'survival') return; // Bedrock unbreakable in survival
    const def = this.registry[id];
    const prev = this.changes.get(blockKey(bx, by, bz));
    this.commitBatch([{ x: bx, y: by, z: bz, prev, next: { id: 0 } }]);
    this.audio.playBreak(def?.soundType || 'stone');
    this.spawnParticles(
      (bx + 0.5) * BLOCK_SIZE,
      (by + 0.5) * BLOCK_SIZE,
      (bz + 0.5) * BLOCK_SIZE,
      def?.color || 0x888888,
      10,
    );
  }

  private placeTargetedBlock(): void {
    if (!this.targetHit || this.mode !== 'playing') return;
    const now = performance.now();
    if (now - this.lastActionMs < (this.perf.actionDelay || 90)) return;
    this.lastActionMs = now;

    const placeId = this.hotbar[this.selectedSlot] || 4;
    const def = this.registry[placeId];
    if (!def || def.item) return;

    const px = this.targetHit.bx + this.targetHit.nx;
    const py = this.targetHit.by + this.targetHit.ny;
    const pz = this.targetHit.bz + this.targetHit.nz;
    if (py < 0 || py >= WORLD_MAX_Y) return;

    if (this.buildMode !== 'normal') {
      if (!this.buildAnchor) {
        this.buildAnchor = { x: px, y: py, z: pz };
        this.showToast(`Âncora definida em ${px}, ${py}, ${pz}. Clique direito no destino.`);
        this.pushHudSnapshot();
        return;
      }
      const res = generateShapeCells(
        this.buildMode,
        this.buildAnchor,
        { x: px, y: py, z: pz },
        this.buildConfig,
        12000,
        this.getBlockId,
      );
      const ops: Array<{ x: number; y: number; z: number; prev: VoxelChange | undefined; next: VoxelChange | undefined }> = [];
      for (let i = 0; i < res.cells.length; i += 3) {
        const cx = res.cells[i];
        const cy = res.cells[i + 1];
        const cz = res.cells[i + 2];
        if (cy < 1 || cy >= WORLD_MAX_Y) continue;
        ops.push({
          x: cx,
          y: cy,
          z: cz,
          prev: this.changes.get(blockKey(cx, cy, cz)),
          next: { id: this.buildMode === 'erase' ? 0 : placeId },
        });
      }
      this.commitBatch(ops);
      this.buildAnchor = null;
      this.clearGhostPreview();
      this.audio.playPlace(def.soundType || 'stone');
      this.showToast(`Construído (${ops.length} blocos)`);
      this.pushHudSnapshot();
      return;
    }

    // Avoid placing inside player body
    const pbx = Math.floor(this.px / BLOCK_SIZE);
    const pby = Math.floor(this.py / BLOCK_SIZE);
    const pbz = Math.floor(this.pz / BLOCK_SIZE);
    if (!this.noclip && px === pbx && pz === pbz && (py === pby || py === pby - 1)) {
      return;
    }

    const prev = this.changes.get(blockKey(px, py, pz));
    this.commitBatch([{ x: px, y: py, z: pz, prev, next: { id: placeId } }]);
    this.audio.playPlace(def.soundType || 'stone');
    this.spawnParticles(
      (px + 0.5) * BLOCK_SIZE,
      (py + 0.5) * BLOCK_SIZE,
      (pz + 0.5) * BLOCK_SIZE,
      def.color,
      6,
    );
  }

  private clearGhostPreview(): void {
    while (this.buildGhostGroup.children.length > 0) {
      const ch = this.buildGhostGroup.children[0] as THREE.Mesh;
      this.buildGhostGroup.remove(ch);
      ch.geometry?.dispose?.();
    }
  }

  // ===== Physics & Movement =====
  private isSolidAtBlock(bx: number, by: number, bz: number): boolean {
    if (this.noclip) return false;
    const id = this.getBlockId(bx, by, bz);
    return isSolidBlock(this.registry[id]);
  }

  private collidesAt(wx: number, wy: number, wz: number): boolean {
    if (this.noclip) return false;
    const r = 0.32 * BLOCK_SIZE;
    const h = (this.crouching ? 1.4 : 1.75) * BLOCK_SIZE;
    const x0 = Math.floor((wx - r) / BLOCK_SIZE);
    const x1 = Math.floor((wx + r) / BLOCK_SIZE);
    const y0 = Math.floor((wy - h) / BLOCK_SIZE);
    const y1 = Math.floor((wy + 0.1 * BLOCK_SIZE) / BLOCK_SIZE);
    const z0 = Math.floor((wz - r) / BLOCK_SIZE);
    const z1 = Math.floor((wz + r) / BLOCK_SIZE);

    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          if (this.isSolidAtBlock(x, y, z)) return true;
        }
      }
    }
    return false;
  }

  private performJump(): void {
    const headBlock = this.getBlockId(Math.floor(this.px / BLOCK_SIZE), Math.floor(this.py / BLOCK_SIZE), Math.floor(this.pz / BLOCK_SIZE));
    if (headBlock === 10) {
      this.vy = 9.2;
      return;
    }
    if (this.onGround) {
      this.vy = computeJumpVelocity(this.perf.jumpBlocks || 1.15, this.perf.gravityMult || 1.0);
      this.onGround = false;
      this.jumpsUsed = 1;
      this.audio.playJump();
    } else if (this.perf.doubleJump && this.jumpsUsed < 2) {
      this.vy = computeDoubleJumpVelocity(this.perf.doubleJumpHeight || 3, this.perf.gravityMult || 1.0);
      this.jumpsUsed = 2;
      this.audio.playJump();
      this.spawnParticles(this.px, this.py - 3.2, this.pz, 0xffffff, 8);
    }
  }

  private updatePhysics(dt: number): void {
    const forward = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) - this.touchMove.y;
    const strafe = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) + this.touchMove.x;
    this.crouching = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const sprinting = this.keys.has('ControlLeft') || this.keys.has('ControlRight') || this.perf.autoSprint;

    const headId = this.getBlockId(Math.floor(this.px / BLOCK_SIZE), Math.floor(this.py / BLOCK_SIZE), Math.floor(this.pz / BLOCK_SIZE));
    const feetId = this.getBlockId(Math.floor(this.px / BLOCK_SIZE), Math.floor((this.py - 2.9) / BLOCK_SIZE), Math.floor(this.pz / BLOCK_SIZE));
    const inWater = headId === 10 || feetId === 10;

    if (inWater && !this.wasInWater) {
      this.audio.playSplash();
    }
    this.wasInWater = inWater;

    // Air & drowning in survival
    if (headId === 10 && this.gameMode === 'survival' && this.perf.waterDrown) {
      this.airSec = Math.max(0, this.airSec - dt);
      if (this.airSec <= 0) {
        this.hp = Math.max(0, this.hp - dt * 2.5);
        if (this.hp <= 0) this.handleDeath();
      }
    } else {
      this.airSec = Math.min(this.perf.waterAirSec || 15, this.airSec + dt * 5);
    }

    // Special block under feet
    const underId = this.getBlockId(Math.floor(this.px / BLOCK_SIZE), Math.floor((this.py - 3.6) / BLOCK_SIZE), Math.floor(this.pz / BLOCK_SIZE));
    const underDef = this.registry[underId];
    let speedMult = this.perf.playerSpeed || 1.0;
    this.activeEffect = '';
    if (underDef?.speed?.enabled) {
      speedMult *= underDef.speed.multiplier || 2;
      this.activeEffect = 'Velocidade';
    }
    if (underDef?.slow?.enabled) {
      speedMult *= underDef.slow.factor || 0.4;
      this.activeEffect = 'Lentidão';
    }
    if (underDef?.bounce?.enabled && this.onGround) {
      this.vy = computeJumpVelocity(underDef.bounce.height || 5, this.perf.gravityMult || 1.0);
      this.onGround = false;
      this.audio.playBounce();
      this.activeEffect = 'Salto';
    }

    // Direction vector
    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    let moveX = sinY * forward + cosY * strafe;
    let moveZ = -cosY * forward + sinY * strafe;
    const mag = Math.hypot(moveX, moveZ);
    if (mag > 1e-4) {
      moveX /= mag;
      moveZ /= mag;
    }

    const baseSpeed = this.flying
      ? 24 * (this.perf.flyMult || 1.25)
      : (sprinting ? 14.5 * (this.perf.sprintMult || 1.0) : this.crouching ? 5.2 : 9.8);
    const targetVx = moveX * baseSpeed * speedMult;
    const targetVz = moveZ * baseSpeed * speedMult;
    const accel = this.flying || this.onGround ? 14 : 6;
    const lerpF = 1 - Math.exp(-accel * dt);
    this.vx += (targetVx - this.vx) * lerpF;
    this.vz += (targetVz - this.vz) * lerpF;

    if (this.flying) {
      const vert = (this.keys.has('Space') ? 1 : 0) - (this.crouching ? 1 : 0);
      this.vy += (vert * baseSpeed * 0.85 - this.vy) * (1 - Math.exp(-12 * dt));
      this.onGround = false;
      this.peakFallY = this.py;
    } else {
      const grav = (inWater ? 8.5 : 28) * (this.perf.gravityMult || 1.0);
      this.vy -= grav * dt;
      if (inWater) {
        this.vy = Math.max(-6, this.vy);
        if (this.keys.has('Space')) this.vy = 8.5;
      }
      if (this.onGround) this.peakFallY = this.py;
      else if (this.py > this.peakFallY) this.peakFallY = this.py;
    }

    // Move X with edge-safe crouching
    const nextX = this.px + this.vx * dt;
    if (!this.collidesAt(nextX, this.py, this.pz)) {
      this.px = nextX;
    } else {
      this.vx = 0;
    }

    // Move Z
    const nextZ = this.pz + this.vz * dt;
    if (!this.collidesAt(this.px, this.py, nextZ)) {
      this.pz = nextZ;
    } else {
      this.vz = 0;
    }

    // Move Y
    const nextY = this.py + this.vy * dt;
    if (!this.collidesAt(this.px, nextY, this.pz)) {
      this.py = nextY;
      this.onGround = false;
    } else {
      if (this.vy < 0) {
        if (!this.onGround) {
          const fallBlocks = (this.peakFallY - this.py) / BLOCK_SIZE;
          if (this.gameMode === 'survival') {
            const dmg = computeFallDamage(fallBlocks, {
              fallDamageEnabled: this.perf.fallDamage,
              flying: this.flying,
              inWater,
              onBounce: Boolean(underDef?.bounce?.enabled),
            });
            if (dmg > 0) {
              this.hp = Math.max(0, this.hp - dmg);
              this.audio.playHurt();
              if (this.hp <= 0) this.handleDeath();
            }
          }
          if (fallBlocks > 1.2) this.audio.playLand();
        }
        this.onGround = true;
        this.jumpsUsed = 0;
      }
      this.vy = 0;
    }

    // Prevent falling into void below y=-20
    if (this.py < -20) {
      this.respawnPlayer();
    }

    // Footsteps
    const horizSpeed = Math.hypot(this.vx, this.vz);
    if (this.onGround && horizSpeed > 1.2) {
      this.walkDist += horizSpeed * dt;
      this.stepDist += horizSpeed * dt;
      if (this.stepDist > 4.2) {
        this.stepDist = 0;
        this.audio.playStep(underDef?.soundType || 'grass');
      }
    }

    // Stream chunks & LOD when moving across chunk borders
    const pcx = Math.floor(this.px / (CHUNK_SIZE * BLOCK_SIZE));
    const pcz = Math.floor(this.pz / (CHUNK_SIZE * BLOCK_SIZE));
    const pk = chunkKey(pcx, pcz);
    if (pk !== this.lastPlayerChunkKey) {
      this.lastPlayerChunkKey = pk;
      this.enqueueChunksAround(pcx, pcz, this.isSoftwareGl ? Math.min(2, this.perf.renderDist) : this.perf.renderDist);
    }

    const bx = Math.floor(this.px / BLOCK_SIZE);
    const bz = Math.floor(this.pz / BLOCK_SIZE);
    if (Math.hypot(bx - this.lastHorizonCenterX, bz - this.lastHorizonCenterZ) > 36) {
      this.buildHorizonLod(bx, bz);
    }
  }

  private handleDeath(): void {
    this.deathFlashTimer = 0.7;
    this.audio.playHurt();
    this.respawnPlayer();
  }

  // ===== Dynamic Hytale Zone Atmosphere =====
  private updateAtmosphere(dt: number, bx: number, bz: number): void {
    const col = this.worldGen.getColumn(bx, bz);
    const pal = ZONE_PALETTES[col.zone] || ZONE_PALETTES.emerald_grove;

    let skyMul = 1.0;
    let sunIntensity = 2.55 * (this.perf.sunMult || 1);
    let hemiIntensity = 1.55 * (this.perf.ambientMult || 1);
    let sunY = 120;
    let sunX = 60;

    if (this.timeMode === 1) {
      skyMul = 0.72;
      sunIntensity = 1.45;
      hemiIntensity = 0.9;
      sunY = 42;
      sunX = 110;
    } else if (this.timeMode === 2) {
      skyMul = 0.18;
      sunIntensity = 0.42;
      hemiIntensity = 0.45;
      sunY = 90;
      sunX = -70;
    }

    const weatherDim = this.weather === 'thunder' ? 0.55 : this.weather === 'rain' ? 0.78 : 1.0;
    const damp = this.mode === 'title' && this.tourTime < 0.2 ? 1.0 : 1 - Math.exp(-dt * 2.2);

    this._cTarget.setHex(pal.skyDay);
    if (this.timeMode === 1) this._cTarget.lerp(new THREE.Color(0xd96b43), 0.55);
    this._cTarget.multiplyScalar(skyMul * weatherDim);
    this._cSky.lerp(this._cTarget, damp);
    (this.scene.background as THREE.Color).copy(this._cSky);

    this._cTarget.setHex(pal.fogDay);
    if (this.timeMode === 1) this._cTarget.lerp(new THREE.Color(0xc96f4a), 0.5);
    this._cTarget.multiplyScalar(skyMul * weatherDim);
    this._cFog.lerp(this._cTarget, damp);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this._cFog);
      this.scene.fog.density =
        (this.perf.fog ? 0.0031 : 0.0004) *
        pal.fogDensityMult *
        (this.perf.fogDensity || 1.0) *
        (this.weather === 'thunder' ? 1.5 : this.weather === 'rain' ? 1.2 : 1.0);
    }

    this._cSun.lerp(this._cTarget.setHex(pal.sunColor), damp);
    this.sunLight.color.copy(this._cSun);
    this.sunLight.intensity = sunIntensity * weatherDim;
    this.sunLight.position.set(this.px + sunX, this.py + sunY, this.pz + 48);
    this.sunLight.target.position.set(this.px, this.py, this.pz);

    this._cHemiSky.lerp(this._cTarget.setHex(pal.hemiSky), damp);
    this._cHemiGround.lerp(this._cTarget.setHex(pal.hemiGround), damp);
    this.hemiLight.color.copy(this._cHemiSky);
    this.hemiLight.groundColor.copy(this._cHemiGround);
    this.hemiLight.intensity = hemiIntensity * weatherDim;

    this.flashlight.intensity = this.flashlightOn ? 2.4 : 0;
    this.flashlight.position.copy(this.camera.position);

    // Slowly drift clouds
    this.cloudGroup.position.x = (this.cloudGroup.position.x + dt * 1.1) % 120;
    this.cloudGroup.position.z = this.pz;
  }

  private updateCamera(dt: number): void {
    if (this.mode === 'title') {
      const isInitial = this.tourTime < 0.1;
      this.tourTime += dt * 0.11;
      const rad = 64;
      const cx = Math.cos(this.tourTime) * rad;
      const cz = Math.sin(this.tourTime) * rad;
      const centerH = this.worldGen.getSurfaceHeight(0, 0) * BLOCK_SIZE;
      const groundH = this.worldGen.getSurfaceHeight(Math.floor(cx / BLOCK_SIZE), Math.floor(cz / BLOCK_SIZE)) * BLOCK_SIZE;
      const safeY = Math.max(80, Math.max(groundH, centerH) + 38);
      this.baseTitleY = isInitial ? safeY : this.baseTitleY + (safeY - this.baseTitleY) * Math.min(1, dt * 1.8);
      this.camera.position.set(cx, this.baseTitleY, cz);
      this.camera.lookAt(0, Math.max(36, centerH + 8), 0);
      this.avatar.root.visible = false;
      return;
    }

    // Desired FOV with zoom / sprint kick
    const targetFov = this.zoomHeld ? this.perf.zoomFov || 28 : this.perf.fov || 75;
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-12 * dt));
      this.camera.updateProjectionMatrix();
    }

    const eyeY = this.py - (this.crouching ? 0.35 : 0);
    const bob =
      this.perf.bobbing && this.onGround && this.perspective === 'first'
        ? Math.sin(this.walkDist * 1.7) * 0.08 * ((this.perf.bobIntensity || 100) / 100)
        : 0;

    if (this.perspective === 'first') {
      this.avatar.root.visible = false;
      this.camera.position.set(this.px, eyeY + bob, this.pz);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = -this.yaw;
      this.camera.rotation.x = this.pitch;
      this.camera.rotation.z = 0;
    } else {
      this.avatar.root.visible = true;
      this.avatar.root.position.set(this.px, this.py - 3.35, this.pz);
      this.avatar.root.rotation.y = -this.yaw + Math.PI;
      this.avatar.animate(dt, {
        speed: Math.hypot(this.vx, this.vz),
        yaw: this.yaw,
        pitch: this.pitch,
        crouching: this.crouching,
        flying: this.flying,
        swingProgress: 0,
      });

      const backDist = this.perspective === 'third_back' ? 8.5 : -7.5;
      const dx = -Math.sin(this.yaw) * Math.cos(this.pitch) * backDist;
      const dy = Math.sin(this.pitch) * -backDist + 1.8;
      const dz = Math.cos(this.yaw) * Math.cos(this.pitch) * backDist;
      this.camera.position.set(this.px + dx, eyeY + dy, this.pz + dz);
      this.camera.lookAt(this.px, eyeY - 0.5, this.pz);
    }

    // Update structure preview wireframe box (F7)
    if (this.structureConfig && this.mode === 'playing') {
      const b = getStructureBounds(this.structureConfig);
      const ox = Math.floor(this.px / BLOCK_SIZE + Math.sin(this.yaw) * 14);
      const oz = Math.floor(this.pz / BLOCK_SIZE + Math.cos(this.yaw) * -14);
      const baseY = this.worldGen.getSurfaceHeight(ox, oz) + 1;
      this.structurePreviewBox.scale.set(
        (b.rx * 2 + 1) * BLOCK_SIZE,
        b.h * BLOCK_SIZE,
        (b.rz * 2 + 1) * BLOCK_SIZE,
      );
      this.structurePreviewBox.position.set(
        (ox + 0.5) * BLOCK_SIZE,
        (baseY + b.h / 2) * BLOCK_SIZE,
        (oz + 0.5) * BLOCK_SIZE,
      );
      this.structurePreviewBox.visible = true;
    } else {
      this.structurePreviewBox.visible = false;
    }
  }

  // ===== Main Loop with Software-WebGL Pacing =====
  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.timerId = window.setTimeout(() => {
        this.timerId = null;
        this.rafId = requestAnimationFrame(this.tick);
      }, 160);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    const rawDt = (now - this.lastFrameMs) / 1000;
    this.lastFrameMs = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    this.fpsSamples++;
    this.fpsAccum += rawDt;
    if (this.fpsAccum >= 0.45) {
      this.currentFps = Math.round(this.fpsSamples / Math.max(0.01, this.fpsAccum));
      this.fpsSamples = 0;
      this.fpsAccum = 0;
    }

    // Time-budgeted chunk queue processing (never stalls frame!)
    const budget = this.isSoftwareGl ? 1 : Math.max(1, this.perf.chunksPerFrame || 2);
    for (let i = 0; i < budget && this.chunkQueue.length > 0; i++) {
      const next = this.chunkQueue.shift()!;
      this.queuedSet.delete(next.key);
      if (!this.chunks.has(next.key)) {
        this.buildChunk(next.cx, next.cz);
      }
    }

    if (this.mode === 'playing') {
      this.updatePhysics(dt);
      this.updateTargetBlock();
      this.updateParticles(dt);

      // Auto-save timer
      if (this.perf.autoSaveSec > 0) {
        this.autoSaveTimer += dt;
        if (this.autoSaveTimer >= this.perf.autoSaveSec) {
          this.autoSaveTimer = 0;
          this.onAutoSave(this.buildSaveSnapshot());
        }
      }
    }

    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) this.toastText = '';
    }
    if (this.deathFlashTimer > 0) {
      this.deathFlashTimer = Math.max(0, this.deathFlashTimer - dt);
    }

    const bx = Math.floor((this.mode === 'title' ? this.camera.position.x : this.px) / BLOCK_SIZE);
    const bz = Math.floor((this.mode === 'title' ? this.camera.position.z : this.pz) / BLOCK_SIZE);
    this.updateCamera(dt);
    this.updateAtmosphere(dt, bx, bz);

    // Render frame
    this.renderer.render(this.scene, this.camera);

    // Throttled HUD snapshot push (~8Hz)
    this.hudTimer += dt;
    if (this.hudTimer >= 0.12) {
      this.hudTimer = 0;
      this.pushHudSnapshot();
    }

    this.scheduleNextFrame();
  };

  private pushHudSnapshot(): void {
    const bx = Math.floor(this.px / BLOCK_SIZE);
    const by = Math.floor(this.py / BLOCK_SIZE);
    const bz = Math.floor(this.pz / BLOCK_SIZE);
    const col = this.worldGen.getColumn(bx, bz);
    const pal = ZONE_PALETTES[col.zone] || ZONE_PALETTES.emerald_grove;
    const headId = this.getBlockId(bx, by, bz);
    const feetId = this.getBlockId(bx, Math.floor((this.py - 2.9) / BLOCK_SIZE), bz);
    const waterOverlay = computeWaterDepthOverlay(
      headId === 10,
      feetId === 10,
      Math.max(0, this.worldGen.seaLevel - by),
      this.airSec,
      this.perf.waterAirSec || 15,
      this.perf.waterClarity || 100,
    );

    const tgtDef = this.targetHit ? this.registry[this.targetHit.id] : undefined;

    this.onHudUpdate({
      mode: this.mode,
      gameMode: this.gameMode,
      worldName: this.worldName,
      fps: this.currentFps,
      x: bx,
      y: by,
      z: bz,
      yaw: this.yaw,
      zoneId: col.zone,
      zoneName: pal.shortName,
      zoneTier: pal.tier,
      zoneAccent: pal.accentHex,
      biomeName: this.worldGen.getBiomeNameAt(bx, bz),
      timeMode: this.timeMode,
      weather: this.weather,
      perspective: this.perspective,
      flying: this.flying,
      noclip: this.noclip,
      crouching: this.crouching,
      flashlight: this.flashlightOn,
      pointerLocked: this.pointerLocked,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      food: Math.round(this.food),
      maxFood: this.maxFood,
      waterOverlay,
      targetBlockId: this.targetHit?.id || 0,
      targetBlockName: tgtDef?.name || '',
      targetDistance: this.targetHit ? Math.round(this.targetHit.dist * 10) / 10 : 0,
      loadedChunks: this.chunks.size,
      queuedChunks: this.chunkQueue.length,
      changesCount: this.changes.size,
      loadProgress: Math.min(1, this.loadingBuiltChunks / Math.max(1, this.loadingExpectedChunks)),
      buildMode: this.buildMode,
      buildAnchorSet: Boolean(this.buildAnchor),
      undoCount: this.undoStack.length,
      redoCount: this.redoStack.length,
      structurePreviewActive: Boolean(this.structureConfig),
      deathFlash: this.deathFlashTimer > 0,
      toastText: this.toastText,
      activeEffect: this.activeEffect,
    });
  }

  // ===== Event Handling =====
  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
      return;
    }
    if (this.mode !== 'playing') return;

    this.keys.add(e.code);

    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat && !this.flying) this.performJump();
    } else if (e.code === 'KeyF' && !e.repeat) {
      this.toggleFly();
    } else if (e.code === 'KeyV' && !e.repeat) {
      this.noclip = !this.noclip;
      this.showToast(this.noclip ? 'Atravessar blocos ativo' : 'Colisão ativa');
    } else if (e.code === 'KeyL' && !e.repeat) {
      this.toggleFlashlight();
    } else if (e.code === 'KeyR' && !e.repeat) {
      this.respawnPlayer();
    } else if (e.code === 'KeyC') {
      this.zoomHeld = true;
    } else if (e.code === 'F5' && !e.repeat) {
      e.preventDefault();
      this.togglePerspective();
    } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.undo();
    } else if (e.code === 'KeyY' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.redo();
    } else if (e.code.startsWith('Digit')) {
      const idx = Number(e.code.replace('Digit', '')) - 1;
      if (idx >= 0 && idx < 8) {
        this.selectedSlot = idx;
        this.pushHudSnapshot();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'KeyC') this.zoomHeld = false;
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.mode !== 'playing') return;
    const sens = 0.0022 * (this.perf.mouseSens || 1.0);
    const inv = this.perf.invertY ? -1 : 1;

    if (this.pointerLocked) {
      this.yaw += e.movementX * sens;
      this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch - e.movementY * sens * inv));
    } else if (this.draggingLook) {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.yaw += dx * sens * 1.4;
      this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch - dy * sens * 1.4 * inv));
    }
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (this.mode !== 'playing') return;
    if (e.target !== this.renderer.domElement) return;
    if (!this.pointerLocked) {
      this.draggingLook = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      if (e.button === 0) this.requestPointerLock();
    } else {
      if (e.button === 0) this.breakTargetedBlock();
      else if (e.button === 2) this.placeTargetedBlock();
    }
  };

  private onMouseUp = (): void => {
    this.draggingLook = false;
  };

  private onContextMenu = (e: MouseEvent): void => {
    if (e.target === this.renderer.domElement) e.preventDefault();
  };

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.pushHudSnapshot();
  };

  private onBlur = (): void => {
    this.clearHeldInputs();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('visibilitychange', this.onBlur);

    this.resizeObs = new ResizeObserver(() => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
    this.resizeObs.observe(this.container);
  }

  dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.timerId !== null) clearTimeout(this.timerId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('contextmenu', this.onContextMenu);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('visibilitychange', this.onBlur);
    this.resizeObs?.disconnect();

    this.clearChunks();
    if (this.horizonMesh) {
      this.horizonMesh.geometry.dispose();
      (this.horizonMesh.material as THREE.Material).dispose();
    }
    this.sharedBoxGeo.dispose();
    this.sharedSlabGeo.dispose();
    this.sharedCrossGeo.dispose();
    for (const m of this.specialMatCache.values()) {
      if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
      m.dispose();
    }
    this.liquidWaterMat.dispose();
    this.liquidLavaMat.dispose();
    this.atlas.dispose();
    this.renderer.dispose();
  }
}
