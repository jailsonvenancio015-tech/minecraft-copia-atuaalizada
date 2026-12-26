/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Hytale WorldGen V2 — Unified Deterministic WorldGenerator
 * Pure TypeScript (zero Three.js dependency) so it runs identically in Web & node:test.
 *
 * Pipeline (mirroring Hytale WorldGen V2):
 *   1. ZonePatternGenerator (Orbis Zones 1-4 + Ocean + Skylands)
 *   2. BiomePatternGenerator ("From the Biome Up" elevation curves & smooth blending)
 *   3. River & Canyon carving
 *   4. Slope-aware material provider (cliffs expose rock/sandstone/terracotta/basalt)
 *   5. Geological strata & deepslate ores (using MCX native rock/ore IDs)
 *   6. Zone-specific Caves + Ravines + Zone 4 Deep Subterranean Jungles
 *   7. Procedural trees (15 species incl. subterranean jungle trees!) & flora
 *   8. Contextual Prefabs with automatic foundations
 *   9. Optional floating Sky Islands (inspired by World Block V54/V57)
 */

import type { HytaleBiomeId, HytaleZoneId, WorldConfig } from '../../types/game.ts';
import { WORLD_MAX_Y } from '../blocks.ts';
import { SeededSimplex } from '../noise.ts';
import { MCX_DEEP, MCX_IDS } from '../data/mcxIds.ts';
import {
  BIOME_DEFS,
  evaluateBiomeHeight,
  pickBiomeForColumn,
  sampleGeologyBlock,
  type BiomeDef,
  type TreeSpecies,
} from './biomes.ts';
import { sampleCaveAt } from './caves.ts';
import {
  getPrefabForCell,
  PREFAB_CELL_SIZE,
  samplePrefabBlock,
  type PrefabCell,
} from './prefabs.ts';
import { sampleZoneWeights, type ZoneWeights } from './zones.ts';

export interface ColumnInfo {
  surfaceY: number;
  slope: number;
  zone: HytaleZoneId;
  biome: HytaleBiomeId;
  weights: ZoneWeights;
  riverMask: number; // 0 = no river, 1 = deep river center
}

function hash3(x: number, y: number, z: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x: number, z: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

const I = MCX_IDS;

export class WorldGenerator {
  readonly config: WorldConfig;
  readonly simplex: SeededSimplex;
  readonly seed: number;
  readonly seaLevel: number;
  readonly worldType: WorldConfig['worldType'];
  readonly startZone: HytaleZoneId | 'random';
  readonly zoneScale: number;
  readonly mountainStrength: number;
  readonly riverStrength: number;
  readonly caveDensity: number;
  readonly enableSubJungle: boolean;
  readonly enableFloatingIslands: boolean;

  private readonly colCache = new Map<number, ColumnInfo>();
  private readonly rawHeightCache = new Map<number, number>();
  private readonly prefabCache = new Map<number, PrefabCell | null>();

  constructor(config: WorldConfig) {
    this.config = config;
    this.seed = (config.seed | 0) || 1337;
    this.simplex = new SeededSimplex(this.seed);
    this.seaLevel = config.seaLevel ?? 16;
    this.worldType = config.worldType || 'orbis';
    this.startZone = config.startZone || 'emerald_grove';
    this.zoneScale = config.zoneScale ?? 1.0;
    this.mountainStrength =
      (config.mountainStrength ?? 1.0) *
      (this.worldType === 'amplified' ? 1.55 : this.worldType === 'extreme' ? 1.85 : 1.0);
    this.riverStrength = config.riverStrength ?? 1.0;
    this.caveDensity = config.caveDensity ?? 1.0;
    this.enableSubJungle = config.enableSubJungle !== false;
    this.enableFloatingIslands =
      Boolean(config.enableFloatingIslands) || this.worldType === 'skylands' || this.worldType === 'islands';
  }

  private colKey(x: number, z: number): number {
    // Bijection safe for |x|, |z| < 131072
    return ((x + 131072) << 18) ^ (z + 131072);
  }

  private getZoneWeights(x: number, z: number): ZoneWeights {
    return sampleZoneWeights(
      this.simplex,
      x,
      z,
      this.zoneScale,
      this.startZone,
      this.worldType,
    );
  }

  getZoneAt(x: number, z: number): HytaleZoneId {
    return this.getColumn(x, z).zone;
  }

  getBiomeAt(x: number, z: number): HytaleBiomeId {
    return this.getColumn(x, z).biome;
  }

  getBiomeNameAt(x: number, z: number): string {
    return BIOME_DEFS[this.getColumn(x, z).biome]?.name || 'Planícies Esmeralda';
  }

  private computeRawHeight(x: number, z: number): { h: number; zw: ZoneWeights; biome: HytaleBiomeId; riverMask: number } {
    if (this.worldType === 'flat') {
      const zw = this.getZoneWeights(x, z);
      return { h: 16, zw, biome: 'emerald_plains', riverMask: 0 };
    }
    if (this.worldType === 'skyblock') {
      const zw = this.getZoneWeights(x, z);
      return { h: 0, zw, biome: 'sky_isle', riverMask: 0 };
    }
    if (this.worldType === 'underworld') {
      const zw = this.getZoneWeights(x, z);
      const n = this.simplex.noise2D(x * 0.02, z * 0.02) * 8 + this.simplex.noise2D(x * 0.05, z * 0.05) * 3;
      return { h: Math.round(18 + n), zw, biome: 'devastated_caldera', riverMask: 0 };
    }

    const zw = this.getZoneWeights(x, z);
    const biomeId = pickBiomeForColumn(
      this.simplex,
      x,
      z,
      zw,
      this.worldType,
      this.config.biomePreference,
    );

    // Biome-up smooth elevation blending (sample 4 offset points + center!)
    const R = 5;
    const hCenter = evaluateBiomeHeight(BIOME_DEFS[biomeId], this.simplex, x, z, this.mountainStrength);

    let sumH = hCenter * 2.0;
    let sumW = 2.0;

    // Cross-biome border interpolation so transitions between plains/mesas/mountains/oceans are seamless
    const offsets: ReadonlyArray<[number, number]> = [
      [R, 0],
      [-R, 0],
      [0, R],
      [0, -R],
    ];
    for (let i = 0; i < 4; i++) {
      const ox = x + offsets[i][0];
      const oz = z + offsets[i][1];
      const ozw = this.getZoneWeights(ox, oz);
      const ob = pickBiomeForColumn(
        this.simplex,
        ox,
        oz,
        ozw,
        this.worldType,
        this.config.biomePreference,
      );
      sumH += evaluateBiomeHeight(BIOME_DEFS[ob], this.simplex, x, z, this.mountainStrength);
      sumW += 1.0;
    }

    let h = sumH / sumW;

    // Gentle terrain scale adjustment from config
    const tScale = Math.max(0.5, Math.min(2.0, this.config.terrainScale || 1.0));
    h = this.seaLevel + (h - this.seaLevel) * tScale;

    // River / canyon carving (winding rivers connecting zones!)
    let riverMask = 0;
    const biomeDef = BIOME_DEFS[biomeId];
    if (this.riverStrength > 0 && biomeDef.riverCarve > 0 && zw.ocean < 0.45 && this.worldType !== 'skylands') {
      const rFreq = 0.0052;
      const rwX = x + this.simplex.noise2D(x * 0.009 + 51, z * 0.009 - 19) * 28;
      const rwZ = z + this.simplex.noise2D(x * 0.009 - 83, z * 0.009 + 62) * 28;
      const rn = Math.abs(this.simplex.noise2D(rwX * rFreq, rwZ * rFreq));
      const riverWidth = 0.048 * Math.sqrt(this.riverStrength);
      if (rn < riverWidth) {
        const t = 1 - rn / riverWidth;
        riverMask = t * t * biomeDef.riverCarve;
        const riverBed = this.seaLevel - 3.5;
        h = h * (1 - riverMask * 0.92) + riverBed * (riverMask * 0.92);
      }
    }

    // Clamp cleanly within world height
    h = clamp(Math.round(h), 4, WORLD_MAX_Y - 18);
    return { h, zw, biome: biomeId, riverMask };
  }

  private getHeightFast(x: number, z: number): number {
    const k = this.colKey(x, z);
    const cached = this.rawHeightCache.get(k);
    if (cached !== undefined) return cached;
    const res = this.computeRawHeight(x, z).h;
    if (this.rawHeightCache.size > 24000) this.rawHeightCache.clear();
    this.rawHeightCache.set(k, res);
    return res;
  }

  getColumn(x: number, z: number): ColumnInfo {
    const k = this.colKey(x, z);
    const cached = this.colCache.get(k);
    if (cached) return cached;

    const { h, zw, biome, riverMask } = this.computeRawHeight(x, z);
    if (this.rawHeightCache.size > 24000) this.rawHeightCache.clear();
    this.rawHeightCache.set(k, h);

    const hx1 = this.getHeightFast(x + 1, z);
    const hx2 = this.getHeightFast(x - 1, z);
    const hz1 = this.getHeightFast(x, z + 1);
    const hz2 = this.getHeightFast(x, z - 1);
    const slope = Math.max(Math.abs(hx1 - hx2), Math.abs(hz1 - hz2)) * 0.5;

    const info: ColumnInfo = {
      surfaceY: h,
      slope,
      zone: zw.primary,
      biome,
      weights: zw,
      riverMask,
    };
    if (this.colCache.size > 16000) this.colCache.clear();
    this.colCache.set(k, info);
    return info;
  }

  getSurfaceHeight(x: number, z: number): number {
    return this.getColumn(x, z).surfaceY;
  }

  private getPrefabCell(cellX: number, cellZ: number): PrefabCell | null {
    if (!this.config.enableStructures || this.worldType === 'flat' || this.worldType === 'skyblock') {
      return null;
    }
    const k = ((cellX + 4096) << 14) ^ (cellZ + 4096);
    if (this.prefabCache.has(k)) return this.prefabCache.get(k) || null;
    const p = getPrefabForCell(
      cellX,
      cellZ,
      this.seed,
      (x, z) => this.getZoneAt(x, z),
      (x, z) => this.getSurfaceHeight(x, z),
      this.seaLevel,
    );
    if (this.prefabCache.size > 2048) this.prefabCache.clear();
    this.prefabCache.set(k, p);
    return p;
  }

  /**
   * Computes a safe, scenic player spawn location in the selected starting zone
   * with clear headroom and solid footing (never inside water, lava, or rock!).
   */
  findSpawnPoint(): { x: number; y: number; z: number } {
    if (this.worldType === 'skyblock') {
      return { x: 0, y: 42, z: 0 };
    }
    if (this.worldType === 'flat') {
      return { x: 0, y: 18, z: 0 };
    }

    const startX = this.config.spawnX ?? 0;
    const startZ = this.config.spawnZ ?? 0;
    let bestX = startX;
    let bestZ = startZ;
    let bestScore = -1e9;

    // Spiral search up to 48 blocks around (startX, startZ)
    for (let r = 0; r <= 48; r += 4) {
      const steps = r === 0 ? 1 : 8;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const tx = Math.round(startX + Math.cos(a) * r);
        const tz = Math.round(startZ + Math.sin(a) * r);
        const col = this.getColumn(tx, tz);
        if (col.surfaceY <= this.seaLevel + 1) continue;
        if (col.zone === 'ocean') continue;
        let score = 20 - r * 0.25 - col.slope * 5;
        if (this.startZone !== 'random' && col.zone === this.startZone) score += 40;
        if (col.surfaceY >= this.seaLevel + 2 && col.surfaceY <= this.seaLevel + 14) score += 12;
        if (score > bestScore) {
          bestScore = score;
          bestX = tx;
          bestZ = tz;
        }
      }
      if (bestScore > 50) break;
    }

    const sy = this.getSurfaceHeight(bestX, bestZ);
    return { x: bestX, y: Math.max(this.seaLevel + 2, sy + 2), z: bestZ };
  }

  /**
   * Samples ore veins deterministically for a subterranean solid block.
   */
  private sampleOre(x: number, y: number, z: number, zone: HytaleZoneId): number {
    const r = hash3(x + 57, y + 13, z + 91, this.seed + 303);
    let ore = 0;

    if (zone === 'devastated_lands') {
      if (y < 14 && r < 0.008) ore = I.ancient_debris || 78;
      else if (r < 0.022) ore = I.nether_gold_ore || 62;
      else if (r < 0.036) ore = I.nether_quartz_ore || 18;
      else if (y < 18 && r > 0.985) ore = 140; // redstone
      else if (y < 22 && r > 0.978) ore = 154; // ember crystal
    } else if (zone === 'borea') {
      if (y < 14 && r < 0.011) ore = 63; // diamond
      else if (y < 24 && r < 0.022) ore = 141; // lapis
      else if (y >= 16 && r > 0.992) ore = I.emerald_ore || 64; // emerald in alpine!
      else if (r < 0.038) ore = 61; // iron
      else if (r < 0.056) ore = 60; // coal
    } else if (zone === 'howling_sands') {
      if (y < 22 && r < 0.018) ore = 62; // rich gold!
      else if (r < 0.034) ore = 61; // iron
      else if (r < 0.05) ore = I.copper_ore || 142; // copper
      else if (y < 12 && r > 0.992) ore = 63; // diamond
    } else {
      // Zone 1 Emerald Grove
      if (y < 11 && r < 0.006) ore = 63;
      else if (y < 22 && r < 0.015) ore = 62;
      else if (y < 36 && r < 0.032) ore = 61;
      else if (y < 40 && r < 0.048) ore = I.copper_ore || 142;
      else if (r < 0.068) ore = 60;
      else if (y < 18 && r > 0.993) ore = 141;
      else if (y < 14 && r > 0.986) ore = 140;
    }

    if (ore && y <= 11) {
      return MCX_DEEP[ore] || ore;
    }
    return ore;
  }

  private sampleTreeAt(x: number, y: number, z: number, biome: BiomeDef, baseY: number): number {
    if (!this.config.enableTrees || biome.treeDensity <= 0) return 0;

    // Sample potential tree trunks within canopy radius 3
    for (let tx = x - 3; tx <= x + 3; tx++) {
      for (let tz = z - 3; tz <= z + 3; tz++) {
        // Space trees deterministically on a loose grid so trunks never collide
        const roll = hash2(tx, tz, this.seed + 712);
        if (roll >= biome.treeDensity) continue;

        const tCol = this.getColumn(tx, tz);
        if (tCol.surfaceY <= this.seaLevel) continue;
        if (tCol.slope > 2.2) continue;

        // Pick species from biome weighted table
        const spRoll = hash2(tx, tz, this.seed + 987) * 100;
        let species: TreeSpecies = 'oak';
        let acc = 0;
        for (const t of biome.trees) {
          acc += t.weight;
          if (spRoll <= acc) {
            species = t.species;
            break;
          }
        }

        // Prevent giant canopies right on top of spawn
        if (Math.hypot(tx, tz) < 4) continue;

        const dx = x - tx;
        const dz = z - tz;
        const dy = y - tCol.surfaceY;
        if (dy < 1 || dy > 11) continue;

        const block = evalTreeVoxel(species, dx, dy, dz, tx, tz, this.seed);
        if (block > 0) return block;
      }
    }

    // Also allow small bushes inside Zone 4 subterranean jungle? Handled directly in getBaseBlock!
    void baseY;
    return 0;
  }

  /**
   * Optional floating Sky Islands (Hytale Skylands / V54-V57 inspired)
   */
  private sampleFloatingIsland(x: number, y: number, z: number): number {
    if (!this.enableFloatingIslands || y < 38 || y > 74) return 0;
    const cellSize = 48;
    const cx = Math.floor(x / cellSize);
    const cz = Math.floor(z / cellSize);
    const chance = this.worldType === 'skylands' ? 0.72 : 0.24;
    if (hash2(cx, cz, this.seed + 444) > chance) return 0;

    const ix = cx * cellSize + cellSize / 2 + Math.floor((hash2(cx, cz, this.seed + 445) - 0.5) * 16);
    const iz = cz * cellSize + cellSize / 2 + Math.floor((hash2(cx, cz, this.seed + 446) - 0.5) * 16);
    const topY = 50 + Math.floor(hash2(cx, cz, this.seed + 447) * 12);
    const radius = 6 + Math.floor(hash2(cx, cz, this.seed + 448) * 6);

    const dist = Math.hypot(x - ix, z - iz);
    if (dist > radius + 1) return 0;

    const edgeNoise = this.simplex.noise2D(x * 0.14 + 31, z * 0.14 - 47) * 1.8;
    const effDist = dist + edgeNoise;
    if (effDist > radius) return 0;

    const depthMax = (1 - effDist / radius) * (radius * 0.95) + 1.5;
    if (y === topY) {
      if (this.config.enableTrees && Math.round(x) === ix && Math.round(z) === iz) return 40;
      return 4; // emerald grass top
    }
    if (y === topY + 1 && this.config.enableDecor) {
      if (dist < radius - 1.5 && hash2(x, z, this.seed + 512) < 0.22) {
        return hash2(x, z, this.seed + 513) < 0.25 ? 150 : 70;
      }
    }
    if (y < topY && y >= topY - Math.round(depthMax)) {
      return y >= topY - 2 ? 3 : y === topY - Math.round(depthMax) ? 150 : 2;
    }
    return 0;
  }

  /**
   * Main deterministic block lookup for any world coordinate (x, y, z).
   * Zero allocations on common solid/air paths!
   */
  getBlock(x: number, y: number, z: number): number {
    if (y < 0 || y >= WORLD_MAX_Y) return 0;
    if (y === 0 && this.worldType !== 'skyblock') return 1; // bedrock

    if (this.worldType === 'flat') {
      if (y === 16) return 4;
      if (y >= 13 && y <= 15) return 3;
      if (y >= 1 && y <= 12) return 2;
      return 0;
    }

    if (this.worldType === 'skyblock') {
      // Classic cozy starter floating island + tiny crystal pillar
      if (y === 39 && x >= -4 && x <= 4 && z >= -4 && z <= 4) return 4;
      if (y >= 36 && y <= 38 && Math.abs(x) <= 4 && Math.abs(z) <= 4) return 3;
      if (y === 35 && Math.abs(x) <= 3 && Math.abs(z) <= 3) return 2;
      if (x === 3 && z === 3 && y >= 40 && y <= 44) return 40;
      if (y >= 43 && y <= 45 && Math.abs(x - 3) <= 2 && Math.abs(z - 3) <= 2) return 50;
      return 0;
    }

    const col = this.getColumn(x, z);
    const biome = BIOME_DEFS[col.biome];
    const th = col.surfaceY;

    // 1. Floating Sky Islands (above terrain)
    if (y >= 38 && this.enableFloatingIslands) {
      const sky = this.sampleFloatingIsland(x, y, z);
      if (sky > 0) return sky;
    }

    // 2. Check contextual Hytale Prefab (in macro cell)
    if (this.config.enableStructures && y >= th - 6 && y <= th + 13) {
      const cx = Math.floor(x / PREFAB_CELL_SIZE);
      const cz = Math.floor(z / PREFAB_CELL_SIZE);
      const prefab = this.getPrefabCell(cx, cz);
      if (prefab) {
        const pb = samplePrefabBlock(prefab, x, y, z, th);
        if (pb >= 0) return pb;
      }
    }

    // 3. Above terrain surface: water/lava, trees, surface flora
    if (y > th) {
      // Zone 4 calderas & oceans fill basins up to seaLevel
      if (y <= this.seaLevel) {
        if (col.zone === 'devastated_lands') return 12; // lava lakes/rivers!
        if (col.zone === 'borea' && y === this.seaLevel) return 25; // frozen surface ice!
        return 10; // water
      }

      // Surface trees
      if (y <= th + 12 && th > this.seaLevel) {
        const tb = this.sampleTreeAt(x, y, z, biome, th);
        if (tb > 0) return tb;
      }

      // Surface flora / micro-props
      if (this.config.enableDecor && y === th + 1 && th > this.seaLevel && col.slope <= 1.8) {
        const fRoll = hash2(x, z, this.seed + 809);
        if (fRoll < biome.floraDensity && biome.flora.length > 0) {
          const idx = Math.floor(hash2(x, z, this.seed + 811) * biome.flora.length);
          const fl = biome.flora[idx];
          if (fl === 30 && col.zone === 'howling_sands') {
            // 2-3 block tall desert cactus handled cleanly
            return 30;
          }
          return fl;
        }
      }
      if (this.config.enableDecor && y === th + 2 && col.zone === 'howling_sands' && th > this.seaLevel) {
        const fRoll = hash2(x, z, this.seed + 809);
        if (fRoll < biome.floraDensity * 0.55) {
          const idx = Math.floor(hash2(x, z, this.seed + 811) * biome.flora.length);
          if (biome.flora[idx] === 30) return 30;
        }
      }

      return 0;
    }

    // 4. Inside terrain: Caves, Ravines & Zone 4 Subterranean Jungles
    const cave = sampleCaveAt(
      this.simplex,
      x,
      y,
      z,
      th,
      col.zone,
      this.config.enableCaves,
      this.config.enableRavines,
      this.enableSubJungle,
      this.caveDensity,
      this.worldType,
    );

    if (cave.carved) {
      if (cave.isSubJungle) {
        // Lush Hytale Zone 4 subterranean jungle props!
        if (cave.chamberFloor) {
          const r = hash2(x, z, this.seed + 1901);
          if (r < 0.04) return 153; // emerald glow crystal
          if (r < 0.14) return 65; // giant red/glowing mushroom
          if (r < 0.24) return 66;
          if (r < 0.42) return 70; // lush tall grass
          if (r < 0.46) return 43; // jungle trunk stub
        }
        if (cave.chamberCeiling) {
          const r = hash2(x, z, this.seed + 1902);
          if (r < 0.06) return 176; // glowing cave lantern/moss glow
          if (r < 0.18) return 53; // hanging jungle foliage
        }
        return 0;
      }

      // Low-elevation underground pools (lava in Zone 4, water elsewhere)
      if (y <= 5) {
        return col.zone === 'devastated_lands' ? 12 : y <= 3 ? 12 : 0;
      }
      return 0;
    }

    if (cave.zoneFloorBlock > 0) {
      return cave.zoneFloorBlock;
    }

    // 5. Surface layer (slope-aware Hytale material painting!)
    const isSteep = col.slope >= biome.cliffSlope;
    if (y === th) {
      if (th < this.seaLevel) return biome.underwater;
      if (th === this.seaLevel && col.zone !== 'devastated_lands' && col.zone !== 'borea') {
        return 11; // sandy shoreline
      }
      if (isSteep) {
        return biome.strataMode === 'terracotta'
          ? sampleGeologyBlock(this.simplex, x, y, z, col.zone, biome, th)
          : biome.cliff;
      }
      // Alpine snowline transition
      if (col.zone === 'emerald_grove' && th >= 42) return 24;
      // Zone 4 atmospheric soul/crimson/warped patches
      if (col.zone === 'devastated_lands') {
        const pn = this.simplex.noise2D(x * 0.035 + 40, z * 0.035 - 40);
        if (pn > 0.56) return I.magma || 86;
        if (pn < -0.58) return I.crimson_nylium || 88;
        if (pn < -0.45) return I.warped_nylium || 88;
      }
      return biome.surface;
    }

    // 6. Subsurface layer (1-3 blocks under surface)
    if (y >= th - 3) {
      if (isSteep) return sampleGeologyBlock(this.simplex, x, y, z, col.zone, biome, th);
      return biome.subsurface;
    }

    // 7. Deep geology: Ores first, then strata/deepslate/rock pockets!
    const ore = this.sampleOre(x, y, z, col.zone);
    if (ore > 0) return ore;

    return sampleGeologyBlock(this.simplex, x, y, z, col.zone, biome, th);
  }
}

function evalTreeVoxel(
  species: TreeSpecies,
  dx: number,
  dy: number,
  dz: number,
  tx: number,
  tz: number,
  seed: number,
): number {
  const adx = Math.abs(dx);
  const adz = Math.abs(dz);
  const hRand = hash2(tx, tz, seed + 1111);

  switch (species) {
    case 'oak':
    case 'autumn': {
      const h = 4 + Math.floor(hRand * 2);
      const leaf = species === 'autumn' ? 56 : 50;
      if (dx === 0 && dz === 0 && dy <= h) return 40;
      if (dy >= h - 1 && dy <= h + 1 && adx <= 2 && adz <= 2) {
        if (dy === h + 1 && (adx + adz) > 2) return 0;
        if (dy === h && adx === 2 && adz === 2) return 0;
        return leaf;
      }
      if (dy === h + 2 && adx <= 1 && adz <= 1 && (adx + adz) <= 1) return leaf;
      return 0;
    }
    case 'giant_oak': {
      const h = 6 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 40;
      if (dy >= h - 2 && dy <= h + 2 && adx <= 3 && adz <= 3) {
        const d = Math.hypot(dx, dz, (dy - h) * 1.25);
        if (d <= 3.1) return 50;
      }
      return 0;
    }
    case 'birch': {
      const h = 5 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 41;
      if (dy >= h - 1 && dy <= h + 1 && adx <= 2 && adz <= 2) {
        if (adx === 2 && adz === 2) return 0;
        return 51;
      }
      if (dy === h + 2 && adx <= 1 && adz <= 1) return 51;
      return 0;
    }
    case 'cherry': {
      const h = 5 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 45;
      if (dy >= h - 1 && dy <= h + 2 && adx <= 3 && adz <= 3) {
        if (Math.hypot(dx, dz, (dy - h) * 1.3) <= 2.9) return 55;
      }
      return 0;
    }
    case 'spruce':
    case 'redwood': {
      const h = (species === 'redwood' ? 8 : 6) + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 42;
      if (dy >= 3 && dy <= h + 1) {
        const r = dy === h + 1 ? 0 : dy === h ? 1 : dy >= h - 2 ? 1 : dy >= h - 4 ? 2 : 2;
        if (adx <= r && adz <= r && (adx + adz <= r + 1)) return 52;
      }
      return 0;
    }
    case 'jungle':
    case 'sub_jungle': {
      const h = 6 + Math.floor(hRand * 3);
      if (dx === 0 && dz === 0 && dy <= h) return 43;
      if (dy >= h - 1 && dy <= h + 1 && adx <= 3 && adz <= 3) {
        if (Math.hypot(dx, dz) <= 2.8) return 53;
      }
      return 0;
    }
    case 'acacia': {
      const h = 5 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h - 1) return 44;
      if (dx === 1 && dz === 0 && dy === h) return 44;
      if (dy === h + 1 && Math.abs(dx - 1) <= 2 && adz <= 2) return 54;
      if (dy === h + 2 && Math.abs(dx - 1) <= 1 && adz <= 1) return 54;
      return 0;
    }
    case 'palm': {
      const h = 5 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 43;
      if (dy === h + 1 && ((adx <= 2 && dz === 0) || (adz <= 2 && dx === 0))) return 53;
      if (dy === h && ((adx === 2 && dz === 0) || (adz === 2 && dx === 0))) return 53;
      return 0;
    }
    case 'bamboo': {
      const h = 5 + Math.floor(hRand * 4);
      if (dx === 0 && dz === 0 && dy <= h) return 57;
      return 0;
    }
    case 'dead': {
      const h = 3 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 40;
      if (dy === h && ((dx === 1 && dz === 0) || (dx === -1 && dz === 0))) return 40;
      return 0;
    }
    case 'crystal': {
      const h = 4 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 150;
      if (dy === h - 1 && adx + adz === 1) return 151;
      if (dy === h + 1 && dx === 0 && dz === 0) return 152;
      return 0;
    }
    case 'mushroom': {
      const h = 3 + Math.floor(hRand * 2);
      if (dx === 0 && dz === 0 && dy <= h) return 18;
      if (dy === h + 1 && adx <= 2 && adz <= 2 && (adx + adz) <= 3) return 65;
      return 0;
    }
  }
}
