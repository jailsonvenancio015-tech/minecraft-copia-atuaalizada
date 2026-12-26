/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Hytale WorldGen V2 — Zone-Specific CaveGenerator
 * Implements:
 *  - Intersecting 3D tunnel networks (cheese + spaghetti noise)
 *  - Vertical dramatic ravines / chasms
 *  - Zone-themed cave interiors (Zone 1 mossy, Zone 2 sandstone oasis,
 *    Zone 3 ice crystals, Zone 4 volcanic lava + DEEP SUBTERRANEAN JUNGLES!)
 */

import type { HytaleZoneId } from '../../types/game.ts';
import type { SeededSimplex } from '../noise.ts';

export interface CaveSample {
  carved: boolean;
  isRavine: boolean;
  isSubJungle: boolean; // Hytale Zone 4 subterranean jungle chamber!
  chamberFloor: boolean;
  chamberCeiling: boolean;
  zoneFloorBlock: number; // optional themed floor decoration
}

export function sampleCaveAt(
  simplex: SeededSimplex,
  x: number,
  y: number,
  z: number,
  surfaceY: number,
  zone: HytaleZoneId,
  enableCaves: boolean,
  enableRavines: boolean,
  enableSubJungle: boolean,
  caveDensity: number,
  worldType: string,
): CaveSample {
  const result: CaveSample = {
    carved: false,
    isRavine: false,
    isSubJungle: false,
    chamberFloor: false,
    chamberCeiling: false,
    zoneFloorBlock: 0,
  };

  if (!enableCaves || y <= 1) return result;
  const density = Math.max(0.2, Math.min(2.2, caveDensity || 1.0));

  // Protect thin crust right under water/surface except natural cave entrances
  const depthFromSurf = surfaceY - y;
  if (depthFromSurf < 2 && worldType !== 'caves') return result;

  // === HYTALE ZONE 4 DEEP SUBTERRANEAN JUNGLE ===
  // Massive vaulted caverns (y = 7..22) inside Zone 4 (or rare deep spots)
  // with lush grass/moss floors, glowing foliage, water pools & trees underground!
  if (enableSubJungle && zone === 'devastated_lands' && y >= 6 && y <= 23 && depthFromSurf >= 7) {
    const cavernMask = simplex.noise2D(x * 0.016 + 777, z * 0.016 - 333);
    if (cavernMask > 0.28) {
      const floorH = 8 + Math.round((simplex.noise2D(x * 0.055 + 11, z * 0.055 - 22) * 0.5 + 0.5) * 3.5);
      const ceilH =
        17 +
        Math.round(
          Math.min(1, (cavernMask - 0.28) * 3.5) * 5 +
            simplex.noise2D(x * 0.045 - 88, z * 0.045 + 66) * 2,
        );
      if (y > floorH && y < ceilH) {
        result.carved = true;
        result.isSubJungle = true;
        if (y === floorH + 1) result.chamberFloor = true;
        if (y === ceilH - 1) result.chamberCeiling = true;
        return result;
      }
      if (y === floorH) {
        result.zoneFloorBlock = 4; // lush subterranean grass!
        return result;
      }
    }
  }

  // === SPAGHETTI TUNNELS (two intersecting 3D noise fields = winding tubes) ===
  const tunnelScale = worldType === 'caves' ? 0.052 : 0.046;
  const nA = simplex.noise3D(x * tunnelScale, y * tunnelScale * 1.15, z * tunnelScale);
  const nB = simplex.noise3D(x * tunnelScale + 123.4, y * tunnelScale * 1.15 - 87.2, z * tunnelScale + 45.6);
  const tunnelThresh = (worldType === 'caves' ? 0.21 : 0.145) * Math.sqrt(density);
  if (Math.abs(nA) < tunnelThresh && Math.abs(nB) < tunnelThresh) {
    result.carved = true;
    return result;
  }

  // === CHEESE CHAMBERS (larger vaulted rooms deep underground) ===
  if (y >= 4 && y <= Math.min(surfaceY - 4, 34)) {
    const ch = simplex.noise3D(x * 0.028 - 410, y * 0.044 + 90, z * 0.028 + 310);
    const chThresh = (worldType === 'caves' ? 0.42 : 0.61) - (density - 1) * 0.08;
    if (ch > chThresh) {
      result.carved = true;
      return result;
    }
  }

  // === VERTICAL RAVINES / CHASMS ===
  if (enableRavines && y >= 5 && y <= surfaceY - 1) {
    const rNoise = simplex.noise2D(x * 0.012 + 521, z * 0.012 - 289);
    if (Math.abs(rNoise) < 0.022 * Math.sqrt(density)) {
      const rHeight = simplex.noise2D(x * 0.04 - 19, z * 0.04 + 77);
      const ravineBottom = 8 + Math.round((rHeight * 0.5 + 0.5) * 6);
      if (y >= ravineBottom) {
        result.carved = true;
        result.isRavine = true;
        return result;
      }
    }
  }

  return result;
}
