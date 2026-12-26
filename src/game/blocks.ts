/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BlockDef, BlockShape } from '../types/game.ts';

export const BLOCK_SIZE = 2;
export const CHUNK_SIZE = 16;
export const WORLD_MAX_Y = 100;
export const SCAN_MAX_Y = WORLD_MAX_Y;

export interface ShapeMeta {
  n: string;
  c: number;
  rot?: number;
  half?: number;
  conn?: number;
  door?: number;
  ds?: number;
  tog?: number;
  t?: number;
  lamp?: number;
}

export const SH: Record<string, ShapeMeta> = {
  stairs: { n: '🪜 Escada', c: 1, rot: 1, half: 1 },
  pillar: { n: '🏛️ Poste', c: 1 },
  round: { n: '⚪ Coluna redonda', c: 1 },
  sphere: { n: '🔮 Esfera', c: 1 },
  dome: { n: '🌓 Cúpula', c: 0.5 },
  pyramid: { n: '🔺 Pirâmide', c: 0.5 },
  wall: { n: '▮ Parede fina', c: 1, rot: 1 },
  carpet: { n: '🟫 Tapete', c: 0.1 },
  quarter: { n: '◾ Quarto de bloco', c: 1, rot: 1, half: 1 },
  fence: { n: '🚧 Cerca', c: 1, conn: 1 },
  cwall: { n: '🧱 Muro conectável', c: 1, conn: 1 },
  pane: { n: '🪟 Vidraça fina', c: 1, conn: 1 },
  door: { n: '🚪 Porta clássica', c: 1, rot: 1, half: 1, door: 1, ds: 0 },
  door1: { n: '🪞 Porta com janela', c: 1, rot: 1, half: 1, door: 1, ds: 1 },
  door2: { n: '⛓️ Porta de grade', c: 1, rot: 1, half: 1, door: 1, ds: 2 },
  door3: { n: '🏯 Porta japonesa', c: 1, rot: 1, half: 1, door: 1, ds: 3 },
  beam: { n: '🪵 Viga horizontal', c: 1, rot: 1, half: 1 },
  vslab: { n: '📐 Laje vertical', c: 1, rot: 1, half: 1 },
  pole: { n: '📏 Poste fino', c: 1, half: 1 },
  lantern: { n: '🏮 Lanterna', c: 1, half: 1 },
  rail: { n: '🛤️ Corrimão', c: 1, conn: 1 },
  trap: { n: '🔳 Alçapão', c: 1, rot: 1, half: 1, tog: 1, t: 1 },
  gate: { n: '🚧 Portão de cerca', c: 1, rot: 1, half: 1, tog: 1 },
  shutter: { n: '🪟 Persiana', c: 1, rot: 1, half: 1, tog: 1 },
  chest: { n: '🧰 Baú (abre a tampa)', c: 1, rot: 1, half: 1, tog: 1 },
  pipe: { n: '🔧 Cano 3D', c: 1, conn: 1 },
  bars: { n: '⛓️ Grade de ferro', c: 1, conn: 1 },
  lowwall: { n: '🧱 Muro baixo', c: 1, conn: 1 },
  table: { n: '🍽️ Mesa', c: 1, half: 1 },
  bench: { n: '🪑 Banco', c: 1, rot: 1, half: 1 },
  lamp: { n: '💡 Lâmpada (liga/desliga)', c: 1, half: 1, tog: 1, lamp: 1 },
  barrier: { n: '🚥 Cancela', c: 1, rot: 1, half: 1, tog: 1 },
  lever: { n: '🕹️ Alavanca', c: 1, rot: 1, half: 1, tog: 1 },
  sliding: { n: '🪟 Porta de correr', c: 1, rot: 1, half: 1, tog: 1 },
  ladder: { n: '🪜 Escada de mão', c: 1, rot: 1, half: 1 },
};

export const DIR4: ReadonlyArray<[number, number]> = [[0, -1], [-1, 0], [0, 1], [1, 0]];

export const PLANT_KINDS: Record<'grass' | 'flower' | 'mush', number[]> = {
  grass: [70, 125, 127, 128, 133],
  flower: [31, 32, 71, 72, 73, 74, 120, 121, 122, 123, 124, 126, 131, 132],
  mush: [65, 66, 129, 130],
};

export const DEFAULT_REGISTRY: Record<number, BlockDef> = {
  1: { id: 1, name: 'Bedrock', color: 0x1a1a1a, soundType: 'stone', transparent: false, category: 'Base' },
  2: { id: 2, name: 'Pedra', color: 0x737373, soundType: 'stone', transparent: false, category: 'Base' },
  3: { id: 3, name: 'Terra', color: 0x5c3d21, soundType: 'sand', transparent: false, category: 'Base' },
  4: { id: 4, name: 'Grama', color: 0x488e35, soundType: 'grass', transparent: false, category: 'Base' },
  5: { id: 5, name: 'Tábua', color: 0x9c6b3e, soundType: 'wood', transparent: false, category: 'Base' },
  9: { id: 9, name: 'Vidro', color: 0xe0ffff, soundType: 'glass', transparent: true, opacity: 0.4, category: 'Base' },
  10: { id: 10, name: 'Água', color: 0x2563eb, soundType: 'water', transparent: true, opacity: 0.65, category: 'Líquidos' },
  11: { id: 11, name: 'Areia', color: 0xe5e5cb, soundType: 'sand', transparent: false, category: 'Base' },
  12: { id: 12, name: 'Lava', color: 0xff4500, soundType: 'water', transparent: true, opacity: 0.9, category: 'Líquidos', emitLight: true, lightColor: '#ff6600', lightIntensity: 2.0, lightRange: 10, emissive: 0xff5500 },
  13: { id: 13, name: 'Grama Selvagem', color: 0x2d5a1e, soundType: 'grass', transparent: false, category: 'Base' },
  14: { id: 14, name: 'Bloco Ferro', color: 0xc8c8c8, soundType: 'metal', transparent: false, category: 'Base' },
  15: { id: 15, name: 'Bloco Carvão', color: 0x1e1e1e, soundType: 'stone', transparent: false, category: 'Base' },
  16: { id: 16, name: 'Bloco Redstone', color: 0xa51c1c, soundType: 'stone', transparent: false, category: 'Base' },
  17: { id: 17, name: 'Bloco Lápis', color: 0x1e40af, soundType: 'stone', transparent: false, category: 'Base' },
  18: { id: 18, name: 'Bloco Quartzo', color: 0xf0ede4, soundType: 'stone', transparent: false, category: 'Base' },
  19: { id: 19, name: 'Concreto Cinza', color: 0x707070, soundType: 'stone', transparent: false, category: 'Base' },
  20: { id: 20, name: 'Concreto Verde', color: 0x3a6b2a, soundType: 'stone', transparent: false, category: 'Base' },
  21: { id: 21, name: 'Concreto Azul', color: 0x1e3a8a, soundType: 'stone', transparent: false, category: 'Base' },
  22: { id: 22, name: 'Concreto Vermelho', color: 0x991b1b, soundType: 'stone', transparent: false, category: 'Base' },
  23: { id: 23, name: 'Areia Vermelha', color: 0xc47c48, soundType: 'sand', transparent: false, category: 'Base' },
  24: { id: 24, name: 'Neve', color: 0xf0f4f8, soundType: 'sand', transparent: false, category: 'Base' },
  25: { id: 25, name: 'Gelo', color: 0xa8d8e8, soundType: 'glass', transparent: true, opacity: 0.55, category: 'Base' },
  26: { id: 26, name: 'Grama Seca', color: 0xb8a55c, soundType: 'grass', transparent: false, category: 'Base' },
  27: { id: 27, name: 'Pedra Musgosa', color: 0x4a6b3a, soundType: 'stone', transparent: false, category: 'Base' },
  28: { id: 28, name: 'Argila', color: 0x8a8a9a, soundType: 'sand', transparent: false, category: 'Base' },
  29: { id: 29, name: 'Cascalho', color: 0x7a7a7a, soundType: 'sand', transparent: false, category: 'Base' },
  33: { id: 33, name: 'Arenito', color: 0xd9c68f, soundType: 'stone', transparent: false, category: 'Base' },
  34: { id: 34, name: 'Terra Infértil', color: 0x6a4426, soundType: 'sand', transparent: false, category: 'Base' },
  35: { id: 35, name: 'Podzol', color: 0x5a3a1a, soundType: 'sand', transparent: false, category: 'Base' },
  76: { id: 76, name: 'Neve Compacta', color: 0xf8fafc, soundType: 'sand', transparent: false, category: 'Base' },
  77: { id: 77, name: 'Pedra Nether', color: 0x6a1a1a, soundType: 'stone', transparent: false, category: 'Base' },
  78: { id: 78, name: 'Obsidiana', color: 0x1a0a2a, soundType: 'stone', transparent: false, category: 'Base' },
  85: { id: 85, name: 'Tijolo', color: 0xa8553a, soundType: 'stone', transparent: false, category: 'Base' },
  86: { id: 86, name: 'Lâmpada Glow', color: 0xfef08a, soundType: 'glass', transparent: false, category: 'Base', emitLight: true, lightColor: '#fef08a', lightIntensity: 2.0, lightRange: 16, emissive: 0xfef08a },
  87: { id: 87, name: 'Esmeralda Líquida', color: 0x10b981, soundType: 'water', transparent: true, opacity: 0.7, category: 'Líquidos', emitLight: true, lightColor: '#10b981', lightIntensity: 1.2, lightRange: 8, emissive: 0x10b981 },
  88: { id: 88, name: 'Basalto', color: 0x3a3535, soundType: 'stone', transparent: false, category: 'Base' },
  89: { id: 89, name: 'Pedra do End', color: 0xe0e0a0, soundType: 'stone', transparent: false, category: 'Base' },
  90: { id: 90, name: 'Bloco Esmeralda', color: 0x10b981, soundType: 'stone', transparent: false, category: 'Base' },
  91: { id: 91, name: 'Bloco Diamante', color: 0x38bdf8, soundType: 'stone', transparent: false, category: 'Base' },
  92: { id: 92, name: 'Bloco Ouro', color: 0xfacc15, soundType: 'stone', transparent: false, category: 'Base' },
  93: { id: 93, name: 'Terra Batida', color: 0x6b4a28, soundType: 'sand', transparent: false, category: 'Base' },
  94: { id: 94, name: 'Grama Batida', color: 0x3a6b28, soundType: 'grass', transparent: false, category: 'Base' },
  95: { id: 95, name: 'Pedra Lisa', color: 0x8a8a8a, soundType: 'stone', transparent: false, category: 'Base' },
  96: { id: 96, name: 'Pedra Cinza', color: 0x5a5a5a, soundType: 'stone', transparent: false, category: 'Base' },
  97: { id: 97, name: 'Pedra Profunda', color: 0x2a2a2a, soundType: 'stone', transparent: false, category: 'Base' },
  98: { id: 98, name: 'Pedra End', color: 0xd0d0a0, soundType: 'stone', transparent: false, category: 'Base' },
  99: { id: 99, name: 'Esmeralda Refinada', color: 0x059669, soundType: 'stone', transparent: false, category: 'Base' },
  40: { id: 40, name: 'Tronco Carvalho', color: 0x6b4423, soundType: 'wood', transparent: false, category: 'Árvores' },
  41: { id: 41, name: 'Tronco Bétula', color: 0xd9d2c4, soundType: 'wood', transparent: false, category: 'Árvores' },
  42: { id: 42, name: 'Tronco Pinheiro', color: 0x4a3520, soundType: 'wood', transparent: false, category: 'Árvores' },
  43: { id: 43, name: 'Tronco Selva', color: 0x3f2a17, soundType: 'wood', transparent: false, category: 'Árvores' },
  44: { id: 44, name: 'Tronco Acácia', color: 0x8b5a2b, soundType: 'wood', transparent: false, category: 'Árvores' },
  45: { id: 45, name: 'Tronco Cerejeira', color: 0x5c2b2b, soundType: 'wood', transparent: false, category: 'Árvores' },
  46: { id: 46, name: 'Tronco Baobá', color: 0x7a5a3a, soundType: 'wood', transparent: false, category: 'Árvores' },
  47: { id: 47, name: 'Tronco Gigante', color: 0x3a2317, soundType: 'wood', transparent: false, category: 'Árvores' },
  48: { id: 48, name: 'Tronco Morto', color: 0x4a4a4a, soundType: 'wood', transparent: false, category: 'Árvores' },
  49: { id: 49, name: 'Tronco Palmeira', color: 0x8a6b3d, soundType: 'wood', transparent: false, category: 'Árvores' },
  100: { id: 100, name: 'Tronco Bambu', color: 0xa8c76a, soundType: 'wood', transparent: false, category: 'Árvores' },
  101: { id: 101, name: 'Tronco Cogumelo', color: 0x9a3a3a, soundType: 'wood', transparent: false, category: 'Árvores' },
  102: { id: 102, name: 'Tronco Vermelho', color: 0x8b2525, soundType: 'wood', transparent: false, category: 'Árvores' },
  103: { id: 103, name: 'Tronco Cristal', color: 0x7dd3fc, soundType: 'crystal', transparent: true, opacity: 0.85, category: 'Cristais' },
  104: { id: 104, name: 'Tronco Petrificado', color: 0x6b6b5a, soundType: 'stone', transparent: false, category: 'Árvores' },
  105: { id: 105, name: 'Tronco Outonal', color: 0x8b4513, soundType: 'wood', transparent: false, category: 'Árvores' },
  50: { id: 50, name: 'Folhas Carvalho', color: 0x3a7d2c, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  51: { id: 51, name: 'Folhas Bétula', color: 0x7bc45c, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  52: { id: 52, name: 'Folhas Pinheiro', color: 0x1e4d2b, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  53: { id: 53, name: 'Folhas Selva', color: 0x2d6b1f, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  54: { id: 54, name: 'Folhas Acácia', color: 0x5fa532, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  55: { id: 55, name: 'Folhas Cerejeira', color: 0xf5b7d0, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  56: { id: 56, name: 'Folhas Baobá', color: 0x6a8a3a, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  57: { id: 57, name: 'Folhas Gigante', color: 0x255a1c, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  58: { id: 58, name: 'Folhas Palmeira', color: 0x4a9e3a, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  110: { id: 110, name: 'Folhas Bambu', color: 0x8fd14f, soundType: 'grass', transparent: true, opacity: 0.88, category: 'Árvores' },
  111: { id: 111, name: 'Folhas Cogumelo', color: 0xc85a5a, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  112: { id: 112, name: 'Folhas Vermelha', color: 0xdc2626, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  113: { id: 113, name: 'Folhas Cristal', color: 0xbfe9ff, soundType: 'crystal', transparent: true, opacity: 0.75, category: 'Cristais' },
  114: { id: 114, name: 'Folhas Outonal', color: 0xd97706, soundType: 'grass', transparent: true, opacity: 0.92, category: 'Árvores' },
  115: { id: 115, name: 'Folhas Petrificada', color: 0x8a8a7a, soundType: 'stone', transparent: true, opacity: 0.95, category: 'Árvores' },
  30: { id: 30, name: 'Cacto', color: 0x2d7a3e, soundType: 'grass', transparent: false, category: 'Decoração' },
  31: { id: 31, name: 'Flor Vermelha', color: 0xdc2626, soundType: 'grass', transparent: false, category: 'Decoração' },
  32: { id: 32, name: 'Flor Amarela', color: 0xfacc15, soundType: 'grass', transparent: false, category: 'Decoração' },
  65: { id: 65, name: 'Cogumelo Vermelho', color: 0xd63a3a, soundType: 'grass', transparent: false, category: 'Decoração' },
  66: { id: 66, name: 'Cogumelo Marrom', color: 0x8a5a3a, soundType: 'grass', transparent: false, category: 'Decoração' },
  67: { id: 67, name: 'Vitória-Régia', color: 0x4a9e3a, soundType: 'grass', transparent: false, category: 'Decoração' },
  68: { id: 68, name: 'Arbusto', color: 0x2f6b2a, soundType: 'grass', transparent: true, opacity: 0.95, category: 'Decoração' },
  69: { id: 69, name: 'Pedregulho', color: 0x8a8a8a, soundType: 'stone', transparent: false, category: 'Decoração' },
  70: { id: 70, name: 'Grama Alta', color: 0x5a9e3a, soundType: 'grass', transparent: false, category: 'Decoração' },
  71: { id: 71, name: 'Flor Roxa', color: 0x8b5cf6, soundType: 'grass', transparent: false, category: 'Decoração' },
  72: { id: 72, name: 'Flor Azul', color: 0x3b82f6, soundType: 'grass', transparent: false, category: 'Decoração' },
  73: { id: 73, name: 'Flor Rosa', color: 0xec4899, soundType: 'grass', transparent: false, category: 'Decoração' },
  74: { id: 74, name: 'Flor Branca', color: 0xf5f5f5, soundType: 'grass', transparent: false, category: 'Decoração' },
  75: { id: 75, name: 'Musgo Bloco', color: 0x3f6b2a, soundType: 'grass', transparent: false, category: 'Decoração' },
  120: { id: 120, name: 'Flor Turquesa', color: 0x06b6d4, soundType: 'grass', transparent: false, category: 'Decoração' },
  121: { id: 121, name: 'Flor Dourada', color: 0xfbbf24, soundType: 'grass', transparent: false, category: 'Decoração' },
  122: { id: 122, name: 'Flor Negra', color: 0x111827, soundType: 'grass', transparent: false, category: 'Decoração' },
  123: { id: 123, name: 'Flor Laranja', color: 0xf97316, soundType: 'grass', transparent: false, category: 'Decoração' },
  124: { id: 124, name: 'Flor Doce', color: 0xf472b6, soundType: 'grass', transparent: false, category: 'Decoração' },
  125: { id: 125, name: 'Samambaia', color: 0x22c55e, soundType: 'grass', transparent: true, opacity: 0.95, category: 'Decoração' },
  126: { id: 126, name: 'Bromélia', color: 0xe11d48, soundType: 'grass', transparent: false, category: 'Decoração' },
  127: { id: 127, name: 'Trevo', color: 0x16a34a, soundType: 'grass', transparent: false, category: 'Decoração' },
  128: { id: 128, name: 'Trepadeira', color: 0x166534, soundType: 'grass', transparent: true, opacity: 0.9, category: 'Decoração' },
  129: { id: 129, name: 'Cogumelo Azul', color: 0x3b82f6, soundType: 'grass', transparent: false, category: 'Decoração' },
  130: { id: 130, name: 'Cogumelo Roxo', color: 0x8b5cf6, soundType: 'grass', transparent: false, category: 'Decoração' },
  131: { id: 131, name: 'Coral Rosa', color: 0xec4899, soundType: 'grass', transparent: false, category: 'Decoração' },
  132: { id: 132, name: 'Coral Azul', color: 0x3b82f6, soundType: 'grass', transparent: false, category: 'Decoração' },
  133: { id: 133, name: 'Alga', color: 0x166534, soundType: 'grass', transparent: true, opacity: 0.9, category: 'Decoração' },
  134: { id: 134, name: 'Concha', color: 0xfef3c7, soundType: 'sand', transparent: false, category: 'Decoração' },
  135: { id: 135, name: 'Estrela do Mar', color: 0xf97316, soundType: 'sand', transparent: false, category: 'Decoração' },
  60: { id: 60, name: 'Minério Carvão', color: 0x2b2b2b, soundType: 'stone', transparent: false, category: 'Minérios' },
  61: { id: 61, name: 'Minério Ferro', color: 0xb8764e, soundType: 'stone', transparent: false, category: 'Minérios' },
  62: { id: 62, name: 'Minério Ouro', color: 0xf5c542, soundType: 'stone', transparent: false, category: 'Minérios' },
  63: { id: 63, name: 'Minério Diamante', color: 0x5ce4e4, soundType: 'stone', transparent: false, category: 'Minérios' },
  64: { id: 64, name: 'Minério Esmeralda', color: 0x2ec46e, soundType: 'stone', transparent: false, category: 'Minérios' },
  140: { id: 140, name: 'Minério Redstone', color: 0xb91c1c, soundType: 'stone', transparent: false, category: 'Minérios' },
  141: { id: 141, name: 'Minério Lápis', color: 0x1e40af, soundType: 'stone', transparent: false, category: 'Minérios' },
  142: { id: 142, name: 'Minério Cobre', color: 0xc2410c, soundType: 'stone', transparent: false, category: 'Minérios' },
  143: { id: 143, name: 'Minério Ametista', color: 0xa855f7, soundType: 'stone', transparent: false, category: 'Minérios' },
  144: { id: 144, name: 'Minério Quartzo', color: 0xf0ede4, soundType: 'stone', transparent: false, category: 'Minérios' },
  145: { id: 145, name: 'Minério Prata', color: 0xd0d0d0, soundType: 'stone', transparent: false, category: 'Minérios' },
  150: { id: 150, name: 'Cristal Azul', color: 0x60a5fa, soundType: 'crystal', transparent: true, opacity: 0.85, category: 'Cristais', emitLight: true, lightColor: '#60a5fa', lightIntensity: 1.4, lightRange: 10, emissive: 0x60a5fa },
  151: { id: 151, name: 'Cristal Rosa', color: 0xf472b6, soundType: 'crystal', transparent: true, opacity: 0.85, category: 'Cristais', emitLight: true, lightColor: '#f472b6', lightIntensity: 1.4, lightRange: 10, emissive: 0xf472b6 },
  152: { id: 152, name: 'Cristal Verde', color: 0x34d399, soundType: 'crystal', transparent: true, opacity: 0.85, category: 'Cristais', emitLight: true, lightColor: '#34d399', lightIntensity: 1.4, lightRange: 10, emissive: 0x34d399 },
  153: { id: 153, name: 'Cristal Roxo', color: 0xa78bfa, soundType: 'crystal', transparent: true, opacity: 0.85, category: 'Cristais', emitLight: true, lightColor: '#a78bfa', lightIntensity: 1.4, lightRange: 10, emissive: 0xa78bfa },
  154: { id: 154, name: 'Ametista Bloco', color: 0x9333ea, soundType: 'crystal', transparent: true, opacity: 0.9, category: 'Cristais', emitLight: true, lightColor: '#a855f7', lightIntensity: 1.6, lightRange: 12, emissive: 0xa855f7 },
  155: { id: 155, name: 'Pedra Brilhante', color: 0xfde68a, soundType: 'crystal', transparent: false, category: 'Subterrâneo', emitLight: true, lightColor: '#fde68a', lightIntensity: 1.0, lightRange: 8, emissive: 0xfde68a },
  156: { id: 156, name: 'Espeleotema', color: 0x8a8a70, soundType: 'stone', transparent: false, category: 'Subterrâneo' },
  157: { id: 157, name: 'Pedra Gotejante', color: 0x6b5a4a, soundType: 'stone', transparent: false, category: 'Subterrâneo' },
  158: { id: 158, name: 'Musgo Subterrâneo', color: 0x4a7a3a, soundType: 'grass', transparent: false, category: 'Subterrâneo' },
  159: { id: 159, name: 'Rocha Derretida', color: 0xf59e0b, soundType: 'water', transparent: false, category: 'Subterrâneo' },
  160: { id: 160, name: 'Obsidiana Encharcada', color: 0x2a0a3a, soundType: 'stone', transparent: false, category: 'Subterrâneo' },
  161: { id: 161, name: 'Pedra Cogumelo', color: 0x8a6a4a, soundType: 'stone', transparent: false, category: 'Subterrâneo' },
  162: { id: 162, name: 'Raiz Subterrânea', color: 0x5a3a1a, soundType: 'wood', transparent: false, category: 'Subterrâneo' },
  163: { id: 163, name: 'Pedra Caverna Clara', color: 0xa0a0a0, soundType: 'stone', transparent: false, category: 'Subterrâneo' },
  164: { id: 164, name: 'Mica Brilhante', color: 0xd4d4d4, soundType: 'crystal', transparent: false, category: 'Subterrâneo' },
  165: { id: 165, name: 'Pedra Escura', color: 0x333333, soundType: 'stone', transparent: false, category: 'Subterrâneo' },
  170: { id: 170, name: 'Tijolo Pedra', color: 0x7a7a7a, soundType: 'stone', transparent: false, category: 'Estruturas' },
  171: { id: 171, name: 'Tijolo Arenito', color: 0xc9b680, soundType: 'stone', transparent: false, category: 'Estruturas' },
  172: { id: 172, name: 'Tijolo Nether', color: 0x3a1010, soundType: 'stone', transparent: false, category: 'Estruturas' },
  173: { id: 173, name: 'Tábuas Escuras', color: 0x4a2f1c, soundType: 'wood', transparent: false, category: 'Estruturas' },
  174: { id: 174, name: 'Tábuas Claras', color: 0xc9a36a, soundType: 'wood', transparent: false, category: 'Estruturas' },
  175: { id: 175, name: 'Vidro Colorido', color: 0x60a5fa, soundType: 'glass', transparent: true, opacity: 0.5, category: 'Estruturas' },
  176: { id: 176, name: 'Lanterna', color: 0xfcd34d, soundType: 'metal', transparent: false, category: 'Estruturas', emitLight: true, lightColor: '#fcd34d', lightIntensity: 2.5, lightRange: 18, emissive: 0xfcd34d },
  177: { id: 177, name: 'Tocha', color: 0xfbbf24, soundType: 'wood', transparent: false, category: 'Estruturas', emitLight: true, lightColor: '#fbbf24', lightIntensity: 1.8, lightRange: 12, emissive: 0xfbbf24 },
  178: { id: 178, name: 'Vidro Fosco', color: 0xcbd5e1, soundType: 'glass', transparent: true, opacity: 0.6, category: 'Estruturas' },
  179: { id: 179, name: 'Bandeira Vermelha', color: 0xdc2626, soundType: 'grass', transparent: true, opacity: 0.85, category: 'Estruturas' },
  180: { id: 180, name: 'Bandeira Azul', color: 0x2563eb, soundType: 'grass', transparent: true, opacity: 0.85, category: 'Estruturas' },
  181: { id: 181, name: 'Bloco Ouro Detalhado', color: 0xfacc15, soundType: 'stone', transparent: false, category: 'Estruturas' },
  182: { id: 182, name: 'Cristal do Portal', color: 0xa855f7, soundType: 'crystal', transparent: true, opacity: 0.75, category: 'Estruturas', emitLight: true, lightColor: '#a855f7', lightIntensity: 2.2, lightRange: 14, emissive: 0xa855f7 },
  183: { id: 183, name: 'Bloco Ritual', color: 0x7c3aed, soundType: 'stone', transparent: false, category: 'Estruturas' },
  184: { id: 184, name: 'Pedra Rúnica', color: 0x475569, soundType: 'stone', transparent: false, category: 'Estruturas' },
  185: { id: 185, name: 'Telhado Vermelho', color: 0xa51c1c, soundType: 'stone', transparent: false, category: 'Estruturas' },
  186: { id: 186, name: 'Telhado Azul', color: 0x1e40af, soundType: 'stone', transparent: false, category: 'Estruturas' },
  187: { id: 187, name: 'Telhado Verde', color: 0x15803d, soundType: 'stone', transparent: false, category: 'Estruturas' },
  188: { id: 188, name: 'Madeira Esculpida', color: 0x8b5a2b, soundType: 'wood', transparent: false, category: 'Estruturas' },
  189: { id: 189, name: 'Bloco Enferrujado', color: 0x78350f, soundType: 'metal', transparent: false, category: 'Estruturas' },
  190: { id: 190, name: 'Bloco Antigo', color: 0x525252, soundType: 'stone', transparent: false, category: 'Estruturas' },
  200: { id: 200, name: 'Lã Branca', color: 0xf0f0f0, soundType: 'grass', transparent: false, category: 'Base' },
  201: { id: 201, name: 'Lã Vermelha', color: 0xdc2626, soundType: 'grass', transparent: false, category: 'Base' },
  202: { id: 202, name: 'Lã Azul', color: 0x2563eb, soundType: 'grass', transparent: false, category: 'Base' },
  203: { id: 203, name: 'Lã Verde', color: 0x10b981, soundType: 'grass', transparent: false, category: 'Base' },
  204: { id: 204, name: 'Lã Amarela', color: 0xfacc15, soundType: 'grass', transparent: false, category: 'Base' },
  205: { id: 205, name: 'Lã Rosa', color: 0xec4899, soundType: 'grass', transparent: false, category: 'Base' },
  206: { id: 206, name: 'Lã Roxa', color: 0x8b5cf6, soundType: 'grass', transparent: false, category: 'Base' },
  207: { id: 207, name: 'Lã Preta', color: 0x1a1a1a, soundType: 'grass', transparent: false, category: 'Base' },
  208: { id: 208, name: 'Lã Laranja', color: 0xf97316, soundType: 'grass', transparent: false, category: 'Base' },
  209: { id: 209, name: 'Lã Cinza', color: 0x6b7280, soundType: 'grass', transparent: false, category: 'Base' },
  210: { id: 210, name: 'Lã Ciano', color: 0x06b6d4, soundType: 'grass', transparent: false, category: 'Base' },
  211: { id: 211, name: 'Lã Marrom', color: 0x78350f, soundType: 'grass', transparent: false, category: 'Base' },
  212: { id: 212, name: 'Lã Lima', color: 0x84cc16, soundType: 'grass', transparent: false, category: 'Base' },
  213: { id: 213, name: 'Lã Magenta', color: 0xd946ef, soundType: 'grass', transparent: false, category: 'Base' },
};

export function makePlantTex(kind: 'grass' | 'flower' | 'mush', color: number): string | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d');
  if (!g) return null;
  const col = '#' + (color >>> 0).toString(16).padStart(6, '0');
  if (kind === 'flower') {
    g.fillStyle = '#3f8f2e';
    g.fillRect(7, 7, 2, 9);
    g.fillRect(5, 10, 2, 1);
    g.fillRect(9, 12, 2, 1);
    g.fillStyle = col;
    g.fillRect(5, 3, 6, 4);
    g.fillRect(6, 2, 4, 6);
    g.fillStyle = '#fde047';
    g.fillRect(7, 4, 2, 2);
  } else if (kind === 'mush') {
    g.fillStyle = '#e8dcc2';
    g.fillRect(7, 9, 2, 7);
    g.fillStyle = col;
    g.fillRect(4, 6, 8, 3);
    g.fillRect(5, 5, 6, 1);
    g.fillStyle = '#ffffff';
    g.fillRect(6, 7, 1, 1);
    g.fillRect(9, 6, 1, 1);
  } else {
    for (let i = 1; i < 16; i += 2) {
      const h = 5 + ((i * 7) % 9);
      g.fillStyle = col;
      g.fillRect(i, 16 - h, 1, h);
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(i, 16 - h, 1, 2);
    }
  }
  return c.toDataURL('image/png');
}

export function drawBlockTextureToCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  mode: 'solid' | 'gradient' | 'noise' | 'pattern',
  colorHex: string,
  secondaryHex = '#1e293b',
  patternKind = 'brick',
  extra?: { c3?: string; gradStyle?: string; density?: number },
): void {
  const s = size;
  if (mode === 'solid') {
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, s, s);
    return;
  }
  if (mode === 'gradient') {
    const c3 = extra?.c3 || secondaryHex;
    const style = extra?.gradStyle || 'linear-v';
    let gr: CanvasGradient;
    if (style === 'linear-h') gr = ctx.createLinearGradient(0, 0, s, 0);
    else if (style === 'linear-d') gr = ctx.createLinearGradient(0, 0, s, s);
    else if (style === 'radial') gr = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s * 0.72);
    else gr = ctx.createLinearGradient(0, 0, 0, s);
    gr.addColorStop(0, colorHex);
    gr.addColorStop(0.5, secondaryHex);
    gr.addColorStop(1, c3);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, s, s);
    return;
  }
  if (mode === 'noise') {
    const density = Math.max(10, Math.min(100, extra?.density ?? 55));
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, s, s);
    const num = parseInt(colorHex.replace('#', ''), 16) || 0x808080;
    let seed = (num ^ 0x9e3779b9) >>> 0;
    ctx.fillStyle = secondaryHex;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        if ((seed % 100) < density) {
          ctx.globalAlpha = 0.28 + ((seed >>> 8) % 55) / 100;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
    return;
  }

  // 10+ V55 procedural block patterns
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = secondaryHex;
  ctx.strokeStyle = secondaryHex;
  const u = Math.max(1, Math.round(s / 16));

  switch (patternKind) {
    case 'checker': {
      const cell = 4 * u;
      for (let y = 0; y < s; y += cell) {
        for (let x = 0; x < s; x += cell) {
          if (((x / cell + y / cell) & 1) === 0) ctx.fillRect(x, y, cell, cell);
        }
      }
      break;
    }
    case 'stripes': {
      for (let y = 0; y < s; y += 4 * u) ctx.fillRect(0, y, s, 2 * u);
      break;
    }
    case 'diag': {
      for (let i = -s; i < s * 2; i += 4 * u) {
        for (let k = 0; k < s; k++) {
          ctx.fillRect((i + k) % s, k, 2 * u, 1);
        }
      }
      break;
    }
    case 'wood':
    case 'planks': {
      for (let y = 3 * u; y < s; y += 4 * u) ctx.fillRect(0, y, s, u);
      ctx.fillRect(8 * u, 0, u, 4 * u);
      ctx.fillRect(3 * u, 8 * u, u, 4 * u);
      ctx.fillRect(12 * u, 12 * u, u, 4 * u);
      break;
    }
    case 'stone': {
      for (let y = 0; y < s; y += 2 * u) {
        for (let x = 0; x < s; x += 2 * u) {
          const h = ((x * 31 + y * 17) & 7);
          if (h < 2) ctx.fillRect(x, y, 2 * u, 2 * u);
        }
      }
      break;
    }
    case 'tile':
    case 'grid': {
      ctx.fillRect(0, 0, s, u);
      ctx.fillRect(0, 0, u, s);
      ctx.fillRect(0, s - u, s, u);
      ctx.fillRect(s - u, 0, u, s);
      ctx.fillRect(Math.floor(s / 2), 0, u, s);
      ctx.fillRect(0, Math.floor(s / 2), s, u);
      break;
    }
    case 'dots': {
      for (let y = 2 * u; y < s; y += 4 * u) {
        for (let x = 2 * u; x < s; x += 4 * u) {
          ctx.fillRect(x, y, 2 * u, 2 * u);
        }
      }
      break;
    }
    case 'waves': {
      for (let y = 2 * u; y < s; y += 5 * u) {
        for (let x = 0; x < s; x += u) {
          const oy = Math.round(Math.sin((x / s) * Math.PI * 2) * 1.5 * u);
          ctx.fillRect(x, y + oy, u, u);
        }
      }
      break;
    }
    case 'plates': {
      ctx.fillRect(0, 0, s, u);
      ctx.fillRect(0, 0, u, s);
      ctx.fillRect(3 * u, 3 * u, u, u);
      ctx.fillRect(s - 4 * u, 3 * u, u, u);
      ctx.fillRect(3 * u, s - 4 * u, u, u);
      ctx.fillRect(s - 4 * u, s - 4 * u, u, u);
      break;
    }
    case 'brick':
    default: {
      for (let y = 0; y < s; y += 4 * u) ctx.fillRect(0, y, s, u);
      for (let y = 0; y < s; y += 8 * u) {
        ctx.fillRect(7 * u, y, u, 4 * u);
        ctx.fillRect(15 * u, y + 4 * u, u, 4 * u);
      }
      break;
    }
  }
}

export function generateBlockPatternTexture(
  mode: 'gradient' | 'noise' | 'pattern',
  colorHex: string,
  secondaryHex = '#1e293b',
  patternKind = 'brick',
  extra?: { c3?: string; gradStyle?: string; density?: number },
): string | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d');
  if (!g) return null;
  drawBlockTextureToCanvas(g, 16, mode, colorHex, secondaryHex, patternKind, extra);
  return c.toDataURL('image/png');
}

export function applyPlantDefaults(registry: Record<number, BlockDef>): void {
  (Object.keys(PLANT_KINDS) as Array<'grass' | 'flower' | 'mush'>).forEach((kind) => {
    for (const id of PLANT_KINDS[kind]) {
      const r = registry[id];
      if (!r || r.shape !== undefined) continue;
      r.shape = 'cross';
      r.cutout = true;
      r.transparent = false;
      r.opacity = 1;
      r.passable = true;
      r.texture = r.texture || makePlantTex(kind, r.color) || undefined;
      r.textureType = 'texture';
      r.plantScale = 1;
    }
  });
}

export function cloneDefaultRegistry(): Record<number, BlockDef> {
  const reg: Record<number, BlockDef> = {};
  for (const k of Object.keys(DEFAULT_REGISTRY)) {
    const id = Number(k);
    reg[id] = { ...DEFAULT_REGISTRY[id] };
  }
  // V60 Mirror block preserved
  if (!reg[250]) {
    reg[250] = {
      id: 250,
      name: 'Espelho Mágico',
      color: 0xd8eef7,
      soundType: 'glass',
      transparent: false,
      category: 'Decoração',
      opacity: 1,
      smooth: true,
    };
  }
  applyPlantDefaults(reg);
  return reg;
}

export function mergeExtraBlocks(
  reg: Record<number, BlockDef>,
  extra: Record<number, BlockDef>,
): Record<number, BlockDef> {
  for (const k of Object.keys(extra)) {
    const id = Number(k);
    if (!reg[id]) {
      reg[id] = { ...extra[id] };
    }
  }
  return reg;
}

export function isSolidBlock(reg: BlockDef | undefined): boolean {
  if (!reg) return false;
  if (reg.id === 0 || reg.id === 10 || reg.id === 12 || reg.id === 87) return false;
  if (reg.passable || reg.shape === 'cross' || reg.item) return false;
  return true;
}

export function slabStateOf(
  id: number,
  stateVal: string | number | undefined,
  reg: BlockDef | undefined,
): 'b' | 't' | 'd' | '' {
  if (!reg || reg.shape !== 'slab') return '';
  if (stateVal === 't' || stateVal === 'd' || stateVal === 'b') return stateVal;
  return reg.slabTop ? 't' : 'b';
}

export function blockYRangeOf(
  reg: BlockDef | undefined,
  by: number,
  stateVal: string | number | undefined,
): [number, number] {
  const half = BLOCK_SIZE / 2;
  const lo = by * BLOCK_SIZE - half;
  if (!reg) return [lo, lo + BLOCK_SIZE];
  if (reg.shape === 'slab') {
    const st = slabStateOf(reg.id, stateVal, reg);
    if (st === 'd') return [lo, lo + BLOCK_SIZE];
    const h = Math.max(0.1, Math.min(0.95, reg.slabH || 0.5)) * BLOCK_SIZE;
    return st === 't' ? [lo + BLOCK_SIZE - h, lo + BLOCK_SIZE] : [lo, lo + h];
  }
  if (reg.shape && SH[reg.shape]) {
    return [lo, lo + SH[reg.shape].c * BLOCK_SIZE];
  }
  return [lo, lo + BLOCK_SIZE];
}

const DOOR_PARTS: number[][][] = [
  [[0, 1, 0, 2]],
  [[0, 1, 0, 1.3], [0, 0.2, 1.3, 1.9], [0.8, 1, 1.3, 1.9], [0.43, 0.57, 1.3, 1.9], [0, 1, 1.9, 2]],
  [...[0.05, 0.275, 0.5, 0.725, 0.95].map((c) => [c - 0.05, c + 0.05, 0, 2]), [0, 1, 0.15, 0.3], [0, 1, 0.95, 1.1], [0, 1, 1.7, 1.85]],
  [[0, 1, 0, 0.45], [0, 0.08, 0.45, 2], [0.92, 1, 0.45, 2], [0, 1, 1.92, 2], [0, 1, 0.92, 1], [0.46, 0.54, 0.45, 2], [0, 1, 1.45, 1.5]],
];

export type BlockReader = (x: number, y: number, z: number) => { id: number; s?: string | number };

export function shStateNum(reader: BlockReader, x: number, y: number, z: number): number {
  const cell = reader(x, y, z);
  return typeof cell.s === 'number' ? cell.s : 0;
}

export function stairShapeVariant(
  reader: BlockReader,
  registry: Record<number, BlockDef>,
  x: number,
  y: number,
  z: number,
): string {
  const s = shStateNum(reader, x, y, z);
  const q = s & 3;
  const h = (s >> 2) & 1;
  const st = (dx: number, dz: number): number | null => {
    const cell = reader(x + dx, y, z + dz);
    const r = registry[cell.id];
    if (!r || r.shape !== 'stairs') return null;
    const n = typeof cell.s === 'number' ? cell.s : 0;
    return ((n >> 2) & 1) === h ? n & 3 : null;
  };
  const diff = (dx: number, dz: number) => st(dx, dz) !== q;
  const b = DIR4[q];
  const f = st(b[0], b[1]);
  if (f !== null && (f & 1) !== (q & 1)) {
    const o = DIR4[(f + 2) & 3];
    if (diff(o[0], o[1])) return f === ((q + 1) & 3) ? 'oL' : 'oR';
  }
  const g = st(-b[0], -b[1]);
  if (g !== null && (g & 1) !== (q & 1)) {
    const o = DIR4[g];
    if (diff(o[0], o[1])) return g === ((q + 1) & 3) ? 'iL' : 'iR';
  }
  return 's';
}

export function connMask(
  reader: BlockReader,
  registry: Record<number, BlockDef>,
  x: number,
  y: number,
  z: number,
  k: BlockShape,
): number {
  if (k === 'pipe') {
    const same = (ax: number, ay: number, az: number) => registry[reader(ax, ay, az).id]?.shape === 'pipe';
    let m = 0;
    DIR4.forEach((d, i) => {
      if (same(x + d[0], y, z + d[1])) m |= 1 << i;
    });
    if (same(x, y + 1, z)) m |= 16;
    if (same(x, y - 1, z)) m |= 32;
    return m;
  }
  let m = 0;
  for (let i = 0; i < 4; i++) {
    const d = DIR4[i];
    const cell = reader(x + d[0], y, z + d[1]);
    const r = registry[cell.id];
    if (!r) continue;
    const cube = r.shape !== 'cross' && r.shape !== 'slab' && !SH[r.shape || ''] && (!r.passable || (k === 'pane' && r.transparent));
    if (r.shape === k || cube) m |= 1 << i;
    if (k === 'fence' && r.shape === 'gate') {
      const gs = typeof cell.s === 'number' ? cell.s : 0;
      if ((gs & 1) === (i & 1 ? 0 : 1)) m |= 1 << i;
    }
  }
  if (k !== 'cwall') return m & 15;
  const above = reader(x, y + 1, z);
  const ar = registry[above.id];
  const aw = !!ar && ar.shape === 'cwall';
  const as = !!ar && !aw && ar.shape !== 'cross' && ar.shape !== 'slab' && !SH[ar.shape || ''] && !ar.passable && !ar.transparent;
  const am = aw ? connMask(reader, registry, x, y + 1, z, 'cwall') & 15 : 0;
  let o = m & 15;
  if (!(o === 5 || o === 10) || aw || as) o |= 16;
  for (let i = 0; i < 4; i++) {
    if ((m & (1 << i)) && (as || (am & (1 << i)))) o |= 1 << (5 + i);
  }
  return o;
}

export function shVar(
  reader: BlockReader,
  registry: Record<number, BlockDef>,
  id: number,
  x: number,
  y: number,
  z: number,
): string {
  const r = registry[id];
  const meta = r?.shape ? SH[r.shape] : undefined;
  if (!meta || !r?.shape) return '';
  if (meta.door) {
    const q = shStateNum(reader, x, y, z);
    return `D${meta.ds}${((q >> 2) & 1)}${((q >> 3) & 1)}${((q >> 4) & 1)}`;
  }
  if (meta.tog) {
    const q = shStateNum(reader, x, y, z);
    return `g${meta.t ? (q >> 2) & 1 : 0}${(q >> 3) & 1}`;
  }
  if (meta.conn) {
    return `c${connMask(reader, registry, x, y, z, r.shape)}`;
  }
  const h = (shStateNum(reader, x, y, z) >> 2) & 1;
  if (r.shape === 'stairs') return `${stairShapeVariant(reader, registry, x, y, z)}${h}`;
  return meta.half ? `h${h}` : '';
}

export function shParts(k: string, v: string): Array<[number, number, number, number, number, number]> {
  const meta = SH[k];
  if (!meta) return [[1, 1, 1, 0, 0, 0]];
  if (meta.door) {
    const ds = Number(v[1]) || 0;
    const op = Number(v[2]) || 0;
    const hr = Number(v[3]) || 0;
    const H = Number(v[4]) || 0;
    const T = 0.1875;
    const out: Array<[number, number, number, number, number, number]> = [];
    const list = DOOR_PARTS[ds].concat(H ? [] : [[0.8, 0.9, 0.9, 1, 0.27]]);
    for (const item of list) {
      const u0 = item[0], u1 = item[1], y0 = item[2], y1 = item[3], t = item[4] ?? T;
      const a = Math.max(y0, H);
      const b = Math.min(y1, H + 1);
      if (b - a < 0.01) continue;
      const w = u1 - u0;
      const cu = (u0 + u1) / 2;
      const cy = (a + b) / 2 - H - 0.5;
      const h = b - a;
      const p: [number, number, number, number, number, number] = op
        ? [t, h, w, -0.5 + T / 2, cy, 0.5 - cu]
        : [w, h, t, -0.5 + cu, cy, 0.5 - T / 2];
      if (hr) p[3] = -p[3];
      out.push(p);
    }
    return out;
  }
  if (meta.tog) {
    const sy = Number(v[1]) ? -1 : 1;
    const o = Number(v[2]) || 0;
    if (k === 'trap') return o ? [[1, 1, 0.1875, 0, 0, -0.40625]] : [[1, 0.1875, 1, 0, -0.40625 * sy, 0]];
    if (k === 'gate') {
      const P: Array<[number, number, number, number, number, number]> = [
        [0.125, 1, 0.125, -0.4375, 0, 0],
        [0.125, 1, 0.125, 0.4375, 0, 0],
      ];
      if (!o) P.push([0.75, 0.14, 0.08, 0, 0.22, 0], [0.75, 0.14, 0.08, 0, -0.14, 0], [0.12, 0.62, 0.08, 0, 0.04, 0]);
      else P.push([0.08, 0.14, 0.45, -0.4375, 0.22, 0.28], [0.08, 0.14, 0.45, -0.4375, -0.14, 0.28], [0.08, 0.62, 0.12, -0.4375, 0.04, 0.44]);
      return P;
    }
    if (k === 'shutter') return o ? [[0.1, 1, 0.5, -0.45, 0, 0.25], [0.1, 1, 0.5, 0.45, 0, 0.25]] : [[1, 1, 0.1, 0, 0, 0.45]];
    if (k === 'chest') {
      const P: Array<[number, number, number, number, number, number]> = [[0.875, 0.55, 0.875, 0, -0.225, 0]];
      if (o) P.push([0.875, 0.45, 0.08, 0, 0.275, -0.4]);
      else P.push([0.875, 0.3, 0.875, 0, 0.2, 0], [0.12, 0.16, 0.05, 0, 0.05, 0.44]);
      return P;
    }
    if (k === 'lamp') return [[0.4, 0.4, 0.4, 0, -0.05, 0], [0.06, 0.45, 0.06, 0, 0.275, 0]];
    if (k === 'barrier') return [[0.25, 0.55, 0.25, -0.375, -0.225, 0], o ? [0.15, 0.45, 0.15, -0.375, 0.275, 0] : [1, 0.15, 0.15, 0, 0.12, 0]];
    if (k === 'lever') return [[0.4, 0.12, 0.3, 0, -0.44, 0], [0.08, 0.4, 0.08, o ? 0.14 : -0.14, -0.25, 0]];
    if (k === 'sliding') return o ? [[0.5, 1, 0.1, -0.25, 0, 0.4], [0.5, 1, 0.1, -0.25, 0, 0.3]] : [[0.5, 1, 0.1, -0.25, 0, 0.4], [0.5, 1, 0.1, 0.25, 0, 0.3]];
  }
  if (meta.conn) {
    const m = Number(v.slice(1)) || 0;
    const P: Array<[number, number, number, number, number, number]> = [];
    if (k === 'pipe') {
      P.push([0.36, 0.36, 0.36, 0, 0, 0]);
      for (let i = 0; i < 4; i++) {
        if (m & (1 << i)) {
          const d = DIR4[i];
          P.push(d[0] ? [0.32, 0.24, 0.24, d[0] * 0.34, 0, 0] : [0.24, 0.24, 0.32, 0, 0, d[1] * 0.34]);
        }
      }
      if (m & 16) P.push([0.24, 0.32, 0.24, 0, 0.34, 0]);
      if (m & 32) P.push([0.24, 0.32, 0.24, 0, -0.34, 0]);
      return P;
    }
    if (k === 'rail') {
      P.push([0.14, 1, 0.14, 0, 0, 0]);
      for (let i = 0; i < 4; i++) {
        if (m & (1 << i)) {
          const d = DIR4[i];
          P.push(d[0] ? [0.4375, 0.14, 0.1, d[0] * 0.28125, 0.3, 0] : [0.1, 0.14, 0.4375, 0, 0.3, d[1] * 0.28125]);
        }
      }
      return P;
    }
    if (k === 'cwall') {
      const post = m & 16;
      const len = post ? 0.25 : 0.5;
      const off = post ? 0.375 : 0.25;
      if (post) P.push([0.5, 1, 0.5, 0, 0, 0]);
      for (let i = 0; i < 4; i++) {
        if (m & (1 << i)) {
          const d = DIR4[i];
          const ax = d[0] !== 0;
          const e = ax ? d[0] : d[1];
          const tall = m & (1 << (5 + i));
          const h = tall ? 1 : 0.875;
          const cy = tall ? 0 : -0.0625;
          P.push(ax ? [len, h, 0.375, e * off, cy, 0] : [0.375, h, len, 0, cy, e * off]);
        }
      }
      return P;
    }
    if (k === 'bars' || k === 'lowwall') {
      P.push(k === 'bars' ? [0.1, 1, 0.1, 0, 0, 0] : [0.5, 0.6, 0.5, 0, -0.2, 0]);
      for (let i = 0; i < 4; i++) {
        if (m & (1 << i)) {
          const d = DIR4[i];
          const ax = d[0] !== 0;
          const e = ax ? d[0] : d[1];
          const a = (w: number, h: number, l: number, off: number, y: number): [number, number, number, number, number, number] =>
            ax ? [l, h, w, e * off, y, 0] : [w, h, l, 0, y, e * off];
          if (k === 'bars') {
            P.push(a(0.08, 0.08, 0.4375, 0.28125, 0.45), a(0.08, 0.08, 0.4375, 0.28125, -0.45), a(0.05, 1, 0.05, 0.15, 0), a(0.05, 1, 0.05, 0.35, 0));
          } else {
            P.push(a(0.3, 0.5, 0.25, 0.375, -0.25));
          }
        }
      }
      return P;
    }
    if (k === 'fence') P.push([0.25, 1, 0.25, 0, 0, 0]);
    else P.push([0.125, 1, 0.125, 0, 0, 0]);
    for (let i = 0; i < 4; i++) {
      if (m & (1 << i)) {
        const d = DIR4[i];
        const ax = d[0] !== 0;
        if (k === 'fence') {
          for (const y of [0.22, -0.14]) P.push(ax ? [0.375, 0.14, 0.1, d[0] * 0.3125, y, 0] : [0.1, 0.14, 0.375, 0, y, d[1] * 0.3125]);
        } else {
          P.push(ax ? [0.4375, 1, 0.125, d[0] * 0.28125, 0, 0] : [0.125, 1, 0.4375, 0, 0, d[1] * 0.28125]);
        }
      }
    }
    return P;
  }
  const sy = Number(v.slice(-1)) ? -1 : 1;
  if (k === 'quarter') return [[0.5, 0.5, 0.5, -0.25, -0.25 * sy, -0.25]];
  if (k === 'beam') return [[0.5, 0.5, 1, 0, -0.25 * sy, 0]];
  if (k === 'vslab') return [[1, 1, 0.5, 0, 0, 0.25]];
  if (k === 'pole') return [[0.25, 1, 0.25, 0, 0, 0]];
  if (k === 'lantern') return [[0.3, 0.4, 0.3, 0, -0.3 * sy, 0], [0.16, 0.1, 0.16, 0, -0.05 * sy, 0]];
  if (k === 'table') {
    const legs: Array<[number, number, number, number, number, number]> = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(
      (c) => [0.14, 0.86, 0.14, c[0] * 0.4, -0.07, c[1] * 0.4],
    );
    return [[1, 0.14, 1, 0, 0.43, 0], ...legs];
  }
  if (k === 'bench') return [[1, 0.12, 0.55, 0, -0.02, 0], [0.12, 0.44, 0.12, -0.4, -0.28, 0], [0.12, 0.44, 0.12, 0.4, -0.28, 0], [1, 0.4, 0.1, 0, 0.2, -0.22]];
  if (k === 'ladder') {
    const P: Array<[number, number, number, number, number, number]> = [[0.1, 1, 0.1, -0.35, 0, 0.45], [0.1, 1, 0.1, 0.35, 0, 0.45]];
    for (let i = 0; i < 4; i++) P.push([0.6, 0.08, 0.08, 0, -0.375 + i * 0.25, 0.45]);
    return P;
  }
  if (k === 'pillar') return [[0.5, 1, 0.5, 0, 0, 0]];
  if (k === 'wall') return [[1, 1, 0.3, 0, 0, 0]];
  if (k === 'carpet') return [[1, 0.1, 1, 0, -0.45, 0]];
  if (k === 'stairs') {
    const sh = v.slice(0, -1);
    const Y = 0.25 * sy;
    const P: Array<[number, number, number, number, number, number]> = [[1, 0.5, 1, 0, -Y, 0]];
    if (sh === 'oL') P.push([0.5, 0.5, 0.5, -0.25, Y, -0.25]);
    else if (sh === 'oR') P.push([0.5, 0.5, 0.5, 0.25, Y, -0.25]);
    else {
      P.push([1, 0.5, 0.5, 0, Y, -0.25]);
      if (sh === 'iL') P.push([0.5, 0.5, 0.5, -0.25, Y, 0.25]);
      else if (sh === 'iR') P.push([0.5, 0.5, 0.5, 0.25, Y, 0.25]);
    }
    return P;
  }
  return [[1, 1, 1, 0, 0, 0]];
}

export function computeBounceEffectiveHeight(
  desiredHeight: number,
  bx: number,
  feetBlockY: number,
  bz: number,
  isBlockSolidAt: (x: number, y: number, z: number) => boolean,
): number {
  const desired = Math.max(1, Math.min(40, desiredHeight || 5));
  let maxClearance = desired;
  for (let i = 1; i <= desired + 1; i++) {
    if (isBlockSolidAt(bx, feetBlockY + i, bz)) {
      maxClearance = i - 1;
      break;
    }
  }
  return Math.max(1, Math.min(desired, maxClearance));
}
