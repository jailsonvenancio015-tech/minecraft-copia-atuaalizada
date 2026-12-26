/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Terminal, X } from 'lucide-react';
import type { ChatMessage, HytaleZoneId } from '../types/game.ts';

interface CommandOverlayProps {
  messages: ChatMessage[];
  onExecute: (raw: string) => void;
  onQuickZone: (zone: HytaleZoneId) => void;
  onClose: () => void;
}

const ZONE_SHORTCUTS: Array<{ id: HytaleZoneId; label: string; color: string }> = [
  { id: 'emerald_grove', label: 'Zona 1 · Bosque', color: '#34d399' },
  { id: 'howling_sands', label: 'Zona 2 · Areias', color: '#f59e0b' },
  { id: 'borea', label: 'Zona 3 · Borea', color: '#60a5fa' },
  { id: 'devastated_lands', label: 'Zona 4 · Devastada', color: '#f87171' },
];

export function CommandOverlay({
  messages,
  onExecute,
  onQuickZone,
  onClose,
}: CommandOverlayProps) {
  const [text, setText] = useState('/');

  const submit = () => {
    const t = text.trim();
    if (!t || t === '/') return;
    onExecute(t);
    setText('/');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-start p-4 sm:p-6 bg-black/35">
      <div className="orbis-panel w-full max-w-lg rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-200">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Console Offline & Teleporte de Zonas</span>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Zone Teleport */}
        <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap gap-1.5">
          {ZONE_SHORTCUTS.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => {
                onQuickZone(z.id);
                onClose();
              }}
              className="h-7 px-2.5 rounded-md bg-black/45 hover:bg-white/10 border border-white/10 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: z.color }} />
              <span>{z.label}</span>
            </button>
          ))}
        </div>

        <div className="max-h-40 overflow-y-auto orbis-scroll p-3 space-y-1 text-xs font-mono-num">
          {messages.length === 0 ? (
            <div className="text-stone-400">
              Digite <span className="text-emerald-400">/help</span> para ver comandos (/zone, /time, /weather, /tp, /gm, /fly, /give).
            </div>
          ) : (
            messages.slice(-20).map((m) => (
              <div
                key={m.id}
                className={
                  m.kind === 'error'
                    ? 'text-rose-300'
                    : m.kind === 'command'
                      ? 'text-emerald-300'
                      : 'text-stone-200'
                }
              >
                {m.text}
              </div>
            ))
          )}
        </div>

        <form
          className="p-2.5 border-t border-white/10 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            type="text"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="/zone 2 · /time sunset · /fly"
            className="flex-1 h-9 px-3 rounded-lg bg-black/55 border border-white/15 font-mono-num text-xs text-stone-100 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer"
          >
            Executar
          </button>
        </form>
      </div>
    </div>
  );
}
