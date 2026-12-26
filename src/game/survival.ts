/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BlockDef, FurnaceData, GameMode, InvStack, SurvivalState } from '../types/game.ts';
import { BLOCK_SIZE } from './blocks.ts';

export const SV0 = 2000;

export const ALIAS: Record<string, number> = {
  stone: 2, dirt: 3, grass: 4, plank: 5, glass: 9, water: 10, sand: 11, lava: 12, cactus: 30,
  snow: 24, ice: 25, clay: 28, gravel: 29, sandstone: 33, podzol: 35, tallgrass: 70,
  log_oak: 40, log_birch: 41, log_spruce: 42, log_jungle: 43, log_acacia: 44,
  leaf_oak: 50, leaf_birch: 51, leaf_spruce: 52, leaf_jungle: 53, leaf_acacia: 54,
  coal_ore: 60, iron_ore: 61, gold_ore: 62, diamond_ore: 63, emerald_ore: 64,
  copper_ore: 142, lapis_ore: 141, redstone_ore: 140, obsidian: 78, brick: 85, bedrock: 1,
  iron_block: 14, coal_block: 15, lapis_block: 17, emerald_block: 90, diamond_block: 91, gold_block: 92,
  stonebrick: 95, mush_red: 65, mush_brown: 66, flower_red: 31, flower_yellow: 32, basalt: 88,
};

export interface SvItemOpts {
  c: number;
  s?: 'stone' | 'sand' | 'grass' | 'wood' | 'glass' | 'water' | 'metal' | 'crystal';
  tex: string;
  light?: string;
  f?: number;
  sat?: number;
  bowl?: number;
  heal?: number;
  tool?: 'pickaxe' | 'axe' | 'shovel' | 'hoe' | 'sword' | 'shears';
  tier?: number;
  speed?: number;
  dur?: number;
}

export type SvItemTuple = [string, string, 'block' | 'plant' | 'item' | 'food' | 'food0' | 'tool', SvItemOpts];

export const SV_ITEMS: SvItemTuple[] = [
  ['cobble', 'Paralelepípedo', 'block', { c: 0x7a7a7a, s: 'stone', tex: 'cobble' }],
  ['planks_birch', 'Tábua de Bétula', 'block', { c: 0xd8c88a, s: 'wood', tex: 'planks:d8c88a' }],
  ['planks_spruce', 'Tábua de Pinheiro', 'block', { c: 0x7a5a34, s: 'wood', tex: 'planks:7a5a34' }],
  ['planks_jungle', 'Tábua da Selva', 'block', { c: 0xb07a4c, s: 'wood', tex: 'planks:b07a4c' }],
  ['planks_acacia', 'Tábua de Acácia', 'block', { c: 0xc0623a, s: 'wood', tex: 'planks:c0623a' }],
  ['crafting_table', 'Bancada de Trabalho', 'block', { c: 0x8a5a2b, s: 'wood', tex: 'table' }],
  ['furnace', 'Fornalha', 'block', { c: 0x6e6e6e, s: 'stone', tex: 'furnace' }],
  ['furnace_lit', 'Fornalha (acesa)', 'block', { c: 0x6e6e6e, s: 'stone', tex: 'furnace_lit', light: '#ff9a3c' }],
  ['chest', 'Baú', 'block', { c: 0x9a6a2a, s: 'wood', tex: 'chest' }],
  ['chest_big', 'Baú Grande', 'block', { c: 0x9a6a2a, s: 'wood', tex: 'chest_big' }],
  ['composter', 'Composteira', 'block', { c: 0x7b5a33, s: 'wood', tex: 'comp:0' }],
  ['composter_1', 'Composteira (1/3)', 'block', { c: 0x7b5a33, s: 'wood', tex: 'comp:1' }],
  ['composter_2', 'Composteira (2/3)', 'block', { c: 0x7b5a33, s: 'wood', tex: 'comp:2' }],
  ['composter_3', 'Composteira (pronta)', 'block', { c: 0x7b5a33, s: 'wood', tex: 'comp:3' }],
  ['farmland_dry', 'Terra Arada (seca)', 'block', { c: 0x7a5a3a, s: 'dirt' as unknown as 'sand', tex: 'farm:0' }],
  ['farmland_moist', 'Terra Arada (úmida)', 'block', { c: 0x4a3220, s: 'dirt' as unknown as 'sand', tex: 'farm:1' }],
  ['wool', 'Lã', 'block', { c: 0xeeeeee, s: 'grass', tex: 'wool' }],
  ['bed', 'Cama', 'block', { c: 0xc23b3b, s: 'wood', tex: 'bed' }],
  ['torch', 'Tocha', 'plant', { c: 0xffb347, s: 'wood', tex: 'torch', light: '#ffb347' }],
  ['sapling_oak', 'Muda de Carvalho', 'plant', { c: 0x3a7d2c, s: 'grass', tex: 'sapling:3a7d2c' }],
  ['sapling_birch', 'Muda de Bétula', 'plant', { c: 0x6fae4a, s: 'grass', tex: 'sapling:7fbf55' }],
  ['sapling_spruce', 'Muda de Pinheiro', 'plant', { c: 0x2c6a3c, s: 'grass', tex: 'sapling:2c6a3c' }],
  ['sapling_jungle', 'Muda da Selva', 'plant', { c: 0x3f9a2c, s: 'grass', tex: 'sapling:3f9a2c' }],
  ['sapling_acacia', 'Muda de Acácia', 'plant', { c: 0x7ca33a, s: 'grass', tex: 'sapling:9bbb3a' }],
  ['wheat_0', 'Trigo (broto)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'wheat:0' }],
  ['wheat_1', 'Trigo (1/8)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'wheat:1' }],
  ['wheat_2', 'Trigo (2/8)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'wheat:2' }],
  ['wheat_3', 'Trigo (3/8)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'wheat:3' }],
  ['wheat_4', 'Trigo (4/8)', 'plant', { c: 0x7aa83a, s: 'grass', tex: 'wheat:4' }],
  ['wheat_5', 'Trigo (5/8)', 'plant', { c: 0x9cb03a, s: 'grass', tex: 'wheat:5' }],
  ['wheat_6', 'Trigo (6/8)', 'plant', { c: 0xbab03a, s: 'grass', tex: 'wheat:6' }],
  ['wheat_7', 'Trigo (maduro)', 'plant', { c: 0xd8b640, s: 'grass', tex: 'wheat:7' }],
  ['carrot_0', 'Cenoura (broto)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'carrot:0' }],
  ['carrot_1', 'Cenoura (1/4)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'carrot:1' }],
  ['carrot_2', 'Cenoura (2/4)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'carrot:2' }],
  ['carrot_3', 'Cenoura (madura)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'carrot:3' }],
  ['potato_0', 'Batata (broto)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'potato:0' }],
  ['potato_1', 'Batata (1/4)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'potato:1' }],
  ['potato_2', 'Batata (2/4)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'potato:2' }],
  ['potato_3', 'Batata (madura)', 'plant', { c: 0x5a9e3a, s: 'grass', tex: 'potato:3' }],
  ['stick', 'Graveto', 'item', { c: 0x8a5a2b, tex: 'stick' }],
  ['coal', 'Carvão', 'item', { c: 0x222222, tex: 'lump:2b2b2b' }],
  ['charcoal', 'Carvão Vegetal', 'item', { c: 0x3a3026, tex: 'lump:4a3b2c' }],
  ['iron_ingot', 'Barra de Ferro', 'item', { c: 0xd8d8d8, tex: 'ingot:d8d8d8' }],
  ['gold_ingot', 'Barra de Ouro', 'item', { c: 0xf5d84a, tex: 'ingot:f5d84a' }],
  ['copper_ingot', 'Barra de Cobre', 'item', { c: 0xc8734a, tex: 'ingot:c8734a' }],
  ['diamond', 'Diamante', 'item', { c: 0x4fe5d9, tex: 'gem:4fe5d9' }],
  ['emerald', 'Esmeralda', 'item', { c: 0x2fd36a, tex: 'gem:2fd36a' }],
  ['bucket', 'Balde', 'item', { c: 0xb5b5b5, tex: 'bucket:' }],
  ['water_bucket', 'Balde de Água', 'item', { c: 0x2563eb, tex: 'bucket:2563eb' }],
  ['lava_bucket', 'Balde de Lava', 'item', { c: 0xff4500, tex: 'bucket:ff4500' }],
  ['bowl', 'Tigela', 'item', { c: 0x8a5a2b, tex: 'bowl' }],
  ['string', 'Fio', 'item', { c: 0xf0f0f0, tex: 'string' }],
  ['bone_meal', 'Farinha de Osso', 'item', { c: 0xf2f2e6, tex: 'bonemeal' }],
  ['seeds', 'Sementes de Trigo', 'item', { c: 0x7aa83a, tex: 'seeds' }],
  ['wheat', 'Trigo', 'food0', { c: 0xd8b640, tex: 'wheatitem' }],
  ['bread', 'Pão', 'food', { c: 0xc8964a, tex: 'bread', f: 5, sat: 6 }],
  ['carrot', 'Cenoura', 'food', { c: 0xf08a24, tex: 'carrotitem', f: 3, sat: 3.6 }],
  ['potato', 'Batata', 'food', { c: 0xd2b070, tex: 'potatoitem', f: 1, sat: 0.6 }],
  ['baked_potato', 'Batata Assada', 'food', { c: 0xc89a50, tex: 'bakedpotato', f: 5, sat: 6 }],
  ['apple', 'Maçã', 'food', { c: 0xd22b2b, tex: 'apple', f: 4, sat: 2.4 }],
  ['veg_soup', 'Sopa de Legumes', 'food', { c: 0xd88a3a, tex: 'soup', f: 8, sat: 9, bowl: 1 }],
  ['shears', 'Tesoura', 'tool', { c: 0xcfcfcf, tex: 'shears', tool: 'shears', tier: 0, speed: 5, dur: 238 }],
];

export const TIERS: ReadonlyArray<[string, string, number, number, number, number]> = [
  ['wood', 'Madeira', 0xa0763c, 0, 2, 59],
  ['stone', 'Pedra', 0x8a8a8a, 1, 4, 131],
  ['iron', 'Ferro', 0xd8d8d8, 2, 6, 250],
  ['gold', 'Ouro', 0xf5d84a, 0, 12, 32],
  ['diamond', 'Diamante', 0x4fe5d9, 3, 8, 1561],
  ['copper', 'Cobre', 0xc8734a, 1, 5, 190],
];

export const TOOLS: ReadonlyArray<['pickaxe' | 'axe' | 'shovel' | 'hoe' | 'sword', string]> = [
  ['pickaxe', 'Picareta'],
  ['axe', 'Machado'],
  ['shovel', 'Pá'],
  ['hoe', 'Enxada'],
  ['sword', 'Espada'],
];

for (const t of TIERS) {
  for (const k of TOOLS) {
    SV_ITEMS.push([
      `${t[0]}_${k[0]}`,
      `${k[1]} de ${t[1]}`,
      'tool',
      {
        c: t[2],
        tex: `tool:${k[0]}:${t[2].toString(16).padStart(6, '0')}`,
        tool: k[0],
        tier: t[3],
        speed: t[4],
        dur: t[5],
      },
    ]);
  }
}

SV_ITEMS.push(
  ['golden_carrot', 'Cenoura Dourada', 'food', { c: 0xf5c030, tex: 'gcarrot', f: 6, sat: 14.4 }],
  ['golden_apple', 'Maçã Dourada', 'food', { c: 0xf5d84a, tex: 'gapple', f: 4, sat: 9.6, heal: 8 }],
  ['mushroom_stew', 'Sopa de Cogumelo', 'food', { c: 0xb07a5a, tex: 'stew', f: 6, sat: 7.2, bowl: 1 }],
  ['hay_block', 'Fardo de Feno', 'block', { c: 0xc8a83a, s: 'grass', tex: 'hay' }],
);

export const ID: Record<string, number> = {};
SV_ITEMS.forEach((it, i) => {
  ID[it[0]] = SV0 + i;
});

export function rid(n: number | string): number {
  if (typeof n === 'number') return n;
  return ALIAS[n] !== undefined ? ALIAS[n] : ID[n];
}

export const LOGS = [40, 41, 42, 43, 44];
export const PLANKS = [5, ID.planks_birch, ID.planks_spruce, ID.planks_jungle, ID.planks_acacia];
export const TAGS: Record<string, number[]> = {
  '#planks': PLANKS,
  '#logs': LOGS,
  '#coal': [ID.coal, ID.charcoal],
  '#wool': [ID.wool],
};

export function inTag(tag: string, id: number): boolean {
  return (TAGS[tag] || []).includes(id);
}

function rng(s: number): () => number {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexRGB(h: number): [number, number, number] {
  return [(h >> 16) & 255, (h >> 8) & 255, h & 255];
}

const col = (r: number, g: number, b: number) => `rgb(${r | 0},${g | 0},${b | 0})`;
const hx = (s: string) => `#${s}`;
const P = (g: CanvasRenderingContext2D, x: number, y: number, c: string) => {
  g.fillStyle = c;
  g.fillRect(x, y, 1, 1);
};
const Rc = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

function noiseFill(g: CanvasRenderingContext2D, base: number, v: number, seed: number): void {
  const r = rng(seed);
  const [R, G, B] = hexRGB(base);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const k = (r() - 0.5) * v;
      P(g, x, y, col(Math.max(0, Math.min(255, R + k)), Math.max(0, Math.min(255, G + k)), Math.max(0, Math.min(255, B + k))));
    }
  }
}

const PAINT: Record<string, (g: CanvasRenderingContext2D, a?: string, b?: string) => void> = {
  cobble: (g) => {
    noiseFill(g, 0x7a7a7a, 40, 11);
    const r = rng(5);
    for (let i = 0; i < 22; i++) Rc(g, (r() * 14) | 0, (r() * 14) | 0, 2, 1, col(55, 55, 55));
    for (let i = 0; i < 14; i++) Rc(g, (r() * 14) | 0, (r() * 14) | 0, 1, 2, col(150, 150, 150));
  },
  planks: (g, a = '9c6b3e') => {
    noiseFill(g, parseInt(a, 16), 18, 7);
    for (let y = 3; y < 16; y += 4) Rc(g, 0, y, 16, 1, 'rgba(0,0,0,.35)');
    Rc(g, 8, 0, 1, 4, 'rgba(0,0,0,.25)');
    Rc(g, 3, 8, 1, 4, 'rgba(0,0,0,.25)');
  },
  table: (g) => {
    noiseFill(g, 0x8a5a2b, 20, 3);
    Rc(g, 0, 0, 16, 3, col(120, 80, 40));
    Rc(g, 2, 5, 5, 4, col(190, 190, 190));
    Rc(g, 9, 5, 5, 4, col(110, 70, 35));
    Rc(g, 3, 11, 3, 3, col(80, 50, 25));
    Rc(g, 10, 11, 4, 2, col(60, 40, 20));
  },
  furnace: (g, lit) => {
    noiseFill(g, 0x6e6e6e, 34, 9);
    Rc(g, 3, 3, 10, 7, col(30, 30, 30));
    Rc(g, 3, 11, 10, 2, col(45, 45, 45));
    if (lit) {
      Rc(g, 5, 6, 6, 4, col(255, 150, 40));
      Rc(g, 6, 5, 4, 3, col(255, 220, 90));
    }
  },
  furnace_lit: (g) => PAINT.furnace(g, '1'),
  chest: (g) => {
    noiseFill(g, 0x9a6a2a, 22, 4);
    Rc(g, 0, 6, 16, 2, col(60, 35, 10));
    Rc(g, 7, 5, 2, 4, col(230, 200, 70));
    Rc(g, 0, 0, 16, 1, col(70, 40, 12));
    Rc(g, 0, 15, 16, 1, col(70, 40, 12));
  },
  chest_big: (g) => {
    noiseFill(g, 0x8f5f26, 22, 6);
    Rc(g, 0, 6, 16, 2, col(50, 28, 8));
    Rc(g, 5, 5, 2, 4, col(230, 200, 70));
    Rc(g, 10, 5, 2, 4, col(230, 200, 70));
    Rc(g, 0, 0, 16, 1, col(70, 40, 12));
    Rc(g, 0, 15, 16, 1, col(70, 40, 12));
    Rc(g, 7, 0, 2, 16, 'rgba(40,20,5,.5)');
  },
  comp: (g, n = '0') => {
    const lv = Number(n) | 0;
    noiseFill(g, 0x7b5a33, 16, 8);
    Rc(g, 2, 2, 12, 12, col(40, 28, 16));
    const l = [0, 5, 9, 12][lv];
    if (l) Rc(g, 2, 14 - l, 12, l, lv === 3 ? col(214, 198, 168) : col(88, 120, 50));
  },
  farm: (g, m = '0') => {
    noiseFill(g, m === '1' ? 0x4a3220 : 0x7a5a3a, 16, 12);
    for (let y = 1; y < 16; y += 3) Rc(g, 0, y, 16, 1, 'rgba(0,0,0,.28)');
  },
  wool: (g) => {
    noiseFill(g, 0xeeeeee, 14, 2);
  },
  bed: (g) => {
    noiseFill(g, 0xc23b3b, 20, 13);
    Rc(g, 0, 0, 16, 5, col(235, 235, 235));
    Rc(g, 0, 13, 16, 3, col(110, 70, 35));
  },
  stick: (g) => {
    for (let i = 0; i < 11; i++) {
      P(g, 3 + i, 12 - i, hx('8a5a2b'));
      P(g, 4 + i, 12 - i, hx('a87a43'));
    }
  },
  lump: (g, c = '2b2b2b') => {
    const C = hx(c);
    Rc(g, 4, 4, 8, 8, C);
    Rc(g, 3, 6, 10, 4, C);
    Rc(g, 5, 3, 6, 10, C);
    Rc(g, 5, 5, 2, 2, 'rgba(255,255,255,.18)');
  },
  ingot: (g, c = 'd8d8d8') => {
    const C = hx(c);
    Rc(g, 2, 6, 12, 6, C);
    Rc(g, 3, 5, 10, 1, 'rgba(255,255,255,.55)');
    Rc(g, 2, 11, 12, 1, 'rgba(0,0,0,.35)');
    Rc(g, 2, 6, 1, 6, 'rgba(255,255,255,.2)');
  },
  gem: (g, c = '4fe5d9') => {
    const C = hx(c);
    for (let i = 0; i < 5; i++) Rc(g, 8 - i - 1, 3 + i, 2 * (i + 1), 1, C);
    for (let i = 0; i < 5; i++) Rc(g, 4 + i, 8 + i, 8 - 2 * i, 1, C);
    Rc(g, 6, 5, 2, 2, 'rgba(255,255,255,.7)');
  },
  bucket: (g, c = '') => {
    Rc(g, 3, 4, 10, 2, hx('9a9a9a'));
    for (let i = 0; i < 7; i++) Rc(g, 3 + (i >> 1), 6 + i, 10 - (i >> 1) * 2, 1, hx('b5b5b5'));
    if (c) Rc(g, 5, 5, 6, 2, hx(c));
  },
  bowl: (g) => {
    for (let i = 0; i < 5; i++) Rc(g, 2 + i, 8 + i, 12 - 2 * i, 1, hx('8a5a2b'));
    Rc(g, 2, 7, 12, 1, hx('a87a43'));
  },
  string: (g) => {
    for (let i = 0; i < 12; i++) {
      P(g, 2 + i, 13 - i, hx('f0f0f0'));
      P(g, 3 + i, 13 - i, 'rgba(200,200,200,.6)');
    }
  },
  bonemeal: (g) => {
    Rc(g, 4, 7, 8, 6, hx('f2f2e6'));
    Rc(g, 5, 5, 6, 2, hx('e6e6d4'));
    Rc(g, 6, 9, 2, 2, 'rgba(160,160,140,.6)');
  },
  seeds: (g) => {
    for (const [x, y] of [[4, 5], [8, 4], [11, 7], [6, 9], [9, 11], [4, 12]]) {
      Rc(g, x, y, 2, 2, hx('7aa83a'));
      P(g, x, y, hx('9bc24a'));
    }
  },
  wheatitem: (g) => {
    for (let i = 0; i < 4; i++) {
      Rc(g, 5 + i * 2, 3, 1, 10, hx('d8b640'));
      Rc(g, 4 + i * 2, 2, 3, 3, hx('e8c850'));
    }
    Rc(g, 4, 12, 10, 1, hx('8a6a2a'));
  },
  bread: (g) => {
    Rc(g, 3, 6, 10, 6, hx('c8964a'));
    Rc(g, 4, 5, 8, 1, hx('b8843a'));
    Rc(g, 3, 11, 10, 1, hx('8a5f26'));
    Rc(g, 6, 7, 1, 2, hx('a8742e'));
    Rc(g, 9, 7, 1, 2, hx('a8742e'));
  },
  carrotitem: (g) => {
    for (let i = 0; i < 8; i++) Rc(g, 4 + i, 12 - i, 3 - (i >> 2), 1 + (i > 5 ? 0 : 1), hx('f08a24'));
    Rc(g, 10, 3, 1, 3, hx('4aa03a'));
    Rc(g, 11, 2, 1, 3, hx('4aa03a'));
  },
  potatoitem: (g) => {
    Rc(g, 4, 5, 8, 7, hx('d2b070'));
    Rc(g, 5, 4, 6, 1, hx('d2b070'));
    Rc(g, 5, 12, 6, 1, hx('b8964e'));
    P(g, 6, 7, hx('9a7a3a'));
    P(g, 9, 9, hx('9a7a3a'));
  },
  bakedpotato: (g) => {
    Rc(g, 4, 5, 8, 7, hx('c89a50'));
    Rc(g, 5, 4, 6, 1, hx('c89a50'));
    Rc(g, 5, 12, 6, 1, hx('7a5a28'));
    Rc(g, 6, 6, 4, 2, hx('f2e2a0'));
  },
  apple: (g) => {
    Rc(g, 4, 5, 8, 8, hx('d22b2b'));
    Rc(g, 5, 4, 6, 1, hx('d22b2b'));
    Rc(g, 5, 13, 6, 1, hx('a01c1c'));
    Rc(g, 7, 2, 1, 3, hx('5a3a1a'));
    Rc(g, 8, 3, 3, 1, hx('4aa03a'));
    P(g, 5, 6, hx('ff8a8a'));
  },
  gcarrot: (g) => {
    PAINT.carrotitem(g);
    Rc(g, 5, 6, 2, 2, hx('ffe680'));
    Rc(g, 8, 9, 2, 2, hx('ffe680'));
  },
  gapple: (g) => {
    PAINT.apple(g);
    Rc(g, 4, 5, 8, 8, hx('f5d84a'));
    Rc(g, 5, 4, 6, 1, hx('f5d84a'));
    Rc(g, 5, 13, 6, 1, hx('c8a82a'));
    Rc(g, 5, 6, 2, 2, hx('fff2a0'));
  },
  stew: (g) => {
    PAINT.bowl(g);
    Rc(g, 3, 7, 10, 2, hx('a8654a'));
    P(g, 5, 7, hx('c23b3b'));
    P(g, 8, 7, hx('d8c8a8'));
    P(g, 11, 7, hx('c23b3b'));
  },
  hay: (g) => {
    noiseFill(g, 0xc8a83a, 28, 15);
    for (let y = 2; y < 16; y += 4) Rc(g, 0, y, 16, 1, 'rgba(90,60,10,.5)');
    Rc(g, 3, 0, 2, 16, 'rgba(90,60,10,.35)');
    Rc(g, 11, 0, 2, 16, 'rgba(90,60,10,.35)');
  },
  soup: (g) => {
    PAINT.bowl(g);
    Rc(g, 3, 7, 10, 2, hx('d88a3a'));
    P(g, 5, 7, hx('f08a24'));
    P(g, 8, 7, hx('d2b070'));
    P(g, 11, 7, hx('4aa03a'));
  },
  shears: (g) => {
    for (let i = 0; i < 8; i++) {
      P(g, 4 + i, 3 + i, hx('cfcfcf'));
      P(g, 11 - i, 3 + i, hx('b8b8b8'));
    }
    Rc(g, 3, 11, 3, 3, hx('c23b3b'));
    Rc(g, 10, 11, 3, 3, hx('c23b3b'));
  },
  tool: (g, k = 'pickaxe', c = 'a0763c') => {
    const C = hx(c);
    const H = hx('8a5a2b');
    for (let i = 0; i < (k === 'sword' ? 3 : 11); i++) {
      P(g, 3 + i, 13 - i, H);
      P(g, 4 + i, 13 - i, hx('a87a43'));
    }
    if (k === 'pickaxe') {
      Rc(g, 5, 3, 7, 2, C);
      Rc(g, 4, 4, 2, 3, C);
      Rc(g, 11, 4, 2, 3, C);
      Rc(g, 7, 5, 3, 1, C);
    } else if (k === 'axe') {
      Rc(g, 7, 2, 5, 5, C);
      Rc(g, 6, 4, 2, 5, C);
      P(g, 12, 3, C);
    } else if (k === 'shovel') {
      Rc(g, 9, 2, 4, 5, C);
      Rc(g, 10, 1, 2, 1, C);
    } else if (k === 'hoe') {
      Rc(g, 7, 3, 6, 2, C);
      Rc(g, 7, 3, 2, 4, C);
    } else {
      for (let i = 0; i < 10; i++) Rc(g, 5 + i, 10 - i, 2, 2, C);
      Rc(g, 3, 10, 5, 2, H);
      Rc(g, 3, 12, 3, 1, hx('6b4423'));
    }
  },
  torch: (g) => {
    Rc(g, 7, 6, 2, 9, hx('8a5a2b'));
    Rc(g, 6, 3, 4, 4, hx('ffb347'));
    Rc(g, 7, 2, 2, 2, hx('ffe08a'));
  },
  sapling: (g, c = '3a7d2c') => {
    Rc(g, 7, 9, 2, 6, hx('6b4423'));
    const C = hx(c);
    Rc(g, 4, 4, 8, 6, C);
    Rc(g, 5, 3, 6, 1, C);
    Rc(g, 6, 2, 4, 1, C);
    Rc(g, 5, 6, 2, 2, 'rgba(255,255,255,.18)');
  },
  wheat: (g, s = '0') => {
    const lv = Number(s) | 0;
    const h = [3, 5, 7, 9, 11, 13, 14, 15][lv];
    const c = lv >= 7 ? hx('d8b640') : lv >= 5 ? hx('b8b83a') : hx('5a9e3a');
    for (const x of [3, 6, 9, 12]) {
      Rc(g, x, 16 - h, 1, h, c);
      if (lv >= 3) Rc(g, x - 1, 16 - h, 3, 1, c);
      if (lv >= 6) Rc(g, x, 16 - h - 1, 1, 2, hx('e8c850'));
    }
  },
  carrot: (g, s = '0') => {
    const lv = Number(s) | 0;
    const h = [4, 7, 10, 12][lv];
    for (const x of [4, 8, 12]) {
      Rc(g, x, 16 - h, 1, h, hx('4aa03a'));
      Rc(g, x - 1, 16 - h, 3, 2, hx('5ab84a'));
    }
    if (lv === 3) for (const x of [3, 7, 11]) Rc(g, x, 13, 2, 3, hx('f08a24'));
  },
  potato: (g, s = '0') => {
    const lv = Number(s) | 0;
    const h = [4, 7, 10, 12][lv];
    for (const x of [4, 8, 12]) {
      Rc(g, x, 16 - h, 1, h, hx('3f9a3a'));
      Rc(g, x - 1, 16 - h, 3, 2, hx('55b04a'));
    }
    if (lv === 3) for (const x of [3, 7, 11]) Rc(g, x, 13, 2, 3, hx('d2b070'));
  },
};

export function texFor(spec?: string): string | undefined {
  if (!spec || typeof document === 'undefined') return undefined;
  const parts = spec.split(':');
  const fn = PAINT[parts[0]];
  if (!fn) return undefined;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d');
    if (!g) return undefined;
    fn(g, parts[1], parts[2]);
    return c.toDataURL();
  } catch {
    return undefined;
  }
}

export function registerSurvivalBlocks(registry: Record<number, BlockDef>): void {
  for (const it of SV_ITEMS) {
    const key = it[0];
    const o = it[3];
    const kind = it[2];
    const id = ID[key];
    const existing = registry[id];
    const d: BlockDef = {
      id,
      name: it[1],
      color: o.c,
      soundType: o.s === ('dirt' as unknown as 'sand') ? 'sand' : o.s || 'stone',
      transparent: kind === 'plant',
      category: kind === 'block' || kind === 'plant' ? 'Sobrevivência' : 'Itens',
      svKey: key,
    };
    if (kind === 'plant') {
      d.shape = 'cross';
      d.passable = true;
      d.cutout = true;
    }
    if (kind === 'item' || kind === 'food' || kind === 'food0' || kind === 'tool') {
      d.item = true;
    }
    if (o.f) {
      d.food = o.f;
      d.sat = o.sat;
      d.bowl = o.bowl;
      d.hpGain = o.heal;
    }
    if (o.tool) {
      d.toolType = o.tool;
      d.toolTier = o.tier;
      d.toolSpeed = o.speed;
      d.maxDur = o.dur;
    }
    if (o.light) {
      d.emitLight = true;
      d.lightColor = o.light;
      d.lightIntensity = 1.4;
      d.lightRange = key === 'torch' ? 13 : 9;
      d.emissive = parseInt(o.light.slice(1), 16);
    }
    const tex = existing?.texture || texFor(o.tex);
    if (tex) {
      d.texture = tex;
      d.texturePersistent = true;
    }
    registry[id] = d;
  }
}

export const NOBREAK = new Set([1, 10, 12]);

interface MineBaseEntry {
  un?: boolean;
  h?: number;
  t?: string | null;
  tier?: number;
  drop?: number;
  leaf?: number;
  custom?: boolean;
  any?: boolean;
  hand?: boolean;
  dropNone?: boolean;
}

const MINE: Record<number, MineBaseEntry> = {
  2: { h: 1.5, t: 'pickaxe', tier: 0, drop: ID.cobble },
  3: { h: 0.5, t: 'shovel' },
  4: { h: 0.6, t: 'shovel', drop: 3 },
  5: { h: 2, t: 'axe' },
  9: { h: 0.3, drop: 0 },
  11: { h: 0.5, t: 'shovel' },
  13: { h: 0 },
  24: { h: 0.2, t: 'shovel', drop: 0 },
  25: { h: 0.5, t: 'pickaxe', drop: 0 },
  28: { h: 0.6, t: 'shovel' },
  29: { h: 0.6, t: 'shovel' },
  30: { h: 0.4 },
  33: { h: 0.8, t: 'pickaxe', tier: 0 },
  35: { h: 0.5, t: 'shovel' },
  60: { h: 3, t: 'pickaxe', tier: 0, drop: ID.coal },
  61: { h: 3, t: 'pickaxe', tier: 1 },
  62: { h: 3, t: 'pickaxe', tier: 2 },
  63: { h: 3, t: 'pickaxe', tier: 2, drop: ID.diamond },
  64: { h: 3, t: 'pickaxe', tier: 2, drop: ID.emerald },
  140: { h: 3, t: 'pickaxe', tier: 2 },
  141: { h: 3, t: 'pickaxe', tier: 1 },
  142: { h: 3, t: 'pickaxe', tier: 1 },
  78: { h: 50, t: 'pickaxe', tier: 3 },
  14: { h: 5, t: 'pickaxe', tier: 1 },
  15: { h: 5, t: 'pickaxe', tier: 0 },
  17: { h: 3, t: 'pickaxe', tier: 1 },
  90: { h: 5, t: 'pickaxe', tier: 2 },
  91: { h: 5, t: 'pickaxe', tier: 2 },
  92: { h: 3, t: 'pickaxe', tier: 2 },
  85: { h: 2, t: 'pickaxe', tier: 0 },
  95: { h: 1.5, t: 'pickaxe', tier: 0 },
  [ID.cobble]: { h: 2, t: 'pickaxe', tier: 0 },
  [ID.planks_birch]: { h: 2, t: 'axe' },
  [ID.planks_spruce]: { h: 2, t: 'axe' },
  [ID.planks_jungle]: { h: 2, t: 'axe' },
  [ID.planks_acacia]: { h: 2, t: 'axe' },
  [ID.crafting_table]: { h: 2.5, t: 'axe' },
  [ID.chest]: { h: 2.5, t: 'axe' },
  [ID.chest_big]: { h: 2.5, t: 'axe', drop: ID.chest },
  [ID.furnace]: { h: 3.5, t: 'pickaxe', tier: 0 },
  [ID.furnace_lit]: { h: 3.5, t: 'pickaxe', tier: 0, drop: ID.furnace },
  [ID.composter]: { h: 0.6, t: 'axe' },
  [ID.composter_1]: { h: 0.6, t: 'axe', drop: ID.composter },
  [ID.composter_2]: { h: 0.6, t: 'axe', drop: ID.composter },
  [ID.composter_3]: { h: 0.6, t: 'axe', drop: ID.composter },
  [ID.farmland_dry]: { h: 0.6, t: 'shovel', drop: 3 },
  [ID.farmland_moist]: { h: 0.6, t: 'shovel', drop: 3 },
  [ID.wool]: { h: 0.8, t: 'shears' },
  [ID.bed]: { h: 0.2 },
};

export function mineBase(id: number, registry: Record<number, BlockDef>): MineBaseEntry {
  const r = registry[id];
  if (NOBREAK.has(id)) return { un: true };
  if (r && r.mineTool !== undefined) {
    return {
      h: Number(r.mineSec) || 0,
      t: r.mineTool === 'hand' || r.mineTool === 'any' ? null : r.mineTool,
      any: r.mineTool === 'any',
      hand: r.mineTool === 'hand',
      tier: r.mineTier || 0,
      custom: true,
      dropNone: r.mineDrop === false,
    };
  }
  if (MINE[id]) return MINE[id];
  if (r && r.shape === 'cross') return { h: 0 };
  const cat = r?.category;
  const n = (r?.name || '').toLowerCase();
  if (cat === 'Árvores') return n.startsWith('folhas') ? { h: 0.2, t: 'shears', leaf: 1 } : { h: 2, t: 'axe' };
  if (cat === 'Minérios') return { h: 3, t: 'pickaxe', tier: 1 };
  if (cat === 'Decoração') return { h: 0.2 };
  if (cat === 'Cristais' || cat === 'Subterrâneo') return { h: 1.5, t: 'pickaxe', tier: 0 };
  if (/areia|terra|argila|cascalho|neve|musgo|grama|podzol/.test(n)) return { h: 0.5, t: 'shovel' };
  if (cat === 'Base') return { h: 1.5, t: 'pickaxe', tier: 0 };
  return { h: 1 };
}

export function mineInfo(
  id: number,
  stack: InvStack | null | undefined,
  registry: Record<number, BlockDef>,
): { time: number; drops: boolean; tool: string | null } {
  const m = mineBase(id, registry);
  if (m.un) return { time: Infinity, drops: false, tool: null };
  const it = stack ? registry[stack.id] : undefined;
  const tt = it?.toolType || null;
  const ts = it?.toolSpeed || 1;
  const tier = it?.toolTier !== undefined ? it.toolTier : -1;

  if (m.custom) {
    const sec = m.h || 0;
    if (m.hand) return { time: sec, drops: !m.dropNone, tool: null };
    if (m.any) return { time: Math.max(0.05, sec / (1 + (tier + 1) * 0.15)), drops: !m.dropNone, tool: tt };
    const ok = tt === m.t;
    const can = ok && tier >= (m.tier || 0);
    return {
      time: can ? Math.max(0.05, sec / Math.max(1, ts / 2)) : sec * 4,
      drops: can && !m.dropNone,
      tool: ok ? tt : null,
    };
  }

  const h = m.h || 0;
  if (h === 0) return { time: 0, drops: true, tool: null };
  if (!m.t) return { time: h * 1.5, drops: true, tool: null };
  const ok = tt === m.t || (m.t === 'shears' && tt === 'sword' && Boolean(m.leaf));
  const sp = m.t === 'shears' && tt === 'shears' ? ts : ok ? ts : 1;
  if (m.t === 'shears' && tt !== 'shears' && !m.leaf) return { time: h * 5, drops: false, tool: null };
  const need = m.tier !== undefined && m.t && m.t !== 'shears' && m.t !== 'shovel' && m.t !== 'axe' ? tt === m.t && tier >= m.tier : true;
  const drops = m.t === 'shears' ? true : need;
  return { time: Math.max(0.03, (h * (drops ? 1.5 : 5)) / sp), drops, tool: ok ? tt : null };
}

export function dropsFor(
  id: number,
  stack: InvStack | null | undefined,
  registry: Record<number, BlockDef>,
  rnd: () => number = Math.random,
): Array<[number, number]> {
  const info = mineInfo(id, stack, registry);
  const out: Array<[number, number]> = [];
  if (!info.drops) return out;
  const m = MINE[id];
  if (registry[id]?.mineTool !== undefined) {
    if (registry[id].mineDrop !== false) out.push([id, 1]);
    return out;
  }
  if (m && m.drop !== undefined) {
    if (m.drop) out.push([m.drop, 1]);
    return out;
  }
  if (id >= 50 && id <= 54) {
    const t = ['oak', 'birch', 'spruce', 'jungle', 'acacia'][id - 50];
    if (rnd() < 0.06) out.push([ID[`sapling_${t}`], 1]);
    if (rnd() < 0.03) out.push([ID.stick, 1]);
    if (id === 50 && rnd() < 0.01) out.push([ID.apple, 1]);
    return out;
  }
  if (id === 70) {
    if (rnd() < 0.14) out.push([ID.seeds, 1]);
    if (rnd() < 0.05) out.push([ID.string, 1]);
    return out;
  }
  if (id === ID.wheat_7) return [[ID.wheat, 1], [ID.seeds, 1 + ((rnd() * 3) | 0)]];
  if (id === ID.carrot_3) return [[ID.carrot, 1 + ((rnd() * 4) | 0)]];
  if (id === ID.potato_3) return [[ID.potato, 1 + ((rnd() * 4) | 0)]];
  for (let s = 0; s < 7; s++) if (id === ID[`wheat_${s}`]) return [[ID.seeds, 1]];
  for (let s = 0; s < 3; s++) {
    if (id === ID[`carrot_${s}`]) return [[ID.carrot, 1]];
    if (id === ID[`potato_${s}`]) return [[ID.potato, 1]];
  }
  if (registry[id]?.svKey?.startsWith('sapling_')) return [[id, 1]];
  if (id === 9 || id === 24 || id === 25) return out;
  out.push([id, 1]);
  return out;
}

export interface Recipe {
  cat: string;
  res: number;
  n: number;
  shaped: boolean;
  rows?: string[];
  map?: Record<string, string | number>;
  list?: Array<string | number>;
}

export const RECIPES: Recipe[] = [];
function sh(cat: string, res: string | number, n: number, rows: string[], map: Record<string, string | number>) {
  RECIPES.push({ cat, res: rid(res), n, rows, map, shaped: true });
}
function sl(cat: string, res: string | number, n: number, list: Array<string | number>) {
  RECIPES.push({ cat, res: rid(res), n, list, shaped: false });
}

['log_oak', 'log_birch', 'log_spruce', 'log_jungle', 'log_acacia'].forEach((l, i) => sl('Materiais', PLANKS[i], 4, [l]));
sh('Materiais', 'stick', 4, ['P', 'P'], { P: '#planks' });
sh('Materiais', 'torch', 4, ['C', 'S'], { C: '#coal', S: 'stick' });
sh('Materiais', 'bowl', 4, ['P P', ' P '], { P: '#planks' });
sh('Decoração', 'crafting_table', 1, ['PP', 'PP'], { P: '#planks' });
sh('Mecanismos', 'furnace', 1, ['CCC', 'C C', 'CCC'], { C: 'cobble' });
sh('Mecanismos', 'chest', 1, ['PPP', 'P P', 'PPP'], { P: '#planks' });
sh('Mecanismos', 'composter', 1, ['P P', 'P P', 'PPP'], { P: '#planks' });
sh('Ferramentas', 'bucket', 1, ['I I', ' I '], { I: 'iron_ingot' });
sh('Ferramentas', 'shears', 1, [' I', 'I '], { I: 'iron_ingot' });
sh('Decoração', 'bed', 1, ['WWW', 'PPP'], { W: '#wool', P: '#planks' });
sh('Decoração', 'bed', 1, ['WWW', 'PPP'], { W: 'wheat', P: '#planks' });
sh('Materiais', 'wool', 1, ['SS', 'SS'], { S: 'string' });

const TM: Record<string, string> = {
  wood: '#planks',
  stone: 'cobble',
  iron: 'iron_ingot',
  gold: 'gold_ingot',
  diamond: 'diamond',
  copper: 'copper_ingot',
};
for (const t of TIERS) {
  const M = TM[t[0]];
  const mp = { M, S: 'stick' };
  sh('Ferramentas', `${t[0]}_pickaxe`, 1, ['MMM', ' S ', ' S '], mp);
  sh('Ferramentas', `${t[0]}_axe`, 1, ['MM', 'MS', ' S'], mp);
  sh('Ferramentas', `${t[0]}_shovel`, 1, ['M', 'S', 'S'], mp);
  sh('Ferramentas', `${t[0]}_hoe`, 1, ['MM', ' S', ' S'], mp);
  sh('Combate', `${t[0]}_sword`, 1, ['M', 'M', 'S'], mp);
}
for (const [blk, it] of [[14, 'iron_ingot'], [92, 'gold_ingot'], [91, 'diamond'], [90, 'emerald'], [15, 'coal']] as const) {
  sh('Construção', blk, 1, ['III', 'III', 'III'], { I: it });
  sl('Materiais', it, 9, [blk]);
}
sh('Construção', 33, 1, ['SS', 'SS'], { S: 'sand' });
sh('Construção', 95, 4, ['SS', 'SS'], { S: 'stone' });
sh('Construção', 85, 1, ['CC', 'CC'], { C: 'clay' });
sh('Comida', 'bread', 1, ['WWW'], { W: 'wheat' });
sh('Comida', 'golden_carrot', 1, [' G ', 'GCG', ' G '], { G: 'gold_ingot', C: 'carrot' });
sh('Comida', 'golden_apple', 1, [' G ', 'GAG', ' G '], { G: 'gold_ingot', A: 'apple' });
sl('Comida', 'mushroom_stew', 1, ['bowl', 'mush_red', 'mush_brown']);
sh('Construção', 'hay_block', 1, ['WWW', 'WWW', 'WWW'], { W: 'wheat' });
sl('Materiais', 'wheat', 9, ['hay_block']);
sl('Comida', 'veg_soup', 1, ['bowl', 'carrot', 'potato']);
sl('Comida', 'seeds', 1, ['wheat']);

export const SMELT: Array<{ in: number | string; out: number }> = [
  [61, 'iron_ingot'],
  [62, 'gold_ingot'],
  [142, 'copper_ingot'],
  ['cobble', 2],
  [11, 9],
  ['#logs', 'charcoal'],
  ['potato', 'baked_potato'],
  [28, 85],
].map(([i, o]) => ({ in: typeof i === 'string' && i[0] === '#' ? i : rid(i), out: rid(o) }));

export const FUEL: Array<[string, number]> = [
  ['#coal', 80],
  ['#logs', 15],
  ['#planks', 7.5],
  ['stick', 5],
  ['lava_bucket', 1000],
  ['wool', 5],
  ['bowl', 5],
];

export function fuelTime(id: number, registry: Record<number, BlockDef>): number {
  for (const [k, t] of FUEL) {
    if (k[0] === '#') {
      if (inTag(k, id)) return t;
    } else if (rid(k) === id) {
      return t;
    }
  }
  const r = registry[id];
  if (r?.toolType && r.name?.includes('Madeira')) return 10;
  return 0;
}

export function smeltOf(id: number): number {
  for (const s of SMELT) {
    if (typeof s.in === 'string' ? inTag(s.in, id) : s.in === id) return s.out;
  }
  return 0;
}

export function maxStack(id: number, registry: Record<number, BlockDef>): number {
  const r = registry[id];
  if (!r) return 64;
  if (r.toolType || id === ID.water_bucket || id === ID.lava_bucket) return 1;
  if (id === ID.bucket || id === ID.veg_soup) return 16;
  return 64;
}

export function matchSpec(spec: string | number, id: number): boolean {
  if (typeof spec === 'string' && spec[0] === '#') return inTag(spec, id);
  return rid(spec) === id;
}

export function needsOf(rec: Recipe): Array<{ spec: string | number; n: number }> {
  const m: Record<string, { spec: string | number; n: number }> = {};
  if (rec.shaped && rec.rows && rec.map) {
    for (const row of rec.rows) {
      for (const ch of row) {
        if (ch !== ' ') {
          const sp: string | number = rec.map[ch];
          const key = String(sp);
          if (!m[key]) m[key] = { spec: sp, n: 0 };
          m[key].n++;
        }
      }
    }
  } else if (rec.list) {
    for (const k of rec.list) {
      const key = String(k);
      if (!m[key]) m[key] = { spec: k, n: 0 };
      m[key].n++;
    }
  }
  return Object.values(m);
}

export function recipeGridSize(rec: Recipe): number {
  if (rec.shaped && rec.rows) {
    return Math.max(rec.rows.length, Math.max(...rec.rows.map((r) => r.length))) > 2 ? 3 : 2;
  }
  return (rec.list?.length || 0) > 4 ? 3 : 2;
}

export function addToInvArray(
  arr: Array<InvStack | null>,
  id: number,
  n: number,
  d: number,
  registry: Record<number, BlockDef>,
): number {
  const mxs = maxStack(id, registry);
  let left = n;
  if (mxs > 1 && !d) {
    for (let i = 0; i < arr.length && left > 0; i++) {
      const s = arr[i];
      if (s && s.id === id && s.n < mxs && !s.d) {
        const take = Math.min(left, mxs - s.n);
        s.n += take;
        left -= take;
      }
    }
  }
  for (let i = 0; i < arr.length && left > 0; i++) {
    if (!arr[i]) {
      const take = Math.min(left, mxs);
      arr[i] = { id, n: take, d: d || 0 };
      left -= take;
    }
  }
  return left;
}

export function countSpec(arr: Array<InvStack | null>, spec: string | number): number {
  let c = 0;
  for (const s of arr) if (s && matchSpec(spec, s.id)) c += s.n;
  return c;
}

export function takeSpec(arr: Array<InvStack | null>, spec: string | number, count: number): boolean {
  if (countSpec(arr, spec) < count) return false;
  let left = count;
  for (let i = arr.length - 1; i >= 0 && left > 0; i--) {
    const s = arr[i];
    if (s && matchSpec(spec, s.id)) {
      const take = Math.min(left, s.n);
      s.n -= take;
      left -= take;
      if (s.n <= 0) arr[i] = null;
    }
  }
  return true;
}

export function canCraftInv(rec: Recipe, arr: Array<InvStack | null>): boolean {
  for (const nd of needsOf(rec)) {
    if (countSpec(arr, nd.spec) < nd.n) return false;
  }
  return true;
}

export function craftFromInv(
  rec: Recipe,
  arr: Array<InvStack | null>,
  registry: Record<number, BlockDef>,
): boolean {
  if (!canCraftInv(rec, arr)) return false;
  const clone = arr.map((s) => (s ? { ...s } : null));
  for (const nd of needsOf(rec)) takeSpec(clone, nd.spec, nd.n);
  if (addToInvArray(clone, rec.res, rec.n, 0, registry) > 0) return false;
  for (let i = 0; i < arr.length; i++) arr[i] = clone[i];
  return true;
}

export function matchCraftingGrid(grid: Array<InvStack | null>, gw: number): Recipe | null {
  let r0 = 99, r1 = -1, c0 = 99, c1 = -1;
  const items: InvStack[] = [];
  for (let r = 0; r < gw; r++) {
    for (let c = 0; c < gw; c++) {
      const st = grid[r * gw + c];
      if (st) {
        items.push(st);
        if (r < r0) r0 = r;
        if (r > r1) r1 = r;
        if (c < c0) c0 = c;
        if (c > c1) c1 = c;
      }
    }
  }
  if (!items.length) return null;
  const h = r1 - r0 + 1;
  const w = c1 - c0 + 1;

  for (const rec of RECIPES) {
    if (rec.shaped && rec.rows && rec.map) {
      const rh = rec.rows.length;
      const rw = Math.max(...rec.rows.map((s) => s.length));
      if (rh !== h || rw !== w) continue;
      for (const mir of [false, true]) {
        let ok = true;
        for (let r = 0; r < h && ok; r++) {
          for (let c = 0; c < w; c++) {
            const ch = (rec.rows[r] || '')[mir ? rw - 1 - c : c] || ' ';
            const st = grid[(r0 + r) * gw + c0 + c];
            if (ch === ' ') {
              if (st) { ok = false; break; }
            } else if (!st || !matchSpec(rec.map[ch], st.id)) {
              ok = false;
              break;
            }
          }
        }
        if (ok) return rec;
      }
    } else if (rec.list) {
      if (items.length !== rec.list.length) continue;
      const used = new Array(items.length).fill(false);
      let ok = true;
      for (const sp of rec.list) {
        let f = -1;
        for (let i = 0; i < items.length; i++) {
          if (!used[i] && matchSpec(sp, items[i].id)) {
            f = i;
            break;
          }
        }
        if (f < 0) { ok = false; break; }
        used[f] = true;
      }
      if (ok) return rec;
    }
  }
  return null;
}

export function tickFurnace(f: FurnaceData, dt: number, registry: Record<number, BlockDef>): boolean {
  const out = f.i ? smeltOf(f.i.id) : 0;
  const canOut = Boolean(out && (!f.o || (f.o.id === out && f.o.n < maxStack(out, registry))));
  let changed = false;
  if (f.b > 0) f.b = Math.max(0, f.b - dt);
  if (f.b <= 0 && canOut && f.f) {
    const t = fuelTime(f.f.id, registry);
    if (t > 0) {
      f.b = f.bm = t;
      const fid = f.f.id;
      f.f.n--;
      if (fid === ID.lava_bucket) f.f = { id: ID.bucket, n: 1, d: 0 };
      else if (f.f.n <= 0) f.f = null;
      changed = true;
    }
  }
  if (f.b > 0 && canOut && f.i) {
    f.c += dt;
    if (f.c >= 10) {
      f.c = 0;
      f.i.n--;
      if (f.i.n <= 0) f.i = null;
      if (f.o) f.o.n++;
      else f.o = { id: out, n: 1, d: 0 };
      changed = true;
    }
  } else if (f.c > 0) {
    f.c = Math.max(0, f.c - dt * 2);
  }
  return changed;
}

export function newSurvivalState(mode: GameMode = 'creative'): SurvivalState {
  return {
    v: 1,
    mode,
    hp: 20,
    food: 20,
    sat: 5,
    exh: 0,
    inv: new Array<InvStack | null>(32).fill(null),
    off: null,
    spawn: null,
    bed: null,
    chests: {},
    pairs: {},
    furn: {},
    comp: {},
    grow: {},
    fl: {},
    t: 0,
    rules: { keep: true, fluids: true, growth: 1, hunger: true, dmg: true },
    cHot: null,
    islands: [],
  };
}

const SKY_ISLANDS: ReadonlyArray<[string, string, number, number, number, number]> = [
  ['Ilha Inicial', 'grass', 0, 60, 0, 7],
  ['Ilha da Floresta', 'forest', 34, 63, 8, 8],
  ['Ilha do Deserto', 'desert', -36, 58, 12, 8],
  ['Ilha da Neve', 'snow', 10, 67, -38, 8],
  ['Ilha da Mina', 'mine', -14, 53, 36, 9],
  ['Ilha da Fazenda', 'farm', 40, 57, -26, 7],
  ['Ilha Vulcânica', 'volcano', -42, 50, -30, 8],
  ['Ilha da Selva', 'jungle', 58, 65, 30, 8],
  ['Ilha dos Cristais', 'crystal', 2, 80, -64, 6],
  ['Ilha das Ruínas', 'ruins', -64, 62, 0, 7],
  ['Ilha de Areia e Argila', 'clay', -24, 46, -52, 7],
  ['Ilha dos Cogumelos', 'mushroom', 26, 71, 56, 7],
  ['Ilha do Lago', 'pond', -2, 47, 64, 7],
];

const SKY_STEPS: ReadonlyArray<[number, number, number]> = [
  [17, 61, 3], [-18, 59, 5], [22, 60, -14], [-6, 62, -20], [48, 60, -4],
  [-50, 61, -14], [-30, 56, -24], [36, 63, -52], [-8, 52, 50], [18, 56, -60],
];

const SKY_LOOT: Record<string, Array<[number, number]>> = {
  grass: [[ID.water_bucket, 1], [ID.lava_bucket, 1], [ID.sapling_oak, 2], [ID.seeds, 6], [ID.carrot, 2], [ID.potato, 2], [ID.bone_meal, 4], [ID.bread, 3]],
  forest: [[ID.sapling_birch, 2], [ID.sapling_spruce, 2], [ID.apple, 3], [ID.stick, 6]],
  desert: [[ID.sapling_acacia, 2], [ID.bread, 4], [ID.bucket, 1]],
  snow: [[ID.carrot, 4], [ID.potato, 4], [ID.coal, 4]],
  farm: [[ID.wood_hoe, 1], [ID.seeds, 8], [ID.bone_meal, 6]],
  volcano: [[ID.gold_ingot, 4], [ID.iron_ingot, 2]],
  jungle: [[ID.sapling_jungle, 2], [ID.string, 6], [ID.apple, 2]],
  crystal: [[ID.diamond, 2], [ID.emerald, 2], [ID.iron_pickaxe, 1]],
  ruins: [[ID.iron_ingot, 6], [ID.bucket, 2], [ID.gold_ingot, 3], [ID.apple, 4], [ID.bone_meal, 8], [ID.shears, 1], [ID.diamond, 1]],
  clay: [[ID.bucket, 1], [ID.string, 4]],
  mushroom: [[ID.veg_soup, 2], [ID.bowl, 3]],
  pond: [[ID.seeds, 4], [ID.bone_meal, 3]],
};

function skyHash(a: number, b: number, s: number): number {
  let h = (a * 374761393 + b * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function treeCells(
  type: 'oak' | 'birch' | 'spruce' | 'jungle' | 'acacia',
  x: number,
  y: number,
  z: number,
  rnd: () => number = Math.random,
): Array<[number, number, number, number, number]> {
  const lg = { oak: 40, birch: 41, spruce: 42, jungle: 43, acacia: 44 }[type];
  const lf = lg + 10;
  const out: Array<[number, number, number, number, number]> = [];
  const L = (dx: number, dy: number, dz: number) => out.push([x + dx, y + dy, z + dz, lf, 1]);
  const T = (dx: number, dy: number, dz: number) => out.push([x + dx, y + dy, z + dz, lg, 0]);

  if (type === 'oak' || type === 'birch') {
    const h = (type === 'oak' ? 4 : 5) + ((rnd() * 3) | 0);
    for (let i = 0; i < h; i++) T(0, i, 0);
    for (let dy = h - 3; dy <= h; dy++) {
      const r = dy >= h - 1 ? 1 : 2;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dx === 0 && dz === 0 && dy < h) continue;
          if (Math.abs(dx) === r && Math.abs(dz) === r && (dy >= h - 1 || rnd() < 0.5)) continue;
          L(dx, dy, dz);
        }
      }
    }
  } else if (type === 'spruce') {
    const h = 6 + ((rnd() * 4) | 0);
    for (let i = 0; i < h; i++) T(0, i, 0);
    for (let dy = h; dy >= 2; dy--) {
      const rr = (h - dy) % 3 === 0 ? Math.min(3, ((h - dy) / 3) + 1) : Math.min(3, Math.floor((h - dy) / 2) + 1);
      for (let dx = -rr; dx <= rr; dx++) {
        for (let dz = -rr; dz <= rr; dz++) {
          if (dx === 0 && dz === 0 && dy < h) continue;
          if (Math.abs(dx) + Math.abs(dz) > rr + 1) continue;
          L(dx, dy, dz);
        }
      }
    }
    L(0, h + 1, 0);
  } else if (type === 'jungle') {
    const h = 8 + ((rnd() * 5) | 0);
    for (let i = 0; i < h; i++) T(0, i, 0);
    for (let dy = h - 2; dy <= h + 1; dy++) {
      const r = dy >= h ? 2 : 3;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dx === 0 && dz === 0 && dy < h) continue;
          if (dx * dx + dz * dz > r * r + 1) continue;
          L(dx, dy, dz);
        }
      }
    }
  } else {
    for (let i = 0; i < 4; i++) T(0, i, 0);
    T(1, 4, 0);
    T(2, 5, 0);
    for (let dx = -1; dx <= 4; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && (dx <= -1 || dx >= 4)) continue;
        L(dx, 6, dz);
      }
    }
    for (let dx = 0; dx <= 3; dx++) for (let dz = -1; dz <= 1; dz++) L(dx, 5, dz);
  }
  return out;
}

export function generateSkyblockWorld(
  seed: number,
  state: SurvivalState,
  registry: Record<number, BlockDef>,
  setBlock: (x: number, y: number, z: number, id: number) => void,
): void {
  state.islands = [];
  for (const isl of SKY_ISLANDS) {
    const [name, type, cx, cy, cz, r] = isl;
    const top = new Set<string>();
    for (let dx = -r - 2; dx <= r + 2; dx++) {
      for (let dz = -r - 2; dz <= r + 2; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rr = r * (0.82 + 0.3 * skyHash(Math.floor((ang + 3.15) * 3), cx * 7 + cz, seed));
        if (d > rr) continue;
        const depth = Math.max(1, Math.round((1 - (d / rr) * (d / rr)) * r * 0.85) + 1);
        for (let k = 0; k < depth; k++) {
          let id = 2;
          if (type === 'desert') id = k < 3 ? 11 : 33;
          else if (type === 'snow') id = k === 0 ? 24 : k < 3 ? 3 : 2;
          else if (type === 'mine' || type === 'crystal' || type === 'volcano') id = type === 'volcano' && k === 0 ? 88 : 2;
          else if (type === 'clay') id = k === 0 ? (skyHash(dx, dz, seed) < 0.5 ? 28 : 11) : k < 3 ? (skyHash(dx, dz + 9, seed) < 0.5 ? 28 : 29) : 2;
          else if (type === 'ruins') id = k === 0 ? 95 : k < 3 ? 27 : 2;
          else if (type === 'mushroom') id = k === 0 ? 35 : k < 3 ? 3 : 2;
          else id = k === 0 ? 4 : k < 4 ? 3 : 2;
          setBlock(cx + dx, cy - k, cz + dz, id);
          if (k === 0) top.add(`${dx},${dz}`);
        }
      }
    }
    const placeTree = (dx: number, dz: number, t: 'oak' | 'birch' | 'spruce' | 'jungle', s: number) => {
      if (!top.has(`${dx},${dz}`)) return;
      let q = s;
      const rnd = () => {
        q = (q * 16807) % 2147483647;
        return q / 2147483647;
      };
      for (const c of treeCells(t, cx + dx, cy + 1, cz + dz, rnd)) setBlock(c[0], c[1], c[2], c[3]);
    };
    const fillChest = (dx: number, dz: number, items: Array<[number, number]>) => {
      if (!top.has(`${dx},${dz}`)) return;
      setBlock(cx + dx, cy + 1, cz + dz, ID.chest);
      const slots = new Array<InvStack | null>(27).fill(null);
      for (const [id, n] of items) addToInvArray(slots, id, n, 0, registry);
      state.chests[`${cx + dx},${cy + 1},${cz + dz}`] = { slots };
    };

    if (type === 'grass') {
      placeTree(-2, 2, 'oak', 11);
      fillChest(3, 0, SKY_LOOT.grass);
    } else if (type === 'forest') {
      placeTree(-3, -2, 'oak', 21);
      placeTree(3, -3, 'birch', 22);
      fillChest(0, 0, SKY_LOOT.forest);
    } else if (type === 'desert') {
      setBlock(cx - 3, cy + 1, cz, 30);
      setBlock(cx - 3, cy + 2, cz, 30);
      fillChest(0, 0, SKY_LOOT.desert);
    } else if (type === 'snow') {
      placeTree(-3, 0, 'spruce', 31);
      fillChest(0, -1, SKY_LOOT.snow);
    } else if (type === 'mine') {
      for (let i = 0; i < 14; i++) {
        const a = ((skyHash(i, cx, seed + 3) * 10) | 0) - 5;
        const b = ((skyHash(i + 77, cz, seed + 3) * 10) | 0) - 5;
        const t = skyHash(i + 3, cx + cz, seed + 3);
        if (top.has(`${a},${b}`)) setBlock(cx + a, cy, cz + b, t < 0.45 ? 60 : t < 0.75 ? 61 : t < 0.92 ? 142 : 62);
      }
    } else if (type === 'farm') {
      for (let a = -2; a <= 2; a++) {
        for (let b = -2; b <= 2; b++) {
          if (!top.has(`${a},${b}`)) continue;
          if (a === 0 && b === 0) {
            setBlock(cx, cy, cz, 10);
            continue;
          }
          setBlock(cx + a, cy, cz + b, ID.farmland_moist);
          setBlock(cx + a, cy + 1, cz + b, ID.wheat_5);
        }
      }
      fillChest(4, 0, SKY_LOOT.farm);
    } else if (type === 'volcano') {
      for (let a = -2; a <= 2; a++) {
        for (let b = -2; b <= 2; b++) {
          if (top.has(`${a},${b}`) && Math.hypot(a, b) <= 2.4) setBlock(cx + a, cy, cz + b, 12);
        }
      }
      fillChest(-5, 0, SKY_LOOT.volcano);
    } else if (type === 'jungle') {
      placeTree(-3, -2, 'jungle', 41);
      fillChest(4, 1, SKY_LOOT.jungle);
    } else if (type === 'crystal') {
      for (let i = 0; i < 5; i++) setBlock(cx - 2 + i, cy + 1, cz, 150 + (i % 4));
      fillChest(0, 0, SKY_LOOT.crystal);
    } else if (type === 'ruins') {
      fillChest(-2, -2, SKY_LOOT.ruins);
    } else if (type === 'clay') {
      fillChest(1, 1, SKY_LOOT.clay);
    } else if (type === 'mushroom') {
      setBlock(cx + 2, cy + 1, cz + 2, 65);
      setBlock(cx - 2, cy + 1, cz - 2, 66);
      fillChest(0, 0, SKY_LOOT.mushroom);
    } else if (type === 'pond') {
      for (let a = -2; a <= 2; a++) {
        for (let b = -2; b <= 2; b++) {
          if (top.has(`${a},${b}`) && Math.hypot(a, b) <= 2.4) setBlock(cx + a, cy, cz + b, 10);
        }
      }
      placeTree(4, -3, 'oak', 51);
      fillChest(4, 3, SKY_LOOT.pond);
    }
    state.islands.push({ n: name, t: type, x: cx, y: cy + 1, z: cz });
  }

  SKY_STEPS.forEach(([cx, cy, cz], i) => {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        setBlock(cx + dx, cy, cz + dz, 4);
        setBlock(cx + dx, cy - 1, cz + dz, 3);
      }
    }
    setBlock(cx, cy + 1, cz, i % 2 ? 31 : ID.sapling_oak);
  });

  state.spawn = { x: 0, y: 61 * BLOCK_SIZE + 0.5, z: 0 };
}
