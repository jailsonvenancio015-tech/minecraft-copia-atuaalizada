/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Procedural Structure Builder (F7) — Pure voxel blueprint generator.
 * Builds Castles, Forts, Houses, Towers, Temples, Villages, Kweebec Groves,
 * Desert Pyramids, Borea Lodges & Obsidian Citadels with all 24 palettes,
 * moat option, ruin decay, rotation, mirroring, and undoable voxel lists!
 */

import type { StructureBuildConfig, StructureKind } from '../types/game.ts';
import { STRUCTURE_PALETTES } from './worldgen/prefabs.ts';

export interface BlueprintVoxel {
  x: number;
  y: number;
  z: number;
  id: number;
}

export const STRUCTURE_KINDS: Array<{ id: StructureKind; label: string; desc: string }> = [
  { id: 'castle', label: 'Castelo Real', desc: 'Muralhas, 4 torres de canto e torreão central' },
  { id: 'fort', label: 'Forte', desc: 'Fortaleza retangular com ameias e pátio' },
  { id: 'house', label: 'Casa', desc: 'Residência acolhedora com telhado inclinado e janelas' },
  { id: 'tower', label: 'Torre de Vigia', desc: 'Torre alta com mirante, ameias e farol' },
  { id: 'temple', label: 'Templo', desc: 'Colunata elevada com altar de cristal central' },
  { id: 'village', label: 'Mini Vila', desc: 'Conjunto de 4 casas conectadas por praça e fonte' },
  { id: 'kweebec_grove', label: 'Cabana Kweebec', desc: 'Moradia florestal estilo Zona 1 com teto de folhas' },
  { id: 'pyramid', label: 'Pirâmide', desc: 'Pirâmide de arenito com câmara dourada interna' },
  { id: 'borea_lodge', label: 'Alojamento Borea', desc: 'Cabana nórdica alpina com telhado nevado' },
  { id: 'obsidian_citadel', label: 'Cidadela Sombria', desc: 'Bastilha vulcânica com núcleos de lava e torres' },
];

function hash(x: number, y: number, z: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function getStructureBounds(cfg: StructureBuildConfig): { rx: number; rz: number; h: number } {
  const s = Math.max(0.6, Math.min(1.8, cfg.size || 1));
  switch (cfg.kind) {
    case 'castle': return { rx: Math.round(9 * s), rz: Math.round(9 * s), h: Math.round(14 * s) };
    case 'fort': return { rx: Math.round(7 * s), rz: Math.round(7 * s), h: Math.round(9 * s) };
    case 'village': return { rx: Math.round(11 * s), rz: Math.round(11 * s), h: Math.round(8 * s) };
    case 'pyramid': return { rx: Math.round(9 * s), rz: Math.round(9 * s), h: Math.round(10 * s) };
    case 'obsidian_citadel': return { rx: Math.round(8 * s), rz: Math.round(8 * s), h: Math.round(15 * s) };
    case 'temple': return { rx: Math.round(7 * s), rz: Math.round(8 * s), h: Math.round(11 * s) };
    case 'tower': return { rx: Math.round(4 * s), rz: Math.round(4 * s), h: Math.round(15 * s) };
    case 'kweebec_grove': return { rx: Math.round(5 * s), rz: Math.round(5 * s), h: Math.round(8 * s) };
    case 'borea_lodge': return { rx: Math.round(5 * s), rz: Math.round(5 * s), h: Math.round(9 * s) };
    default: return { rx: Math.round(5 * s), rz: Math.round(5 * s), h: Math.round(9 * s) };
  }
}

export function generateStructureBlueprint(cfg: StructureBuildConfig): BlueprintVoxel[] {
  const pal = STRUCTURE_PALETTES[cfg.paletteIndex % STRUCTURE_PALETTES.length] || STRUCTURE_PALETTES[0];
  const s = Math.max(0.6, Math.min(1.8, cfg.size || 1));
  const raw = new Map<string, BlueprintVoxel>();

  const put = (x: number, y: number, z: number, id: number) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (cfg.ruinDecay > 0 && ry >= 2 && id > 0) {
      if (hash(rx, ry, rz, cfg.seed + 77) < cfg.ruinDecay * (0.45 + ry * 0.04)) {
        return;
      }
    }
    raw.set(`${rx},${ry},${rz}`, { x: rx, y: ry, z: rz, id });
  };

  const boxFill = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, id: number) => {
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) put(x, y, z, id);
      }
    }
  };

  const addHouse = (ox: number, oz: number, hw: number, hd: number, wh: number) => {
    boxFill(ox - hw, 0, oz - hd, ox + hw, 0, oz + hd, pal.floor);
    for (let y = 1; y <= wh; y++) {
      for (let x = -hw; x <= hw; x++) {
        for (let z = -hd; z <= hd; z++) {
          const onX = Math.abs(x) === hw;
          const onZ = Math.abs(z) === hd;
          if (onX && onZ) put(ox + x, y, oz + z, pal.trim);
          else if (onX || onZ) {
            if (z === hd && x === 0 && y <= 2) put(ox + x, y, oz + z, 0);
            else if (y === 2 && (x === 0 || z === 0)) put(ox + x, y, oz + z, pal.glass);
            else put(ox + x, y, oz + z, y === 1 ? pal.wall2 : pal.wall);
          } else {
            put(ox + x, y, oz + z, 0);
          }
        }
      }
    }
    // Pitched roof
    for (let r = 0; r <= hw + 1; r++) {
      for (let z = -hd - 1; z <= hd + 1; z++) {
        const rx = hw + 1 - r;
        put(ox - rx, wh + r, oz + z, pal.roof);
        put(ox + rx, wh + r, oz + z, pal.roof);
      }
    }
    put(ox, 2, oz, pal.light);
  };

  const addCornerTower = (tx: number, tz: number, r: number, h: number) => {
    for (let y = 0; y <= h; y++) {
      for (let x = -r; x <= r; x++) {
        for (let z = -r; z <= r; z++) {
          const edge = Math.abs(x) === r || Math.abs(z) === r;
          if (y === 0) put(tx + x, y, tz + z, pal.wall2);
          else if (edge) {
            const isWin = y === h - 3 && (x === 0 || z === 0);
            put(tx + x, y, tz + z, isWin ? pal.glass : (Math.abs(x) === r && Math.abs(z) === r ? pal.trim : pal.wall));
          } else {
            put(tx + x, y, tz + z, y % 4 === 0 ? pal.floor : 0);
          }
        }
      }
    }
    for (let x = -r - 1; x <= r + 1; x++) {
      for (let z = -r - 1; z <= r + 1; z++) {
        const edge = Math.abs(x) === r + 1 || Math.abs(z) === r + 1;
        put(tx + x, h + 1, tz + z, pal.trim);
        if (edge && (x + z) % 2 === 0) put(tx + x, h + 2, tz + z, pal.wall);
      }
    }
    put(tx, h + 2, tz, pal.light);
    put(tx, h + 3, tz, pal.banner);
  };

  switch (cfg.kind) {
    case 'castle': {
      const r = Math.max(6, Math.round(8 * s));
      const wh = Math.max(5, Math.round(6 * s));
      boxFill(-r, 0, -r, r, 0, r, pal.floor);
      for (let y = 1; y <= wh; y++) {
        for (let i = -r; i <= r; i++) {
          const gate = Math.abs(i) <= 1 && y <= 3;
          put(i, y, -r, y % 2 === 0 ? pal.wall : pal.wall2);
          put(i, y, r, gate ? 0 : pal.wall);
          put(-r, y, i, pal.wall);
          put(r, y, i, pal.wall);
        }
      }
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) % 2 === 0) {
          put(i, wh + 1, -r, pal.trim);
          put(i, wh + 1, r, pal.trim);
          put(-r, wh + 1, i, pal.trim);
          put(r, wh + 1, i, pal.trim);
        }
      }
      addCornerTower(-r, -r, 2, wh + 4);
      addCornerTower(r, -r, 2, wh + 4);
      addCornerTower(-r, r, 2, wh + 4);
      addCornerTower(r, r, 2, wh + 4);
      // Central keep
      addCornerTower(0, -1, 3, wh + 7);
      put(-2, 4, r + 1, pal.light);
      put(2, 4, r + 1, pal.light);
      break;
    }

    case 'fort': {
      const r = Math.max(5, Math.round(6 * s));
      const wh = Math.max(4, Math.round(5 * s));
      boxFill(-r, 0, -r, r, 0, r, pal.floor);
      for (let y = 1; y <= wh; y++) {
        for (let i = -r; i <= r; i++) {
          put(i, y, -r, pal.wall);
          put(i, y, r, Math.abs(i) <= 1 && y <= 2 ? 0 : pal.wall);
          put(-r, y, i, pal.wall);
          put(r, y, i, pal.wall);
        }
      }
      for (let i = -r; i <= r; i += 2) {
        put(i, wh + 1, -r, pal.trim);
        put(i, wh + 1, r, pal.trim);
        put(-r, wh + 1, i, pal.trim);
        put(r, wh + 1, i, pal.trim);
      }
      put(0, 2, 0, pal.accent);
      put(0, 3, 0, pal.light);
      break;
    }

    case 'house': {
      addHouse(0, 0, Math.max(3, Math.round(3 * s)), Math.max(3, Math.round(4 * s)), Math.max(3, Math.round(4 * s)));
      break;
    }

    case 'tower': {
      addCornerTower(0, 0, Math.max(2, Math.round(2.6 * s)), Math.max(9, Math.round(12 * s)));
      break;
    }

    case 'temple': {
      const rw = Math.max(5, Math.round(6 * s));
      const rd = Math.max(6, Math.round(7 * s));
      boxFill(-rw, 0, -rd, rw, 0, rd, pal.wall2);
      boxFill(-rw + 1, 1, -rd + 1, rw - 1, 1, rd - 1, pal.floor);
      const ch = Math.max(5, Math.round(6 * s));
      for (let x = -rw + 1; x <= rw - 1; x += 2) {
        for (let y = 2; y <= ch; y++) {
          put(x, y, -rd + 1, pal.trim);
          put(x, y, rd - 1, pal.trim);
        }
      }
      boxFill(-rw, ch + 1, -rd, rw, ch + 1, rd, pal.floor);
      for (let r = 0; r <= 3; r++) {
        boxFill(-rw + r, ch + 2 + r, -rd + r, rw - r, ch + 2 + r, rd - r, r % 2 === 0 ? pal.roof : pal.wall);
      }
      put(0, 2, 0, pal.accent);
      put(0, 3, 0, 150);
      put(0, 4, 0, pal.light);
      break;
    }

    case 'village': {
      boxFill(-10, 0, -10, 10, 0, 10, pal.floor);
      addHouse(-6, -6, 3, 3, 3);
      addHouse(6, -6, 3, 3, 3);
      addHouse(-6, 6, 3, 3, 3);
      addHouse(6, 6, 3, 3, 3);
      // Central fountain
      boxFill(-1, 1, -1, 1, 1, 1, pal.trim);
      put(0, 1, 0, 10);
      put(0, 2, 0, 10);
      put(0, 3, 0, pal.light);
      break;
    }

    case 'kweebec_grove': {
      const r = Math.max(3, Math.round(3.5 * s));
      boxFill(-r, 0, -r, r, 0, r, 5);
      for (let y = 1; y <= 3; y++) {
        for (let x = -r; x <= r; x++) {
          for (let z = -r; z <= r; z++) {
            if (Math.abs(x) === r && Math.abs(z) === r) put(x, y, z, 40);
            else if (Math.abs(x) === r || Math.abs(z) === r) {
              if (z === r && x === 0 && y <= 2) put(x, y, z, 0);
              else if (y === 2 && (x === 0 || z === 0)) put(x, y, z, 9);
              else put(x, y, z, 5);
            }
          }
        }
      }
      for (let ry = 0; ry <= 3; ry++) {
        const rr = r + 1 - ry;
        for (let x = -rr; x <= rr; x++) {
          for (let z = -rr; z <= rr; z++) {
            if (Math.abs(x) + Math.abs(z) <= rr * 2 - 1) {
              put(x, 4 + ry, z, ry === 3 ? 53 : 50);
            }
          }
        }
      }
      put(0, 2, 0, 176);
      break;
    }

    case 'pyramid': {
      const maxH = Math.max(6, Math.round(8 * s));
      for (let y = 0; y <= maxH; y++) {
        const r = maxH - y;
        for (let x = -r; x <= r; x++) {
          for (let z = -r; z <= r; z++) {
            const onEdge = Math.abs(x) === r || Math.abs(z) === r;
            if (y === 0) put(x, y, z, pal.wall2);
            else if (onEdge) {
              if (z === r && x === 0 && y <= 2) put(x, y, z, 0);
              else put(x, y, z, y % 2 === 0 ? pal.wall : pal.wall2);
            } else {
              put(x, y, z, 0);
            }
          }
        }
      }
      put(0, 1, 0, 92);
      put(0, 2, 0, pal.light);
      put(0, maxH + 1, 0, pal.accent);
      break;
    }

    case 'borea_lodge': {
      const r = Math.max(4, Math.round(4 * s));
      boxFill(-r, 0, -r + 1, r, 0, r - 1, 173);
      for (let y = 1; y <= 3; y++) {
        for (let x = -r; x <= r; x++) {
          for (let z = -r + 1; z <= r - 1; z++) {
            const edge = Math.abs(x) === r || Math.abs(z) === r - 1;
            if (edge) {
              if (z === r - 1 && x === 0 && y <= 2) put(x, y, z, 0);
              else if (y === 2 && (Math.abs(x) === 2 || z === 0)) put(x, y, z, 25);
              else put(x, y, z, Math.abs(x) === r && Math.abs(z) === r - 1 ? 42 : 173);
            }
          }
        }
      }
      for (let dy = 0; dy <= r; dy++) {
        const rz = r - dy;
        for (let x = -r - 1; x <= r + 1; x++) {
          put(x, 4 + dy, -rz, dy === r ? 24 : 42);
          put(x, 4 + dy, rz, dy === r ? 24 : 42);
          if (rz > 0) {
            put(x, 4 + dy, -rz + 1, 24);
            put(x, 4 + dy, rz - 1, 24);
          }
        }
      }
      put(0, 1, 0, 86);
      break;
    }

    case 'obsidian_citadel': {
      const r = Math.max(5, Math.round(6 * s));
      const h = Math.max(7, Math.round(9 * s));
      boxFill(-r, 0, -r, r, 0, r, 88);
      for (let y = 1; y <= h; y++) {
        for (let i = -r; i <= r; i++) {
          const gate = Math.abs(i) <= 1 && y <= 3;
          put(i, y, -r, y % 3 === 0 ? 78 : 88);
          put(i, y, r, gate ? 0 : (y % 3 === 0 ? 78 : 88));
          put(-r, y, i, y % 3 === 0 ? 78 : 88);
          put(r, y, i, y % 3 === 0 ? 78 : 88);
        }
      }
      addCornerTower(-r, -r, 2, h + 5);
      addCornerTower(r, -r, 2, h + 5);
      addCornerTower(-r, r, 2, h + 5);
      addCornerTower(r, r, 2, h + 5);
      put(0, 1, 0, 12);
      put(0, 2, 0, 154);
      put(0, 3, 0, 86);
      break;
    }
  }

  // Optional water moat around perimeter
  if (cfg.moat) {
    const b = getStructureBounds(cfg);
    const mx = b.rx + 2;
    const mz = b.rz + 2;
    for (let x = -mx; x <= mx; x++) {
      for (let z = -mz; z <= mz; z++) {
        if (Math.abs(x) >= b.rx + 1 || Math.abs(z) >= b.rz + 1) {
          put(x, 0, z, 10);
          put(x, -1, z, 10);
        }
      }
    }
  }

  // Apply rotation & mirror cleanly
  const out: BlueprintVoxel[] = [];
  for (const v of raw.values()) {
    let x = cfg.mirror ? -v.x : v.x;
    let z = v.z;
    for (let i = 0; i < (cfg.rotation & 3); i++) {
      const nx = -z;
      const nz = x;
      x = nx;
      z = nz;
    }
    out.push({ x, y: v.y, z, id: v.id });
  }
  return out;
}
