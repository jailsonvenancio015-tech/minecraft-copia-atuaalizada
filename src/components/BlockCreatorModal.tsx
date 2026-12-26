/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Palette, Upload, X } from 'lucide-react';
import type { BlockDef } from '../types/game.ts';
import { BlockIcon } from './BlockIcon.tsx';

interface BlockCreatorModalProps {
  initialBlock?: BlockDef;
  nextCustomId: number;
  onSaveBlock: (def: BlockDef) => void;
  onClose: () => void;
}

const SHAPES = [
  { id: 'full', label: 'Cubo Inteiro' },
  { id: 'slab', label: 'Laje (Meio Bloco)' },
  { id: 'cross', label: 'Planta / Cruz (PNG)' },
];

const SOUNDS: Array<BlockDef['soundType']> = [
  'stone',
  'wood',
  'grass',
  'sand',
  'glass',
  'metal',
  'crystal',
  'dirt',
];

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16) || 0x888888;
}
function numToHex(n: number): string {
  return '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
}

export function BlockCreatorModal({
  initialBlock,
  nextCustomId,
  onSaveBlock,
  onClose,
}: BlockCreatorModalProps) {
  const [name, setName] = useState(initialBlock?.name || 'Meu Bloco');
  const [color, setColor] = useState(initialBlock ? numToHex(initialBlock.color) : '#34d399');
  const [category, setCategory] = useState(initialBlock?.category || 'Personalizados');
  const [shape, setShape] = useState(initialBlock?.shape || 'full');
  const [soundType, setSoundType] = useState<BlockDef['soundType']>(initialBlock?.soundType || 'stone');
  const [transparent, setTransparent] = useState(Boolean(initialBlock?.transparent));
  const [passable, setPassable] = useState(Boolean(initialBlock?.passable));
  const [emitLight, setEmitLight] = useState(Boolean(initialBlock?.emitLight));
  const [textureDataUrl, setTextureDataUrl] = useState<string | null>(initialBlock?.texture || null);
  const [bounce, setBounce] = useState(Boolean(initialBlock?.bounce?.enabled));
  const [bounceH, setBounceH] = useState(initialBlock?.bounce?.height || 6);
  const [speed, setSpeed] = useState(Boolean(initialBlock?.speed?.enabled));
  const [speedMult, setSpeedMult] = useState(initialBlock?.speed?.multiplier || 2.2);
  const [slow, setSlow] = useState(Boolean(initialBlock?.slow?.enabled));

  const previewDef: BlockDef = {
    id: initialBlock?.id || nextCustomId,
    name: name.trim() || 'Bloco',
    color: hexToNum(color),
    category,
    shape,
    soundType,
    transparent,
    passable: passable || shape === 'cross',
    cutout: shape === 'cross',
    emitLight,
    emissive: emitLight ? hexToNum(color) : undefined,
    texture: textureDataUrl,
    custom: true,
    editedAt: Date.now(),
    bounce: bounce ? { enabled: true, height: bounceH } : null,
    speed: speed ? { enabled: true, multiplier: speedMult } : null,
    slow: slow ? { enabled: true, factor: 0.45 } : null,
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setTextureDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="orbis-panel w-full max-w-2xl max-h-[86vh] rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-stone-100">
              {initialBlock ? `Editar Bloco #${initialBlock.id}` : 'Criar Novo Bloco / Planta'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto orbis-scroll p-5 space-y-4">
          {/* Live Preview */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 flex items-center gap-4">
            <BlockIcon def={previewDef} size={64} />
            <div className="space-y-1">
              <div className="font-bold text-stone-100">{previewDef.name}</div>
              <div className="text-xs text-stone-400 font-mono-num">
                ID #{previewDef.id} · {shape} · {soundType}
              </div>
              <label className="inline-flex items-center gap-1.5 mt-1 h-8 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/15 text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Enviar Textura PNG</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                    e.target.value = '';
                  }}
                />
              </label>
              {textureDataUrl && (
                <button
                  type="button"
                  onClick={() => setTextureDataUrl(null)}
                  className="ml-2 text-xs text-rose-400 hover:underline cursor-pointer"
                >
                  Remover imagem
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="block">
              <span className="font-semibold text-stone-300 mb-1 block">Nome</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-black/45 border border-white/15 text-sm text-stone-100"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-stone-300 mb-1 block">Categoria</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-black/45 border border-white/15 text-sm text-stone-100"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-stone-300 mb-1 block">Cor Base</span>
              <div className="flex gap-2">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-12 rounded bg-black/45 border border-white/15 cursor-pointer" />
                <input type="text" value={color} onChange={(e) => setColor(e.target.value)} className="flex-1 h-9 px-3 rounded-lg bg-black/45 border border-white/15 font-mono-num text-stone-100" />
              </div>
            </label>
            <label className="block">
              <span className="font-semibold text-stone-300 mb-1 block">Formato</span>
              <select value={shape} onChange={(e) => setShape(e.target.value)} className="w-full h-9 px-3 rounded-lg bg-stone-900 border border-white/15 text-sm text-stone-100">
                {SHAPES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="font-semibold text-stone-300 mb-1 block">Som</span>
              <select value={soundType} onChange={(e) => setSoundType(e.target.value as BlockDef['soundType'])} className="w-full h-9 px-3 rounded-lg bg-stone-900 border border-white/15 text-sm text-stone-100">
                {SOUNDS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
              <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} className="accent-emerald-500" />
              <span>Transparente</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
              <input type="checkbox" checked={passable} onChange={(e) => setPassable(e.target.checked)} className="accent-emerald-500" />
              <span>Atravessável</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
              <input type="checkbox" checked={emitLight} onChange={(e) => setEmitLight(e.target.checked)} className="accent-emerald-500" />
              <span>Emite Brilho</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
              <input type="checkbox" checked={bounce} onChange={(e) => setBounce(e.target.checked)} className="accent-emerald-500" />
              <span>Pulo / Trampolim</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
              <input type="checkbox" checked={speed} onChange={(e) => setSpeed(e.target.checked)} className="accent-emerald-500" />
              <span>Acelerar</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10 cursor-pointer">
              <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="accent-emerald-500" />
              <span>Desacelerar</span>
            </label>
          </div>

          {(bounce || speed) && (
            <div className="grid grid-cols-2 gap-3 text-xs text-stone-300">
              {bounce && (
                <label>
                  <div className="flex justify-between mb-1"><span>Altura do Pulo</span><span className="font-mono-num">{bounceH} blocos</span></div>
                  <input type="range" min={2} max={18} value={bounceH} onChange={(e) => setBounceH(Number(e.target.value))} className="w-full accent-emerald-500" />
                </label>
              )}
              {speed && (
                <label>
                  <div className="flex justify-between mb-1"><span>Velocidade</span><span className="font-mono-num">{speedMult.toFixed(1)}×</span></div>
                  <input type="range" min={1.2} max={4.0} step={0.2} value={speedMult} onChange={(e) => setSpeedMult(Number(e.target.value))} className="w-full accent-emerald-500" />
                </label>
              )}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-10 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-semibold cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveBlock(previewDef);
              onClose();
            }}
            className="h-10 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer"
          >
            Salvar Bloco
          </button>
        </div>
      </div>
    </div>
  );
}
