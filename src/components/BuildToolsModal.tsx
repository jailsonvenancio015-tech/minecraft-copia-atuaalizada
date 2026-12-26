/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Hammer, Redo2, Undo2, X } from 'lucide-react';
import { BUILD_CATS, BUILD_MODES, type BuildToolConfig } from '../game/buildTools.ts';

interface BuildToolsModalProps {
  currentMode: string;
  undoCount: number;
  redoCount: number;
  onSelectMode: (mode: string, opts?: Partial<BuildToolConfig>) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClose: () => void;
}

export function BuildToolsModal({
  currentMode,
  undoCount,
  redoCount,
  onSelectMode,
  onUndo,
  onRedo,
  onClose,
}: BuildToolsModalProps) {
  const [cat, setCat] = useState(BUILD_CATS[0]?.[0] || 'basic');
  const [mirrorX, setMirrorX] = useState(false);
  const [mirrorZ, setMirrorZ] = useState(false);
  const [thick, setThick] = useState(1);
  const [h, setH] = useState(4);
  const [shell, setShell] = useState(false);

  const modesInCat = BUILD_MODES.filter((m) => m[2] === cat);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
      <div className="orbis-panel w-full max-w-3xl max-h-[82vh] rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Hammer className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-stone-100">Ferramentas de Construção</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={undoCount === 0}
              className="h-8 px-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Desfazer ({undoCount})</span>
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={redoCount === 0}
              className="h-8 px-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span>Refazer ({redoCount})</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 pt-3 flex flex-wrap gap-1.5">
          {BUILD_CATS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCat(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                cat === id
                  ? 'bg-amber-600 text-white'
                  : 'bg-black/40 text-stone-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto orbis-scroll p-5 grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectMode('normal');
              onClose();
            }}
            className={`p-3 rounded-xl text-left border cursor-pointer ${
              currentMode === 'normal'
                ? 'bg-emerald-600/20 border-emerald-400 text-white'
                : 'bg-black/35 border-white/10 text-stone-200 hover:bg-white/10'
            }`}
          >
            <div className="text-xs font-bold">Bloco Único (Normal)</div>
            <div className="text-[11px] text-stone-400 mt-0.5">Colocação padrão 1×1</div>
          </button>
          {modesInCat.map((m) => (
            <button
              key={m[0]}
              type="button"
              onClick={() => {
                onSelectMode(m[0], { mirX: mirrorX, mirZ: mirrorZ, thick, h, hollow: shell });
                onClose();
              }}
              className={`p-3 rounded-xl text-left border cursor-pointer ${
                currentMode === m[0]
                  ? 'bg-amber-600/25 border-amber-400 text-white'
                  : 'bg-black/35 border-white/10 text-stone-200 hover:bg-white/10'
              }`}
            >
              <div className="text-xs font-bold">{m[1]}</div>
              <div className="text-[11px] text-stone-400 mt-0.5 line-clamp-2">{m[3]}</div>
            </button>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-5 gap-3 items-center text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={mirrorX} onChange={(e) => setMirrorX(e.target.checked)} className="accent-amber-500" />
            <span>Espelhar X</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={mirrorZ} onChange={(e) => setMirrorZ(e.target.checked)} className="accent-amber-500" />
            <span>Espelhar Z</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={shell} onChange={(e) => setShell(e.target.checked)} className="accent-amber-500" />
            <span>Oco</span>
          </label>
          <label className="flex items-center gap-2">
            <span>Esp. {thick}</span>
            <input type="range" min={1} max={5} value={thick} onChange={(e) => setThick(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="flex items-center gap-2">
            <span>Alt. {h}</span>
            <input type="range" min={1} max={18} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
        </div>
      </div>
    </div>
  );
}
