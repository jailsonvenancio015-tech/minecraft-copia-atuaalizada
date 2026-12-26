/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mcxRaw from './mcx.json';
import type { BlockDef } from '../../types/game.ts';

interface RawMcxDef {
  i: number;
  n: string;
  c: number;
  s: BlockDef['soundType'];
  g: string;
  x: string;
  t?: number;
  u?: number;
  f?: [string, string, string];
  h?: 'cross' | 'slab';
  e?: number;
  w?: ['scatter' | 'surface', number, string[]];
}

interface RawMcxPack {
  tex: Record<string, string>;
  defs: RawMcxDef[];
  id: Record<string, number>;
  deep: Record<string, number>;
  bands: string[];
  cats: string[];
}

const MCX = mcxRaw as unknown as RawMcxPack;

export const MCX_IDS: Record<string, number> = MCX.id;
export const MCX_DEEP: Record<number, number> = (() => {
  const out: Record<number, number> = {};
  for (const [k, v] of Object.entries(MCX.deep)) {
    out[Number(k)] = v;
  }
  return out;
})();
export const MCX_BANDS: string[] = MCX.bands;
export const MCX_CATS: string[] = MCX.cats;
export const MCX_TEX: Record<string, string> = MCX.tex;

export function mcxSid(name: string, fallback: number): number {
  return MCX_IDS[name] || fallback;
}

export function mcxStrata(y: number, fallback: number): number {
  const idx = Math.abs(y + (y >> 2)) % MCX_BANDS.length;
  return MCX_IDS[MCX_BANDS[idx]] || fallback;
}

let cachedMcxBlocks: Record<number, BlockDef> | null = null;

export function getMcxBlocks(): Record<number, BlockDef> {
  if (cachedMcxBlocks) return cachedMcxBlocks;
  const out: Record<number, BlockDef> = {};
  const T = MCX.tex;
  for (const d of MCX.defs) {
    const r: BlockDef = {
      id: d.i,
      name: d.n,
      color: d.c,
      soundType: d.s || 'stone',
      transparent: !!d.t,
      opacity: 1,
      category: d.g || 'Base',
      texture: T[d.x] || null,
      textureType: 'texture',
      texturePersistent: true,
      cutout: !!d.u,
      smooth: false,
      mc: true,
    };
    if (d.f && d.f.length === 3) {
      r.faces = {
        top: T[d.f[0]] || null,
        side: T[d.f[1]] || null,
        bottom: T[d.f[2]] || null,
      };
    }
    if (d.h === 'cross') {
      r.shape = 'cross';
      r.cutout = true;
      r.transparent = false;
      r.passable = true;
      r.plantScale = 1;
    } else if (d.h === 'slab') {
      const isTrapdoor = /Alçapão/.test(d.n);
      r.shape = 'slab';
      r.slabH = isTrapdoor ? 0.19 : 0.08;
      r.slabTop = false;
      r.passable = !isTrapdoor;
    }
    if (d.e != null) {
      r.emitLight = true;
      r.lightColor = '#' + d.e.toString(16).padStart(6, '0');
      r.lightIntensity = 1.2;
      r.lightRange = 11;
      r.emissive = d.e;
    }
    if (d.w) {
      r.worldGen = {
        enabled: true,
        mode: d.w[0],
        density: d.w[1],
        biomes: d.w[2],
      };
    }
    out[d.i] = r;
  }
  cachedMcxBlocks = out;
  return out;
}

export function getMcxBlockCount(): number {
  return MCX.defs.length;
}
