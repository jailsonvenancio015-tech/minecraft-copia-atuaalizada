/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WORLD_MAX_Y } from './blocks.ts';

export type BuildParamKey =
  | 'h' | 'thick' | 'sides' | 'tube' | 'gap' | 'win' | 'bulge' | 'turns'
  | 'size' | 'seed' | 'shell' | 'bshape' | 'pw' | 'pd' | 'fl' | 'fh' | 'rs';

export type BuildModeDef = [string, string, string, string, BuildParamKey[], number?];

export interface PrefabParams {
  w: number;
  d: number;
  fl: number;
  fh: number;
  rs: number;
  seed?: number;
}

export type PrefabDef = [string, string, string, string, PrefabParams];

export interface BuildToolConfig {
  mode: string;
  cat: string;
  q: string;
  hollow: boolean;
  dome: boolean;
  replace: boolean;
  erase: boolean;
  mix: boolean;
  paint: boolean;
  h: number;
  thick: number;
  sides: number;
  tube: number;
  gap: number;
  win: number;
  bulge: number;
  turns: number;
  size: number;
  bshape: 'sphere' | 'cube';
  mirX: boolean;
  mirZ: boolean;
  rep: number;
  repStep: number;
  dy: number;
  air: 'off' | 'plane' | 'dist';
  airDist: number;
  snap: number;
  axis: 'free' | 'level' | 'x' | 'z' | 'y';
  unl: boolean;
  max: number;
  pmax: number;
  gOp: number;
  gStyle: 'block' | 'white' | 'green';
  outline: boolean;
  measure: boolean;
  speed: number;
  rot: number;
  shell: number;
  seed: number;
  wear: number;
  scale: number;
  flip: boolean;
  found: boolean;
  sound: boolean;
  pw: number;
  pd: number;
  fl: number;
  fh: number;
  rs: number;
  rmap: Record<string, string>;
}

export const ROLES: ReadonlyArray<[string, string]> = [
  ['w', 'Parede'],
  ['r', 'Telhado'],
  ['f', 'Piso'],
  ['t', 'Detalhe'],
  ['g', 'Janela'],
  ['l', 'Luz'],
];

export const DEFAULT_RMAP: Record<string, string> = {
  w: 'hand',
  r: 'hand',
  f: 'hand',
  t: 'hand',
  g: 'air',
  l: 'hand',
};

export const DEFAULT_BUILD_CONFIG: BuildToolConfig = {
  mode: 'normal',
  cat: 'Básico',
  q: '',
  hollow: false,
  dome: false,
  replace: false,
  erase: false,
  mix: false,
  paint: false,
  h: 3,
  thick: 1,
  sides: 6,
  tube: 2,
  gap: 3,
  win: 2,
  bulge: 5,
  turns: 3,
  size: 2,
  bshape: 'sphere',
  mirX: false,
  mirZ: false,
  rep: 1,
  repStep: 4,
  dy: 0,
  air: 'plane',
  airDist: 5,
  snap: 1,
  axis: 'free',
  unl: true,
  max: 4000,
  pmax: 6000,
  gOp: 50,
  gStyle: 'block',
  outline: true,
  measure: true,
  speed: 8,
  rot: 0,
  shell: 1,
  seed: 1,
  wear: 0,
  scale: 1,
  flip: false,
  found: false,
  sound: true,
  pw: 9,
  pd: 9,
  fl: 1,
  fh: 4,
  rs: 0,
  rmap: { ...DEFAULT_RMAP },
};

export const PFLIST: PrefabDef[] = [
  ['cabin', 'Cabana', '🛖', 'Casas', { w: 9, d: 9, fl: 1, fh: 4, rs: 0 }],
  ['house2', 'Casa de 2 andares', '🏠', 'Casas', { w: 11, d: 11, fl: 2, fh: 4, rs: 1 }],
  ['modern', 'Casa moderna', '🏢', 'Casas', { w: 15, d: 13, fl: 2, fh: 5, rs: 2 }],
  ['aframe', 'Casa A-frame', '⛺', 'Casas', { w: 11, d: 11, fl: 1, fh: 4, rs: 0 }],
  ['cottage', 'Casa de campo', '🏡', 'Casas', { w: 11, d: 9, fl: 1, fh: 4, rs: 0 }],
  ['treehouse', 'Casa na árvore', '🌳', 'Casas', { w: 13, d: 13, fl: 1, fh: 4, rs: 0 }],
  ['roundhouse', 'Casa redonda', '🛕', 'Casas', { w: 11, d: 11, fl: 1, fh: 4, rs: 0 }],
  ['stilt', 'Casa de palafita', '🏝️', 'Casas', { w: 9, d: 9, fl: 1, fh: 4, rs: 3 }],
  ['watchtower', 'Torre de vigia', '🗼', 'Torres', { w: 7, d: 7, fl: 3, fh: 4, rs: 0 }],
  ['roundtower', 'Torre redonda', '🏰', 'Torres', { w: 9, d: 9, fl: 3, fh: 4, rs: 0 }],
  ['wizard', 'Torre do mago', '🧙', 'Torres', { w: 13, d: 13, fl: 4, fh: 5, rs: 0 }],
  ['lighthouse', 'Farol', '🔦', 'Torres', { w: 11, d: 11, fl: 3, fh: 5, rs: 0 }],
  ['clock', 'Torre do relógio', '🕰️', 'Torres', { w: 9, d: 9, fl: 3, fh: 5, rs: 1 }],
  ['belfry', 'Campanário', '🔔', 'Torres', { w: 7, d: 7, fl: 1, fh: 6, rs: 1 }],
  ['castle_s', 'Castelo pequeno', '🏰', 'Castelos', { w: 25, d: 25, fl: 1, fh: 6, rs: 0 }],
  ['castle_l', 'Castelo grande', '👑', 'Castelos', { w: 41, d: 41, fl: 1, fh: 7, rs: 0 }],
  ['fort', 'Fortaleza', '🛡️', 'Castelos', { w: 27, d: 27, fl: 1, fh: 6, rs: 0 }],
  ['gate', 'Muralha com portão', '🚪', 'Castelos', { w: 25, d: 5, fl: 1, fh: 6, rs: 0 }],
  ['ruins', 'Ruínas medievais', '🏚️', 'Castelos', { w: 25, d: 25, fl: 1, fh: 6, rs: 0, seed: 1 }],
  ['keep', 'Torre de menagem', '🏯', 'Castelos', { w: 15, d: 15, fl: 3, fh: 5, rs: 0 }],
  ['pyramid_e', 'Pirâmide egípcia', '🔺', 'Especiais', { w: 31, d: 31, fl: 1, fh: 4, rs: 0 }],
  ['temple', 'Templo grego', '🏛️', 'Especiais', { w: 15, d: 21, fl: 1, fh: 6, rs: 0 }],
  ['chapel', 'Igreja', '⛪', 'Especiais', { w: 11, d: 19, fl: 1, fh: 6, rs: 0 }],
  ['windmill', 'Moinho de vento', '🌬️', 'Especiais', { w: 9, d: 9, fl: 3, fh: 4, rs: 0 }],
  ['stonebridge', 'Ponte de pedra', '🌉', 'Especiais', { w: 7, d: 25, fl: 1, fh: 6, rs: 0 }],
  ['fountain', 'Fonte', '⛲', 'Especiais', { w: 11, d: 11, fl: 1, fh: 4, rs: 0 }],
  ['well', 'Poço', '🪣', 'Especiais', { w: 5, d: 5, fl: 1, fh: 4, rs: 0 }],
  ['stall', 'Barraca de mercado', '🎪', 'Especiais', { w: 7, d: 5, fl: 1, fh: 4, rs: 0 }],
  ['barn', 'Celeiro', '🐄', 'Especiais', { w: 13, d: 17, fl: 1, fh: 6, rs: 0 }],
  ['portal', 'Portal de pedra', '⛩️', 'Especiais', { w: 11, d: 3, fl: 1, fh: 6, rs: 0 }],
  ['pagoda', 'Pagode', '🏮', 'Especiais', { w: 17, d: 17, fl: 4, fh: 4, rs: 1 }],
  ['ship', 'Navio', '⛵', 'Especiais', { w: 11, d: 27, fl: 1, fh: 6, rs: 0 }],
];

const PFP: Record<string, BuildParamKey[]> = {
  cabin: ['pw', 'pd', 'fh', 'rs'],
  house2: ['pw', 'pd', 'fl', 'fh', 'rs'],
  modern: ['pw', 'pd', 'fh'],
  aframe: ['pw', 'pd'],
  cottage: ['pw', 'pd', 'fh', 'rs'],
  treehouse: ['pw', 'pd', 'fh', 'rs'],
  roundhouse: ['pw', 'fh'],
  stilt: ['pw', 'pd', 'fh', 'rs'],
  watchtower: ['pw', 'fl', 'fh'],
  roundtower: ['pw', 'fl', 'fh'],
  wizard: ['pw', 'fl', 'fh'],
  lighthouse: ['pw', 'fl', 'fh'],
  clock: ['pw', 'fl', 'fh'],
  belfry: ['pw', 'fh'],
  castle_s: ['pw', 'pd', 'fh'],
  castle_l: ['pw', 'pd', 'fh'],
  fort: ['pw', 'pd', 'fh'],
  gate: ['pw', 'pd', 'fh'],
  ruins: ['pw', 'pd', 'fh', 'seed'],
  keep: ['pw', 'pd', 'fl', 'fh'],
  pyramid_e: ['pw'],
  temple: ['pw', 'pd', 'fh'],
  chapel: ['pw', 'pd', 'fh'],
  windmill: ['pw', 'fl', 'fh'],
  stonebridge: ['pw', 'pd', 'fh'],
  fountain: ['pw'],
  well: [],
  stall: ['pw', 'pd'],
  barn: ['pw', 'pd', 'fh'],
  portal: ['pw', 'fh'],
  pagoda: ['pw', 'fl'],
  ship: ['pw', 'pd', 'fh'],
};

export const BUILD_MODES: BuildModeDef[] = [
  ['normal', 'Normal', '🖐️', 'Básico', []],
  ['free', 'Bloco livre (ar)', '🎯', 'Básico', []],
  ['brush', 'Pincel', '🖌️', 'Básico', ['size', 'bshape']],
  ['line', 'Linha', '📏', 'Básico', []],
  ['dline', 'Pontilhada', '⋯', 'Básico', ['gap']],
  ['curve', 'Curva', '〰️', 'Básico', ['bulge']],
  ['zigzag', 'Zigue-zague', '⚡', 'Básico', ['h', 'gap', 'bulge', 'thick']],
  ['wave', 'Onda', '🌊', 'Básico', ['h', 'gap', 'bulge', 'thick']],
  ['wall', 'Parede', '🧱', 'Paredes', ['h', 'thick']],
  ['wallwin', 'Parede c/ janelas', '🪟', 'Paredes', ['h', 'thick', 'gap', 'win']],
  ['crenel', 'Muro com ameias', '🏰', 'Paredes', ['h', 'thick']],
  ['fence', 'Cerca', '🚧', 'Paredes', ['h', 'gap', 'thick']],
  ['colonnade', 'Colunata', '🏛️', 'Paredes', ['h', 'gap', 'thick']],
  ['pillar', 'Pilar', '📍', 'Paredes', ['thick']],
  ['frame', 'Moldura (arestas)', '🔲', 'Paredes', []],
  ['roundwall', 'Muralha circular', '⭕', 'Paredes', ['h', 'shell']],
  ['floor', 'Piso', '⬜', 'Pisos', ['shell'], 1],
  ['checker', 'Piso xadrez', '🏁', 'Pisos', []],
  ['stripes', 'Listras', '🦓', 'Pisos', ['gap', 'win']],
  ['lattice', 'Grade', '▦', 'Pisos', ['gap']],
  ['honeycomb', 'Favo (hexágonos)', '🐝', 'Pisos', ['gap']],
  ['target', 'Alvo (anéis)', '🎯', 'Pisos', ['gap']],
  ['flatspiral', 'Espiral plana', '🐚', 'Pisos', ['gap']],
  ['maze', 'Labirinto', '🧩', 'Pisos', ['h', 'seed']],
  ['box', 'Caixa / sala', '📦', 'Pisos', ['h', 'shell'], 1],
  ['found', 'Fundação', '🧱', 'Pisos', ['h']],
  ['stairs', 'Escada', '🪜', 'Estruturas', ['thick']],
  ['sramp', 'Rampa sólida', '⛰', 'Estruturas', ['thick']],
  ['spiral', 'Escada em espiral', '🌀', 'Estruturas', ['h', 'turns', 'thick']],
  ['helix', 'Hélice / mola', '🧬', 'Estruturas', ['h', 'turns', 'thick']],
  ['arch', 'Arco', '🌉', 'Estruturas', ['bulge', 'thick']],
  ['bridge', 'Ponte com guarda-corpo', '🌁', 'Estruturas', ['thick']],
  ['tunnel', 'Túnel / tubo', '🚇', 'Estruturas', ['tube', 'shell'], 1],
  ['ziggurat', 'Zigurate', '🛕', 'Estruturas', ['h', 'thick', 'gap'], 1],
  ['obelisk', 'Obelisco', '🗿', 'Estruturas', ['h', 'thick']],
  ['pillarring', 'Círculo de colunas', '🏛', 'Estruturas', ['h', 'sides', 'thick']],
  ['vring', 'Anel vertical (portal)', '🔘', 'Estruturas', ['tube', 'thick']],
  ['cross', 'Cruz 3D', '✚', 'Estruturas', ['thick']],
  ['roof', 'Telhado 2 águas', '🏠', 'Telhados', ['thick'], 1],
  ['hip', 'Telhado 4 águas', '🏡', 'Telhados', ['thick'], 1],
  ['shed', 'Telhado 1 água', '📐', 'Telhados', ['thick'], 1],
  ['pyramid', 'Pirâmide', '🔺', 'Telhados', ['h'], 1],
  ['circle', 'Círculo / cilindro', '⭕', 'Redondas', ['h', 'shell'], 1],
  ['sphere', 'Esfera / cúpula', '🔮', 'Redondas', ['shell'], 1],
  ['ellipsoid', 'Elipsoide', '🥚', 'Redondas', ['h', 'shell'], 1],
  ['cone', 'Cone', '🍦', 'Redondas', ['h', 'shell'], 1],
  ['torus', 'Anel (toro)', '🍩', 'Redondas', ['tube'], 1],
  ['polygon', 'Polígono', '⬡', 'Redondas', ['sides', 'h'], 1],
  ['star', 'Estrela', '⭐', 'Redondas', ['sides', 'h'], 1],
  ['crescent', 'Meia-lua', '🌙', 'Redondas', ['h']],
  ['heart', 'Coração', '❤️', 'Redondas', ['thick'], 1],
  ['octa', 'Diamante (octaedro)', '💎', 'Redondas', ['shell'], 1],
  ['bowl', 'Tigela / cratera', '🥣', 'Redondas', ['shell'], 1],
  ['funnel', 'Funil', '🔻', 'Redondas', ['h', 'shell'], 1],
  ['parabola', 'Sino / parábola', '🔔', 'Redondas', ['h', 'shell'], 1],
  ['hill', 'Colina', '🏔️', 'Terreno', ['h'], 1],
  ['terraced', 'Colina em terraços', '🌄', 'Terreno', ['h', 'gap']],
  ['rolling', 'Terreno ondulado', '🏞️', 'Terreno', ['h', 'gap', 'seed']],
  ['erase', 'Demolir caixa', '💥', 'Terreno', ['h']],
  ['clone', 'Clonar / colar', '📋', 'Edição', []],
];

for (const p of PFLIST) {
  BUILD_MODES.push([`pf_${p[0]}`, p[1], p[2], p[3], PFP[p[0]] || []]);
}

export const BUILD_CATS = [
  'Básico', 'Paredes', 'Pisos', 'Estruturas', 'Telhados',
  'Redondas', 'Terreno', 'Edição', 'Casas', 'Torres', 'Castelos', 'Especiais',
];

export const SLIDERS: Record<string, [number, number, string]> = {
  h: [1, 64, 'Altura'],
  thick: [1, 12, 'Espessura / largura'],
  sides: [3, 24, 'Lados'],
  tube: [1, 12, 'Raio do tubo'],
  gap: [1, 24, 'Espaçamento'],
  win: [1, 12, 'Largura da janela'],
  bulge: [-24, 24, 'Curvatura / altura'],
  turns: [1, 12, 'Voltas'],
  size: [1, 12, 'Tamanho do pincel'],
  seed: [0, 9999, 'Semente (variação)'],
  shell: [1, 6, 'Espessura da casca'],
  pw: [3, 64, 'Largura'],
  pd: [3, 64, 'Profundidade'],
  fl: [1, 12, 'Andares / camadas'],
  fh: [3, 10, 'Altura do andar'],
  rs: [0, 3, 'Telhado (0-3)'],
};

export const HOLLOW_MODES = new Set([
  'floor', 'box', 'roof', 'hip', 'shed', 'pyramid', 'circle', 'sphere',
  'ellipsoid', 'cone', 'torus', 'polygon', 'star', 'heart', 'hill',
  'tunnel', 'ziggurat', 'octa', 'bowl', 'funnel', 'parabola',
]);

export interface CellCoord {
  x: number;
  y: number;
  z: number;
  plane?: boolean;
  air?: boolean;
}

function rngSeed(s: number): () => number {
  let a = (s * 2654435761 + 1013904223) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashId(x: number, y: number, z: number, n: number): number {
  let h = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791);
  h = (h ^ (h >>> 13)) >>> 0;
  return h % n;
}

export interface GeneratedCells {
  cells: number[];
  roles?: number[];
  cnt: number;
  bb: [[number, number, number], [number, number, number]];
  aborted: boolean;
}

const PL_MODES = new Set(['box', 'erase', 'pillar', 'ellipsoid', 'frame']);
const NOMIR_MODES = new Set(['free', 'brush', 'clone']);

export function generateShapeCells(
  mode: string,
  a: CellCoord,
  b: CellCoord,
  cfg: BuildToolConfig,
  maxCount = 50000,
  getBlockAt?: (x: number, y: number, z: number) => number,
): GeneratedCells {
  const mn = Math.min, mx = Math.max, ab = Math.abs, rd = Math.round, fl = Math.floor;
  const T = cfg.thick, H = cfg.h, P2 = Math.PI * 2, sh = cfg.shell, RM = cfg.unl ? 150 : 40;
  const by = b.plane && PL_MODES.has(mode) ? a.y + H - 1 : b.y;
  const x0 = mn(a.x, b.x), x1 = mx(a.x, b.x), z0 = mn(a.z, b.z), z1 = mx(a.z, b.z), y0 = mn(a.y, by), y1 = mx(a.y, by);
  const dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, R = Math.hypot(dx, dz), px = ab(dx) >= ab(dz);

  const cells: number[] = [];
  const seen = new Set<string>();
  const bb: [[number, number, number], [number, number, number]] = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]];
  let cnt = 0;
  let aborted = false;

  const sink = (x: number, y: number, z: number) => {
    if (y < 0 || y > WORLD_MAX_Y || aborted) return;
    const k = `${x},${y},${z}`;
    if (seen.has(k)) return;
    seen.add(k);
    if (cfg.wear > 0 && hashId(x + cfg.seed * 131, y, z, 100) < cfg.wear) return;
    if (cnt >= maxCount) {
      aborted = true;
      return;
    }
    cnt++;
    if (x < bb[0][0]) bb[0][0] = x;
    if (y < bb[0][1]) bb[0][1] = y;
    if (z < bb[0][2]) bb[0][2] = z;
    if (x > bb[1][0]) bb[1][0] = x;
    if (y > bb[1][1]) bb[1][1] = y;
    if (z > bb[1][2]) bb[1][2] = z;
    cells.push(x, y, z);
  };

  const mir = !NOMIR_MODES.has(mode);
  const rp = Math.max(1, cfg.rep);
  const st = cfg.repStep;
  const E = (x: number, y: number, z: number) => {
    for (let r = 0; r < rp; r++) {
      const yy = y + r * st;
      sink(x, yy, z);
      if (mir) {
        if (cfg.mirX) sink(2 * a.x - x, yy, z);
        if (cfg.mirZ) sink(x, yy, 2 * a.z - z);
        if (cfg.mirX && cfg.mirZ) sink(2 * a.x - x, yy, 2 * a.z - z);
      }
    }
  };

  const line3 = (fn: (x: number, y: number, z: number, i: number, n: number) => void) => {
    const n = mx(ab(dx), ab(dy), ab(dz));
    for (let i = 0; i <= n; i++) {
      const f = n ? i / n : 0;
      fn(rd(a.x + dx * f), rd(a.y + dy * f), rd(a.z + dz * f), i, n);
    }
  };
  const line2 = (fn: (x: number, z: number, i: number, n: number) => void) => {
    const n = mx(ab(dx), ab(dz));
    for (let i = 0; i <= n; i++) fn(rd(a.x + (n ? (dx * i) / n : 0)), rd(a.z + (n ? (dz * i) / n : 0)), i, n);
  };
  const pathPerp = (off: (i: number) => number) => {
    let prev: number | null = null;
    line2((x, z, i) => {
      const o = off(i);
      const lo = prev === null ? o : mn(prev, o);
      const hi = prev === null ? o : mx(prev, o);
      for (let q = lo; q <= hi; q++) {
        for (let k = 0; k < T; k++) for (let y = 0; y < H; y++) E(px ? x : x + q + k, a.y + y, px ? z + q + k : z);
      }
      prev = o;
    });
  };
  const polyV = (n: number, r: number, a0: number, r2?: number) => {
    const vs: Array<[number, number]> = [];
    const m = r2 ? 2 * n : n;
    for (let i = 0; i < m; i++) {
      const g = a0 + (i * P2) / m;
      const rr = r2 ? (i % 2 ? r2 : r) : r;
      vs.push([a.x + rr * Math.cos(g), a.z + rr * Math.sin(g)]);
    }
    return vs;
  };
  const inPoly = (vs: Array<[number, number]>, x: number, z: number) => {
    let c = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
      const p = vs[i], q = vs[j];
      if ((p[1] > z) !== (q[1] > z) && x < ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]) + p[0]) c = !c;
    }
    return c;
  };
  const polyDraw = (vs: Array<[number, number]>) => {
    if (!cfg.hollow) {
      let lx = 1e9, hx = -1e9, lz = 1e9, hz = -1e9;
      for (const p of vs) {
        lx = mn(lx, p[0]); hx = mx(hx, p[0]); lz = mn(lz, p[1]); hz = mx(hz, p[1]);
      }
      for (let x = fl(lx); x <= Math.ceil(hx); x++) {
        for (let z = fl(lz); z <= Math.ceil(hz); z++) {
          if (inPoly(vs, x, z)) for (let y = 0; y < H; y++) E(x, a.y + y, z);
        }
      }
    } else {
      for (let i = 0; i < vs.length; i++) {
        const p = vs[i], q = vs[(i + 1) % vs.length];
        const N = Math.ceil(mx(ab(q[0] - p[0]), ab(q[1] - p[1]))) + 1;
        for (let s = 0; s <= N; s++) {
          const x = rd(p[0] + ((q[0] - p[0]) * s) / N);
          const z = rd(p[1] + ((q[1] - p[1]) * s) / N);
          for (let y = 0; y < H; y++) E(x, a.y + y, z);
        }
      }
    }
  };
  const vplane = (U: number, V: number, test: (u: number, v: number) => boolean, edge: boolean) => {
    for (let u = -U; u <= U; u++) {
      for (let v = 0; v <= V; v++) {
        if (!test(u, v)) continue;
        if (edge && test(u + 1, v) && test(u - 1, v) && test(u, v + 1) && test(u, v - 1)) continue;
        for (let k = 0; k < T; k++) E(px ? a.x + u : a.x + k, a.y + v, px ? a.z + k : a.z + u);
      }
    }
  };

  switch (mode) {
    case 'free':
      E(a.x, a.y, a.z);
      break;
    case 'brush': {
      const s = cfg.size, lo = -fl((s - 1) / 2), hi = lo + s - 1, cc = (lo + hi) / 2;
      for (let i = lo; i <= hi; i++) for (let j = lo; j <= hi; j++) for (let k = lo; k <= hi; k++) {
        if (cfg.bshape === 'sphere' && Math.hypot(i - cc, j - cc, k - cc) > s / 2 + 0.01) continue;
        E(a.x + i, a.y + j, a.z + k);
      }
      break;
    }
    case 'line':
      line3((x, y, z) => E(x, y, z));
      break;
    case 'dline':
      line3((x, y, z, i) => { if (i % mx(1, cfg.gap) === 0) E(x, y, z); });
      break;
    case 'curve': {
      const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, cy = (a.y + b.y) / 2 + 2 * cfg.bulge;
      const N = 4 * (ab(dx) + ab(dy) + ab(dz) + ab(cfg.bulge) * 2) + 8;
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = 1 - t;
        E(rd(u * u * a.x + 2 * u * t * cx + t * t * b.x), rd(u * u * a.y + 2 * u * t * cy + t * t * b.y), rd(u * u * a.z + 2 * u * t * cz + t * t * b.z));
      }
      break;
    }
    case 'wave':
      pathPerp((i) => rd(Math.sin((i * P2) / (4 * mx(1, cfg.gap))) * mx(1, ab(cfg.bulge))));
      break;
    case 'zigzag':
      pathPerp((i) => {
        const g = mx(1, cfg.gap), p = (i % (2 * g)) / g;
        return rd((p <= 1 ? p : 2 - p) * mx(1, ab(cfg.bulge)));
      });
      break;
    case 'wall':
      line2((x, z) => { for (let k = 0; k < T; k++) for (let y = 0; y < H; y++) E(px ? x : x + k, a.y + y, px ? z + k : z); });
      break;
    case 'wallwin':
      line2((x, z, i) => {
        const open = i % (cfg.gap + cfg.win) >= cfg.gap;
        for (let k = 0; k < T; k++) for (let y = 0; y < H; y++) {
          if (open && H >= 3 && y >= 1 && y <= H - 2) continue;
          E(px ? x : x + k, a.y + y, px ? z + k : z);
        }
      });
      break;
    case 'crenel':
      line2((x, z, i) => {
        const hh = i % 2 === 0 ? H : H - 1;
        for (let k = 0; k < T; k++) for (let y = 0; y < hh; y++) E(px ? x : x + k, a.y + y, px ? z + k : z);
      });
      break;
    case 'fence':
      line2((x, z, i, n) => {
        const post = i % mx(1, cfg.gap) === 0 || i === n;
        for (let k = 0; k < T; k++) {
          if (post) for (let y = 0; y < H; y++) E(px ? x : x + k, a.y + y, px ? z + k : z);
          else {
            E(px ? x : x + k, a.y + H - 1, px ? z + k : z);
            if (H >= 3) E(px ? x : x + k, a.y + H - 3, px ? z + k : z);
          }
        }
      });
      break;
    case 'roundwall': {
      const R2 = mn(RM, Math.ceil(R) + 2);
      for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
        const d = Math.hypot(i, k);
        if (d > R + 0.3 || d < R - 0.8 - (sh - 1)) continue;
        for (let y = 0; y < H; y++) E(a.x + i, a.y + y, a.z + k);
        if (((i + k) & 1) === 0) E(a.x + i, a.y + H, a.z + k);
      }
      break;
    }
    case 'colonnade':
      line2((x, z, i, n) => {
        if (i % mx(1, cfg.gap) === 0 || i === n) {
          for (let y = 0; y < H; y++) for (let p = 0; p < T; p++) for (let q = 0; q < T; q++) E(x + p, a.y + y, z + q);
        }
      });
      break;
    case 'pillar':
      for (let y = y0; y <= y1; y++) for (let p = 0; p < T; p++) for (let q = 0; q < T; q++) E(a.x + p, y, a.z + q);
      break;
    case 'frame':
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
        if ((x === x0 || x === x1 ? 1 : 0) + (y === y0 || y === y1 ? 1 : 0) + (z === z0 || z === z1 ? 1 : 0) >= 2) E(x, y, z);
      }
      break;
    case 'floor':
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        if (cfg.hollow && x >= x0 + sh && x <= x1 - sh && z >= z0 + sh && z <= z1 - sh) continue;
        E(x, a.y, z);
      }
      break;
    case 'checker':
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (((x - x0) + (z - z0)) % 2 === 0) E(x, a.y, z);
      break;
    case 'stripes': {
      const p = mx(1, cfg.gap) + mx(1, cfg.win);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if ((px ? x - x0 : z - z0) % p < mx(1, cfg.gap)) E(x, a.y, z);
      break;
    }
    case 'lattice': {
      const g = mx(2, cfg.gap);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if ((x - x0) % g === 0 || (z - z0) % g === 0) E(x, a.y, z);
      break;
    }
    case 'honeycomb': {
      const s = mx(3, cfg.gap), rh = s * 0.8660254;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        let d1 = 1e9, d2 = 1e9;
        const rj = rd((z - z0) / rh);
        for (let r = rj - 1; r <= rj + 1; r++) {
          const sx = (r & 1) * (s / 2), ci = rd(((x - x0) - sx) / s);
          for (let c = ci - 1; c <= ci + 1; c++) {
            const d = Math.hypot((x - x0) - (c * s + sx), (z - z0) - r * rh);
            if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
          }
        }
        if (d2 - d1 < 0.9) E(x, a.y, z);
      }
      break;
    }
    case 'target': {
      const R2 = mn(RM, Math.ceil(R) + 1);
      for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
        const d = Math.hypot(i, k);
        if (d <= R + 0.3 && fl(d / mx(1, cfg.gap)) % 2 === 0) E(a.x + i, a.y, a.z + k);
      }
      break;
    }
    case 'flatspiral': {
      const sp = mx(2, cfg.gap);
      let t = 0;
      for (let it = 0; it < 200000 && !aborted; it++) {
        const r = (t * sp) / P2;
        if (r > R + 0.5) break;
        E(a.x + rd(r * Math.cos(t)), a.y, a.z + rd(r * Math.sin(t)));
        t += 0.45 / mx(1, r);
      }
      break;
    }
    case 'maze': {
      const W0 = (x1 - x0) % 2 === 0 ? x1 - x0 + 1 : x1 - x0;
      const D0 = (z1 - z0) % 2 === 0 ? z1 - z0 + 1 : z1 - z0;
      const nx = (W0 - 1) >> 1, nz = (D0 - 1) >> 1;
      if (nx >= 1 && nz >= 1) {
        const g = new Uint8Array(W0 * D0).fill(1), vis = new Uint8Array(nx * nz), rg = rngSeed(cfg.seed);
        const st2: Array<[number, number]> = [[0, 0]];
        vis[0] = 1;
        g[W0 + 1] = 0;
        while (st2.length) {
          const [cx, cz] = st2[st2.length - 1];
          const nb: Array<[number, number]> = [];
          if (cx > 0 && !vis[cz * nx + cx - 1]) nb.push([-1, 0]);
          if (cx < nx - 1 && !vis[cz * nx + cx + 1]) nb.push([1, 0]);
          if (cz > 0 && !vis[(cz - 1) * nx + cx]) nb.push([0, -1]);
          if (cz < nz - 1 && !vis[(cz + 1) * nx + cx]) nb.push([0, 1]);
          if (!nb.length) { st2.pop(); continue; }
          const [mx_, mz_] = nb[fl(rg() * nb.length)];
          const ncx = cx + mx_, ncz = cz + mz_;
          vis[ncz * nx + ncx] = 1;
          g[(2 * ncz + 1) * W0 + 2 * ncx + 1] = 0;
          g[(2 * cz + 1 + mz_) * W0 + 2 * cx + 1 + mx_] = 0;
          st2.push([ncx, ncz]);
        }
        g[W0] = 0;
        g[(D0 - 2) * W0 + W0 - 1] = 0;
        for (let gz = 0; gz < D0; gz++) for (let gx = 0; gx < W0; gx++) {
          if (g[gz * W0 + gx]) for (let y = 0; y < H; y++) E(x0 + gx, a.y + y, z0 + gz);
        }
      }
      break;
    }
    case 'box':
    case 'erase':
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
        if (mode === 'box' && cfg.hollow && x >= x0 + sh && x <= x1 - sh && y >= y0 + sh && y <= y1 - sh && z >= z0 + sh && z <= z1 - sh) continue;
        E(x, y, z);
      }
      break;
    case 'found': {
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        for (let y = a.y; y > a.y - H && y >= 0; y--) {
          const id = getBlockAt ? getBlockAt(x, y, z) : 0;
          if (id !== 0 && id !== 10) break;
          E(x, y, z);
        }
      }
      break;
    }
    case 'stairs': {
      const s = dy < 0 ? -1 : 1;
      line2((x, z, i) => { for (let k = 0; k < T; k++) E(px ? x : x + k, a.y + i * s, px ? z + k : z); });
      break;
    }
    case 'sramp': {
      const s = dy < 0 ? -1 : 1;
      line2((x, z, i) => {
        const top = a.y + i * s;
        for (let k = 0; k < T; k++) for (let y = mn(a.y, top); y <= mx(a.y, top); y++) E(px ? x : x + k, y, px ? z + k : z);
      });
      break;
    }
    case 'spiral':
    case 'helix': {
      const r = mx(2, R), N = Math.ceil(P2 * r * cfg.turns);
      if (mode === 'spiral') for (let y = 0; y <= H; y++) E(a.x, a.y + y, a.z);
      for (let i = 0; i <= N; i++) {
        const g = i / r, y = a.y + fl((i * H) / N);
        if (mode === 'spiral') for (let k = 0; k < T; k++) E(a.x + rd((r - k) * Math.cos(g)), y, a.z + rd((r - k) * Math.sin(g)));
        else for (let k = 0; k < T; k++) E(a.x + rd(r * Math.cos(g)), y + k, a.z + rd(r * Math.sin(g)));
      }
      break;
    }
    case 'arch': {
      let prev: number | null = null;
      line2((x, z, i, n) => {
        const t = n ? i / n : 0.5;
        const yy = a.y + rd(Math.sqrt(mx(0, 1 - (2 * t - 1) * (2 * t - 1))) * cfg.bulge);
        const lo = prev === null ? yy : mn(prev, yy), hi = prev === null ? yy : mx(prev, yy);
        for (let y = lo; y <= hi; y++) for (let k = 0; k < T; k++) E(px ? x : x + k, y, px ? z + k : z);
        prev = yy;
      });
      break;
    }
    case 'bridge':
      line2((x, z, i, n) => {
        const yy = a.y + rd(n ? (dy * i) / n : 0), o = fl(T / 2);
        for (let k = 0; k < T; k++) {
          const ox = px ? 0 : k - o, oz = px ? k - o : 0;
          E(x + ox, yy, z + oz);
          if (T >= 3 && (k === 0 || k === T - 1)) E(x + ox, yy + 1, z + oz);
        }
      });
      break;
    case 'tunnel': {
      const n = mx(ab(dx), ab(dy), ab(dz)), r = cfg.tube;
      const ax = ab(dx) >= ab(dy) && ab(dx) >= ab(dz) ? 0 : ab(dy) >= ab(dz) ? 1 : 2;
      for (let i = 0; i <= n; i++) {
        const f = n ? i / n : 0;
        const cx = rd(a.x + dx * f), cy = rd(a.y + dy * f), cz = rd(a.z + dz * f);
        for (let p = -r - 1; p <= r + 1; p++) for (let q = -r - 1; q <= r + 1; q++) {
          const d = Math.hypot(p, q);
          if (d > r + 0.3 || (cfg.hollow && d < r - 0.8 - (sh - 1))) continue;
          if (cfg.dome && ax !== 1 && p < 0) continue;
          if (ax === 0) E(cx, cy + p, cz + q);
          else if (ax === 2) E(cx + q, cy + p, cz);
          else E(cx + p, cy, cz + q);
        }
      }
      break;
    }
    case 'ziggurat': {
      const hh = mx(1, cfg.gap);
      for (let l = 0; l < H; l++) {
        const ins = l * T, X0 = x0 + ins, X1 = x1 - ins, Z0 = z0 + ins, Z1 = z1 - ins;
        if (X0 > X1 || Z0 > Z1) break;
        for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
          if (cfg.hollow && x > X0 && x < X1 && z > Z0 && z < Z1) continue;
          for (let q = 0; q < hh; q++) E(x, a.y + l * hh + q, z);
        }
      }
      break;
    }
    case 'obelisk':
      for (let y = 0; y < H; y++) {
        const w = mx(1, T - fl((y * (T - 1)) / mx(1, H - 1))), o = fl(w / 2);
        for (let i = 0; i < w; i++) for (let k = 0; k < w; k++) E(a.x - o + i, a.y + y, a.z - o + k);
      }
      E(a.x, a.y + H, a.z);
      if (T >= 2) E(a.x, a.y + H + 1, a.z);
      break;
    case 'pillarring': {
      const N = cfg.sides, r = mx(2, R);
      for (let i = 0; i < N; i++) {
        const g = (i * P2) / N, cx = a.x + rd(r * Math.cos(g)), cz = a.z + rd(r * Math.sin(g));
        for (let y = 0; y < H; y++) for (let p = 0; p < T; p++) for (let q = 0; q < T; q++) E(cx + p, a.y + y, cz + q);
      }
      break;
    }
    case 'vring': {
      const Rr = mx(2, mx(ab(dx), ab(dz)));
      vplane(Rr + 1, 2 * Rr + 1, (u, v) => {
        const d = Math.hypot(u, v - Rr);
        return d <= Rr + 0.3 && d >= Rr + 0.3 - cfg.tube;
      }, false);
      break;
    }
    case 'cross': {
      const L = mx(2, rd(R));
      for (let i = -L; i <= L; i++) for (let p = 0; p < T; p++) for (let q = 0; q < T; q++) {
        E(a.x + i, a.y + p, a.z + q);
        E(a.x + p, a.y + q, a.z + i);
      }
      for (let i = 0; i <= L; i++) for (let p = 0; p < T; p++) for (let q = 0; q < T; q++) E(a.x + p, a.y + i, a.z + q);
      break;
    }
    case 'roof': {
      const ax = x1 - x0 >= z1 - z0;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const top = a.y + (ax ? mn(z - z0, z1 - z) : mn(x - x0, x1 - x));
        const bot = cfg.hollow ? mx(a.y, top - (T - 1)) : a.y;
        for (let y = bot; y <= top; y++) E(x, y, z);
      }
      break;
    }
    case 'hip':
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const top = a.y + mn(x - x0, x1 - x, z - z0, z1 - z);
        const bot = cfg.hollow ? mx(a.y, top - (T - 1)) : a.y;
        for (let y = bot; y <= top; y++) E(x, y, z);
      }
      break;
    case 'shed':
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const top = a.y + (px ? ab(x - a.x) : ab(z - a.z));
        const bot = cfg.hollow ? mx(a.y, top - (T - 1)) : a.y;
        for (let y = bot; y <= top; y++) E(x, y, z);
      }
      break;
    case 'pyramid': {
      const Lm = mx(0, fl(mn(x1 - x0, z1 - z0) / 2)), sc = H / (Lm + 1);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const top = a.y + fl(mn(x - x0, x1 - x, z - z0, z1 - z) * sc);
        const bot = cfg.hollow ? mx(a.y, top - mx(1, Math.ceil(sc)) + 1) : a.y;
        for (let y = bot; y <= top; y++) E(x, y, z);
      }
      break;
    }
    case 'circle': {
      const R2 = mn(RM, Math.ceil(R) + 1);
      for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
        const d = Math.hypot(i, k);
        if (d > R + 0.3 || (cfg.hollow && d < R - 0.8 - (sh - 1))) continue;
        for (let y = 0; y < H; y++) E(a.x + i, a.y + y, a.z + k);
      }
      break;
    }
    case 'sphere': {
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz), R2 = mn(RM, Math.ceil(r) + 1);
      for (let i = -R2; i <= R2; i++) for (let j = cfg.dome ? 0 : -R2; j <= R2; j++) for (let k = -R2; k <= R2; k++) {
        const d = Math.sqrt(i * i + j * j + k * k);
        if (d > r + 0.3 || (cfg.hollow && d < r - 0.9 - (sh - 1))) continue;
        E(a.x + i, a.y + j, a.z + k);
      }
      break;
    }
    case 'ellipsoid': {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
      const rx = (x1 - x0) / 2 + 0.5, ry = (y1 - y0) / 2 + 0.5, rz = (z1 - z0) / 2 + 0.5;
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (q > 1) continue;
        if (cfg.hollow && ((x - cx) / mx(0.5, rx - sh)) ** 2 + ((y - cy) / mx(0.5, ry - sh)) ** 2 + ((z - cz) / mx(0.5, rz - sh)) ** 2 < 1) continue;
        E(x, y, z);
      }
      break;
    }
    case 'cone': {
      const R2 = mn(RM, Math.ceil(R) + 1);
      for (let y = 0; y < H; y++) {
        const ry = R * (1 - y / H) + 0.3;
        for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
          const d = Math.hypot(i, k);
          if (d > ry || (cfg.hollow && d < ry - 1.2 - (sh - 1))) continue;
          E(a.x + i, a.y + y, a.z + k);
        }
      }
      break;
    }
    case 'torus': {
      const tr = cfg.tube, R2 = mn(RM, Math.ceil(R + tr) + 1);
      for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) for (let j = -tr - 1; j <= tr + 1; j++) {
        const d = Math.hypot(Math.hypot(i, k) - R, j);
        if (d > tr + 0.3 || (cfg.hollow && d < tr - 0.9)) continue;
        E(a.x + i, a.y + j, a.z + k);
      }
      break;
    }
    case 'polygon':
      polyDraw(polyV(cfg.sides, mx(1, R), Math.atan2(dz, dx)));
      break;
    case 'star':
      polyDraw(polyV(cfg.sides, mx(2, R), Math.atan2(dz, dx), mx(1, R * 0.45)));
      break;
    case 'crescent': {
      const R2 = mn(RM, Math.ceil(R) + 1), g = Math.atan2(dz, dx), ox = Math.cos(g) * R * 0.4, oz = Math.sin(g) * R * 0.4;
      for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
        if (Math.hypot(i, k) > R + 0.3 || Math.hypot(i - ox, k - oz) <= R * 0.85) continue;
        for (let y = 0; y < H; y++) E(a.x + i, a.y + y, a.z + k);
      }
      break;
    }
    case 'heart': {
      const Rr = mx(3, mx(ab(dx), ab(dz))), s = Rr / 1.25;
      vplane(Math.ceil(1.4 * s), Math.ceil(2.5 * s), (u, v) => {
        const X = u / s, Y = v / s - 1.05;
        return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
      }, cfg.hollow);
      break;
    }
    case 'octa': {
      const r = rd(Math.sqrt(dx * dx + dy * dy + dz * dz)), R2 = mn(RM, r);
      for (let i = -R2; i <= R2; i++) for (let j = -R2; j <= R2; j++) for (let k = -R2; k <= R2; k++) {
        const s = ab(i) + ab(j) + ab(k);
        if (s > r || (cfg.hollow && s < r - (sh - 1)) || (cfg.dome && j < 0)) continue;
        E(a.x + i, a.y + j, a.z + k);
      }
      break;
    }
    case 'bowl': {
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz), R2 = mn(RM, Math.ceil(r) + 1);
      for (let i = -R2; i <= R2; i++) for (let j = -R2; j <= 0; j++) for (let k = -R2; k <= R2; k++) {
        const d = Math.sqrt(i * i + j * j + k * k);
        if (d > r + 0.3 || (cfg.hollow && d < r - 0.9 - (sh - 1))) continue;
        E(a.x + i, a.y + j, a.z + k);
      }
      break;
    }
    case 'funnel':
    case 'parabola': {
      const R2 = mn(RM, Math.ceil(R) + 1);
      for (let y = 0; y < H; y++) {
        const ry = (mode === 'funnel' ? (R * (y + 1)) / H : R * (1 - (y / H) * (y / H))) + 0.3;
        for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
          const d = Math.hypot(i, k);
          if (d > ry || (cfg.hollow && d < ry - 1.2 - (sh - 1))) continue;
          E(a.x + i, a.y + y, a.z + k);
        }
      }
      break;
    }
    case 'hill':
    case 'terraced': {
      const R2 = mn(RM, Math.ceil(R) + 1), g = mx(1, cfg.gap);
      for (let i = -R2; i <= R2; i++) for (let k = -R2; k <= R2; k++) {
        const d = Math.hypot(i, k);
        if (d > R) continue;
        let yh = fl(H * (1 - (d / mx(1, R)) ** 2));
        if (mode === 'terraced') yh = fl(yh / g) * g;
        if (yh < 0) continue;
        for (let y = cfg.hollow && mode === 'hill' ? yh : 0; y <= yh; y++) E(a.x + i, a.y + y, a.z + k);
      }
      break;
    }
    case 'rolling': {
      const f = P2 / mx(2, cfg.gap * 2), p1 = cfg.seed * 1.7, p2 = cfg.seed * 2.3;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const yh = rd((Math.sin(x * f + p1) + Math.sin(z * f * 0.8 + p2) + Math.sin((x + z) * f * 0.5 + p1 * 0.5)) / 3 * H / 2 + H / 2);
        for (let y = 0; y <= yh; y++) E(x, a.y + y, z);
      }
      break;
    }
    default:
      E(a.x, a.y, a.z);
  }

  return { cells, cnt, bb, aborted };
}

export function generatePrefabCells(
  prefabId: string,
  origin: CellCoord,
  cfg: BuildToolConfig,
): GeneratedCells {
  const def = PFLIST.find((p) => p[0] === prefabId);
  const P: PrefabParams = {
    w: cfg.pw || def?.[4].w || 9,
    d: cfg.pd || def?.[4].d || 9,
    fl: cfg.fl || def?.[4].fl || 1,
    fh: cfg.fh || def?.[4].fh || 4,
    rs: cfg.rs ?? def?.[4].rs ?? 0,
    seed: cfg.seed ?? def?.[4].seed ?? 1,
  };
  const m = new Map<string, [number, number, number, number]>();
  const s = (x: number, y: number, z: number, r: number) => {
    const k = `${x},${y},${z}`;
    if (!r) m.delete(k);
    else m.set(k, [x, y, z, r]);
  };
  const b = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r: number) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) s(x, y, z, r);
  };
  const ring = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, r: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      if (x === x0 || x === x1 || z === z0 || z === z1) s(x, y, z, r);
    }
  };
  const cyl = (cx: number, cz: number, R: number, y0: number, y1: number, r: number, hol = false) => {
    for (let y = y0; y <= y1; y++) for (let i = -R; i <= R; i++) for (let k = -R; k <= R; k++) {
      const d = Math.hypot(i, k);
      if (d > R + 0.3 || (hol && d < R - 0.8)) continue;
      s(cx + i, y, cz + k, r);
    }
  };
  const cone = (cx: number, cz: number, R: number, y0: number, r: number) => {
    for (let i = 0; i <= R; i++) cyl(cx, cz, R - i, y0 + i, y0 + i, r, false);
  };
  const door = (x: number, y: number, z: number, h: number) => {
    for (let i = 0; i < h; i++) s(x, y + i, z, 0);
  };
  const win = (x0: number, z0: number, x1: number, z1: number, y: number, step: number, r = 5) => {
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      if (!(x === x0 || x === x1 || z === z0 || z === z1)) continue;
      if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
      if (((x - x0) + (z - z0)) % step === 1 && m.has(`${x},${y},${z}`)) s(x, y, z, r);
    }
  };
  const merl = (x0: number, z0: number, x1: number, z1: number, y: number, r: number) => {
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      if ((x === x0 || x === x1 || z === z0 || z === z1) && (x + z) % 2 === 0) s(x, y, z, r);
    }
  };
  const rf = (x0: number, z0: number, x1: number, z1: number, y: number, st: number, ov: number) => {
    const X0 = x0 - ov, X1 = x1 + ov, Z0 = z0 - ov, Z1 = z1 + ov;
    if (st === 2) {
      b(X0, y, Z0, X1, y, Z1, 2);
      for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) if (x === X0 || x === X1 || z === Z0 || z === Z1) s(x, y + 1, z, 4);
      return y + 1;
    }
    const ax = x1 - x0 >= z1 - z0;
    let top = y;
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      const l = st === 1 ? Math.min(x - X0, X1 - x, z - Z0, Z1 - z) : st === 3 ? Math.min(Math.floor((z - Z0) * 0.75), 6) : ax ? Math.min(z - Z0, Z1 - z) : Math.min(x - X0, X1 - x);
      s(x, y + l, z, 2);
      top = Math.max(top, y + l);
    }
    return top;
  };

  const fl = Math.floor, mx = Math.max, mn = Math.min;
  const w = mx(5, P.w), d = mx(5, P.d), h = P.fh, F = P.fl;
  switch (prefabId) {
    case 'cabin':
    case 'cottage':
    case 'stilt':
      b(0, 0, 0, w - 1, 0, d - 1, 3);
      ring(0, 0, w - 1, d - 1, 1, h, 1);
      door(fl(w / 2), 1, 0, 2);
      win(0, 0, w - 1, d - 1, 2, 3);
      rf(0, 0, w - 1, d - 1, h + 1, P.rs, 1);
      break;
    case 'house2':
    case 'modern':
    case 'keep':
      b(0, 0, 0, w - 1, 0, d - 1, 3);
      ring(0, 0, w - 1, d - 1, 1, F * h, 1);
      for (let f = 1; f <= F; f++) b(1, f * h, 1, w - 2, f * h, d - 2, 3);
      for (let f = 0; f < F; f++) win(0, 0, w - 1, d - 1, f * h + 2, 3);
      door(fl(w / 2), 1, 0, 2);
      rf(0, 0, w - 1, d - 1, F * h + 1, P.rs, 1);
      break;
    case 'aframe': {
      const W = w | 1, H2 = fl(W / 2) + 1;
      b(0, 0, 0, W - 1, 0, d - 1, 3);
      for (let y = 0; y < H2; y++) {
        const ax0 = y, ax1 = W - 1 - y;
        if (ax0 > ax1) break;
        for (let z = 0; z < d; z++) { s(ax0, y + 1, z, 2); s(ax1, y + 1, z, 2); }
        for (let x = ax0 + 1; x < ax1; x++) { s(x, y + 1, 0, 5); s(x, y + 1, d - 1, 1); }
      }
      door(fl(W / 2), 1, 0, 2);
      break;
    }
    case 'roundhouse':
    case 'roundtower':
    case 'wizard':
    case 'lighthouse':
    case 'windmill': {
      const R = mx(3, fl(mn(w, d) / 2));
      const H2 = F * h;
      cyl(R, R, R, 0, 0, 3, false);
      cyl(R, R, R, 1, H2, 1, true);
      for (let f = 1; f <= F; f++) cyl(R, R, R - 1, f * h, f * h, 3, false);
      door(R, 1, 0, 2);
      cone(R, R, R + 1, H2 + 1, 2);
      break;
    }
    case 'watchtower':
    case 'clock':
    case 'belfry': {
      const H2 = F * h;
      b(0, 0, 0, w - 1, 0, w - 1, 3);
      ring(0, 0, w - 1, w - 1, 1, H2, 1);
      for (let f = 1; f <= F; f++) b(1, f * h, 1, w - 2, f * h, w - 2, 3);
      door(fl(w / 2), 1, 0, 2);
      b(-1, H2 + 1, -1, w, H2 + 1, w, 3);
      merl(-1, -1, w, w, H2 + 2, 1);
      break;
    }
    case 'castle_s':
    case 'castle_l':
    case 'fort':
    case 'ruins': {
      const H2 = h + 3;
      b(0, 0, 0, w - 1, 0, d - 1, 3);
      ring(0, 0, w - 1, d - 1, 1, H2, 1);
      merl(0, 0, w - 1, d - 1, H2 + 1, 1);
      for (const [cx, cz] of [[0, 0], [w - 1, 0], [0, d - 1], [w - 1, d - 1]]) {
        cyl(cx, cz, 2, 0, H2 + 3, 1, false);
        cone(cx, cz, 3, H2 + 4, 2);
      }
      door(fl(w / 2), 1, 0, 3);
      break;
    }
    case 'pyramid_e': {
      const W = mx(11, w) | 1, H2 = fl(W / 2) + 1;
      for (let y = 0; y < H2; y++) ring(y, y, W - 1 - y, W - 1 - y, y, y, 1);
      b(0, 0, 0, W - 1, 0, W - 1, 3);
      door(fl(W / 2), 1, 0, 2);
      s(fl(W / 2), H2 - 1, fl(W / 2), 6);
      break;
    }
    case 'ship': {
      const W = mx(7, w) | 1, c = fl(W / 2);
      for (let z = 0; z < d; z++) {
        const t = z > d * 0.7 ? mx(0.15, 1 - (z - d * 0.7) / (d * 0.3)) : 1;
        for (let y = 0; y < 3; y++) {
          const hw = Math.round(c * t * (0.55 + y * 0.2));
          for (let x = c - hw; x <= c + hw; x++) s(x, y, z, x === c - hw || x === c + hw || y === 0 ? 1 : 3);
        }
      }
      const mz = fl(d * 0.4), H2 = h + 6;
      for (let y = 3; y <= H2; y++) s(c, y, mz, 4);
      b(c - 3, H2 - 4, mz + 1, c + 3, H2 - 1, mz + 1, 2);
      break;
    }
    default:
      b(0, 0, 0, w - 1, 0, d - 1, 3);
      ring(0, 0, w - 1, d - 1, 1, h, 1);
      door(fl(w / 2), 1, 0, 2);
      rf(0, 0, w - 1, d - 1, h + 1, P.rs, 1);
      break;
  }

  const cells: number[] = [];
  const roles: number[] = [];
  const bb: [[number, number, number], [number, number, number]] = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]];
  const rot = cfg.rot & 3;
  const sc = Math.max(1, Math.min(6, cfg.scale || 1));

  let minY = 1e9, minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  const rotList: Array<[number, number, number, number]> = [];
  for (const [vx, vy, vz, vr] of m.values()) {
    const fx = cfg.flip ? -vx : vx;
    const rx = rot === 1 ? vz : rot === 2 ? -fx : rot === 3 ? -vz : fx;
    const rz = rot === 1 ? -fx : rot === 2 ? -vz : rot === 3 ? fx : vz;
    if (vy < minY) minY = vy;
    if (rx < minX) minX = rx;
    if (rx > maxX) maxX = rx;
    if (rz < minZ) minZ = rz;
    if (rz > maxZ) maxZ = rz;
    rotList.push([rx, vy, rz, vr]);
  }
  const cx = Math.floor((minX + maxX) / 2);
  const cz = Math.floor((minZ + maxZ) / 2);

  for (const [rx, vy, rz, vr] of rotList) {
    for (let sx = 0; sx < sc; sx++) for (let sy = 0; sy < sc; sy++) for (let sz = 0; sz < sc; sz++) {
      const X = origin.x + (rx - cx) * sc + sx;
      const Y = origin.y + (vy - minY) * sc + sy;
      const Z = origin.z + (rz - cz) * sc + sz;
      if (Y < 0 || Y > WORLD_MAX_Y) continue;
      cells.push(X, Y, Z);
      roles.push(vr);
      if (X < bb[0][0]) bb[0][0] = X;
      if (Y < bb[0][1]) bb[0][1] = Y;
      if (Z < bb[0][2]) bb[0][2] = Z;
      if (X > bb[1][0]) bb[1][0] = X;
      if (Y > bb[1][1]) bb[1][1] = Y;
      if (Z > bb[1][2]) bb[1][2] = Z;
    }
  }

  return { cells, roles, cnt: roles.length, bb, aborted: false };
}
