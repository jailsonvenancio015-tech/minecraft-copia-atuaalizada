/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FolderOpen, Play, Plus, Settings, Shirt } from 'lucide-react';

interface TitleScreenProps {
  worldCount: number;
  lastWorldName: string | null;
  onQuickPlay: () => void;
  onOpenWorlds: () => void;
  onOpenCreate: () => void;
  onOpenSettings: () => void;
  onOpenSkin: () => void;
}

export function TitleScreen({
  worldCount,
  lastWorldName,
  onQuickPlay,
  onOpenWorlds,
  onOpenCreate,
  onOpenSettings,
  onOpenSkin,
}: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 md:p-10">
      {/* Subtle scrim only on left side for crisp WCAG AA readability over live 3D Orbis flyover */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, rgba(7,12,18,0.82) 0%, rgba(7,12,18,0.52) 38%, rgba(7,12,18,0.08) 72%, rgba(7,12,18,0.22) 100%)',
        }}
      />

      {/* Top right minimal utility icon buttons (no SaaS header bar!) */}
      <div className="relative flex justify-end gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onOpenSkin}
          title="Skin & Perfil"
          className="orbis-hud-chip h-10 px-3.5 rounded-lg flex items-center gap-2 text-sm font-medium text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Shirt className="w-4 h-4 text-emerald-400" />
          <span>Skin</span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          title="Opções"
          className="orbis-hud-chip h-10 w-10 rounded-lg flex items-center justify-center text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer"
          aria-label="Opções"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Left asymmetric title lockup over calm negative space */}
      <div className="relative max-w-md pointer-events-auto">
        {/* Bespoke inline SVG Title Crest */}
        <div className="mb-6">
          <svg
            viewBox="0 0 360 98"
            className="w-full max-w-[340px] h-auto"
            role="img"
            aria-label="World Block: Orbis"
          >
            {/* Geometric compass/voxel emblem */}
            <g transform="translate(2, 10)">
              <polygon points="28,2 52,16 52,44 28,58 4,44 4,16" fill="#101821" stroke="#34d399" strokeWidth="2.5" />
              <polygon points="28,8 46,18 28,28 10,18" fill="#34d399" />
              <polygon points="10,20 26,30 26,50 10,40" fill="#1f6f54" />
              <polygon points="46,20 30,30 30,50 46,40" fill="#164e3d" />
              <circle cx="28" cy="28" r="3" fill="#fef3c7" />
            </g>
            {/* Wordmark */}
            <text
              x="68"
              y="42"
              fill="#f8fafc"
              fontFamily="Cinzel, Georgia, serif"
              fontWeight="800"
              fontSize="31"
              letterSpacing="2.5"
              style={{ paintOrder: 'stroke fill', stroke: '#090e14', strokeWidth: 5 }}
            >
              WORLD BLOCK
            </text>
            <line x1="69" y1="53" x2="290" y2="53" stroke="#34d399" strokeWidth="1.5" strokeOpacity="0.85" />
            <text
              x="70"
              y="76"
              fill="#fcd34d"
              fontFamily="Cinzel, Georgia, serif"
              fontWeight="700"
              fontSize="18"
              letterSpacing="7"
              style={{ paintOrder: 'stroke fill', stroke: '#090e14', strokeWidth: 4 }}
            >
              ORBIS
            </text>
          </svg>
        </div>

        {/* <= 3 clear primary menu actions */}
        <div className="flex flex-col gap-3 w-full max-w-[280px]">
          <button
            type="button"
            data-start="true"
            onClick={onQuickPlay}
            className="h-12 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-base tracking-wide flex items-center justify-center gap-2.5 shadow-[0_6px_24px_rgba(16,185,129,0.35)] border border-emerald-300/35 transition-colors cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span className="truncate">
              {lastWorldName ? `Continuar` : 'Jogar Agora'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenWorlds}
              className="orbis-hud-chip h-11 px-3 rounded-lg hover:bg-stone-800 text-stone-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FolderOpen className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Mundos{worldCount > 0 ? ` (${worldCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreate}
              className="orbis-hud-chip h-11 px-3 rounded-lg hover:bg-stone-800 text-stone-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Novo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Single flat borderless control hint line in bottom safe margin */}
      <div className="relative flex items-center justify-between text-xs text-stone-200/85 tracking-wide">
        <span style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>
          WASD Mover · Espaço Pular · F Voar · E Inventário · B Construção · F7 Estruturas · T Comandos · Esc Pausa
        </span>
        <span className="hidden sm:inline font-mono-num text-[11px] text-stone-300/80" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>
          Offline · 4 Zonas
        </span>
      </div>
    </div>
  );
}
