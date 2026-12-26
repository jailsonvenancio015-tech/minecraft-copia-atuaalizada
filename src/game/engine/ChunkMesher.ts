/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import type { BlockDef } from '../../types/game.ts';
import { BLOCK_SIZE, CHUNK_SIZE, drawBlockTextureToCanvas, WORLD_MAX_Y } from '../blocks.ts';
import { texFor } from '../survival.ts';

const ATLAS_COLS = 64;
const TILE_PX = 16;
const ATLAS_PX = ATLAS_COLS * TILE_PX; // 1024x1024 = 4096 tiles

type FaceDir = 'top' | 'side' | 'bottom';

// Directional Minecraft Java-style vertex shading multipliers per face
const FACE_SHADE = {
  py: 1.0,
  ny: 0.72,
  px: 0.92,
  nx: 0.92,
  pz: 0.85,
  nz: 0.85,
} as const;

// Padded chunk sampling dimensions: 18 x 18 x 100
const PAD = CHUNK_SIZE + 2;
const PADDED_LEN = PAD * PAD * WORLD_MAX_Y;

function drawBuiltinTile(ctx: CanvasRenderingContext2D, ox: number, oy: number, def: BlockDef, face: FaceDir): void {
  const c = def.color >>> 0;
  let r = (c >> 16) & 255;
  let g = (c >> 8) & 255;
  let b = c & 255;

  // Special face tinting for grass & logs matching Minecraft
  if (def.id === 4) {
    if (face === 'bottom') {
      r = 92;
      g = 61;
      b = 33;
    } else if (face === 'side') {
      // Dirt base with green grass top lip
      ctx.fillStyle = 'rgb(92, 61, 33)';
      ctx.fillRect(ox, oy, TILE_PX, TILE_PX);
      const seedBase = 3 * 97 + 13;
      for (let y = 0; y < TILE_PX; y++) {
        for (let x = 0; x < TILE_PX; x++) {
          const h = Math.sin((x + seedBase) * 12.9898 + (y + seedBase) * 78.233) * 43758.5453;
          const d = Math.round((h - Math.floor(h) - 0.5) * 24);
          if (y < 4 || (y === 4 && ((x + seedBase) & 1) === 0)) {
            ctx.fillStyle = `rgb(${Math.max(0, Math.min(255, r + d))},${Math.max(0, Math.min(255, g + d))},${Math.max(0, Math.min(255, b + d))})`;
          } else {
            ctx.fillStyle = `rgb(${Math.max(0, Math.min(255, 92 + d))},${Math.max(0, Math.min(255, 61 + d))},${Math.max(0, Math.min(255, 33 + d))})`;
          }
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
      return;
    }
  }

  // Noise grain base
  const seedBase = def.id * 97 + (face === 'top' ? 13 : face === 'bottom' ? 41 : 27);
  for (let y = 0; y < TILE_PX; y++) {
    for (let x = 0; x < TILE_PX; x++) {
      const h = Math.sin((x + seedBase) * 12.9898 + (y + seedBase) * 78.233) * 43758.5453;
      const frac = h - Math.floor(h);
      const delta = Math.round((frac - 0.5) * (def.id === 9 ? 12 : 26));
      const nr = Math.max(0, Math.min(255, r + delta));
      const ng = Math.max(0, Math.min(255, g + delta));
      const nb = Math.max(0, Math.min(255, b + delta));
      ctx.fillStyle = `rgb(${nr},${ng},${nb})`;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }

  // Signature block patterns
  if (def.id === 5 || def.id === 173 || def.id === 174) {
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    for (let y = 3; y < 16; y += 4) ctx.fillRect(ox, oy + y, 16, 1);
    ctx.fillRect(ox + 7, oy, 1, 4);
    ctx.fillRect(ox + 13, oy + 4, 1, 4);
    ctx.fillRect(ox + 4, oy + 8, 1, 4);
    ctx.fillRect(ox + 11, oy + 12, 1, 4);
  } else if (def.id === 85 || def.id === 170 || def.id === 171 || def.id === 172) {
    ctx.fillStyle = 'rgba(235,235,235,0.22)';
    for (let y = 0; y < 16; y += 4) ctx.fillRect(ox, oy + y, 16, 1);
    ctx.fillRect(ox + 4, oy, 1, 4);
    ctx.fillRect(ox + 12, oy, 1, 4);
    ctx.fillRect(ox + 8, oy + 4, 1, 4);
    ctx.fillRect(ox + 2, oy + 8, 1, 4);
    ctx.fillRect(ox + 10, oy + 8, 1, 4);
    ctx.fillRect(ox + 6, oy + 12, 1, 4);
  } else if ((def.id >= 60 && def.id <= 64) || (def.id >= 140 && def.id <= 145)) {
    const oreColors: Record<number, string> = {
      60: '#181818',
      61: '#d8af93',
      62: '#f6d645',
      63: '#55f0ef',
      64: '#32e66b',
      140: '#d82b2b',
      141: '#2d5ce0',
      142: '#d97b43',
      143: '#c084fc',
      144: '#f5f5f5',
      145: '#e5e7eb',
    };
    ctx.fillStyle = oreColors[def.id] || '#ffffff';
    ctx.fillRect(ox + 3, oy + 3, 2, 2);
    ctx.fillRect(ox + 10, oy + 4, 3, 2);
    ctx.fillRect(ox + 5, oy + 10, 3, 2);
    ctx.fillRect(ox + 11, oy + 11, 2, 2);
  } else if (def.id >= 40 && def.id <= 49 || (def.id >= 100 && def.id <= 105)) {
    if (face === 'top' || face === 'bottom') {
      ctx.strokeStyle = 'rgba(235, 200, 145, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + 2.5, oy + 2.5, 11, 11);
      ctx.strokeRect(ox + 5.5, oy + 5.5, 5, 5);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(ox + 2, oy, 1, 16);
      ctx.fillRect(ox + 7, oy, 1, 16);
      ctx.fillRect(ox + 12, oy, 1, 16);
    }
  } else if (def.id === 176 || def.id === 86 || def.id === 177) {
    ctx.fillStyle = 'rgba(255,255,230,0.5)';
    ctx.fillRect(ox + 3, oy + 3, 10, 10);
  } else if ((def.id >= 50 && def.id <= 59) || (def.id >= 110 && def.id <= 115) || def.id === 68) {
    // Rich dappled foliage pattern
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let y = 1; y < 15; y += 3) {
      for (let x = ((y * 5) % 4); x < 15; x += 4) {
        ctx.fillRect(ox + x, oy + y, 2, 2);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = 2; y < 15; y += 4) {
      for (let x = ((y * 3 + 2) % 4); x < 15; x += 5) {
        ctx.fillRect(ox + x, oy + y, 2, 1);
      }
    }
  } else if (def.id === 9 || def.id === 250) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + 0.5, oy + 0.5, 15, 15);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(ox + 3, oy + 3, 2, 4);
    ctx.fillRect(ox + 5, oy + 3, 2, 2);
    ctx.fillRect(ox + 10, oy + 9, 2, 3);
  } else if (def.id === 25 || (def.id >= 150 && def.id <= 155)) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(ox + 2, oy + 2, 4, 2);
    ctx.fillRect(ox + 3, oy + 4, 2, 3);
    ctx.fillRect(ox + 10, oy + 8, 3, 2);
    ctx.fillRect(ox + 9, oy + 10, 2, 3);
  }
}

const _iconUrlCache = new Map<number, string>();
let _iconScratch: HTMLCanvasElement | null = null;

export function getBlockIconDataUrl(def: BlockDef): string | null {
  if (typeof document === 'undefined') return null;
  if (def.texture && def.texture.startsWith('data:image')) return def.texture;
  if (def.faces?.side && def.faces.side.startsWith('data:image')) return def.faces.side;
  if (def.faces?.top && def.faces.top.startsWith('data:image')) return def.faces.top;
  if (def.svKey) {
    const uri = texFor(def.svKey);
    if (uri) return uri;
  }
  const cached = _iconUrlCache.get(def.id);
  if (cached) return cached;

  if (!_iconScratch) {
    _iconScratch = document.createElement('canvas');
    _iconScratch.width = TILE_PX;
    _iconScratch.height = TILE_PX;
  }
  const ctx = _iconScratch.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, TILE_PX, TILE_PX);

  if (def.gradData) {
    drawBlockTextureToCanvas(ctx, TILE_PX, 'gradient', def.gradData.c1, def.gradData.c2, 'brick', {
      c3: def.gradData.c3,
      gradStyle: def.gradData.style,
    });
  } else if (def.noiseData) {
    drawBlockTextureToCanvas(ctx, TILE_PX, 'noise', def.noiseData.c1, def.noiseData.c2, 'brick', {
      density: def.noiseData.density,
    });
  } else if (def.patData) {
    const pat = def.patData.style === 'gradient' ? 'gradient' : def.patData.style === 'noise' ? 'noise' : 'pattern';
    drawBlockTextureToCanvas(ctx, TILE_PX, pat, def.patData.c1, def.patData.c2, def.patData.style);
  } else {
    drawBuiltinTile(ctx, 0, 0, def, 'side');
  }

  const url = _iconScratch.toDataURL('image/png');
  _iconUrlCache.set(def.id, url);
  return url;
}

export function generateSpecialBlockCanvas(def: BlockDef): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = TILE_PX;
  cv.height = TILE_PX;
  const ctx = cv.getContext('2d')!;
  const isLeaf =
    (def.id >= 50 && def.id <= 59) ||
    (def.id >= 110 && def.id <= 115) ||
    def.id === 68 ||
    /folha/i.test(def.name);

  if (isLeaf) {
    const c = def.color >>> 0;
    const r = (c >> 16) & 255;
    const g = (c >> 8) & 255;
    const b = c & 255;
    ctx.clearRect(0, 0, TILE_PX, TILE_PX);
    const seedBase = def.id * 53 + 7;
    for (let y = 0; y < TILE_PX; y++) {
      for (let x = 0; x < TILE_PX; x++) {
        const h = Math.sin((x + seedBase) * 12.9898 + (y + seedBase) * 78.233) * 43758.5453;
        const frac = h - Math.floor(h);
        // Punch ~24% crisp cutout holes so sunlight filters through canopies
        if (frac < 0.24) continue;
        const d = Math.round((frac - 0.55) * 46);
        const nr = Math.max(0, Math.min(255, r + d));
        const ng = Math.max(0, Math.min(255, g + d));
        const nb = Math.max(0, Math.min(255, b + d));
        ctx.fillStyle = `rgb(${nr},${ng},${nb})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return cv;
  }

  if (def.id === 9 || def.id === 250) {
    ctx.fillStyle = def.id === 250 ? 'rgba(200,235,255,0.45)' : 'rgba(215,248,255,0.28)';
    ctx.fillRect(0, 0, TILE_PX, TILE_PX);
    ctx.strokeStyle = def.id === 250 ? 'rgba(230,245,255,0.95)' : 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 15, 15);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(3, 3, 2, 4);
    ctx.fillRect(5, 3, 2, 2);
    ctx.fillRect(10, 9, 2, 3);
    return cv;
  }

  drawBuiltinTile(ctx, 0, 0, def, 'side');
  return cv;
}


export class ChunkAtlasManager {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  public readonly material: THREE.Material;

  private tileMap = new Map<string, number>(); // `${id}:${face}` -> tileIdx
  private nextTileIdx = 0;
  private scratchCanvas: HTMLCanvasElement;
  private scratchCtx: CanvasRenderingContext2D;
  private loadedImgUrls = new Set<string>();
  private registrySig = '';
  private atlasDirty = false;
  private atlasFlushTimer: number | null = null;

  // Pooled flat buffers so we never re-allocate chunk arrays every build
  private sampledIds = new Int32Array(PADDED_LEN);
  private posBuf = new Float32Array(48000 * 3);
  private normBuf = new Float32Array(48000 * 3);
  private uvBuf = new Float32Array(48000 * 2);
  private colBuf = new Float32Array(48000 * 3);
  private idxBuf = new Uint32Array(72000);

  constructor(maxAnisotropy = 1, isSoftwareGl = false) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = ATLAS_PX;
    this.canvas.height = ATLAS_PX;
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;

    this.scratchCanvas = document.createElement('canvas');
    this.scratchCanvas.width = TILE_PX;
    this.scratchCanvas.height = TILE_PX;
    this.scratchCtx = this.scratchCanvas.getContext('2d')!;
    this.scratchCtx.imageSmoothingEnabled = false;

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.magFilter = THREE.NearestFilter;
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.generateMipmaps = false;
    this.texture.anisotropy = Math.min(4, maxAnisotropy);
    this.texture.flipY = false;

    this.material = isSoftwareGl
      ? new THREE.MeshLambertMaterial({
          color: 0xffffff,
          map: this.texture,
          vertexColors: true,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.texture,
          vertexColors: true,
          roughness: 0.88,
          metalness: 0.04,
        });
  }

  private allocTile(key: string): number {
    const existing = this.tileMap.get(key);
    if (existing !== undefined) return existing;
    const idx = this.nextTileIdx;
    if (idx < ATLAS_COLS * ATLAS_COLS) {
      this.nextTileIdx++;
      this.tileMap.set(key, idx);
      return idx;
    }
    return 0;
  }

  private scheduleAtlasUpload(): void {
    this.atlasDirty = true;
    if (this.atlasFlushTimer !== null) return;
    this.atlasFlushTimer = window.setTimeout(() => {
      this.atlasFlushTimer = null;
      if (this.atlasDirty) {
        this.atlasDirty = false;
        this.texture.needsUpdate = true;
      }
    }, 140);
  }

  private drawImageIntoTile(tileIdx: number, dataUrl: string): void {
    const tx = (tileIdx % ATLAS_COLS) * TILE_PX;
    const ty = Math.floor(tileIdx / ATLAS_COLS) * TILE_PX;
    const img = new Image();
    img.onload = () => {
      this.ctx.imageSmoothingEnabled = false;
      this.ctx.drawImage(img, tx, ty, TILE_PX, TILE_PX);
      this.scheduleAtlasUpload();
    };
    img.src = dataUrl;
  }

  private registryDirty = true;

  markRegistryDirty(): void {
    this.registryDirty = true;
  }

  syncRegistry(registry: Record<number, BlockDef>, force = false): void {
    if (!force && !this.registryDirty) return;
    this.registryDirty = false;
    const ids = Object.keys(registry).map(Number).sort((a, b) => a - b);
    const sig = ids.length + ':' + ids.reduce((a, b) => a + b + (registry[b]?.editedAt || 0), 0);
    if (!force && sig === this.registrySig) return;
    this.registrySig = sig;

    if (force) {
      this.tileMap.clear();
      this.nextTileIdx = 0;
      this.loadedImgUrls.clear();
    }

    for (const id of ids) {
      const def = registry[id];
      if (!def || def.item) continue;
      if (def.shape && def.shape !== 'full') continue;
      if (def.transparent || def.cutout) continue;

      const hasPerFace = Boolean(def.faces?.top || def.faces?.side || def.faces?.bottom);
      const isMultiBuiltin = def.id === 4 || (def.id >= 40 && def.id <= 49) || (def.id >= 100 && def.id <= 105);

      const faces: FaceDir[] = hasPerFace || isMultiBuiltin ? ['top', 'side', 'bottom'] : ['side'];
      for (const face of faces) {
        const tileKey = `${id}:${face}`;
        const tileIdx = this.allocTile(tileKey);
        const tx = (tileIdx % ATLAS_COLS) * TILE_PX;
        const ty = Math.floor(tileIdx / ATLAS_COLS) * TILE_PX;

        const faceDataUrl =
          face === 'top' ? def.faces?.top : face === 'bottom' ? def.faces?.bottom : def.faces?.side;
        const customUrl = faceDataUrl || (def.texture && def.texture.startsWith('data:image') ? def.texture : null);

        if (customUrl) {
          drawBuiltinTile(this.ctx, tx, ty, def, face);
          this.drawImageIntoTile(tileIdx, customUrl);
        } else if (def.svKey) {
          drawBuiltinTile(this.ctx, tx, ty, def, face);
          const uri = texFor(def.svKey);
          if (uri) this.drawImageIntoTile(tileIdx, uri);
        } else if (def.gradData) {
          drawBlockTextureToCanvas(this.scratchCtx, TILE_PX, 'gradient', def.gradData.c1, def.gradData.c2, 'brick', {
            c3: def.gradData.c3,
            gradStyle: def.gradData.style,
          });
          this.ctx.drawImage(this.scratchCanvas, tx, ty);
        } else if (def.noiseData) {
          drawBlockTextureToCanvas(this.scratchCtx, TILE_PX, 'noise', def.noiseData.c1, def.noiseData.c2, 'brick', {
            density: def.noiseData.density,
          });
          this.ctx.drawImage(this.scratchCanvas, tx, ty);
        } else if (def.patData) {
          const pat = def.patData.style === 'gradient' ? 'gradient' : def.patData.style === 'noise' ? 'noise' : 'pattern';
          drawBlockTextureToCanvas(this.scratchCtx, TILE_PX, pat, def.patData.c1, def.patData.c2, def.patData.style);
          this.ctx.drawImage(this.scratchCanvas, tx, ty);
        } else {
          drawBuiltinTile(this.ctx, tx, ty, def, face);
        }
      }
    }

    this.texture.needsUpdate = true;
  }

  private getTileUV(blockId: number, face: FaceDir): [number, number, number, number] {
    let idx = this.tileMap.get(`${blockId}:${face}`);
    if (idx === undefined) idx = this.tileMap.get(`${blockId}:side`);
    if (idx === undefined) idx = 0;

    const col = idx % ATLAS_COLS;
    const row = Math.floor(idx / ATLAS_COLS);
    // Tiny half-texel inset avoids atlas bleeding at glancing angles
    const eps = 0.0005;
    const u0 = col / ATLAS_COLS + eps;
    const v0 = row / ATLAS_COLS + eps;
    const u1 = (col + 1) / ATLAS_COLS - eps;
    const v1 = (row + 1) / ATLAS_COLS - eps;
    return [u0, v0, u1, v1];
  }

  private ensureCapacity(vertCount: number, idxCount: number): void {
    if (vertCount * 3 > this.posBuf.length) {
      const nextVertCap = Math.max(vertCount * 2, this.posBuf.length / 3 * 2);
      const p = new Float32Array(nextVertCap * 3);
      p.set(this.posBuf);
      this.posBuf = p;

      const n = new Float32Array(nextVertCap * 3);
      n.set(this.normBuf);
      this.normBuf = n;

      const u = new Float32Array(nextVertCap * 2);
      u.set(this.uvBuf);
      this.uvBuf = u;

      const c = new Float32Array(nextVertCap * 3);
      c.set(this.colBuf);
      this.colBuf = c;
    }
    if (idxCount > this.idxBuf.length) {
      const nextIdxCap = Math.max(idxCount * 2, this.idxBuf.length * 2);
      const i = new Uint32Array(nextIdxCap);
      i.set(this.idxBuf);
      this.idxBuf = i;
    }
  }

  buildOpaqueTerrainMesh(
    cx: number,
    cz: number,
    registry: Record<number, BlockDef>,
    sampleBlockId: (wx: number, wy: number, wz: number) => number,
    isOpaqueInAtlas: (def: BlockDef | undefined) => boolean,
    shadowsEnabled: boolean,
  ): { opaqueMesh: THREE.Mesh | null; specialCells: Array<{ wx: number; wy: number; wz: number; id: number }> } {
    this.syncRegistry(registry);

    const x0 = cx * CHUNK_SIZE;
    const z0 = cz * CHUNK_SIZE;
    const ids = this.sampledIds;
    const specialCells: Array<{ wx: number; wy: number; wz: number; id: number }> = [];

    // Sample chunk + 1-block neighbor border once into flat Int32Array
    for (let px = 0; px < PAD; px++) {
      const wx = x0 + px - 1;
      for (let pz = 0; pz < PAD; pz++) {
        const wz = z0 + pz - 1;
        const base = (px * PAD + pz) * WORLD_MAX_Y;
        const inCore = px >= 1 && px <= CHUNK_SIZE && pz >= 1 && pz <= CHUNK_SIZE;
        for (let wy = 0; wy < WORLD_MAX_Y; wy++) {
          const bid = sampleBlockId(wx, wy, wz);
          ids[base + wy] = bid;
          if (bid > 0 && inCore && !isOpaqueInAtlas(registry[bid])) {
            specialCells.push({ wx, wy, wz, id: bid });
          }
        }
      }
    }

    // Build cache table of opaque booleans for fast neighbor lookup
    const opaqueSet = new Set<number>();
    for (const k of Object.keys(registry)) {
      const id = Number(k);
      if (isOpaqueInAtlas(registry[id])) opaqueSet.add(id);
    }

    let vCursor = 0;
    let iCursor = 0;

    const pushFace = (
      x0w: number, y0w: number, z0w: number,
      x1w: number, y1w: number, z1w: number,
      x2w: number, y2w: number, z2w: number,
      x3w: number, y3w: number, z3w: number,
      nx: number, ny: number, nz: number,
      u0: number, v0: number, u1: number, v1: number,
      shade: number,
    ) => {
      this.ensureCapacity(vCursor + 4, iCursor + 6);
      const p = this.posBuf;
      const n = this.normBuf;
      const uv = this.uvBuf;
      const col = this.colBuf;
      const idx = this.idxBuf;

      const vOff3 = vCursor * 3;
      const vOff2 = vCursor * 2;

      p[vOff3] = x0w; p[vOff3 + 1] = y0w; p[vOff3 + 2] = z0w;
      p[vOff3 + 3] = x1w; p[vOff3 + 4] = y1w; p[vOff3 + 5] = z1w;
      p[vOff3 + 6] = x2w; p[vOff3 + 7] = y2w; p[vOff3 + 8] = z2w;
      p[vOff3 + 9] = x3w; p[vOff3 + 10] = y3w; p[vOff3 + 11] = z3w;

      for (let k = 0; k < 4; k++) {
        n[vOff3 + k * 3] = nx;
        n[vOff3 + k * 3 + 1] = ny;
        n[vOff3 + k * 3 + 2] = nz;
        col[vOff3 + k * 3] = shade;
        col[vOff3 + k * 3 + 1] = shade;
        col[vOff3 + k * 3 + 2] = shade;
      }

      uv[vOff2] = u0; uv[vOff2 + 1] = v1;
      uv[vOff2 + 2] = u1; uv[vOff2 + 3] = v1;
      uv[vOff2 + 4] = u1; uv[vOff2 + 5] = v0;
      uv[vOff2 + 6] = u0; uv[vOff2 + 7] = v0;

      idx[iCursor] = vCursor;
      idx[iCursor + 1] = vCursor + 1;
      idx[iCursor + 2] = vCursor + 2;
      idx[iCursor + 3] = vCursor;
      idx[iCursor + 4] = vCursor + 2;
      idx[iCursor + 5] = vCursor + 3;

      vCursor += 4;
      iCursor += 6;
    };

    const S = BLOCK_SIZE;
    for (let px = 1; px <= CHUNK_SIZE; px++) {
      const bx0 = (x0 + px - 1) * S;
      const bx1 = bx0 + S;
      for (let pz = 1; pz <= CHUNK_SIZE; pz++) {
        const bz0 = (z0 + pz - 1) * S;
        const bz1 = bz0 + S;

        const base = (px * PAD + pz) * WORLD_MAX_Y;
        const basePx = ((px + 1) * PAD + pz) * WORLD_MAX_Y;
        const baseNx = ((px - 1) * PAD + pz) * WORLD_MAX_Y;
        const basePz = (px * PAD + (pz + 1)) * WORLD_MAX_Y;
        const baseNz = (px * PAD + (pz - 1)) * WORLD_MAX_Y;

        for (let wy = 0; wy < WORLD_MAX_Y; wy++) {
          const bid = ids[base + wy];
          if (bid === 0 || !opaqueSet.has(bid)) continue;

          const by0 = wy * S;
          const by1 = by0 + S;

          // +Y (Top)
          if (wy === WORLD_MAX_Y - 1 || !opaqueSet.has(ids[base + wy + 1])) {
            const [u0, v0, u1, v1] = this.getTileUV(bid, 'top');
            pushFace(
              bx0, by1, bz1,
              bx1, by1, bz1,
              bx1, by1, bz0,
              bx0, by1, bz0,
              0, 1, 0,
              u0, v0, u1, v1,
              FACE_SHADE.py,
            );
          }

          // -Y (Bottom)
          if (wy > 0 && !opaqueSet.has(ids[base + wy - 1])) {
            const [u0, v0, u1, v1] = this.getTileUV(bid, 'bottom');
            pushFace(
              bx0, by0, bz0,
              bx1, by0, bz0,
              bx1, by0, bz1,
              bx0, by0, bz1,
              0, -1, 0,
              u0, v0, u1, v1,
              FACE_SHADE.ny,
            );
          }

          // +X (East)
          if (!opaqueSet.has(ids[basePx + wy])) {
            const [u0, v0, u1, v1] = this.getTileUV(bid, 'side');
            pushFace(
              bx1, by0, bz1,
              bx1, by0, bz0,
              bx1, by1, bz0,
              bx1, by1, bz1,
              1, 0, 0,
              u0, v0, u1, v1,
              FACE_SHADE.px,
            );
          }

          // -X (West)
          if (!opaqueSet.has(ids[baseNx + wy])) {
            const [u0, v0, u1, v1] = this.getTileUV(bid, 'side');
            pushFace(
              bx0, by0, bz0,
              bx0, by0, bz1,
              bx0, by1, bz1,
              bx0, by1, bz0,
              -1, 0, 0,
              u0, v0, u1, v1,
              FACE_SHADE.nx,
            );
          }

          // +Z (South)
          if (!opaqueSet.has(ids[basePz + wy])) {
            const [u0, v0, u1, v1] = this.getTileUV(bid, 'side');
            pushFace(
              bx0, by0, bz1,
              bx1, by0, bz1,
              bx1, by1, bz1,
              bx0, by1, bz1,
              0, 0, 1,
              u0, v0, u1, v1,
              FACE_SHADE.pz,
            );
          }

          // -Z (North)
          if (!opaqueSet.has(ids[baseNz + wy])) {
            const [u0, v0, u1, v1] = this.getTileUV(bid, 'side');
            pushFace(
              bx1, by0, bz0,
              bx0, by0, bz0,
              bx0, by1, bz0,
              bx1, by1, bz0,
              0, 0, -1,
              u0, v0, u1, v1,
              FACE_SHADE.nz,
            );
          }
        }
      }
    }

    if (vCursor === 0) {
      return { opaqueMesh: null, specialCells };
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.posBuf.slice(0, vCursor * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(this.normBuf.slice(0, vCursor * 3), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(this.uvBuf.slice(0, vCursor * 2), 2));
    geo.setAttribute('color', new THREE.BufferAttribute(this.colBuf.slice(0, vCursor * 3), 3));
    geo.setIndex(new THREE.BufferAttribute(this.idxBuf.slice(0, iCursor), 1));
    geo.computeBoundingSphere();

    const mesh = new THREE.Mesh(geo, this.material);
    mesh.castShadow = shadowsEnabled;
    mesh.receiveShadow = shadowsEnabled;
    return { opaqueMesh: mesh, specialCells };
  }

  dispose(): void {
    if (this.atlasFlushTimer !== null) {
      window.clearTimeout(this.atlasFlushTimer);
      this.atlasFlushTimer = null;
    }
    this.texture.dispose();
    this.material.dispose();
  }
}
