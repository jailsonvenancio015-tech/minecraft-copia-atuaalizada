/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Backpack,
  Castle,
  Compass,
  Hammer,
  Menu,
  Settings,
  Terminal,
} from 'lucide-react';
import type { BlockDef, PerfConfig } from '../types/game.ts';
import type { HudSnapshot } from '../game/engine/GameEngine.ts';
import { BlockIcon } from './BlockIcon.tsx';

interface GameHUDProps {
  snap: HudSnapshot;
  registry: Record<number, BlockDef>;
  hotbar: number[];
  selectedSlot: number;
  perf: PerfConfig;
  showDebug: boolean;
  hideHud: boolean;
  onSelectSlot: (idx: number) => void;
  onOpenInventory: () => void;
  onOpenBuildTools: () => void;
  onOpenStructures: () => void;
  onOpenCommands: () => void;
  onOpenSettings: () => void;
  onOpenPause: () => void;
  onPlaceStructure: () => void;
  onTouchMove: (x: number, y: number) => void;
  onTouchAction: (a: 'jump' | 'break' | 'place') => void;
}

export function GameHUD({
  snap,
  registry,
  hotbar,
  selectedSlot,
  perf,
  showDebug,
  hideHud,
  onSelectSlot,
  onOpenInventory,
  onOpenBuildTools,
  onOpenStructures,
  onOpenCommands,
  onOpenSettings,
  onOpenPause,
  onPlaceStructure,
  onTouchMove,
  onTouchAction,
}: GameHUDProps) {
  if (snap.mode !== 'playing' || hideHud) return null;

  const activeDef = registry[hotbar[selectedSlot]];
  const isTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0) &&
    window.innerWidth < 900;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {/* Underwater subtle color overlay */}
      {snap.waterOverlay.active && perf.waterOverlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: `rgba(14, 74, 128, ${Math.min(0.62, snap.waterOverlay.darknessOpacity + 0.16)})`,
          }}
        />
      )}

      {/* Death flash overlay */}
      {snap.deathFlash && (
        <div className="absolute inset-0 bg-red-600/45 pointer-events-none" />
      )}

      {/* Exact center crosshair */}
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      >
        <svg
          width={perf.crosshairSize || 18}
          height={perf.crosshairSize || 18}
          viewBox="0 0 24 24"
        >
          <path
            d="M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8z"
            fill={perf.crosshairColor || '#ffffff'}
            stroke={perf.crosshairOutline ? 'rgba(0,0,0,0.8)' : 'none'}
            strokeWidth={perf.crosshairOutline ? 1.5 : 0}
          />
        </svg>
      </div>

      {/* Top-Left: Compact Zone & Biome Location Readout */}
      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
        <div className="orbis-hud-chip rounded-lg px-3 py-1.5 flex items-center gap-2.5">
          <Compass className="w-4 h-4 shrink-0" style={{ color: snap.zoneAccent }} />
          <div className="leading-tight">
            <div className="text-[11px] uppercase tracking-wider font-bold text-stone-400">
              {snap.zoneTier} · {snap.zoneName}
            </div>
            <div className="text-sm font-semibold text-stone-100 flex items-center gap-2">
              <span>{snap.biomeName}</span>
              <span className="font-mono-num text-[11px] text-stone-300">
                {snap.x}, {snap.y}, {snap.z}
              </span>
            </div>
          </div>
        </div>

        {/* Toggleable F3 technical debug readout */}
        {showDebug && (
          <div className="orbis-hud-chip rounded-lg px-3 py-2 font-mono-num text-[11px] leading-relaxed text-stone-200 max-w-[270px]">
            <div>FPS: <span className="text-emerald-400 font-semibold">{snap.fps}</span> · Chunks: {snap.loadedChunks} (fila {snap.queuedChunks})</div>
            <div>Edições: {snap.changesCount} · Modo: {snap.gameMode === 'creative' ? 'Criativo' : 'Sobrevivência'}</div>
            <div>Voo: {snap.flying ? 'Sim' : 'Não'} · Câmera: {snap.perspective}</div>
            {snap.targetBlockId > 0 && (
              <div>Alvo: {snap.targetBlockName} (#{snap.targetBlockId}) · {snap.targetDistance}m</div>
            )}
          </div>
        )}

        {/* Active mode chips (Build tool / Effect / Structure preview) */}
        {(snap.buildMode !== 'normal' || snap.activeEffect || snap.flying) && (
          <div className="flex flex-wrap gap-1.5">
            {snap.flying && (
              <span className="orbis-hud-chip px-2 py-0.5 rounded text-[11px] font-semibold text-sky-300">
                Voando [F]
              </span>
            )}
            {snap.buildMode !== 'normal' && (
              <span className="orbis-hud-chip px-2 py-0.5 rounded text-[11px] font-semibold text-amber-300">
                Ferramenta: {snap.buildMode}{snap.buildAnchorSet ? ' (Âncora ✓)' : ' (Clique direito)'}
              </span>
            )}
            {snap.activeEffect && (
              <span className="orbis-hud-chip px-2 py-0.5 rounded text-[11px] font-semibold text-emerald-300">
                {snap.activeEffect}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Top-Right: Compact clickable utility icon buttons */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 pointer-events-auto">
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.currentTarget.blur(); onOpenInventory(); }}
          title="Inventário [E]"
          aria-label="Inventário"
          className="orbis-hud-chip h-9 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold text-stone-100 hover:bg-stone-800 cursor-pointer"
        >
          <Backpack className="w-4 h-4 text-amber-300" />
          <span className="hidden md:inline">E</span>
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.currentTarget.blur(); onOpenBuildTools(); }}
          title="Ferramentas de Construção [B]"
          aria-label="Ferramentas de Construção"
          className={`orbis-hud-chip h-9 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold hover:bg-stone-800 cursor-pointer ${
            snap.buildMode !== 'normal' ? 'text-amber-300 border-amber-400/50' : 'text-stone-100'
          }`}
        >
          <Hammer className="w-4 h-4" />
          <span className="hidden md:inline">B</span>
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.currentTarget.blur(); onOpenStructures(); }}
          title="Estruturas Procedurais [F7]"
          aria-label="Estruturas"
          className={`orbis-hud-chip h-9 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold hover:bg-stone-800 cursor-pointer ${
            snap.structurePreviewActive ? 'text-emerald-300 border-emerald-400/50' : 'text-stone-100'
          }`}
        >
          <Castle className="w-4 h-4" />
          <span className="hidden md:inline">F7</span>
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.currentTarget.blur(); onOpenCommands(); }}
          title="Comandos [T]"
          aria-label="Comandos"
          className="orbis-hud-chip h-9 w-9 rounded-lg flex items-center justify-center text-stone-100 hover:bg-stone-800 cursor-pointer"
        >
          <Terminal className="w-4 h-4 text-emerald-300" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.currentTarget.blur(); onOpenSettings(); }}
          title="Opções"
          aria-label="Opções"
          className="orbis-hud-chip h-9 w-9 rounded-lg flex items-center justify-center text-stone-100 hover:bg-stone-800 cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.currentTarget.blur(); onOpenPause(); }}
          title="Pausar [Esc]"
          aria-label="Pausar"
          className="orbis-hud-chip h-9 w-9 rounded-lg flex items-center justify-center text-stone-100 hover:bg-stone-800 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Structure preview action prompt */}
      {snap.structurePreviewActive && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 pointer-events-auto">
          <button
            type="button"
            onClick={onPlaceStructure}
            className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold border border-emerald-300/40 shadow-lg cursor-pointer"
          >
            Confirmar Estrutura Aqui
          </button>
        </div>
      )}

      {/* Toast message */}
      {snap.toastText && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 pointer-events-none">
          <div className="orbis-hud-chip px-4 py-1.5 rounded-lg text-sm font-medium text-stone-100 whitespace-nowrap">
            {snap.toastText}
          </div>
        </div>
      )}

      {/* Bottom Center: Survival Vitals + Hotbar */}
      {!perf.hideHotbar && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5">
          {/* Active held block label */}
          {activeDef && (
            <div
              className="text-xs font-semibold text-stone-100 px-2 py-0.5"
              style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
            >
              {activeDef.name}
            </div>
          )}

          {/* Survival HP / Food / Air bars */}
          {snap.gameMode === 'survival' && (
            <div className="flex items-center gap-4 px-2">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-rose-400 uppercase mr-1">HP</span>
                <div className="w-28 h-2.5 bg-black/70 border border-white/15 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, (snap.hp / snap.maxHp) * 100))}%` }}
                  />
                </div>
                <span className="font-mono-num text-[11px] text-stone-200 ml-1">{snap.hp}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-amber-400 uppercase mr-1">Fome</span>
                <div className="w-24 h-2.5 bg-black/70 border border-white/15 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, (snap.food / snap.maxFood) * 100))}%` }}
                  />
                </div>
              </div>
              {snap.waterOverlay.active && (
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-sky-300 uppercase mr-1">Ar</span>
                  <div className="w-16 h-2.5 bg-black/70 border border-white/15 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-sky-400"
                      style={{ width: `${Math.round(snap.waterOverlay.airRatio * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Hotbar 1-8 */}
          <div className="orbis-hud-chip p-1.5 rounded-xl flex items-center gap-1 pointer-events-auto">
            {hotbar.slice(0, 8).map((bid, idx) => {
              const def = registry[bid];
              const isSelected = idx === selectedSlot;
              return (
                <button
                  key={idx}
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSelectSlot(idx);
                  }}
                  title={def ? `${def.name} [${idx + 1}]` : `Slot ${idx + 1}`}
                  className={`relative w-11 h-11 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/25 border-2 border-emerald-400'
                      : 'bg-black/40 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  <BlockIcon def={def} size={28} />
                  <span className="absolute top-0.5 left-1 font-mono-num text-[9px] font-bold text-stone-300/90">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact mobile touch controls (only on narrow touch viewports) */}
      {isTouch && (
        <>
          <div className="absolute bottom-24 left-4 grid grid-cols-3 gap-1 pointer-events-auto">
            <div />
            <button
              type="button"
              onTouchStart={() => onTouchMove(0, -1)}
              onTouchEnd={() => onTouchMove(0, 0)}
              className="orbis-hud-chip w-11 h-11 rounded-lg text-sm font-bold"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onTouchStart={() => onTouchMove(-1, 0)}
              onTouchEnd={() => onTouchMove(0, 0)}
              className="orbis-hud-chip w-11 h-11 rounded-lg text-sm font-bold"
            >
              ◀
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchMove(0, 1)}
              onTouchEnd={() => onTouchMove(0, 0)}
              className="orbis-hud-chip w-11 h-11 rounded-lg text-sm font-bold"
            >
              ▼
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchMove(1, 0)}
              onTouchEnd={() => onTouchMove(0, 0)}
              className="orbis-hud-chip w-11 h-11 rounded-lg text-sm font-bold"
            >
              ▶
            </button>
          </div>
          <div className="absolute bottom-24 right-4 flex flex-col gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => onTouchAction('jump')}
              className="orbis-hud-chip px-3 h-10 rounded-lg text-xs font-bold"
            >
              Pular
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onTouchAction('break')}
                className="orbis-hud-chip px-3 h-10 rounded-lg text-xs font-bold text-rose-300"
              >
                Quebrar
              </button>
              <button
                type="button"
                onClick={() => onTouchAction('place')}
                className="orbis-hud-chip px-3 h-10 rounded-lg text-xs font-bold text-emerald-300"
              >
                Colocar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
