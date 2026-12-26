/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BlockDef,
  ChatMessage,
  HytaleZoneId,
  LocalProfile,
  PerfConfig,
  StructureBuildConfig,
  WorldConfig,
  WorldSaveData,
} from './types/game.ts';
import { cloneDefaultRegistry, mergeExtraBlocks } from './game/blocks.ts';
import { getMcxBlocks } from './game/data/mcxLoader.ts';
import { parseOfflineCommand } from './game/commands.ts';
import {
  DEFAULT_PERF_CONFIG,
  deleteWorldRecord,
  listSavedWorlds,
  loadCustomBlocks,
  loadFavorites,
  loadLocalProfile,
  loadPerfConfig,
  loadSharedHotbar,
  saveCustomBlocks,
  saveFavorites,
  saveLocalProfile,
  savePerfConfig,
  saveSharedHotbar,
  saveWorldRecord,
} from './game/storage.ts';
import { GameEngine, type HudSnapshot } from './game/engine/GameEngine.ts';
import { TitleScreen } from './components/TitleScreen.tsx';
import { GameHUD } from './components/GameHUD.tsx';
import { WorldsModal } from './components/WorldsModal.tsx';
import { CreativeInventoryModal } from './components/CreativeInventoryModal.tsx';
import { BuildToolsModal } from './components/BuildToolsModal.tsx';
import { StructureBuilderModal } from './components/StructureBuilderModal.tsx';
import { BlockCreatorModal } from './components/BlockCreatorModal.tsx';
import { SkinStudioModal } from './components/SkinStudioModal.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';
import { PauseModal } from './components/PauseModal.tsx';
import { CommandOverlay } from './components/CommandOverlay.tsx';

type ActiveModal =
  | null
  | 'worlds'
  | 'worlds_create'
  | 'inventory'
  | 'build_tools'
  | 'structures'
  | 'block_creator'
  | 'skin'
  | 'settings'
  | 'pause'
  | 'commands';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  gameMode: 'creative',
  worldName: 'Orbis',
  fps: 60,
  x: 0,
  y: 24,
  z: 0,
  yaw: 0,
  zoneId: 'emerald_grove',
  zoneName: 'Bosque Esmeralda',
  zoneTier: 'Zona 1',
  zoneAccent: '#34d399',
  biomeName: 'Planícies Esmeralda',
  timeMode: 0,
  weather: 'clear',
  perspective: 'first',
  flying: false,
  noclip: false,
  crouching: false,
  flashlight: false,
  pointerLocked: false,
  hp: 20,
  maxHp: 20,
  food: 20,
  maxFood: 20,
  waterOverlay: {
    active: false,
    darknessOpacity: 0,
    raysOpacity: 0,
    atSurface: false,
    airRatio: 1,
    bubblesCount: 10,
  },
  targetBlockId: 0,
  targetBlockName: '',
  targetDistance: 0,
  loadedChunks: 0,
  queuedChunks: 0,
  changesCount: 0,
  loadProgress: 1,
  buildMode: 'normal',
  buildAnchorSet: false,
  undoCount: 0,
  redoCount: 0,
  structurePreviewActive: false,
  deathFlash: false,
  toastText: '',
  activeEffect: '',
};

function createStarterOrbisWorld(name = 'Orbis'): WorldSaveData {
  return {
    name,
    savedAt: Date.now(),
    lastPlayed: Date.now(),
    config: {
      seed: 202604,
      worldType: 'orbis',
      biomePreference: 'mixed',
      startZone: 'emerald_grove',
      zoneScale: 1.0,
      mountainStrength: 1.0,
      riverStrength: 1.0,
      caveDensity: 1.0,
      enableSubJungle: true,
      enableFloatingIslands: true,
      enableTrees: true,
      enableStructures: true,
      enableDecor: true,
      enableCaves: true,
      enableRavines: true,
      terrainScale: 1.0,
      seaLevel: 16,
      startTime: 0,
    },
    changes: [],
    timeMode: 0,
    weather: 'clear',
  };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [registry, setRegistry] = useState<Record<number, BlockDef>>(() => {
    const base = cloneDefaultRegistry();
    return mergeExtraBlocks(base, getMcxBlocks());
  });
  const [customBlocks, setCustomBlocks] = useState<Record<number, BlockDef>>({});
  const [worlds, setWorlds] = useState<WorldSaveData[]>([]);
  const [perf, setPerf] = useState<PerfConfig>(() => loadPerfConfig());
  const [profile, setProfile] = useState<LocalProfile>(() => loadLocalProfile());
  const [favorites, setFavorites] = useState<number[]>(() => loadFavorites());
  const [hotbarState, setHotbarState] = useState(() => loadSharedHotbar());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [editingBlock, setEditingBlock] = useState<BlockDef | undefined>(undefined);
  const [showDebug, setShowDebug] = useState(false);
  const [hideHud, setHideHud] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const modalRef = useRef<ActiveModal>(null);
  const hudRef = useRef<HudSnapshot>(INITIAL_HUD);
  const worldsRef = useRef<WorldSaveData[]>([]);
  const regRef = useRef<Record<number, BlockDef>>(registry);
  const hotbarRef = useRef(hotbarState);

  modalRef.current = modal;
  hudRef.current = hud;
  worldsRef.current = worlds;
  regRef.current = registry;
  hotbarRef.current = hotbarState;

  const pushMsg = useCallback((text: string, kind: ChatMessage['kind'] = 'info') => {
    setMessages((prev) => [
      ...prev.slice(-40),
      { id: `${Date.now()}-${Math.random()}`, senderName: 'Orbis', text, kind, timestamp: Date.now() },
    ]);
  }, []);

  const persistWorld = useCallback(async (save: WorldSaveData) => {
    await saveWorldRecord(save);
    const updated = await listSavedWorlds();
    setWorlds(updated);
  }, []);

  // Mount WebGL GameEngine once outside React HUD re-renders
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const engine = new GameEngine({
      container: mount,
      registry: regRef.current,
      perf: loadPerfConfig() || DEFAULT_PERF_CONFIG,
      onHudUpdate: (snap) => setHud(snap),
      onAutoSave: (save) => {
        void saveWorldRecord(save);
      },
    });
    engineRef.current = engine;

    const savedProfile = loadLocalProfile();
    if (savedProfile.skinDataUrl) {
      engine.setSkin(savedProfile.skinDataUrl, savedProfile.skinModel);
    }
    const savedBar = loadSharedHotbar();
    engine.setHotbar(savedBar.hotbar, savedBar.selectedSlot);

    // Load IndexedDB worlds & custom blocks
    void (async () => {
      const [loadedWorlds, loadedCustom] = await Promise.all([
        listSavedWorlds(),
        loadCustomBlocks(),
      ]);
      setWorlds(loadedWorlds);
      setCustomBlocks(loadedCustom);
      if (Object.keys(loadedCustom).length > 0) {
        const merged = { ...regRef.current, ...loadedCustom };
        setRegistry(merged);
        engine.syncRegistry(merged);
      }

      // ?autostart=1 support (Ultra Mode direct gameplay entry)
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const target = loadedWorlds[0] || createStarterOrbisWorld('Orbis');
        engine.loadWorld(target);
        if (loadedWorlds.length === 0) {
          void saveWorldRecord(target).then(() => listSavedWorlds().then(setWorlds));
        }
      }
    })();

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Handlers
  const startWorld = useCallback((save: WorldSaveData) => {
    const engine = engineRef.current;
    if (!engine) return;
    setModal(null);
    engine.loadWorld({ ...save, lastPlayed: Date.now() });
    void persistWorld({ ...save, lastPlayed: Date.now() });
  }, [persistWorld]);

  const handleQuickPlay = useCallback(() => {
    const list = worldsRef.current;
    if (list.length > 0) {
      startWorld(list[0]);
    } else {
      startWorld(createStarterOrbisWorld('Orbis'));
    }
  }, [startWorld]);

  const handleCreateWorld = useCallback(
    (name: string, config: WorldConfig, startMode: 'creative' | 'survival') => {
      const save: WorldSaveData = {
        name,
        savedAt: Date.now(),
        lastPlayed: Date.now(),
        config: {
          ...config,
          sv: startMode === 'survival'
            ? {
                v: 1,
                mode: 'survival',
                hp: 20,
                food: 20,
                sat: 5,
                exh: 0,
                inv: Array(36).fill(null),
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
                rules: { keep: false, fluids: true, growth: 1, hunger: true, dmg: true },
                cHot: null,
                islands: [],
              }
            : null,
        },
        changes: [],
        timeMode: config.startTime ?? 0,
        weather: 'clear',
      };
      startWorld(save);
    },
    [startWorld],
  );

  const handleDeleteWorld = useCallback(async (name: string) => {
    await deleteWorldRecord(name);
    setWorlds(await listSavedWorlds());
  }, []);

  const handleDuplicateWorld = useCallback(async (w: WorldSaveData) => {
    const copy: WorldSaveData = {
      ...w,
      name: `${w.name} (Cópia)`,
      savedAt: Date.now(),
      lastPlayed: Date.now(),
    };
    await persistWorld(copy);
  }, [persistWorld]);

  const handleExportWorld = useCallback((w: WorldSaveData) => {
    const blob = new Blob([JSON.stringify(w, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${w.name.replace(/[^\w-]+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImportWorld = useCallback(async (file: File) => {
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt) as WorldSaveData;
      if (!parsed.name || !parsed.config) return;
      await persistWorld({ ...parsed, savedAt: Date.now(), lastPlayed: Date.now() });
    } catch {
      // ignore invalid JSON
    }
  }, [persistWorld]);

  const handleAssignSlot = useCallback((slotIdx: number, blockId: number) => {
    setHotbarState((prev) => {
      const next = [...prev.hotbar];
      next[slotIdx] = blockId;
      saveSharedHotbar(next, slotIdx);
      engineRef.current?.setHotbar(next, slotIdx);
      return { hotbar: next, selectedSlot: slotIdx };
    });
  }, []);

  const handleSelectSlot = useCallback((idx: number) => {
    setHotbarState((prev) => {
      saveSharedHotbar(prev.hotbar, idx);
      engineRef.current?.setHotbar(prev.hotbar, idx);
      return { ...prev, selectedSlot: idx };
    });
  }, []);

  const handleSaveCustomBlock = useCallback(
    (def: BlockDef) => {
      const nextCustom = { ...customBlocks, [def.id]: def };
      setCustomBlocks(nextCustom);
      void saveCustomBlocks(nextCustom);
      const merged = { ...registry, [def.id]: def };
      setRegistry(merged);
      engineRef.current?.syncRegistry(merged);
      handleAssignSlot(hotbarRef.current.selectedSlot, def.id);
    },
    [customBlocks, registry, handleAssignSlot],
  );

  const handleToggleFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveFavorites(next);
      return next;
    });
  }, []);

  const handlePerfChange = useCallback((next: PerfConfig) => {
    setPerf(next);
    savePerfConfig(next);
    engineRef.current?.applyPerfConfig(next);
  }, []);

  const handleSaveProfile = useCallback((p: LocalProfile) => {
    setProfile(p);
    saveLocalProfile(p);
    engineRef.current?.setSkin(p.skinDataUrl, p.skinModel);
  }, []);

  const closeModalAndResume = useCallback(() => {
    setModal(null);
    if (hudRef.current.mode === 'paused') {
      engineRef.current?.setPaused(false);
    } else {
      engineRef.current?.resumeFromModal();
    }
  }, []);

  const handleExecuteCommand = useCallback(
    (raw: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      const action = parseOfflineCommand(raw);
      pushMsg(`> ${raw}`, 'command');

      switch (action.type) {
        case 'help':
          pushMsg(action.message, 'info');
          break;
        case 'error':
          pushMsg(action.message, 'error');
          break;
        case 'time':
          engine.setTimeMode(action.timeMode);
          pushMsg(`Hora alterada para ${action.label}.`, 'system');
          break;
        case 'weather':
          engine.setWeather(action.weather);
          pushMsg(`Clima alterado para ${action.label}.`, 'system');
          break;
        case 'zone':
          engine.teleportToZone(action.zone);
          pushMsg(`Indo para ${action.label}...`, 'system');
          break;
        case 'tp_coords':
          engine.teleportToBlocks(action.x, action.y, action.z);
          pushMsg(`Teleportado para ${action.x}, ${action.y}, ${action.z}.`, 'system');
          break;
        case 'gamemode':
          engine.setGameMode(action.mode);
          pushMsg(`Modo alterado para ${action.mode === 'creative' ? 'Criativo' : 'Sobrevivência'}.`, 'system');
          break;
        case 'fly':
          engine.toggleFly();
          break;
        case 'heal':
          engine.healPlayer();
          pushMsg('Vida restaurada.', 'system');
          break;
        case 'feed':
          engine.feedPlayer();
          pushMsg('Fome restaurada.', 'system');
          break;
        case 'spawn':
          engine.respawnPlayer();
          break;
        case 'setspawn':
          engine.setRespawnHere();
          pushMsg('Respawn salvo aqui.', 'system');
          break;
        case 'save': {
          const snap = engine.buildSaveSnapshot();
          void persistWorld(snap);
          pushMsg(`Mundo "${snap.name}" salvo localmente.`, 'system');
          break;
        }
        case 'give': {
          const q = action.term.toLowerCase();
          const numId = Number(action.term);
          const found =
            Number.isFinite(numId) && regRef.current[numId]
              ? regRef.current[numId]
              : Object.values(regRef.current).find((b) =>
                  b.name.toLowerCase().includes(q),
                );
          if (found) {
            handleAssignSlot(hotbarRef.current.selectedSlot, found.id);
            pushMsg(`Equipado: ${found.name} (#${found.id}).`, 'system');
          } else {
            pushMsg(`Bloco não encontrado: "${action.term}".`, 'error');
          }
          break;
        }
        default:
          pushMsg('Comando executado.', 'system');
      }
    },
    [pushMsg, persistWorld, handleAssignSlot],
  );

  // Global keyboard shortcuts (title Enter/Space + gameplay modal keys)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        if (e.code === 'Escape') {
          closeModalAndResume();
        }
        return;
      }

      const st = hudRef.current.mode;
      const openM = modalRef.current;

      if (st === 'title' && !openM && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleQuickPlay();
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (openM) {
          closeModalAndResume();
        } else if (st === 'playing') {
          engineRef.current?.setPaused(true);
          setModal('pause');
        } else if (st === 'paused') {
          closeModalAndResume();
        }
        return;
      }

      if (st !== 'playing' && st !== 'paused') return;

      if (e.code === 'KeyE' && (!openM || openM === 'inventory')) {
        e.preventDefault();
        if (openM === 'inventory') closeModalAndResume();
        else {
          engineRef.current?.exitPointerLock();
          setModal('inventory');
        }
      } else if (e.code === 'KeyB' && (!openM || openM === 'build_tools')) {
        e.preventDefault();
        if (openM === 'build_tools') closeModalAndResume();
        else {
          engineRef.current?.exitPointerLock();
          setModal('build_tools');
        }
      } else if (e.code === 'F7' && (!openM || openM === 'structures')) {
        e.preventDefault();
        if (openM === 'structures') closeModalAndResume();
        else {
          engineRef.current?.exitPointerLock();
          setModal('structures');
        }
      } else if ((e.code === 'KeyT' || e.key === '/') && !openM) {
        e.preventDefault();
        engineRef.current?.exitPointerLock();
        setModal('commands');
      } else if (e.code === 'F3') {
        e.preventDefault();
        setShowDebug((d) => !d);
      } else if (e.code === 'KeyH' && !openM) {
        setHideHud((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleQuickPlay, closeModalAndResume]);

  const nextCustomId = Math.max(
    1000,
    ...Object.keys(customBlocks).map((k) => Number(k) + 1),
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1016]">
      {/* Isolated WebGL canvas mount outside React HUD reconciliation */}
      <div ref={mountRef} className="fixed inset-0 z-0" />

      {/* Title Screen over live 3D Orbis flyover */}
      {hud.mode === 'title' && !modal && (
        <TitleScreen
          worldCount={worlds.length}
          lastWorldName={worlds[0]?.name || null}
          onQuickPlay={handleQuickPlay}
          onOpenWorlds={() => setModal('worlds')}
          onOpenCreate={() => setModal('worlds_create')}
          onOpenSettings={() => setModal('settings')}
          onOpenSkin={() => setModal('skin')}
        />
      )}

      {/* Unobstructed Playing HUD */}
      {hud.mode === 'playing' && (
        <GameHUD
          snap={hud}
          registry={registry}
          hotbar={hotbarState.hotbar}
          selectedSlot={hotbarState.selectedSlot}
          perf={perf}
          showDebug={showDebug}
          hideHud={hideHud}
          onSelectSlot={handleSelectSlot}
          onOpenInventory={() => {
            engineRef.current?.exitPointerLock();
            setModal('inventory');
          }}
          onOpenBuildTools={() => {
            engineRef.current?.exitPointerLock();
            setModal('build_tools');
          }}
          onOpenStructures={() => {
            engineRef.current?.exitPointerLock();
            setModal('structures');
          }}
          onOpenCommands={() => {
            engineRef.current?.exitPointerLock();
            setModal('commands');
          }}
          onOpenSettings={() => {
            engineRef.current?.exitPointerLock();
            setModal('settings');
          }}
          onOpenPause={() => {
            engineRef.current?.setPaused(true);
            setModal('pause');
          }}
          onPlaceStructure={() => engineRef.current?.placeCurrentStructure()}
          onTouchMove={(x, y) => engineRef.current?.setTouchMove(x, y)}
          onTouchAction={(a) => engineRef.current?.triggerTouchAction(a)}
        />
      )}

      {/* Modals */}
      {(modal === 'worlds' || modal === 'worlds_create') && (
        <WorldsModal
          initialTab={modal === 'worlds_create' ? 'create' : 'list'}
          worlds={worlds}
          onClose={closeModalAndResume}
          onPlayWorld={startWorld}
          onCreateWorld={handleCreateWorld}
          onDeleteWorld={handleDeleteWorld}
          onDuplicateWorld={handleDuplicateWorld}
          onExportWorld={handleExportWorld}
          onImportWorld={handleImportWorld}
        />
      )}

      {modal === 'inventory' && (
        <CreativeInventoryModal
          registry={registry}
          hotbar={hotbarState.hotbar}
          selectedSlot={hotbarState.selectedSlot}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onAssignSlot={handleAssignSlot}
          onOpenBlockCreator={(def) => {
            setEditingBlock(def);
            setModal('block_creator');
          }}
          onClose={closeModalAndResume}
        />
      )}

      {modal === 'build_tools' && (
        <BuildToolsModal
          currentMode={hud.buildMode}
          undoCount={hud.undoCount}
          redoCount={hud.redoCount}
          onSelectMode={(m, opts) => engineRef.current?.setBuildMode(m, opts)}
          onUndo={() => engineRef.current?.undo()}
          onRedo={() => engineRef.current?.redo()}
          onClose={closeModalAndResume}
        />
      )}

      {modal === 'structures' && (
        <StructureBuilderModal
          registry={registry}
          onPreview={(cfg: StructureBuildConfig) => engineRef.current?.setStructurePreview(cfg)}
          onBuildNow={(cfg: StructureBuildConfig) => {
            engineRef.current?.setStructurePreview(cfg);
            engineRef.current?.placeCurrentStructure();
          }}
          onClose={closeModalAndResume}
        />
      )}

      {modal === 'block_creator' && (
        <BlockCreatorModal
          initialBlock={editingBlock}
          nextCustomId={nextCustomId}
          onSaveBlock={handleSaveCustomBlock}
          onClose={() => setModal('inventory')}
        />
      )}

      {modal === 'skin' && (
        <SkinStudioModal
          profile={profile}
          onSaveProfile={handleSaveProfile}
          onClose={closeModalAndResume}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          perf={perf}
          onChange={handlePerfChange}
          onClose={closeModalAndResume}
        />
      )}

      {modal === 'pause' && (
        <PauseModal
          worldName={hud.worldName}
          gameMode={hud.gameMode}
          loadedChunks={hud.loadedChunks}
          changesCount={hud.changesCount}
          onResume={closeModalAndResume}
          onSave={() => {
            const snap = engineRef.current?.buildSaveSnapshot();
            if (snap) {
              void persistWorld(snap);
              engineRef.current?.showToast('Mundo salvo!');
            }
          }}
          onExport={() => {
            const snap = engineRef.current?.buildSaveSnapshot();
            if (snap) handleExportWorld(snap);
          }}
          onToggleGameMode={() =>
            engineRef.current?.setGameMode(hud.gameMode === 'creative' ? 'survival' : 'creative')
          }
          onOpenSettings={() => setModal('settings')}
          onOpenSkin={() => setModal('skin')}
          onQuitToTitle={() => {
            const snap = engineRef.current?.buildSaveSnapshot();
            if (snap) void persistWorld(snap);
            setModal(null);
            engineRef.current?.enterTitleMode();
          }}
        />
      )}

      {modal === 'commands' && (
        <CommandOverlay
          messages={messages}
          onExecute={handleExecuteCommand}
          onQuickZone={(z: HytaleZoneId) => engineRef.current?.teleportToZone(z)}
          onClose={closeModalAndResume}
        />
      )}
    </div>
  );
}
