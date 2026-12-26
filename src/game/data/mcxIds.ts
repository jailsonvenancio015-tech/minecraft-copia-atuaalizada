/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Pure TypeScript constants extracted from world_block_v63 MCX pack
 * so WorldGen V2 works identically in browser (Vite) and Node (node:test).
 */

export const MCX_IDS: Record<string, number> = {
  deepslate: 691,
  tuff: 712,
  granite: 331,
  diorite: 330,
  andesite: 315,
  calcite: 688,
  dripstone_block: 694,
  amethyst_block: 519,
  gravel: 696,
  magma: 724,
  smooth_basalt: 748,
  blackstone: 714,
  netherrack: 732,
  soul_sand: 754,
  soul_soil: 755,
  crimson_nylium: 718,
  warped_nylium: 759,
  mud: 700,
  sandstone: 311,
  copper_ore: 524,
  emerald_ore: 537,
  nether_gold_ore: 546,
  nether_quartz_ore: 547,
  ancient_debris: 520,
  terracotta: 657,
  orange_terracotta: 633,
  yellow_terracotta: 670,
  red_terracotta: 654,
  white_terracotta: 663,
  brown_terracotta: 577,
  light_gray_terracotta: 612,
};

export const MCX_DEEP: Record<number, number> = {
  60: 526,  // coal -> deepslate_coal_ore
  61: 531,  // iron -> deepslate_iron_ore
  62: 530,  // gold -> deepslate_gold_ore
  63: 528,  // diamond -> deepslate_diamond_ore
  64: 529,  // emerald -> deepslate_emerald_ore
  140: 533, // redstone -> deepslate_redstone_ore
  141: 532, // lapis -> deepslate_lapis_ore
  142: 527, // copper -> deepslate_copper_ore
  524: 527, // mcx copper -> deepslate_copper_ore
  537: 529, // mcx emerald -> deepslate_emerald_ore
};

export const MCX_BANDS: string[] = [
  'terracotta',
  'orange_terracotta',
  'terracotta',
  'yellow_terracotta',
  'terracotta',
  'red_terracotta',
  'white_terracotta',
  'terracotta',
  'brown_terracotta',
  'light_gray_terracotta',
  'orange_terracotta',
];

export const MCX_CATS: string[] = [
  'Base',
  'Pedras',
  'Árvores',
  'Madeira',
  'Plantas',
  'Cultivos',
  'Minérios',
  'Coloridos',
  'Cristais',
  'Subterrâneo',
  'Nether',
  'End',
  'Redstone',
  'Utilidades',
  'Decoração',
  'Estruturas',
];

export function mcxStrata(y: number, fallback = 2): number {
  const idx = Math.abs(Math.floor(y) + (Math.floor(y) >> 2)) % MCX_BANDS.length;
  return MCX_IDS[MCX_BANDS[idx]] || fallback;
}
