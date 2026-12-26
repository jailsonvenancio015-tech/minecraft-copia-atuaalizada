/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Globe,
  Play,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { HytaleZoneId, WorldConfig, WorldSaveData, WorldTypeId } from '../types/game.ts';
import { SeededSimplex } from '../game/noise.ts';
import { sampleZoneWeights, ZONE_PALETTES } from '../game/worldgen/zones.ts';

interface WorldsModalProps {
  initialTab?: 'list' | 'create';
  worlds: WorldSaveData[];
  onClose: () => void;
  onPlayWorld: (w: WorldSaveData) => void;
  onCreateWorld: (name: string, config: WorldConfig, startMode: 'creative' | 'survival') => void;
  onDeleteWorld: (name: string) => void;
  onDuplicateWorld: (w: WorldSaveData) => void;
  onExportWorld: (w: WorldSaveData) => void;
  onImportWorld: (file: File) => void;
}

const WORLD_TYPES: Array<{ id: WorldTypeId; label: string; desc: string }> = [
  { id: 'orbis', label: 'Orbis (Hytale)', desc: '4 Zonas completas, biomas misturados, rios, cavernas e estruturas' },
  { id: 'amplified', label: 'Amplificado', desc: 'Montanhas colossais e cânions profundos' },
  { id: 'skylands', label: 'Ilhas Celestes', desc: 'Arquipélagos flutuantes sobre as nuvens' },
  { id: 'ocean', label: 'Arquipélago Oceânico', desc: 'Mares amplos, recifes e ilhas tropicais' },
  { id: 'caves', label: 'Mundo Subterrâneo', desc: 'Grandes cavernas conectadas e abismos' },
  { id: 'flat', label: 'Plano (Criativo)', desc: 'Terreno perfeitamente nivelado para construção' },
  { id: 'skyblock', label: 'Ilha Skyblock', desc: 'Pequena ilha inicial flutuante no céu' },
];

const START_ZONES: Array<{ id: HytaleZoneId | 'random'; label: string; accent: string }> = [
  { id: 'emerald_grove', label: 'Z1 · Bosque Esmeralda', accent: '#34d399' },
  { id: 'howling_sands', label: 'Z2 · Areias Uivantes', accent: '#f59e0b' },
  { id: 'borea', label: 'Z3 · Borea', accent: '#60a5fa' },
  { id: 'devastated_lands', label: 'Z4 · Terras Devastadas', accent: '#f87171' },
  { id: 'random', label: 'Aleatória', accent: '#a8a29e' },
];

function ZoneMapPreview({
  seed,
  zoneScale,
  startZone,
  worldType,
}: {
  seed: number;
  zoneScale: number;
  startZone: HytaleZoneId | 'random';
  worldType: WorldTypeId;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const img = ctx.createImageData(w, h);
    const simplex = new SeededSimplex((seed | 0) || 1337);

    const colorMap: Record<HytaleZoneId, [number, number, number]> = {
      emerald_grove: [58, 168, 102],
      howling_sands: [222, 168, 72],
      borea: [148, 200, 238],
      devastated_lands: [168, 66, 56],
      ocean: [36, 108, 162],
      skylands: [148, 118, 212],
    };

    const span = 1200; // blocks wide preview
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const wx = ((px / w) - 0.5) * span;
        const wz = ((py / h) - 0.5) * span;
        const zw = sampleZoneWeights(simplex, wx, wz, zoneScale, startZone, worldType);
        const rgb = colorMap[zw.primary] || [80, 140, 80];
        const shade = zw.blend > 0.35 ? 0.85 : 1.0;
        const idx = (py * w + px) * 4;
        img.data[idx] = Math.round(rgb[0] * shade);
        img.data[idx + 1] = Math.round(rgb[1] * shade);
        img.data[idx + 2] = Math.round(rgb[2] * shade);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Spawn crosshair marker
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 5, 0, Math.PI * 2);
    ctx.stroke();
  }, [seed, zoneScale, startZone, worldType]);

  return (
    <canvas
      ref={ref}
      width={112}
      height={112}
      className="w-full aspect-square rounded-lg border border-white/15 pixelated"
    />
  );
}

export function WorldsModal({
  initialTab = 'list',
  worlds,
  onClose,
  onPlayWorld,
  onCreateWorld,
  onDeleteWorld,
  onDuplicateWorld,
  onExportWorld,
  onImportWorld,
}: WorldsModalProps) {
  const [tab, setTab] = useState<'list' | 'create'>(initialTab);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState(`Orbis ${worlds.length + 1}`);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 900000) + 100000);
  const [worldType, setWorldType] = useState<WorldTypeId>('orbis');
  const [startZone, setStartZone] = useState<HytaleZoneId | 'random'>('emerald_grove');
  const [startMode, setStartMode] = useState<'creative' | 'survival'>('creative');
  const [zoneScale, setZoneScale] = useState(1.0);
  const [mountainStrength, setMountainStrength] = useState(1.0);
  const [riverStrength, setRiverStrength] = useState(1.0);
  const [caveDensity, setCaveDensity] = useState(1.0);
  const [enableTrees, setEnableTrees] = useState(true);
  const [enableStructures, setEnableStructures] = useState(true);
  const [enableCaves, setEnableCaves] = useState(true);
  const [enableRavines, setEnableRavines] = useState(true);
  const [enableSubJungle, setEnableSubJungle] = useState(true);
  const [enableFloatingIslands, setEnableFloatingIslands] = useState(true);
  const [startTime, setStartTime] = useState<0 | 1 | 2>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = worlds.filter((w) =>
    w.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleCreate = () => {
    const cleanName = name.trim() || `Orbis ${worlds.length + 1}`;
    onCreateWorld(
      cleanName,
      {
        seed: (seed | 0) || 1337,
        worldType,
        biomePreference: 'mixed',
        startZone,
        zoneScale,
        mountainStrength,
        riverStrength,
        caveDensity,
        enableSubJungle,
        enableFloatingIslands,
        enableTrees,
        enableStructures,
        enableDecor: true,
        enableCaves,
        enableRavines,
        terrainScale: 1.0,
        seaLevel: 16,
        startTime,
      },
      startMode,
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65">
      <div className="orbis-panel w-full max-w-4xl max-h-[88vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-stone-100">Mundos de Orbis</h2>
            </div>
            <div className="flex bg-black/40 p-1 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setTab('list')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  tab === 'list' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
                }`}
              >
                Salvos ({worlds.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('create')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  tab === 'create' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
                }`}
              >
                + Criar Mundo
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-300 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {tab === 'list' ? (
          <div className="flex-1 flex flex-col p-5 overflow-hidden gap-4">
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar mundo..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-black/45 border border-white/15 text-sm text-stone-100 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportWorld(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 px-3.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/15 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Importar JSON</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('create')}
                className="h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Mundo</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto orbis-scroll pr-1 space-y-2.5">
              {filtered.length === 0 ? (
                <div className="py-16 text-center text-stone-400">
                  <p className="text-sm mb-3">Nenhum mundo salvo encontrado.</p>
                  <button
                    type="button"
                    onClick={() => setTab('create')}
                    className="h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white cursor-pointer"
                  >
                    Criar Primeiro Mundo Orbis
                  </button>
                </div>
              ) : (
                filtered.map((w) => {
                  const zonePal = ZONE_PALETTES[w.config.startZone && w.config.startZone !== 'random' ? w.config.startZone : 'emerald_grove'];
                  const modeLabel = w.config.sv?.mode === 'survival' ? 'Sobrevivência' : 'Criativo';
                  return (
                    <div
                      key={w.name}
                      className="p-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: zonePal.accentHex }}
                          />
                          <span className="font-bold text-stone-100 truncate">{w.name}</span>
                          <span className="text-[11px] text-stone-400 font-mono-num">
                            Seed {w.config.seed}
                          </span>
                        </div>
                        <div className="text-xs text-stone-400 mt-1 flex items-center gap-3">
                          <span>{modeLabel}</span>
                          <span>{zonePal.shortName}</span>
                          <span>{w.changes?.length || 0} edições</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onPlayWorld(w)}
                          className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Jogar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateWorld(w)}
                          title="Duplicar"
                          className="h-9 w-9 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 flex items-center justify-center text-stone-200 cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onExportWorld(w)}
                          title="Exportar JSON"
                          className="h-9 w-9 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/10 flex items-center justify-center text-stone-200 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {confirmDelete === w.name ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteWorld(w.name);
                              setConfirmDelete(null);
                            }}
                            className="h-9 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(w.name)}
                            title="Excluir"
                            className="h-9 w-9 rounded-lg bg-stone-800 hover:bg-rose-900/60 border border-white/10 flex items-center justify-center text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto orbis-scroll p-4 grid grid-cols-1 md:grid-cols-[1fr_240px] gap-5">
            <div className="space-y-3.5">
              {/* Name & Seed */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-stone-300 mb-1 block">Nome do Mundo</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-black/45 border border-white/15 text-sm text-stone-100 focus:outline-none focus:border-emerald-400"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-stone-300 mb-1 block">Seed (Semente)</span>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      value={seed}
                      onChange={(e) => setSeed(Number(e.target.value) || 0)}
                      className="flex-1 h-10 px-3 rounded-lg bg-black/45 border border-white/15 text-sm font-mono-num text-stone-100 focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="button"
                      onClick={() => setSeed(Math.floor(Math.random() * 900000) + 100000)}
                      title="Seed aleatória"
                      className="w-10 h-10 rounded-lg bg-stone-800 hover:bg-stone-700 border border-white/15 flex items-center justify-center cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4 text-emerald-400" />
                    </button>
                  </div>
                </label>
              </div>

              {/* Mode & Starting Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-xs font-semibold text-stone-300 mb-1.5 block">Modo de Jogo</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['creative', 'survival'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setStartMode(m)}
                        className={`h-9 rounded-lg text-xs font-bold border cursor-pointer ${
                          startMode === m
                            ? 'bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-black/40 border-white/10 text-stone-300 hover:bg-white/10'
                        }`}
                      >
                        {m === 'creative' ? 'Criativo' : 'Sobrevivência'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-semibold text-stone-300 mb-1.5 block">Hora Inicial</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([0, 1, 2] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setStartTime(t)}
                        className={`h-9 rounded-lg text-xs font-semibold border cursor-pointer ${
                          startTime === t
                            ? 'bg-amber-600 border-amber-400 text-white'
                            : 'bg-black/40 border-white/10 text-stone-300 hover:bg-white/10'
                        }`}
                      >
                        {t === 0 ? 'Dia' : t === 1 ? 'Tarde' : 'Noite'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Starting Hytale Zone */}
              <div>
                <span className="text-xs font-semibold text-stone-300 mb-1.5 block">
                  Zona Inicial (Orbis)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {START_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setStartZone(z.id)}
                      className={`px-3 py-2 rounded-lg text-left text-xs font-semibold border flex items-center gap-2 cursor-pointer ${
                        startZone === z.id
                          ? 'bg-white/12 border-emerald-400 text-white'
                          : 'bg-black/35 border-white/10 text-stone-300 hover:bg-white/5'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: z.accent }}
                      />
                      <span className="truncate">{z.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* World Type */}
              <div>
                <span className="text-xs font-semibold text-stone-300 mb-1.5 block">Tipo de Geração</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {WORLD_TYPES.map((wt, idx) => (
                    <button
                      key={wt.id}
                      type="button"
                      onClick={() => setWorldType(wt.id)}
                      title={wt.desc}
                      className={`p-2.5 rounded-lg text-left border cursor-pointer ${
                        idx === WORLD_TYPES.length - 1 && WORLD_TYPES.length % 3 === 1 ? 'col-span-2 sm:col-span-3' : ''
                      } ${
                        worldType === wt.id
                          ? 'bg-emerald-600/20 border-emerald-400 text-white'
                          : 'bg-black/35 border-white/10 text-stone-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="text-xs font-bold">{wt.label}</div>
                      <div className="text-[11px] text-stone-400 line-clamp-1 mt-0.5">{wt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <label className="text-xs text-stone-300">
                  <div className="flex justify-between mb-1">
                    <span>Tamanho das Zonas</span>
                    <span className="font-mono-num">{zoneScale.toFixed(1)}×</span>
                  </div>
                  <input type="range" min={0.5} max={2.0} step={0.1} value={zoneScale} onChange={(e) => setZoneScale(Number(e.target.value))} className="w-full accent-emerald-500" />
                </label>
                <label className="text-xs text-stone-300">
                  <div className="flex justify-between mb-1">
                    <span>Relevo / Montanhas</span>
                    <span className="font-mono-num">{mountainStrength.toFixed(1)}×</span>
                  </div>
                  <input type="range" min={0.5} max={1.8} step={0.1} value={mountainStrength} onChange={(e) => setMountainStrength(Number(e.target.value))} className="w-full accent-emerald-500" />
                </label>
                <label className="text-xs text-stone-300">
                  <div className="flex justify-between mb-1">
                    <span>Rios & Cânions</span>
                    <span className="font-mono-num">{riverStrength.toFixed(1)}×</span>
                  </div>
                  <input type="range" min={0} max={2.0} step={0.1} value={riverStrength} onChange={(e) => setRiverStrength(Number(e.target.value))} className="w-full accent-emerald-500" />
                </label>
                <label className="text-xs text-stone-300">
                  <div className="flex justify-between mb-1">
                    <span>Densidade de Cavernas</span>
                    <span className="font-mono-num">{caveDensity.toFixed(1)}×</span>
                  </div>
                  <input type="range" min={0.4} max={2.0} step={0.1} value={caveDensity} onChange={(e) => setCaveDensity(Number(e.target.value))} className="w-full accent-emerald-500" />
                </label>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
                {[
                  { label: 'Árvores & Flora', val: enableTrees, set: setEnableTrees },
                  { label: 'Prefabs & Ruínas', val: enableStructures, set: setEnableStructures },
                  { label: 'Cavernas', val: enableCaves, set: setEnableCaves },
                  { label: 'Ravinas', val: enableRavines, set: setEnableRavines },
                  { label: 'Selva Subterrânea Z4', val: enableSubJungle, set: setEnableSubJungle },
                  { label: 'Ilhas Flutuantes', val: enableFloatingIslands, set: setEnableFloatingIslands },
                ].map((opt) => (
                  <label
                    key={opt.label}
                    className="flex items-center gap-2 p-2 rounded-lg bg-black/35 border border-white/10 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={opt.val}
                      onChange={(e) => opt.set(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    <span className="text-stone-200">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Right: Live 2D Orbis Zone Map Preview */}
            <div className="flex flex-col gap-3">
              <div>
                <div className="text-xs font-semibold text-stone-300 mb-1.5">
                  Mapa das 4 Zonas (1200×1200)
                </div>
                <ZoneMapPreview
                  seed={seed}
                  zoneScale={zoneScale}
                  startZone={startZone}
                  worldType={worldType}
                />
              </div>
              <div className="text-[11px] space-y-1 text-stone-300">
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-[#3aa866]" />Z1 Bosque Esmeralda</div>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-[#dea848]" />Z2 Areias Uivantes</div>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-[#94c8ee]" />Z3 Borea</div>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-[#a84238]" />Z4 Terras Devastadas</div>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-[#246ca2]" />Oceanos</div>
              </div>
              <button
                type="button"
                onClick={handleCreate}
                className="mt-auto h-11 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white shadow-lg cursor-pointer"
              >
                Gerar e Entrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
