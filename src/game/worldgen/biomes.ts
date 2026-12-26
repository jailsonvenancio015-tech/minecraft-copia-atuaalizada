/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Hytale WorldGen V2 — "From the Biome Up" Biome Definitions
 * Each biome owns its own terrain height curve, ridge/plateau profile,
 * river carve sensitivity, slope cliff threshold, material provider,
 * tree species, and surface flora.
 */

import type { HytaleBiomeId, HytaleZoneId } from '../../types/game.ts';
import type { SeededSimplex } from '../noise.ts';
import type { ZoneWeights } from './zones.ts';
import { MCX_IDS, mcxStrata } from '../data/mcxIds.ts';

export type TreeSpecies =
  | 'oak'
  | 'giant_oak'
  | 'birch'
  | 'autumn'
  | 'cherry'
  | 'spruce'
  | 'redwood'
  | 'jungle'
  | 'acacia'
  | 'palm'
  | 'bamboo'
  | 'dead'
  | 'crystal'
  | 'mushroom'
  | 'sub_jungle';

export interface BiomeDef {
  id: HytaleBiomeId;
  zone: HytaleZoneId;
  name: string;
  // Terrain shape parameters (Biome-Up height curve!)
  baseHeight: number;
  hillAmp: number;
  ridgeAmp: number;
  detailAmp: number;
  plateauStrength: number; // 0 = rolling hills, 1 = stepped flat mesas
  riverCarve: number;      // 0..1 how strongly rivers cut through
  cliffSlope: number;      // height delta threshold to expose cliff rock
  // Material provider IDs
  surface: number;
  subsurface: number;
  cliff: number;
  underwater: number;
  // Ecology
  treeDensity: number;
  trees: Array<{ species: TreeSpecies; weight: number }>;
  floraDensity: number;
  flora: number[];
  prefabChance: number;
  strataMode?: 'none' | 'terracotta' | 'volcanic' | 'glacial';
}

const I = MCX_IDS;

export const BIOME_DEFS: Record<HytaleBiomeId, BiomeDef> = {
  // ===== ZONE 1: EMERALD GROVE =====
  emerald_plains: {
    id: 'emerald_plains',
    zone: 'emerald_grove',
    name: 'Planícies Esmeralda',
    baseHeight: 20,
    hillAmp: 7,
    ridgeAmp: 2,
    detailAmp: 1.5,
    plateauStrength: 0,
    riverCarve: 0.9,
    cliffSlope: 2.3,
    surface: 4, // grass
    subsurface: 3, // dirt
    cliff: 2, // stone
    underwater: 11, // sand
    treeDensity: 0.018,
    trees: [
      { species: 'oak', weight: 70 },
      { species: 'birch', weight: 25 },
      { species: 'giant_oak', weight: 5 },
    ],
    floraDensity: 0.24,
    flora: [70, 70, 70, 31, 32, 71, 72, 73, 74, 127],
    prefabChance: 0.72,
  },
  emerald_forest: {
    id: 'emerald_forest',
    zone: 'emerald_grove',
    name: 'Bosque Fechado',
    baseHeight: 22,
    hillAmp: 9,
    ridgeAmp: 3,
    detailAmp: 2,
    plateauStrength: 0,
    riverCarve: 0.85,
    cliffSlope: 2.4,
    surface: 4,
    subsurface: 3,
    cliff: 2,
    underwater: 29, // gravel
    treeDensity: 0.068,
    trees: [
      { species: 'oak', weight: 45 },
      { species: 'giant_oak', weight: 22 },
      { species: 'birch', weight: 28 },
      { species: 'mushroom', weight: 5 },
    ],
    floraDensity: 0.28,
    flora: [70, 70, 71, 65, 66, 31, 32, 125, 127],
    prefabChance: 0.55,
  },
  emerald_autumn: {
    id: 'emerald_autumn',
    zone: 'emerald_grove',
    name: 'Floresta de Outono',
    baseHeight: 23,
    hillAmp: 8,
    ridgeAmp: 3,
    detailAmp: 1.8,
    plateauStrength: 0,
    riverCarve: 0.8,
    cliffSlope: 2.2,
    surface: 35, // podzol
    subsurface: 3,
    cliff: 2,
    underwater: 28,
    treeDensity: 0.055,
    trees: [
      { species: 'autumn', weight: 65 },
      { species: 'oak', weight: 20 },
      { species: 'birch', weight: 15 },
    ],
    floraDensity: 0.2,
    flora: [70, 65, 66, 32, 121, 123],
    prefabChance: 0.45,
  },
  emerald_cherry: {
    id: 'emerald_cherry',
    zone: 'emerald_grove',
    name: 'Vale das Cerejeiras',
    baseHeight: 24,
    hillAmp: 7.5,
    ridgeAmp: 2.5,
    detailAmp: 1.5,
    plateauStrength: 0.1,
    riverCarve: 0.85,
    cliffSlope: 2.3,
    surface: 4,
    subsurface: 3,
    cliff: 2,
    underwater: 11,
    treeDensity: 0.048,
    trees: [
      { species: 'cherry', weight: 80 },
      { species: 'birch', weight: 20 },
    ],
    floraDensity: 0.26,
    flora: [70, 31, 73, 124, 74, 120],
    prefabChance: 0.52,
  },
  emerald_swamp: {
    id: 'emerald_swamp',
    zone: 'emerald_grove',
    name: 'Pântano Musgoso',
    baseHeight: 16.5,
    hillAmp: 3,
    ridgeAmp: 0.8,
    detailAmp: 1.2,
    plateauStrength: 0,
    riverCarve: 1.0,
    cliffSlope: 2.8,
    surface: I.mud || 3,
    subsurface: 28, // clay
    cliff: 27, // mossy cobble
    underwater: 28,
    treeDensity: 0.04,
    trees: [
      { species: 'jungle', weight: 40 },
      { species: 'oak', weight: 40 },
      { species: 'mushroom', weight: 20 },
    ],
    floraDensity: 0.3,
    flora: [70, 71, 65, 66, 125, 129],
    prefabChance: 0.35,
  },
  emerald_hills: {
    id: 'emerald_hills',
    zone: 'emerald_grove',
    name: 'Colinas Esmeralda',
    baseHeight: 28,
    hillAmp: 14,
    ridgeAmp: 8,
    detailAmp: 2.5,
    plateauStrength: 0,
    riverCarve: 0.55,
    cliffSlope: 2.0,
    surface: 4,
    subsurface: 3,
    cliff: 2,
    underwater: 29,
    treeDensity: 0.032,
    trees: [
      { species: 'oak', weight: 50 },
      { species: 'spruce', weight: 30 },
      { species: 'redwood', weight: 20 },
    ],
    floraDensity: 0.16,
    flora: [70, 31, 32, 126],
    prefabChance: 0.65,
  },

  // ===== ZONE 2: HOWLING SANDS =====
  sands_dunes: {
    id: 'sands_dunes',
    zone: 'howling_sands',
    name: 'Dunas Uivantes',
    baseHeight: 20.5,
    hillAmp: 10,
    ridgeAmp: 3.5,
    detailAmp: 1.4,
    plateauStrength: 0,
    riverCarve: 0.2,
    cliffSlope: 2.7,
    surface: 11, // sand
    subsurface: 33, // sandstone
    cliff: 33,
    underwater: 11,
    treeDensity: 0.008,
    trees: [{ species: 'palm', weight: 20 }, { species: 'dead', weight: 80 }],
    floraDensity: 0.04,
    flora: [30, 123],
    prefabChance: 0.72,
    strataMode: 'none',
  },
  sands_mesa: {
    id: 'sands_mesa',
    zone: 'howling_sands',
    name: 'Mesa de Terracota',
    baseHeight: 31,
    hillAmp: 10,
    ridgeAmp: 7,
    detailAmp: 1.5,
    plateauStrength: 0.85,
    riverCarve: 0.65,
    cliffSlope: 1.7,
    surface: 23, // red sand
    subsurface: I.terracotta || 23,
    cliff: I.orange_terracotta || 33,
    underwater: 11,
    treeDensity: 0.01,
    trees: [{ species: 'acacia', weight: 60 }, { species: 'dead', weight: 40 }],
    floraDensity: 0.05,
    flora: [30, 123],
    prefabChance: 0.55,
    strataMode: 'terracotta',
  },
  sands_canyon: {
    id: 'sands_canyon',
    zone: 'howling_sands',
    name: 'Cânion Escarpado',
    baseHeight: 26,
    hillAmp: 12,
    ridgeAmp: 12,
    detailAmp: 2.1,
    plateauStrength: 0.65,
    riverCarve: 1.0,
    cliffSlope: 1.5,
    surface: 33, // sandstone
    subsurface: 23,
    cliff: I.red_terracotta || 33,
    underwater: 11,
    treeDensity: 0.006,
    trees: [{ species: 'dead', weight: 70 }, { species: 'acacia', weight: 30 }],
    floraDensity: 0.04,
    flora: [30],
    prefabChance: 0.62,
    strataMode: 'terracotta',
  },
  sands_oasis: {
    id: 'sands_oasis',
    zone: 'howling_sands',
    name: 'Oásis Escondido',
    baseHeight: 16.5,
    hillAmp: 3,
    ridgeAmp: 1,
    detailAmp: 0.8,
    plateauStrength: 0,
    riverCarve: 1.0,
    cliffSlope: 2.8,
    surface: 4,
    subsurface: 11,
    cliff: 33,
    underwater: 11,
    treeDensity: 0.075,
    trees: [{ species: 'palm', weight: 80 }, { species: 'bamboo', weight: 20 }],
    floraDensity: 0.25,
    flora: [70, 31, 32, 125],
    prefabChance: 0.65,
  },
  sands_savanna: {
    id: 'sands_savanna',
    zone: 'howling_sands',
    name: 'Savana Dourada',
    baseHeight: 21,
    hillAmp: 6.5,
    ridgeAmp: 2.5,
    detailAmp: 1.5,
    plateauStrength: 0.25,
    riverCarve: 0.75,
    cliffSlope: 2.2,
    surface: 4,
    subsurface: 3,
    cliff: 33,
    underwater: 11,
    treeDensity: 0.025,
    trees: [{ species: 'acacia', weight: 90 }, { species: 'palm', weight: 10 }],
    floraDensity: 0.22,
    flora: [70, 70, 32],
    prefabChance: 0.55,
  },

  // ===== ZONE 3: BOREA =====
  borea_taiga: {
    id: 'borea_taiga',
    zone: 'borea',
    name: 'Taiga Boreal',
    baseHeight: 23,
    hillAmp: 9,
    ridgeAmp: 4,
    detailAmp: 2,
    plateauStrength: 0,
    riverCarve: 0.75,
    cliffSlope: 2.1,
    surface: 24, // snow
    subsurface: 3,
    cliff: 2,
    underwater: 25, // ice
    treeDensity: 0.06,
    trees: [{ species: 'spruce', weight: 80 }, { species: 'redwood', weight: 20 }],
    floraDensity: 0.08,
    flora: [70, 65, 66],
    prefabChance: 0.58,
    strataMode: 'glacial',
  },
  borea_glacier: {
    id: 'borea_glacier',
    zone: 'borea',
    name: 'Geleiras Sussurrantes',
    baseHeight: 25,
    hillAmp: 11,
    ridgeAmp: 7,
    detailAmp: 2.2,
    plateauStrength: 0.35,
    riverCarve: 0.4,
    cliffSlope: 1.8,
    surface: 76, // packed snow / ice
    subsurface: 25,
    cliff: 25,
    underwater: 25,
    treeDensity: 0.012,
    trees: [{ species: 'spruce', weight: 50 }, { species: 'crystal', weight: 50 }],
    floraDensity: 0.04,
    flora: [150, 151],
    prefabChance: 0.62,
    strataMode: 'glacial',
  },
  borea_alpine: {
    id: 'borea_alpine',
    zone: 'borea',
    name: 'Picos Alpinos',
    baseHeight: 34,
    hillAmp: 18,
    ridgeAmp: 16,
    detailAmp: 3.0,
    plateauStrength: 0,
    riverCarve: 0.3,
    cliffSlope: 1.45,
    surface: 24,
    subsurface: 2,
    cliff: I.andesite || 2,
    underwater: 25,
    treeDensity: 0.022,
    trees: [{ species: 'spruce', weight: 85 }, { species: 'crystal', weight: 15 }],
    floraDensity: 0.03,
    flora: [150],
    prefabChance: 0.68,
    strataMode: 'glacial',
  },
  borea_tundra: {
    id: 'borea_tundra',
    zone: 'borea',
    name: 'Tundra Cristalina',
    baseHeight: 20,
    hillAmp: 5.5,
    ridgeAmp: 2.5,
    detailAmp: 1.4,
    plateauStrength: 0,
    riverCarve: 0.65,
    cliffSlope: 2.3,
    surface: 24,
    subsurface: 35,
    cliff: 2,
    underwater: 25,
    treeDensity: 0.016,
    trees: [{ species: 'spruce', weight: 65 }, { species: 'crystal', weight: 35 }],
    floraDensity: 0.06,
    flora: [150, 152],
    prefabChance: 0.45,
    strataMode: 'glacial',
  },

  // ===== ZONE 4: DEVASTATED LANDS =====
  devastated_ash: {
    id: 'devastated_ash',
    zone: 'devastated_lands',
    name: 'Planícies de Cinzas',
    baseHeight: 21,
    hillAmp: 8,
    ridgeAmp: 5,
    detailAmp: 2.2,
    plateauStrength: 0.15,
    riverCarve: 0.65,
    cliffSlope: 2.0,
    surface: I.smooth_basalt || 88,
    subsurface: I.blackstone || 88,
    cliff: 88, // basalt
    underwater: 12, // lava!
    treeDensity: 0.015,
    trees: [{ species: 'dead', weight: 80 }, { species: 'crystal', weight: 20 }],
    floraDensity: 0.06,
    flora: [154, 153],
    prefabChance: 0.62,
    strataMode: 'volcanic',
  },
  devastated_caldera: {
    id: 'devastated_caldera',
    zone: 'devastated_lands',
    name: 'Caldeira Vulcânica',
    baseHeight: 29,
    hillAmp: 16,
    ridgeAmp: 15,
    detailAmp: 3.2,
    plateauStrength: 0,
    riverCarve: 0.9,
    cliffSlope: 1.55,
    surface: I.blackstone || 88,
    subsurface: I.netherrack || 77,
    cliff: 78, // obsidian
    underwater: 12,
    treeDensity: 0.008,
    trees: [{ species: 'dead', weight: 100 }],
    floraDensity: 0.04,
    flora: [I.magma || 86],
    prefabChance: 0.72,
    strataMode: 'volcanic',
  },
  devastated_obsidian: {
    id: 'devastated_obsidian',
    zone: 'devastated_lands',
    name: 'Agulhas de Obsidiana',
    baseHeight: 25,
    hillAmp: 13,
    ridgeAmp: 18,
    detailAmp: 2.6,
    plateauStrength: 0.2,
    riverCarve: 0.5,
    cliffSlope: 1.6,
    surface: 78,
    subsurface: 88,
    cliff: I.blackstone || 78,
    underwater: 12,
    treeDensity: 0.012,
    trees: [{ species: 'crystal', weight: 60 }, { species: 'dead', weight: 40 }],
    floraDensity: 0.05,
    flora: [154, 151],
    prefabChance: 0.75,
    strataMode: 'volcanic',
  },

  // ===== OCEAN & BEACH & SKYLANDS =====
  ocean_deep: {
    id: 'ocean_deep',
    zone: 'ocean',
    name: 'Fossa Oceânica',
    baseHeight: 7.5,
    hillAmp: 3.5,
    ridgeAmp: 1.5,
    detailAmp: 1.0,
    plateauStrength: 0,
    riverCarve: 0,
    cliffSlope: 3.0,
    surface: 29, // gravel
    subsurface: 2,
    cliff: 2,
    underwater: 29,
    treeDensity: 0,
    trees: [],
    floraDensity: 0,
    flora: [],
    prefabChance: 0,
  },
  ocean_reef: {
    id: 'ocean_reef',
    zone: 'ocean',
    name: 'Recifes de Coral',
    baseHeight: 11.5,
    hillAmp: 3,
    ridgeAmp: 1,
    detailAmp: 1.0,
    plateauStrength: 0,
    riverCarve: 0,
    cliffSlope: 3.0,
    surface: 11,
    subsurface: 28,
    cliff: 2,
    underwater: 11,
    treeDensity: 0.008,
    trees: [{ species: 'palm', weight: 100 }],
    floraDensity: 0.05,
    flora: [150, 152],
    prefabChance: 0.25,
  },
  beach: {
    id: 'beach',
    zone: 'ocean',
    name: 'Costa Arenosa',
    baseHeight: 16,
    hillAmp: 2.2,
    ridgeAmp: 0.4,
    detailAmp: 0.6,
    plateauStrength: 0,
    riverCarve: 0.4,
    cliffSlope: 2.8,
    surface: 11,
    subsurface: 11,
    cliff: 33,
    underwater: 11,
    treeDensity: 0.025,
    trees: [{ species: 'palm', weight: 100 }],
    floraDensity: 0.05,
    flora: [70, 32],
    prefabChance: 0.25,
  },
  sky_isle: {
    id: 'sky_isle',
    zone: 'skylands',
    name: 'Ilhas Celestes',
    baseHeight: 54,
    hillAmp: 5,
    ridgeAmp: 2.5,
    detailAmp: 1.2,
    plateauStrength: 0.1,
    riverCarve: 0,
    cliffSlope: 1.8,
    surface: 4,
    subsurface: 3,
    cliff: 2,
    underwater: 11,
    treeDensity: 0.05,
    trees: [
      { species: 'cherry', weight: 40 },
      { species: 'oak', weight: 30 },
      { species: 'crystal', weight: 30 },
    ],
    floraDensity: 0.28,
    flora: [70, 31, 32, 150, 153],
    prefabChance: 0.55,
  },
};

export function pickBiomeForColumn(
  simplex: SeededSimplex,
  x: number,
  z: number,
  zw: ZoneWeights,
  worldType: string,
  biomePreference: string,
): HytaleBiomeId {
  // Explicit biome lock from world creator
  if (biomePreference && biomePreference !== 'mixed' && biomePreference !== 'auto') {
    if (biomePreference in BIOME_DEFS) return biomePreference as HytaleBiomeId;
  }

  if (worldType === 'skylands') return 'sky_isle';

  const n = simplex.noise2D(x * 0.0085 + 71.2, z * 0.0085 - 43.8);
  const m = simplex.noise2D(x * 0.013 - 129.4, z * 0.013 + 98.1);

  switch (zw.primary) {
    case 'ocean':
      if (zw.continental > -0.24) return 'beach';
      return n > 0.12 ? 'ocean_reef' : 'ocean_deep';
    case 'emerald_grove':
      if (zw.continental < -0.1 && zw.ocean > 0.2) return 'beach';
      if (n > 0.52) return 'emerald_hills';
      if (m > 0.55) return 'emerald_cherry';
      if (m < -0.45 && n < 0.05) return 'emerald_swamp';
      if (n < -0.35 && m > 0.05) return 'emerald_autumn';
      if (n > 0.08) return 'emerald_forest';
      return 'emerald_plains';
    case 'howling_sands':
      if (zw.continental < -0.1 && zw.ocean > 0.2) return 'beach';
      if (m > 0.62 && n < 0.1) return 'sands_oasis';
      if (n > 0.42) return 'sands_mesa';
      if (n < -0.38) return 'sands_canyon';
      if (m > 0.18) return 'sands_savanna';
      return 'sands_dunes';
    case 'borea':
      if (n > 0.36) return 'borea_alpine';
      if (m > 0.38) return 'borea_glacier';
      if (n < -0.32) return 'borea_tundra';
      return 'borea_taiga';
    case 'devastated_lands':
      if (n > 0.34) return 'devastated_caldera';
      if (m > 0.38) return 'devastated_obsidian';
      return 'devastated_ash';
    default:
      return 'emerald_plains';
  }
}

/**
 * Evaluates a single biome's elevation curve (Hytale "biome-up" shaping).
 */
export function evaluateBiomeHeight(
  biome: BiomeDef,
  simplex: SeededSimplex,
  x: number,
  z: number,
  mountainMult: number,
): number {
  const n1 = simplex.noise2D(x * 0.0085, z * 0.0085);
  const n2 = simplex.noise2D(x * 0.021 + 17.3, z * 0.021 - 29.7);
  const n3 = simplex.noise2D(x * 0.048 - 63.1, z * 0.048 + 41.2);
  // Ridged noise for dramatic peaks & canyons
  const ridge = 1 - Math.abs(simplex.noise2D(x * 0.011 + 210.4, z * 0.011 - 155.8));
  const sharpRidge = ridge * ridge;

  let h =
    biome.baseHeight +
    n1 * biome.hillAmp * mountainMult +
    (sharpRidge - 0.35) * biome.ridgeAmp * mountainMult +
    (n2 * 0.65 + n3 * 0.35) * biome.detailAmp;

  // Stepped mesa plateaus (Zone 2 Howling Sands)
  if (biome.plateauStrength > 0) {
    const step = 4;
    const snapped = Math.round(h / step) * step;
    const frac = Math.abs(h - snapped) / step;
    const terrace = frac < 0.32 ? snapped : h;
    h = h * (1 - biome.plateauStrength * 0.72) + terrace * (biome.plateauStrength * 0.72);
  }
  return h;
}

/**
 * Material provider for underground geological layers (Hytale strata + MCX rocks).
 */
export function sampleGeologyBlock(
  simplex: SeededSimplex,
  x: number,
  y: number,
  z: number,
  zone: HytaleZoneId,
  biome: BiomeDef,
  surfaceY: number,
): number {
  // Terracotta strata bands in Zone 2 mesas & canyons
  if (biome.strataMode === 'terracotta' && y > 6) {
    const warp = Math.round(simplex.noise2D(x * 0.03, z * 0.03) * 2);
    return mcxStrata(y + warp, 33);
  }

  // Deep Deepslate transition (jagged boundary between y=9 and y=14)
  if (y <= 8 || (y <= 13 && simplex.noise3D(x * 0.09, y * 0.14, z * 0.09) > (y - 8) * 0.14)) {
    if (zone === 'devastated_lands') {
      const nv = simplex.noise3D(x * 0.07, y * 0.07, z * 0.07);
      if (nv > 0.55) return 78; // obsidian veins
      if (nv > 0.25 && y <= 10) return I.magma || 86;
      return I.blackstone || I.deepslate || 88;
    }
    return I.deepslate || 97;
  }

  // Zone 4 volcanic geology
  if (zone === 'devastated_lands') {
    const nv = simplex.noise3D(x * 0.055, y * 0.055, z * 0.055);
    if (nv > 0.62) return I.magma || 86;
    if (nv > 0.15) return I.blackstone || 88;
    if (nv < -0.45) return I.netherrack || 77;
    return I.smooth_basalt || 88;
  }

  // Zone 3 glacial upper rock pockets
  if (zone === 'borea' && y >= surfaceY - 7) {
    const ng = simplex.noise3D(x * 0.08, y * 0.08, z * 0.08);
    if (ng > 0.35) return 25; // ice
    if (ng < -0.35) return 76; // packed ice / snow stone
  }

  // Standard geological rock pockets (granite, diorite, andesite, calcite, tuff, dripstone)
  const g1 = simplex.noise3D(x * 0.048 + 300, y * 0.065, z * 0.048 + 300);
  if (g1 > 0.62) return I.granite || 2;
  if (g1 < -0.62) return I.diorite || 2;
  if (g1 > 0.48 && g1 < 0.54) return I.andesite || 2;

  const g2 = simplex.noise3D(x * 0.072 - 500, y * 0.09, z * 0.072 - 500);
  if (g2 > 0.65 && y < 28) {
    return zone === 'borea' ? I.amethyst_block || 151 : I.calcite || 2;
  }
  if (g2 < -0.67 && y < 26) return I.tuff || 2;
  if (g2 < -0.79 && y < 24) return I.dripstone_block || 2;

  return 2; // stone
}
