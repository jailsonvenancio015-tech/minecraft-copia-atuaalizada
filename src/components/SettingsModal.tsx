/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Settings, X } from 'lucide-react';
import type { PerfConfig, PerfPresetId } from '../types/game.ts';

interface SettingsModalProps {
  perf: PerfConfig;
  onChange: (next: PerfConfig) => void;
  onClose: () => void;
}

const PRESETS: Array<{ id: PerfPresetId; label: string; patch: Partial<PerfConfig> }> = [
  { id: 'potato', label: 'Leve', patch: { renderDist: 3, shadows: false, fog: true, clouds: false, simRender: false, pixelRatio: 75, chunksPerFrame: 1 } },
  { id: 'balanced', label: 'Equilibrado', patch: { renderDist: 5, shadows: false, fog: true, clouds: true, simRender: true, pixelRatio: 100, chunksPerFrame: 2 } },
  { id: 'ultra', label: 'Alto', patch: { renderDist: 6, shadows: true, fog: true, clouds: true, simRender: true, pixelRatio: 100, chunksPerFrame: 3 } },
  { id: 'cinematic', label: 'Orbis Vistas', patch: { renderDist: 7, shadows: true, fog: true, clouds: true, simRender: true, pixelRatio: 100, chunksPerFrame: 3, fov: 80 } },
];

export function SettingsModal({ perf, onChange, onClose }: SettingsModalProps) {
  const [tab, setTab] = useState<'video' | 'controls' | 'audio' | 'hud'>('video');

  const update = (patch: Partial<PerfConfig>) => onChange({ ...perf, ...patch });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="orbis-panel w-full max-w-2xl max-h-[84vh] rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-stone-100">Opções</h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Presets strip */}
        <div className="px-5 pt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-stone-400 mr-1">Perfil:</span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => update({ ...p.patch, preset: p.id })}
              className={`h-8 px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                perf.preset === p.id
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-black/40 border-white/10 text-stone-300 hover:bg-white/10'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex gap-1.5 border-b border-white/10 pb-3">
          {[
            { id: 'video', label: 'Gráficos & Horizonte' },
            { id: 'controls', label: 'Controles & Física' },
            { id: 'hud', label: 'Mira & Interface' },
            { id: 'audio', label: 'Áudio & Água' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === t.id ? 'bg-white/15 text-white' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto orbis-scroll p-5 space-y-4 text-xs">
          {tab === 'video' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Distância de Render</span><span className="font-mono-num">{perf.renderDist} chunks</span></div>
                  <input type="range" min={2} max={8} value={perf.renderDist} onChange={(e) => update({ renderDist: Number(e.target.value), preset: 'custom' })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Campo de Visão (FOV)</span><span className="font-mono-num">{perf.fov}°</span></div>
                  <input type="range" min={55} max={105} value={perf.fov} onChange={(e) => update({ fov: Number(e.target.value) })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Escala de Resolução</span><span className="font-mono-num">{perf.pixelRatio}%</span></div>
                  <input type="range" min={50} max={100} step={5} value={perf.pixelRatio} onChange={(e) => update({ pixelRatio: Number(e.target.value), preset: 'custom' })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Chunks por Frame</span><span className="font-mono-num">{perf.chunksPerFrame}</span></div>
                  <input type="range" min={1} max={5} value={perf.chunksPerFrame} onChange={(e) => update({ chunksPerFrame: Number(e.target.value), preset: 'custom' })} className="w-full accent-emerald-500" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.simRender} onChange={(e) => update({ simRender: e.target.checked })} className="accent-emerald-500" />
                  <span>Horizonte LOD</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.shadows} onChange={(e) => update({ shadows: e.target.checked })} className="accent-emerald-500" />
                  <span>Sombras Solares</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.fog} onChange={(e) => update({ fog: e.target.checked })} className="accent-emerald-500" />
                  <span>Neblina Atmosférica</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.clouds} onChange={(e) => update({ clouds: e.target.checked })} className="accent-emerald-500" />
                  <span>Nuvens Voxel</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.particlesOn} onChange={(e) => update({ particlesOn: e.target.checked })} className="accent-emerald-500" />
                  <span>Partículas</span>
                </label>
              </div>
            </>
          )}

          {tab === 'controls' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Sensibilidade do Mouse</span><span className="font-mono-num">{perf.mouseSens.toFixed(1)}×</span></div>
                  <input type="range" min={0.3} max={2.5} step={0.1} value={perf.mouseSens} onChange={(e) => update({ mouseSens: Number(e.target.value) })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Velocidade</span><span className="font-mono-num">{perf.playerSpeed.toFixed(1)}×</span></div>
                  <input type="range" min={0.6} max={2.2} step={0.1} value={perf.playerSpeed} onChange={(e) => update({ playerSpeed: Number(e.target.value) })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Velocidade de Voo</span><span className="font-mono-num">{perf.flyMult.toFixed(1)}×</span></div>
                  <input type="range" min={0.6} max={3.0} step={0.1} value={perf.flyMult} onChange={(e) => update({ flyMult: Number(e.target.value) })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Auto-Salvar</span><span className="font-mono-num">{perf.autoSaveSec}s</span></div>
                  <input type="range" min={0} max={120} step={5} value={perf.autoSaveSec} onChange={(e) => update({ autoSaveSec: Number(e.target.value) })} className="w-full accent-emerald-500" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.doubleJump} onChange={(e) => update({ doubleJump: e.target.checked })} className="accent-emerald-500" />
                  <span>Pulo Duplo</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.invertY} onChange={(e) => update({ invertY: e.target.checked })} className="accent-emerald-500" />
                  <span>Inverter Eixo Y</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.bobbing} onChange={(e) => update({ bobbing: e.target.checked })} className="accent-emerald-500" />
                  <span>Balanço ao Andar</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.fallDamage} onChange={(e) => update({ fallDamage: e.target.checked })} className="accent-emerald-500" />
                  <span>Dano de Queda</span>
                </label>
              </div>
            </div>
          )}

          {tab === 'hud' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <label className="text-stone-300">
                  <div className="flex justify-between mb-1"><span>Tamanho da Mira</span><span className="font-mono-num">{perf.crosshairSize}px</span></div>
                  <input type="range" min={10} max={32} value={perf.crosshairSize} onChange={(e) => update({ crosshairSize: Number(e.target.value) })} className="w-full accent-emerald-500" />
                </label>
                <label className="text-stone-300">
                  <span className="block mb-1">Cor da Mira</span>
                  <input type="color" value={perf.crosshairColor} onChange={(e) => update({ crosshairColor: e.target.value })} className="h-9 w-16 rounded bg-black/40 border border-white/15 cursor-pointer" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.crosshairOutline} onChange={(e) => update({ crosshairOutline: e.target.checked })} className="accent-emerald-500" />
                  <span>Contorno na Mira</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={perf.hideHotbar} onChange={(e) => update({ hideHotbar: e.target.checked })} className="accent-emerald-500" />
                  <span>Ocultar Hotbar</span>
                </label>
              </div>
            </div>
          )}

          {tab === 'audio' && (
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                <input type="checkbox" checked={perf.audio} onChange={(e) => update({ audio: e.target.checked })} className="accent-emerald-500" />
                <span>Efeitos Sonoros (Web Audio)</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                <input type="checkbox" checked={perf.waterOverlay} onChange={(e) => update({ waterOverlay: e.target.checked })} className="accent-emerald-500" />
                <span>Filtro Subaquático</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
                <input type="checkbox" checked={perf.waterDrown} onChange={(e) => update({ waterDrown: e.target.checked })} className="accent-emerald-500" />
                <span>Afogamento (Sobrevivência)</span>
              </label>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 flex justify-end">
          <button type="button" onClick={onClose} className="h-10 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
