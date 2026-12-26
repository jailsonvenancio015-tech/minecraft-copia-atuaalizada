/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Hytale WorldGen V2 — ZonePatternGenerator (Orbis)
 * Divides the world into macro Zones with smooth domain-warped boundaries:
 *  - Zone 1: Emerald Grove (temperate plains, forests, autumn, cherry, swamps)
 *  - Zone 2: Howling Sands (dunes, layered terracotta mesas, canyons, oases)
 *  - Zone 3: Borea (taiga, glaciers, jagged alpine peaks, frozen rivers)
 *  - Zone 4: Devastated Lands (basalt/ash wastes, lava calderas, subterranean jungles)
 *  - Ocean & Archipelago (deep reefs, tropical sandy islands)
 *  - Skylands (floating rock islands when enabled)
 */

import type { HytaleZoneId, ZonePalette } from '../../types/game.ts';
import type { SeededSimplex } from '../noise.ts';

export const ZONE_PALETTES: Record<HytaleZoneId, ZonePalette> = {
  emerald_grove: {
    id: 'emerald_grove',
    name: 'Zona 1 · Bosque Esmeralda',
    shortName: 'Bosque Esmeralda',
    tier: 'Zona 1',
    description: 'Planícies verdejantes, florestas de carvalho e cerejeira, rios serenos e ruínas antigas.',
    accentHex: '#34d399',
    skyDay: 0x76b8f2,
    fogDay: 0x9fd0f5,
    sunColor: 0xfff5db,
    hemiSky: 0x9dd4ff,
    hemiGround: 0x4b6e3c,
    fogDensityMult: 1.0,
  },
  howling_sands: {
    id: 'howling_sands',
    name: 'Zona 2 · Areias Uivantes',
    shortName: 'Areias Uivantes',
    tier: 'Zona 2',
    description: 'Dunas douradas, mesas de terracota em camadas, cânions profundos e oásis escondidos.',
    accentHex: '#f59e0b',
    skyDay: 0xefc98c,
    fogDay: 0xeed19d,
    sunColor: 0xffebd0,
    hemiSky: 0xffe4ad,
    hemiGround: 0x9c6d3e,
    fogDensityMult: 1.15,
  },
  borea: {
    id: 'borea',
    name: 'Zona 3 · Borea',
    shortName: 'Borea',
    tier: 'Zona 3',
    description: 'Taigas congeladas, picos alpinos íngremes, geleiras azuis e cavernas de gelo.',
    accentHex: '#60a5fa',
    skyDay: 0x89bde6,
    fogDay: 0xc2dff2,
    sunColor: 0xf4f9ff,
    hemiSky: 0xd0eaff,
    hemiGround: 0x62778f,
    fogDensityMult: 1.1,
  },
  devastated_lands: {
    id: 'devastated_lands',
    name: 'Zona 4 · Terras Devastadas',
    shortName: 'Terras Devastadas',
    tier: 'Zona 4',
    description: 'Caldeiras de basalto e obsidiana, rios de lava e selvas subterrâneas luminosas.',
    accentHex: '#f87171',
    skyDay: 0x4f3530,
    fogDay: 0x5c372d,
    sunColor: 0xffaa7a,
    hemiSky: 0x9c5540,
    hemiGround: 0x2a1f1f,
    fogDensityMult: 1.35,
  },
  ocean: {
    id: 'ocean',
    name: 'Oceano de Orbis',
    shortName: 'Oceano',
    tier: 'Mar',
    description: 'Águas profundas, recifes arenosos e arquipélagos tropicais com palmeiras.',
    accentHex: '#06b6d4',
    skyDay: 0x68b4ed,
    fogDay: 0x95ccf2,
    sunColor: 0xfff8e6,
    hemiSky: 0x8ad0ff,
    hemiGround: 0x2c5f78,
    fogDensityMult: 0.95,
  },
  skylands: {
    id: 'skylands',
    name: 'Ilhas Celestes',
    shortName: 'Ilhas Celestes',
    tier: 'Céu',
    description: 'Arquipélagos flutuantes sobre as nuvens com cachoeiras e cristais antigos.',
    accentHex: '#c084fc',
    skyDay: 0x7cb9ff,
    fogDay: 0xb7d9ff,
    sunColor: 0xfff9eb,
    hemiSky: 0xc2e2ff,
    hemiGround: 0x567d62,
    fogDensityMult: 0.85,
  },
};

export interface ZoneWeights {
  primary: HytaleZoneId;
  secondary: HytaleZoneId;
  blend: number; // 0 = pure primary, 0.5 = border between primary & secondary
  emerald: number;
  sands: number;
  borea: number;
  devastated: number;
  ocean: number;
  continental: number; // -1 deep ocean .. +1 inland
  temperature: number; // -1 freezing .. +1 scorching
  moisture: number;    // -1 arid .. +1 lush
  weirdness: number;   // -1 .. +1
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

/**
 * Computes macro Orbis zone weights using domain-warped continental, temperature,
 * moisture, and radial zone bias. Guarantees all 4 Zones appear in balanced,
 * explorable rings around spawn while honoring user's `startZone` preference.
 */
export function sampleZoneWeights(
  simplex: SeededSimplex,
  x: number,
  z: number,
  zoneScale: number,
  startZone: HytaleZoneId | 'random',
  worldType: string,
): ZoneWeights {
  const scale = Math.max(0.4, Math.min(2.8, zoneScale || 1.0));
  const f = 0.0028 / scale;

  // Domain warp so zone borders meander organically like Hytale's ZonePatternGenerator
  const wx = x + simplex.noise2D(x * f * 2.1 + 19.3, z * f * 2.1 - 7.1) * (42 * scale);
  const wz = z + simplex.noise2D(x * f * 2.1 - 31.7, z * f * 2.1 + 44.2) * (42 * scale);

  // Forced single-zone / themed worlds
  if (worldType === 'ocean') {
    const c = simplex.noise2D(wx * f * 1.9, wz * f * 1.9) - 0.36;
    const isLand = c > 0.14;
    const landZone: HytaleZoneId = isLand ? 'emerald_grove' : 'ocean';
    return {
      primary: landZone,
      secondary: isLand ? 'ocean' : 'emerald_grove',
      blend: clamp01(Math.abs(c - 0.14) * 3),
      emerald: isLand ? 1 : 0,
      sands: 0,
      borea: 0,
      devastated: 0,
      ocean: isLand ? 0 : 1,
      continental: c,
      temperature: 0.25,
      moisture: 0.7,
      weirdness: simplex.noise2D(wx * f * 3.1 + 91, wz * f * 3.1 - 52),
    };
  }

  if (worldType === 'underworld') {
    return {
      primary: 'devastated_lands',
      secondary: 'devastated_lands',
      blend: 0,
      emerald: 0,
      sands: 0,
      borea: 0,
      devastated: 1,
      ocean: 0,
      continental: 0.65,
      temperature: 0.95,
      moisture: -0.7,
      weirdness: simplex.noise2D(wx * f * 3.2, wz * f * 3.2),
    };
  }

  // Orbis continuous climate fields
  let cont =
    simplex.noise2D(wx * f * 1.35 + 11.1, wz * f * 1.35 - 23.4) * 0.68 +
    simplex.noise2D(wx * f * 2.9 - 67.2, wz * f * 2.9 + 18.8) * 0.32;

  let temp =
    simplex.noise2D(wx * f * 0.95 + 140.5, wz * f * 0.95 - 88.2) * 0.78 +
    simplex.noise2D(wx * f * 2.4 + 210.1, wz * f * 2.4 + 34.7) * 0.22;

  let moist =
    simplex.noise2D(wx * f * 1.05 - 210.4, wz * f * 1.05 + 175.9) * 0.76 +
    simplex.noise2D(wx * f * 2.6 - 11.2, wz * f * 2.6 - 92.5) * 0.24;

  const weird = simplex.noise2D(wx * f * 1.8 + 412.3, wz * f * 1.8 - 309.7);

  // Subtle Orbis concentric progression near origin (keeps spawn scenic + makes all 4 zones reachable within ~140-260 blocks!)
  const distOrigin = Math.hypot(x, z);
  const nearFactor = 1 - smoothstep(45 * scale, 155 * scale, distOrigin);

  if (nearFactor > 0) {
    // Keep spawn above ocean
    cont = Math.max(cont, cont * (1 - nearFactor) + 0.38 * nearFactor);
    if (startZone === 'emerald_grove' || startZone === 'random') {
      temp = temp * (1 - nearFactor * 0.85) + 0.05 * (nearFactor * 0.85);
      moist = moist * (1 - nearFactor * 0.85) + 0.35 * (nearFactor * 0.85);
    } else if (startZone === 'howling_sands') {
      temp = temp * (1 - nearFactor * 0.9) + 0.68 * (nearFactor * 0.9);
      moist = moist * (1 - nearFactor * 0.9) - 0.62 * (nearFactor * 0.9);
    } else if (startZone === 'borea') {
      temp = temp * (1 - nearFactor * 0.9) - 0.72 * (nearFactor * 0.9);
      moist = moist * (1 - nearFactor * 0.9) + 0.15 * (nearFactor * 0.9);
    } else if (startZone === 'devastated_lands') {
      temp = temp * (1 - nearFactor * 0.9) + 0.88 * (nearFactor * 0.9);
      moist = moist * (1 - nearFactor * 0.9) - 0.88 * (nearFactor * 0.9);
    }
  }

  // Raw affinities for the 4 Hytale zones + Ocean
  const oceanRaw = smoothstep(-0.18, -0.44, cont);
  const landMask = 1 - oceanRaw;

  // Angular Orbis compass hint so exploring N/E/S/W naturally discovers all 4 zones faster
  const ang = Math.atan2(wz, wx);
  const compassBlend = smoothstep(55 * scale, 220 * scale, distOrigin) * 0.32;
  const eHint = Math.cos(ang - 0.4) * compassBlend;
  const sHint = Math.cos(ang - 2.0) * compassBlend;
  const bHint = Math.cos(ang + 2.4) * compassBlend;
  const dHint = Math.cos(ang + 0.9) * compassBlend;

  // Zone 1: temperate & lush
  const emeraldAffinity = Math.max(0.01, (1 - Math.abs(temp) * 1.35) * 0.7 + (moist + 0.5) * 0.45 + eHint);
  // Zone 2: hot & dry
  const sandsAffinity = Math.max(0.01, (temp + 0.25) * 0.95 + (-moist + 0.15) * 0.75 + sHint);
  // Zone 3: cold
  const boreaAffinity = Math.max(0.01, (-temp + 0.28) * 1.25 + (moist + 0.2) * 0.25 + bHint);
  // Zone 4: extreme heat + very dry or high weirdness/distance
  const devDistBonus = smoothstep(85 * scale, 240 * scale, distOrigin) * 0.45;
  let devAffinity = Math.max(
    0.01,
    (temp > 0.35 && moist < -0.2 ? 0.95 : 0.1) +
      Math.max(0, weird - 0.28) * 1.1 +
      devDistBonus * Math.max(0, temp + 0.2) +
      dHint,
  );

  // Honor explicit devastated_lands spawn cleanly near origin
  if (nearFactor > 0 && startZone === 'devastated_lands') {
    devAffinity = devAffinity * (1 - nearFactor * 0.85) + 2.6 * (nearFactor * 0.85);
  }

  // Sharpen zone weights with smooth exponent (Hytale crisp-yet-blended tiles)
  const pow = 3.2;
  let ew = Math.pow(emeraldAffinity, pow) * landMask;
  let sw = Math.pow(sandsAffinity, pow) * landMask;
  let bw = Math.pow(boreaAffinity, pow) * landMask;
  let dw = Math.pow(devAffinity, pow) * landMask;
  const ow = oceanRaw * 1.65;

  const total = ew + sw + bw + dw + ow || 1;
  ew /= total;
  sw /= total;
  bw /= total;
  dw /= total;
  const ocean = ow / total;

  // Sort top 2 zones for primary/secondary readout & blend factor
  const entries: Array<[HytaleZoneId, number]> = [
    ['emerald_grove', ew],
    ['howling_sands', sw],
    ['borea', bw],
    ['devastated_lands', dw],
    ['ocean', ocean],
  ];
  entries.sort((a, b) => b[1] - a[1]);

  const primary = entries[0][0];
  const secondary = entries[1][0];
  const blend = entries[1][1] / (entries[0][1] + entries[1][1] || 1);

  return {
    primary,
    secondary,
    blend,
    emerald: ew,
    sands: sw,
    borea: bw,
    devastated: dw,
    ocean,
    continental: cont,
    temperature: temp,
    moisture: moist,
    weirdness: weird,
  };
}
