/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Download, Home, Play, Save, Settings, Shirt } from 'lucide-react';
import type { GameMode } from '../types/game.ts';

interface PauseModalProps {
  worldName: string;
  gameMode: GameMode;
  loadedChunks: number;
  changesCount: number;
  onResume: () => void;
  onSave: () => void;
  onExport: () => void;
  onToggleGameMode: () => void;
  onOpenSettings: () => void;
  onOpenSkin: () => void;
  onQuitToTitle: () => void;
}

export function PauseModal({
  worldName,
  gameMode,
  loadedChunks,
  changesCount,
  onResume,
  onSave,
  onExport,
  onToggleGameMode,
  onOpenSettings,
  onOpenSkin,
  onQuitToTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65">
      <div className="orbis-panel w-full max-w-sm rounded-2xl p-6 space-y-5">
        <div className="text-center">
          <div className="text-[11px] uppercase tracking-widest text-emerald-400 font-bold mb-1">
            Jogo Pausado
          </div>
          <h2 className="text-xl font-bold text-stone-100 truncate">{worldName}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-lg bg-black/40 border border-white/10">
              <div className="text-stone-400">Chunks</div>
              <div className="font-mono-num font-bold text-stone-100 text-sm">{loadedChunks}</div>
            </div>
            <div className="p-2 rounded-lg bg-black/40 border border-white/10">
              <div className="text-stone-400">Edições</div>
              <div className="font-mono-num font-bold text-stone-100 text-sm">{changesCount}</div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onResume}
            className="w-full h-11 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Continuar</span>
          </button>

          <button
            type="button"
            onClick={onToggleGameMode}
            className="w-full h-10 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 text-xs font-semibold text-stone-100 cursor-pointer"
          >
            Alternar para {gameMode === 'creative' ? 'Sobrevivência' : 'Criativo'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSave}
              className="h-10 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              <span>Salvar</span>
            </button>
            <button
              type="button"
              onClick={onExport}
              className="h-10 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>Exportar</span>
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="h-10 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Opções</span>
            </button>
            <button
              type="button"
              onClick={onOpenSkin}
              className="h-10 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Shirt className="w-3.5 h-3.5 text-amber-300" />
              <span>Skin</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onQuitToTitle}
            className="w-full h-10 rounded-lg bg-stone-900 hover:bg-rose-950/60 border border-white/10 text-xs font-semibold text-stone-200 hover:text-rose-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Salvar e Sair para o Título</span>
          </button>
        </div>
      </div>
    </div>
  );
}
