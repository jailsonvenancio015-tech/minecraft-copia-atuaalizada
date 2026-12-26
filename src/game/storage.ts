/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Offline-only local storage & IndexedDB persistence for worlds,
 * custom blocks, hotbar, local profile/skin, favorites, and settings.
 */

import type { BlockDef, KeyBinds, LocalProfile, PerfConfig, WorldSaveData } from '../types/game.ts';
import { applyPlantDefaults, cloneDefaultRegistry } from './blocks.ts';

const DB_NAME = 'WorldBlockOrbisDB';
const DB_VER = 1;

export const DEFAULT_KEYBINDS: KeyBinds = {
  perspective: 'F5',
  chat: 'KeyT',
  inventory: 'KeyE',
  fly: 'KeyF',
  collision: 'KeyV',
  buildTools: 'KeyB',
  structures: 'F7',
  flashlight: 'KeyL',
  debug: 'F3',
  respawn: 'KeyR',
  zoom: 'KeyC',
  hideHud: 'KeyH',
  simRender: 'KeyP',
};

export const DEFAULT_PERF_CONFIG: PerfConfig = {
  preset: 'balanced',
  shadows: false,
  shadowQuality: 'medium',
  shadowDist: 72,
  shadowBlur: 'soft',
  shadowIntensity: 1.0,
  shadowBias: -0.0004,
  shadowNBias: 0.04,
  shadowSnap: true,
  shadowEvery: 2,
  renderDist: 5,
  fog: true,
  fogDensity: 1.0,
  clouds: true,
  fov: 75,
  zoomFov: 28,
  audio: true,
  pixelRatio: 100,
  bobbing: true,
  bobIntensity: 100,
  playerSpeed: 1.0,
  jumpBlocks: 1.15,
  doubleJump: true,
  doubleJumpHeight: 3,
  jumpParticles: true,
  fallDamage: true,
  flyMult: 1.25,
  sprintMult: 1.0,
  gravityMult: 1.0,
  actionDelay: 110,
  autoSaveSec: 25,
  autoSprint: false,
  invertY: false,
  mouseSens: 1.0,
  simRender: true,
  simFarDist: 280,
  simRatio: 100,
  simStep: 4,
  simSmooth: true,
  lodRings: true,
  lodFlat: false,
  dynRes: false,
  dynTarget: 60,
  chunksPerFrame: 2,
  particleDensity: 1.0,
  particlesOn: true,
  particleMax: 160,
  waterOverlay: true,
  waterBubbles: true,
  waterDrown: true,
  waterClarity: 100,
  waterAirSec: 15,
  gammaDay: 1.0,
  gammaEvening: 1.0,
  gammaNight: 1.0,
  dayNightAuto: false,
  dayNightDuration: 420,
  ambientMult: 1.0,
  sunMult: 1.0,
  lightCap: 1.0,
  pointCap: 4,
  emissiveCap: 1.0,
  lightRange: 10,
  maxLights: 6,
  lightBrightness: 1.0,
  darknessLevel: 0.25,
  exposure: 1.08,
  toneMapMode: 1,
  rtxOn: false,
  rtxRefl: 0.5,
  hudScale: 100,
  hideHotbar: false,
  crosshairStyle: 'classic',
  crosshairColor: '#ffffff',
  crosshairSize: 16,
  crosshairOutline: true,
  showDebug: false,
  edgeSafe: true,
  airAssist: false,
  respawnGrace: 1.2,
  deathFlash: true,
  showDeathCount: false,
  menuBgMode: '3d',
  menuBgImage: '',
  keybinds: { ...DEFAULT_KEYBINDS },
};

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('saves')) {
          db.createObjectStore('saves', { keyPath: 'name' });
        }
        if (!db.objectStoreNames.contains('global')) {
          db.createObjectStore('global');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function listSavedWorlds(): Promise<WorldSaveData[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('saves', 'readonly');
      const store = tx.objectStore('saves');
      const req = store.getAll();
      req.onsuccess = () => {
        const arr = (req.result as WorldSaveData[]) || [];
        arr.sort((a, b) => (b.lastPlayed || b.savedAt || 0) - (a.lastPlayed || a.savedAt || 0));
        resolve(arr);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function loadWorldSave(name: string): Promise<WorldSaveData | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('saves', 'readonly');
      const req = tx.objectStore('saves').get(name);
      req.onsuccess = () => resolve((req.result as WorldSaveData) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveWorldRecord(save: WorldSaveData): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('saves', 'readwrite');
      tx.objectStore('saves').put({ ...save, savedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function deleteWorldRecord(name: string): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('saves', 'readwrite');
      tx.objectStore('saves').delete(name);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function loadCustomBlocks(): Promise<Record<number, BlockDef>> {
  const db = await openDb();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('global', 'readonly');
      const req = tx.objectStore('global').get('customBlocks');
      req.onsuccess = () => {
        const res = (req.result as Record<number, BlockDef>) || {};
        applyPlantDefaults(res);
        resolve(res);
      };
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

export async function saveCustomBlocks(blocks: Record<number, BlockDef>): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('global', 'readwrite');
      tx.objectStore('global').put(blocks, 'customBlocks');
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export function createMergedDefaultBlocks(): Record<number, BlockDef> {
  return cloneDefaultRegistry();
}

const PERF_KEY = 'wb_orbis_perf_v1';
export function loadPerfConfig(): PerfConfig {
  try {
    const raw = localStorage.getItem(PERF_KEY);
    if (!raw) return { ...DEFAULT_PERF_CONFIG, keybinds: { ...DEFAULT_KEYBINDS } };
    const parsed = JSON.parse(raw) as Partial<PerfConfig>;
    return {
      ...DEFAULT_PERF_CONFIG,
      ...parsed,
      keybinds: { ...DEFAULT_KEYBINDS, ...(parsed.keybinds || {}) },
    };
  } catch {
    return { ...DEFAULT_PERF_CONFIG, keybinds: { ...DEFAULT_KEYBINDS } };
  }
}

export function savePerfConfig(cfg: PerfConfig): void {
  try {
    localStorage.setItem(PERF_KEY, JSON.stringify(cfg));
  } catch {
    // ignore quota errors
  }
}

const HOTBAR_KEY = 'wb_orbis_hotbar_v1';
export function loadSharedHotbar(): { hotbar: number[]; selectedSlot: number } {
  const fallback = { hotbar: [4, 2, 5, 95, 9, 176, 150, 40], selectedSlot: 0 };
  try {
    const raw = localStorage.getItem(HOTBAR_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as { hotbar?: number[]; selectedSlot?: number };
    if (!Array.isArray(p.hotbar) || p.hotbar.length !== 8) return fallback;
    return {
      hotbar: p.hotbar.map((n) => Number(n) || 2),
      selectedSlot: Math.max(0, Math.min(7, Number(p.selectedSlot) || 0)),
    };
  } catch {
    return fallback;
  }
}

export function saveSharedHotbar(hotbar: number[], selectedSlot: number): void {
  try {
    localStorage.setItem(HOTBAR_KEY, JSON.stringify({ hotbar: hotbar.slice(0, 8), selectedSlot }));
  } catch {
    // ignore
  }
}

const PROFILE_KEY = 'wb_orbis_profile_v1';
export function loadLocalProfile(): LocalProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { name: 'Explorador', skinDataUrl: '', skinModel: 'classic' };
    const p = JSON.parse(raw) as Partial<LocalProfile>;
    return {
      name: p.name || 'Explorador',
      skinDataUrl: p.skinDataUrl || '',
      skinModel: p.skinModel === 'slim' ? 'slim' : 'classic',
    };
  } catch {
    return { name: 'Explorador', skinDataUrl: '', skinModel: 'classic' };
  }
}

export function saveLocalProfile(profile: LocalProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

const FAV_KEY = 'wb_orbis_favs_v1';
export function loadFavorites(): number[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [4, 2, 95, 176, 150, 9];
  } catch {
    return [4, 2, 95, 176, 150, 9];
  }
}

export function saveFavorites(ids: number[]): void {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids.slice(0, 120)));
  } catch {
    // ignore
  }
}
