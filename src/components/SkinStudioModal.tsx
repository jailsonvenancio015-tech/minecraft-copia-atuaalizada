/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Shirt, Upload, X } from 'lucide-react';
import type { LocalProfile, SkinArmModel } from '../types/game.ts';
import {
  generatePresetSkinDataUrl,
  PRESET_SKINS,
  processUploadedSkinFile,
} from '../game/skin.ts';

interface SkinStudioModalProps {
  profile: LocalProfile;
  onSaveProfile: (p: LocalProfile) => void;
  onClose: () => void;
}

export function SkinStudioModal({
  profile,
  onSaveProfile,
  onClose,
}: SkinStudioModalProps) {
  const [name, setName] = useState(profile.name || 'Explorador');
  const [skinUrl, setSkinUrl] = useState(
    profile.skinDataUrl || generatePresetSkinDataUrl(PRESET_SKINS[0]),
  );
  const [model, setModel] = useState<SkinArmModel>(profile.skinModel || 'classic');
  const [status, setStatus] = useState('');

  const handleFile = async (file: File) => {
    try {
      const res = await processUploadedSkinFile(file);
      setSkinUrl(res.skinDataUrl);
      setModel(res.model);
      setStatus(`Skin carregada (${res.format} · ${res.model === 'slim' ? 'Alex' : 'Steve'})`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Erro ao ler skin.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="orbis-panel w-full max-w-2xl rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shirt className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-stone-100">Skin & Perfil Local</h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-5">
          <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-black/40 border border-white/10">
            <img
              src={skinUrl}
              alt="Textura da skin"
              className="w-32 h-32 pixelated rounded border border-white/15 bg-stone-950"
            />
            <label className="w-full h-9 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/15 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Enviar PNG</span>
              <input
                type="file"
                accept="image/png"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                  e.target.value = '';
                }}
              />
            </label>
            <div className="text-[11px] text-stone-400 text-center">
              Suporta 64×64, 64×32 e HD
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-xs">
              <span className="font-semibold text-stone-300 mb-1 block">Nome do Explorador</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-black/45 border border-white/15 text-sm text-stone-100"
              />
            </label>

            <div>
              <span className="text-xs font-semibold text-stone-300 mb-1.5 block">Modelo dos Braços</span>
              <div className="grid grid-cols-2 gap-2">
                {(['classic', 'slim'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModel(m)}
                    className={`h-9 rounded-lg text-xs font-bold border cursor-pointer ${
                      model === m
                        ? 'bg-emerald-600/25 border-emerald-400 text-white'
                        : 'bg-black/40 border-white/10 text-stone-300'
                    }`}
                  >
                    {m === 'classic' ? 'Clássico (Steve)' : 'Fino (Alex)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-stone-300 mb-1.5 block">Skins Prontas</span>
              <div className="grid grid-cols-3 gap-1.5 max-h-36 overflow-y-auto orbis-scroll pr-1">
                {PRESET_SKINS.map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => {
                      const url = generatePresetSkinDataUrl(spec);
                      setSkinUrl(url);
                      setModel(spec.model);
                    }}
                    className="p-2 rounded-lg bg-black/35 hover:bg-white/10 border border-white/10 text-xs font-medium text-stone-200 cursor-pointer truncate"
                  >
                    {spec.name}
                  </button>
                ))}
              </div>
            </div>

            {status && <p className="text-xs text-emerald-300">{status}</p>}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-10 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-semibold cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveProfile({ name: name.trim() || 'Explorador', skinDataUrl: skinUrl, skinModel: model });
              onClose();
            }}
            className="h-10 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer"
          >
            Aplicar Skin
          </button>
        </div>
      </div>
    </div>
  );
}
