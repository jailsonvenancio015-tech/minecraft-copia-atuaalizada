/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Castle, Eye, X } from 'lucide-react';
import type { BlockDef, StructureBuildConfig, StructureKind } from '../types/game.ts';
import { STRUCTURE_KINDS } from '../game/structureBuilder.ts';
import { STRUCTURE_PALETTES } from '../game/worldgen/prefabs.ts';

interface StructureBuilderModalProps {
  registry: Record<number, BlockDef>;
  onPreview: (cfg: StructureBuildConfig) => void;
  onBuildNow: (cfg: StructureBuildConfig) => void;
  onClose: () => void;
}

function hex(c?: number): string {
  return '#' + ((c ?? 0x888888) >>> 0).toString(16).padStart(6, '0').slice(-6);
}

export function StructureBuilderModal({
  registry,
  onPreview,
  onBuildNow,
  onClose,
}: StructureBuilderModalProps) {
  const [kind, setKind] = useState<StructureKind>('castle');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [size, setSize] = useState(1.0);
  const [rotation, setRotation] = useState<0 | 1 | 2 | 3>(0);
  const [mirror, setMirror] = useState(false);
  const [moat, setMoat] = useState(false);
  const [ruinDecay, setRuinDecay] = useState(0);
  const [flatten, setFlatten] = useState(true);

  const cfg: StructureBuildConfig = {
    kind,
    paletteIndex,
    size,
    rotation,
    mirror,
    moat,
    ruinDecay,
    flatten,
    seed: 101 + paletteIndex * 17,
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
      <div className="orbis-panel w-full max-w-4xl max-h-[85vh] rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Castle className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-stone-100">Construtor de Estruturas (F7)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto orbis-scroll p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Kinds */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Tipo de Estrutura
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STRUCTURE_KINDS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKind(k.id)}
                  className={`p-2.5 rounded-xl text-left border cursor-pointer ${
                    kind === k.id
                      ? 'bg-emerald-600/25 border-emerald-400 text-white'
                      : 'bg-black/35 border-white/10 text-stone-200 hover:bg-white/5'
                  }`}
                >
                  <div className="text-xs font-bold">{k.label}</div>
                  <div className="text-[11px] text-stone-400 mt-0.5 line-clamp-2">{k.desc}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-stone-300">
              <label>
                <div className="flex justify-between mb-1">
                  <span>Escala</span>
                  <span className="font-mono-num">{size.toFixed(1)}×</span>
                </div>
                <input type="range" min={0.6} max={1.6} step={0.1} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
              <label>
                <div className="flex justify-between mb-1">
                  <span>Ruína / Desgaste</span>
                  <span className="font-mono-num">{Math.round(ruinDecay * 100)}%</span>
                </div>
                <input type="range" min={0} max={0.55} step={0.05} value={ruinDecay} onChange={(e) => setRuinDecay(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => setRotation(((rotation + 1) % 4) as 0 | 1 | 2 | 3)}
                className="h-8 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 font-semibold cursor-pointer"
              >
                Girar: {rotation * 90}°
              </button>
              <label className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                <input type="checkbox" checked={mirror} onChange={(e) => setMirror(e.target.checked)} className="accent-emerald-500" />
                <span>Espelhar</span>
              </label>
              <label className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                <input type="checkbox" checked={moat} onChange={(e) => setMoat(e.target.checked)} className="accent-emerald-500" />
                <span>Fosso de Água</span>
              </label>
              <label className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                <input type="checkbox" checked={flatten} onChange={(e) => setFlatten(e.target.checked)} className="accent-emerald-500" />
                <span>Nivelar Base</span>
              </label>
            </div>
          </div>

          {/* All 24 Palettes */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Paleta Arquitetônica ({STRUCTURE_PALETTES.length})
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-[340px] overflow-y-auto orbis-scroll pr-1">
              {STRUCTURE_PALETTES.map((p, idx) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setPaletteIndex(idx)}
                  className={`p-2 rounded-lg flex items-center justify-between gap-2 border cursor-pointer ${
                    paletteIndex === idx
                      ? 'bg-emerald-600/20 border-emerald-400 text-white'
                      : 'bg-black/35 border-white/10 text-stone-300 hover:bg-white/5'
                  }`}
                >
                  <span className="text-xs font-semibold truncate">{p.name}</span>
                  <div className="flex gap-0.5 shrink-0">
                    {[p.wall, p.trim, p.roof, p.accent].map((id, si) => (
                      <span
                        key={si}
                        className="w-3 h-3 rounded-[2px] border border-black/40"
                        style={{ backgroundColor: hex(registry[id]?.color) }}
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              onPreview(cfg);
              onClose();
            }}
            className="h-10 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/15 text-xs font-bold text-stone-100 flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-4 h-4 text-emerald-400" />
            <span>Pré-visualizar no Mundo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onBuildNow(cfg);
              onClose();
            }}
            className="h-10 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer"
          >
            Construir Agora
          </button>
        </div>
      </div>
    </div>
  );
}
