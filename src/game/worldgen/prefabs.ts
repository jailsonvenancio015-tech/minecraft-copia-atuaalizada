/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Hytale WorldGen V2 — Contextual Prefab & Structure Palette System
 * Features:
 *  - Zone 1 (Emerald Grove): Kweebec grove huts, mossy stone ruins, watchtowers, Gaia shrines
 *  - Zone 2 (Howling Sands): Sandstone pyramids, oasis camps, ancient canyon tombs
 *  - Zone 3 (Borea): Outlander snow lodges, alpine stone keeps, glacial crystal shrines
 *  - Zone 4 (Devastated Lands): Obsidian monoliths, volcanic altars, corrupted citadels
 *  - Plus all 24 original World Block V58 architectural palettes for the Structure Builder (F7)
 */

import type { HytaleZoneId } from '../../types/game.ts';

export interface ArchPalette {
  name: string;
  wall: number;
  wall2: number;
  trim: number;
  floor: number;
  roof: number;
  glass: number;
  light: number;
  accent: number;
  banner: number;
}

export const STRUCTURE_PALETTES: ArchPalette[] = [
  { name: 'Pedra Real', wall: 170, wall2: 95, trim: 96, floor: 95, roof: 186, glass: 9, light: 176, accent: 92, banner: 180 },
  { name: 'Pedra Musgosa', wall: 27, wall2: 170, trim: 96, floor: 2, roof: 187, glass: 178, light: 177, accent: 75, banner: 203 },
  { name: 'Tijolo Vermelho', wall: 85, wall2: 170, trim: 95, floor: 174, roof: 185, glass: 9, light: 176, accent: 92, banner: 179 },
  { name: 'Arenito do Deserto', wall: 171, wall2: 33, trim: 33, floor: 33, roof: 185, glass: 175, light: 177, accent: 181, banner: 204 },
  { name: 'Nether Sombrio', wall: 172, wall2: 77, trim: 78, floor: 77, roof: 186, glass: 175, light: 86, accent: 159, banner: 179 },
  { name: 'Basalto', wall: 88, wall2: 97, trim: 78, floor: 97, roof: 186, glass: 178, light: 86, accent: 184, banner: 180 },
  { name: 'Obsidiana Rúnica', wall: 78, wall2: 184, trim: 97, floor: 78, roof: 186, glass: 175, light: 86, accent: 182, banner: 206 },
  { name: 'Quartzo Branco', wall: 18, wall2: 95, trim: 18, floor: 18, roof: 186, glass: 9, light: 176, accent: 92, banner: 180 },
  { name: 'Neve e Gelo', wall: 76, wall2: 24, trim: 25, floor: 76, roof: 186, glass: 25, light: 176, accent: 18, banner: 180 },
  { name: 'Madeira Clara', wall: 174, wall2: 5, trim: 40, floor: 5, roof: 185, glass: 9, light: 176, accent: 92, banner: 201 },
  { name: 'Madeira Escura', wall: 173, wall2: 188, trim: 42, floor: 173, roof: 187, glass: 9, light: 176, accent: 92, banner: 203 },
  { name: 'Rústico Carvalho', wall: 5, wall2: 40, trim: 40, floor: 174, roof: 185, glass: 9, light: 177, accent: 75, banner: 211 },
  { name: 'Cerejeira', wall: 174, wall2: 188, trim: 45, floor: 174, roof: 185, glass: 175, light: 176, accent: 55, banner: 205 },
  { name: 'Floresta Verde', wall: 27, wall2: 40, trim: 41, floor: 174, roof: 187, glass: 9, light: 177, accent: 53, banner: 203 },
  { name: 'Concreto Cinza', wall: 19, wall2: 95, trim: 96, floor: 19, roof: 186, glass: 9, light: 176, accent: 14, banner: 202 },
  { name: 'Concreto Vermelho', wall: 22, wall2: 85, trim: 95, floor: 19, roof: 185, glass: 9, light: 176, accent: 92, banner: 201 },
  { name: 'Concreto Azul', wall: 21, wall2: 95, trim: 18, floor: 95, roof: 186, glass: 9, light: 176, accent: 92, banner: 202 },
  { name: 'Taipa', wall: 93, wall2: 28, trim: 5, floor: 93, roof: 185, glass: 9, light: 177, accent: 181, banner: 208 },
  { name: 'Argila', wall: 28, wall2: 93, trim: 85, floor: 28, roof: 185, glass: 9, light: 177, accent: 181, banner: 208 },
  { name: 'Areia Vermelha', wall: 23, wall2: 171, trim: 85, floor: 23, roof: 185, glass: 175, light: 177, accent: 181, banner: 201 },
  { name: 'Cristal', wall: 154, wall2: 150, trim: 153, floor: 18, roof: 187, glass: 175, light: 86, accent: 155, banner: 206 },
  { name: 'Rocha Profunda', wall: 97, wall2: 96, trim: 88, floor: 97, roof: 186, glass: 178, light: 176, accent: 62, banner: 180 },
  { name: 'Fortaleza de Ferro', wall: 14, wall2: 189, trim: 96, floor: 96, roof: 186, glass: 178, light: 176, accent: 181, banner: 179 },
  { name: 'Ouro Imperial', wall: 171, wall2: 181, trim: 92, floor: 92, roof: 185, glass: 175, light: 176, accent: 181, banner: 179 },
];

export type PrefabKind =
  | 'kweebec_hut'
  | 'emerald_watchtower'
  | 'emerald_ruin'
  | 'emerald_shrine'
  | 'sands_pyramid'
  | 'sands_obelisk'
  | 'sands_oasis_camp'
  | 'borea_lodge'
  | 'borea_keep'
  | 'borea_ice_shrine'
  | 'devastated_monolith'
  | 'devastated_altar'
  | 'devastated_bastion';

export interface PrefabCell {
  cx: number;
  cz: number;
  originX: number;
  originZ: number;
  baseY: number;
  zone: HytaleZoneId;
  kind: PrefabKind;
  radius: number;
}

export const PREFAB_CELL_SIZE = 56;

function hash2D(x: number, z: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function getPrefabForCell(
  cellX: number,
  cellZ: number,
  seed: number,
  zoneAt: (x: number, z: number) => HytaleZoneId,
  surfaceAt: (x: number, z: number) => number,
  seaLevel: number,
): PrefabCell | null {
  const roll = hash2D(cellX, cellZ, seed + 901);
  // ~48% of macro cells host a landmark prefab (crisp Hytale exploration density!)
  if (roll > 0.48) return null;

  const jx = Math.floor((hash2D(cellX, cellZ, seed + 131) - 0.5) * (PREFAB_CELL_SIZE - 20));
  const jz = Math.floor((hash2D(cellX, cellZ, seed + 257) - 0.5) * (PREFAB_CELL_SIZE - 20));
  const originX = cellX * PREFAB_CELL_SIZE + Math.floor(PREFAB_CELL_SIZE / 2) + jx;
  const originZ = cellZ * PREFAB_CELL_SIZE + Math.floor(PREFAB_CELL_SIZE / 2) + jz;

  // Keep a small scenic margin right on top of (0,0) spawn block
  if (Math.hypot(originX, originZ) < 12) return null;

  const zone = zoneAt(originX, originZ);
  if (zone === 'ocean') return null;

  const baseY = surfaceAt(originX, originZ);
  if (baseY <= seaLevel + 1) return null;

  // Flatness check (avoid cliff edges)
  const sampleSpread = 4;
  const h1 = surfaceAt(originX + sampleSpread, originZ);
  const h2 = surfaceAt(originX - sampleSpread, originZ);
  const h3 = surfaceAt(originX, originZ + sampleSpread);
  const h4 = surfaceAt(originX, originZ - sampleSpread);
  const maxDiff = Math.max(
    Math.abs(h1 - baseY),
    Math.abs(h2 - baseY),
    Math.abs(h3 - baseY),
    Math.abs(h4 - baseY),
  );
  if (maxDiff > 4) return null;

  const pick = hash2D(cellX, cellZ, seed + 619);
  let kind: PrefabKind;
  let radius = 5;

  if (zone === 'emerald_grove') {
    if (pick < 0.30) { kind = 'kweebec_hut'; radius = 4; }
    else if (pick < 0.58) { kind = 'emerald_watchtower'; radius = 4; }
    else if (pick < 0.82) { kind = 'emerald_ruin'; radius = 5; }
    else { kind = 'emerald_shrine'; radius = 5; }
  } else if (zone === 'howling_sands') {
    if (pick < 0.35) { kind = 'sands_pyramid'; radius = 6; }
    else if (pick < 0.70) { kind = 'sands_obelisk'; radius = 3; }
    else { kind = 'sands_oasis_camp'; radius = 5; }
  } else if (zone === 'borea') {
    if (pick < 0.40) { kind = 'borea_lodge'; radius = 5; }
    else if (pick < 0.72) { kind = 'borea_keep'; radius = 5; }
    else { kind = 'borea_ice_shrine'; radius = 4; }
  } else {
    if (pick < 0.38) { kind = 'devastated_monolith'; radius = 3; }
    else if (pick < 0.72) { kind = 'devastated_altar'; radius = 4; }
    else { kind = 'devastated_bastion'; radius = 5; }
  }

  return { cx: cellX, cz: cellZ, originX, originZ, baseY, zone, kind, radius };
}

/**
 * Evaluates a single voxel (x, y, z) against a contextual Prefab.
 * Returns -1 when outside the prefab, 0 to carve air, or a positive block ID.
 * Includes automatic solid foundation columns underneath floor level so nothing floats!
 */
export function samplePrefabBlock(
  prefab: PrefabCell,
  x: number,
  y: number,
  z: number,
  surfaceYAtCol: number,
): number {
  const dx = x - prefab.originX;
  const dz = z - prefab.originZ;
  const dy = y - prefab.baseY;
  const adx = Math.abs(dx);
  const adz = Math.abs(dz);
  const r = prefab.radius;

  if (adx > r || adz > r) return -1;

  // Automatic solid foundation skirt down to terrain surface (never floating!)
  const foundationBlock =
    prefab.zone === 'howling_sands' ? 33
      : prefab.zone === 'borea' ? 95
        : prefab.zone === 'devastated_lands' ? 88
          : 27; // mossy cobblestone

  if (dy < 0) {
    if (y >= surfaceYAtCol - 1 && adx <= r - 1 && adz <= r - 1) {
      return foundationBlock;
    }
    return -1;
  }

  switch (prefab.kind) {
    case 'kweebec_hut': {
      // Cozy Hytale Kweebec woodland hut with rounded leaf roof & lantern
      if (adx > 3 || adz > 3 || dy > 6) return -1;
      if (dy === 0) return adx <= 2 && adz <= 2 ? 5 : (adx === 3 && adz === 3 ? 40 : -1);
      if (dy >= 1 && dy <= 3) {
        if (adx === 2 && adz === 2) return 40; // oak log corners
        if (adx === 2 || adz === 2) {
          if (dx === 0 && dz === 2 && dy <= 2) return 0; // doorway
          if ((adx === 0 || adz === 0) && dy === 2) return 9; // window
          return 5; // wood plank walls
        }
        return dy === 2 && dx === 0 && dz === 0 ? 176 : 0; // warm lantern inside
      }
      if (dy === 4 && adx <= 3 && adz <= 3 && adx + adz <= 5) return 50; // leaf roof base
      if (dy === 5 && adx <= 2 && adz <= 2 && adx + adz <= 3) return 50;
      if (dy === 6 && adx <= 1 && adz <= 1) return 53; // vibrant tip
      return -1;
    }

    case 'emerald_watchtower': {
      if (adx > 3 || adz > 3 || dy > 11) return -1;
      if (dy === 0) return adx <= 2 && adz <= 2 ? 95 : -1;
      if (dy >= 1 && dy <= 8) {
        const isCorner = adx === 2 && adz === 2;
        const isWall = adx === 2 || adz === 2;
        if (isCorner) return dy % 3 === 0 ? 96 : 27;
        if (isWall) {
          if (dx === 0 && dz === 2 && dy <= 2) return 0;
          if ((dx === 0 || dz === 0) && (dy === 4 || dy === 7)) return 9;
          return (dx + dy + dz) % 5 === 0 ? 27 : 170;
        }
        if (dy === 5) return 5; // upper wood floor
        if (dy === 6 && dx === 0 && dz === 0) return 176; // beacon lantern
        return 0;
      }
      if (dy === 9 && adx <= 3 && adz <= 3) {
        return adx <= 2 && adz <= 2 ? 5 : 95;
      }
      if (dy === 10 && (adx === 3 || adz === 3)) {
        return (adx + adz) % 2 === 0 ? 96 : -1; // crenellations
      }
      if (dy === 11 && adx === 0 && adz === 0) return 176;
      return -1;
    }

    case 'emerald_ruin': {
      if (adx > 4 || adz > 4 || dy > 5) return -1;
      if (dy === 0) return (adx + adz) % 3 === 0 ? 27 : 95;
      if (adx === 3 && adz === 3) {
        const h = ((dx > 0 ? 1 : 0) + (dz > 0 ? 2 : 0)) % 4 + 2;
        return dy <= h ? (dy === 1 ? 27 : 96) : -1;
      }
      if (adx === 3 || adz === 3) {
        if (dx === 0 || dz === 0) return dy <= 1 ? 27 : -1;
        return dy <= 2 && (Math.abs(dx + dz) % 2 === 0) ? 27 : -1;
      }
      if (dy === 1 && adx === 0 && adz === 0) return 150; // mossy glowing relic crystal
      return -1;
    }

    case 'emerald_shrine': {
      if (adx > 4 || adz > 4 || dy > 8) return -1;
      if (dy === 0) return adx + adz <= 6 ? 95 : -1;
      if (dy === 1 && adx <= 2 && adz <= 2) return adx === 2 || adz === 2 ? 96 : 18;
      if (adx === 2 && adz === 2 && dy >= 2 && dy <= 5) return 96;
      if (dy === 6 && adx <= 2 && adz <= 2) return 95;
      if (dy === 7 && adx <= 1 && adz <= 1) return 18;
      if (dy === 2 && dx === 0 && dz === 0) return 153; // emerald/green shrine crystal
      if (dy === 3 && dx === 0 && dz === 0) return 176;
      if (dy === 8 && dx === 0 && dz === 0) return 153;
      return -1;
    }

    case 'sands_pyramid': {
      if (adx > 6 || adz > 6 || dy > 7) return -1;
      const tier = 6 - dy;
      if (tier < 0) return -1;
      if (dy === 0) return adx <= 6 && adz <= 6 ? 33 : -1;
      if (adx === tier || adz === tier) {
        // Entrance on south side
        if (dz === 6 - dy && dx === 0 && dy >= 1 && dy <= 2) return 0;
        if (dy === 3 && adx <= 3 && adz <= 3) return 171;
        return dy % 2 === 0 ? 33 : 171;
      }
      if (adx < tier && adz < tier) {
        // Hollow golden chamber inside
        if (dy === 1 && dx === 0 && dz === 0) return 92; // gold block treasure
        if (dy === 2 && dx === 0 && dz === 0) return 176;
        return 0;
      }
      return -1;
    }

    case 'sands_obelisk': {
      if (adx > 2 || adz > 2 || dy > 10) return -1;
      if (dy === 0) return 33;
      if (dy <= 2 && adx <= 1 && adz <= 1) return adx === 0 && adz === 0 ? 171 : 33;
      if (dy >= 3 && dy <= 8 && adx === 0 && adz === 0) return dy === 5 ? 92 : 171;
      if (dy === 9 && adx === 0 && adz === 0) return 154; // amber crystal cap
      return -1;
    }

    case 'sands_oasis_camp': {
      if (adx > 4 || adz > 4 || dy > 5) return -1;
      if (dy === 0) return adx <= 2 && adz <= 2 ? 11 : -1;
      if (dy === 1 && adx === 0 && adz === 0) return 10; // little camp well water
      if (dy >= 1 && dy <= 3 && adx === 2 && adz === 2) return 40;
      if (dy === 3 && adx <= 2 && adz <= 2 && (adx + adz) <= 3) return 204; // desert tent canopy
      if (dy === 4 && adx <= 1 && adz <= 1) return 201;
      if (dy === 2 && dx === -1 && dz === -1) return 177;
      return -1;
    }

    case 'borea_lodge': {
      if (adx > 4 || adz > 4 || dy > 7) return -1;
      if (dy === 0) return adx <= 3 && adz <= 2 ? 173 : -1;
      if (dy >= 1 && dy <= 3) {
        if (adx === 3 && adz === 2) return 42; // spruce logs
        if (adx === 3 || adz === 2) {
          if (dx === 0 && dz === 2 && dy <= 2) return 0;
          if (dy === 2 && (adx === 1 || adz === 0)) return 9;
          return 173;
        }
        if (dy === 1 && dx === 0 && dz === 0) return 86; // cozy hearth glow
        return 0;
      }
      // Steep snowy A-frame roof
      const roofSpan = 3 - (dy - 4);
      if (dy >= 4 && dy <= 6 && adx <= 3 && adz <= roofSpan) {
        return adz === roofSpan ? 24 : 42; // snow-topped roof
      }
      return -1;
    }

    case 'borea_keep': {
      if (adx > 4 || adz > 4 || dy > 10) return -1;
      if (dy === 0) return adx <= 3 && adz <= 3 ? 95 : -1;
      if (dy >= 1 && dy <= 7) {
        if (adx === 3 && adz === 3) return 96;
        if (adx === 3 || adz === 3) {
          if (dx === 0 && dz === 3 && dy <= 2) return 0;
          if ((dx === 0 || dz === 0) && dy === 5) return 25; // ice window
          return dy % 3 === 0 ? 76 : 95;
        }
        if (dy === 4) return 173;
        if (dy === 5 && dx === 0 && dz === 0) return 176;
        return 0;
      }
      if (dy === 8 && adx <= 3 && adz <= 3) return adx === 3 || adz === 3 ? 24 : 95;
      if (dy === 9 && (adx === 3 || adz === 3)) return (adx + adz) % 2 === 0 ? 96 : -1;
      return -1;
    }

    case 'borea_ice_shrine': {
      if (adx > 3 || adz > 3 || dy > 8) return -1;
      if (dy === 0) return 76;
      if (adx === 2 && adz === 2 && dy <= 5) return 25; // ice pillars
      if (dy === 6 && adx <= 2 && adz <= 2) return 25;
      if (dy === 2 && dx === 0 && dz === 0) return 150; // glacial cyan crystal
      if (dy === 3 && dx === 0 && dz === 0) return 151;
      if (dy === 7 && dx === 0 && dz === 0) return 150;
      return -1;
    }

    case 'devastated_monolith': {
      if (adx > 2 || adz > 2 || dy > 11) return -1;
      if (dy === 0) return 78;
      if (dy <= 2 && adx <= 1 && adz <= 1) return 88;
      if (dy >= 3 && dy <= 9 && adx === 0 && adz === 0) return dy % 3 === 0 ? 86 : 78;
      if (dy === 10 && dx === 0 && dz === 0) return 154; // crimson ember crystal
      return -1;
    }

    case 'devastated_altar': {
      if (adx > 3 || adz > 3 || dy > 6) return -1;
      if (dy === 0) return 88;
      if (dy === 1 && adx <= 2 && adz <= 2) return adx === 2 || adz === 2 ? 78 : 86;
      if (dy >= 2 && dy <= 4 && adx === 2 && adz === 2) return 78;
      if (dy === 2 && dx === 0 && dz === 0) return 12; // glowing lava core
      if (dy === 5 && adx === 2 && adz === 2) return 86; // corner fire
      return -1;
    }

    case 'devastated_bastion': {
      if (adx > 4 || adz > 4 || dy > 9) return -1;
      if (dy === 0) return 88;
      if (dy >= 1 && dy <= 7) {
        if (adx === 3 && adz === 3) return 78;
        if (adx === 3 || adz === 3) {
          if (dx === 0 && dz === 3 && dy <= 2) return 0;
          if ((dx === 0 || dz === 0) && dy === 4) return 86;
          return (dx + dy) % 4 === 0 ? 78 : 88;
        }
        if (dy === 4) return 88;
        return 0;
      }
      if (dy === 8 && (adx === 3 || adz === 3)) return (adx + adz) % 2 === 0 ? 78 : -1;
      return -1;
    }
  }
}
