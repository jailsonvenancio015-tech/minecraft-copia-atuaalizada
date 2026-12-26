/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Star, X } from 'lucide-react';
import type { BlockDef } from '../types/game.ts';
import { BlockIcon } from './BlockIcon.tsx';

interface CreativeInventoryModalProps {
  registry: Record<number, BlockDef>;
  hotbar: number[];
  selectedSlot: number;
  favorites: number[];
  onToggleFavorite: (id: number) => void;
  onAssignSlot: (slotIdx: number, blockId: number) => void;
  onOpenBlockCreator: (editDef?: BlockDef) => void;
  onClose: () => void;
}

function norm(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function CreativeInventoryModal({
  registry,
  hotbar,
  selectedSlot,
  favorites,
  onToggleFavorite,
  onAssignSlot,
  onOpenBlockCreator,
  onClose,
}: CreativeInventoryModalProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [zoom, setZoom] = useState(44);
  const [inspected, setInspected] = useState<BlockDef | null>(null);

  const allBlocks = useMemo(() => {
    return Object.values(registry)
      .filter((b) => b && b.id > 0 && !b.item)
      .sort((a, b) => a.id - b.id);
  }, [registry]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const b of allBlocks) {
      if (b.category) set.add(b.category);
    }
    return ['Todos', 'Favoritos', 'Personalizados', ...Array.from(set).sort()];
  }, [allBlocks]);

  const filtered = useMemo(() => {
    const q = norm(search.trim());
    const favSet = new Set(favorites);
    return allBlocks.filter((b) => {
      if (category === 'Favoritos' && !favSet.has(b.id)) return false;
      if (category === 'Personalizados' && !b.custom) return false;
      if (category !== 'Todos' && category !== 'Favoritos' && category !== 'Personalizados' && b.category !== category) {
        return false;
      }
      if (!q) return true;
      if (String(b.id) === q) return true;
      return norm(b.name).includes(q) || norm(b.category || '').includes(q);
    });
  }, [allBlocks, category, search, favorites]);

  const favSet = new Set(favorites);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65">
      <div className="orbis-panel w-full max-w-5xl h-[84vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-stone-100">Inventário Criativo</h2>
            <span className="font-mono-num text-xs text-stone-400">
              {filtered.length} / {allBlocks.length} blocos
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenBlockCreator(undefined)}
              className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Criar Bloco</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Categories sidebar */}
          <div className="w-44 shrink-0 border-r border-white/10 p-2.5 overflow-y-auto orbis-scroll space-y-0.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold truncate cursor-pointer ${
                  category === cat
                    ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-400/35'
                    : 'text-stone-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid area */}
          <div className="flex-1 flex flex-col overflow-hidden p-4 gap-3">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nome, categoria ou ID..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg bg-black/45 border border-white/15 text-sm text-stone-100 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <label className="hidden sm:flex items-center gap-2 text-xs text-stone-400">
                <span>Zoom</span>
                <input
                  type="range"
                  min={32}
                  max={64}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-20 accent-emerald-500"
                />
              </label>
            </div>

            <div className="flex-1 overflow-y-auto orbis-scroll pr-1">
              <div
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${zoom + 16}px, 1fr))` }}
              >
                {filtered.map((b) => {
                  const isFav = favSet.has(b.id);
                  const isSel = inspected?.id === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={(e) => {
                        if (e.altKey) {
                          onToggleFavorite(b.id);
                          return;
                        }
                        setInspected(b);
                        onAssignSlot(selectedSlot, b.id);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        onOpenBlockCreator(b);
                      }}
                      title={`${b.name} (#${b.id}) — Clique para equipar no slot ${selectedSlot + 1} · Alt+clique favorito · Botão direito editar`}
                      className={`relative p-1.5 rounded-lg flex flex-col items-center justify-center gap-1 border cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-emerald-500/20 border-emerald-400'
                          : 'bg-black/35 border-white/8 hover:bg-white/10'
                      }`}
                    >
                      <BlockIcon def={b} size={zoom - 6} />
                      <span className="text-[9px] text-stone-300 truncate w-full text-center leading-tight">
                        {b.name}
                      </span>
                      {isFav && (
                        <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400 absolute top-1 right-1" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom bar: hotbar assign + inspector */}
            <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                {hotbar.slice(0, 8).map((bid, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (inspected) onAssignSlot(idx, inspected.id);
                    }}
                    className={`relative w-10 h-10 rounded-lg flex items-center justify-center border cursor-pointer ${
                      idx === selectedSlot
                        ? 'bg-emerald-500/25 border-emerald-400'
                        : 'bg-black/40 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <BlockIcon def={registry[bid]} size={26} />
                    <span className="absolute top-0.5 left-1 font-mono-num text-[8px] text-stone-300">
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>

              {inspected && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-stone-100">{inspected.name}</span>
                  <span className="font-mono-num text-stone-400">#{inspected.id}</span>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(inspected.id)}
                    className="h-7 px-2 rounded bg-white/10 hover:bg-white/15 flex items-center gap-1 cursor-pointer"
                  >
                    <Star className={`w-3.5 h-3.5 ${favSet.has(inspected.id) ? 'text-amber-400 fill-amber-400' : 'text-stone-300'}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBlockCreator(inspected)}
                    className="h-7 px-2 rounded bg-white/10 hover:bg-white/15 flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Editar</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
