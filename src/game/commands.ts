/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Offline-only local command parser (/tp, /time, /weather, /gamemode, /fly,
 * /speed, /zone 1-4, /heal, /feed, /give, /spawn, /setspawn, /save, /help).
 */

import type { GameMode, HytaleZoneId, TimeMode, WeatherMode } from '../types/game.ts';

export type ParsedCommandAction =
  | { type: 'time'; timeMode: TimeMode; label: string }
  | { type: 'weather'; weather: WeatherMode; label: string }
  | { type: 'tp_coords'; x: number; y: number; z: number }
  | { type: 'zone'; zone: HytaleZoneId; label: string }
  | { type: 'gamemode'; mode: GameMode }
  | { type: 'fly' }
  | { type: 'speed'; value: number }
  | { type: 'heal' }
  | { type: 'feed' }
  | { type: 'clear' }
  | { type: 'kit' }
  | { type: 'spawn' }
  | { type: 'setspawn' }
  | { type: 'save' }
  | { type: 'give'; term: string; amount: number }
  | { type: 'help'; message: string }
  | { type: 'error'; message: string };

const HELP_TEXT =
  'Comandos: /time day|sunset|night · /weather clear|rain|thunder · /zone 1|2|3|4 · /tp x y z · /gm c|s · /fly · /speed 1..6 · /give <id|nome> [qtd] · /heal · /feed · /spawn · /setspawn · /save';

export function parseOfflineCommand(raw: string): ParsedCommandAction {
  const clean = raw.trim().replace(/^\/+/, '');
  if (!clean) return { type: 'help', message: HELP_TEXT };
  const parts = clean.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  if (cmd === 'help' || cmd === 'ajuda' || cmd === '?') {
    return { type: 'help', message: HELP_TEXT };
  }
  if (cmd === 'time' || cmd === 'hora') {
    const v = (args[0] || '').toLowerCase();
    if (v === 'day' || v === 'dia' || v === '0') return { type: 'time', timeMode: 0, label: 'Dia' };
    if (v === 'sunset' || v === 'tarde' || v === '1') return { type: 'time', timeMode: 1, label: 'Entardecer' };
    if (v === 'night' || v === 'noite' || v === '2') return { type: 'time', timeMode: 2, label: 'Noite' };
    return { type: 'error', message: 'Use: /time day | sunset | night' };
  }
  if (cmd === 'weather' || cmd === 'clima') {
    const v = (args[0] || '').toLowerCase();
    if (v === 'clear' || v === 'sol' || v === 'limpo') return { type: 'weather', weather: 'clear', label: 'Limpo' };
    if (v === 'rain' || v === 'chuva') return { type: 'weather', weather: 'rain', label: 'Chuva' };
    if (v === 'thunder' || v === 'tempestade') return { type: 'weather', weather: 'thunder', label: 'Tempestade' };
    return { type: 'error', message: 'Use: /weather clear | rain | thunder' };
  }
  if (cmd === 'zone' || cmd === 'zona') {
    const v = (args[0] || '').toLowerCase();
    if (v === '1' || v.includes('esmer') || v.includes('emerald')) {
      return { type: 'zone', zone: 'emerald_grove', label: 'Zona 1 · Bosque Esmeralda' };
    }
    if (v === '2' || v.includes('areia') || v.includes('sand')) {
      return { type: 'zone', zone: 'howling_sands', label: 'Zona 2 · Areias Uivantes' };
    }
    if (v === '3' || v.includes('borea') || v.includes('gelo')) {
      return { type: 'zone', zone: 'borea', label: 'Zona 3 · Borea' };
    }
    if (v === '4' || v.includes('devast') || v.includes('lava')) {
      return { type: 'zone', zone: 'devastated_lands', label: 'Zona 4 · Terras Devastadas' };
    }
    return { type: 'error', message: 'Use: /zone 1 | 2 | 3 | 4' };
  }
  if (cmd === 'tp') {
    if (args.length < 3) return { type: 'error', message: 'Use: /tp x y z' };
    const x = Number(args[0]);
    const y = Number(args[1]);
    const z = Number(args[2]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      return { type: 'error', message: 'Coordenadas inválidas.' };
    }
    return { type: 'tp_coords', x, y, z };
  }
  if (cmd === 'gamemode' || cmd === 'gm') {
    const v = (args[0] || '').toLowerCase();
    if (v === 'c' || v === 'creative' || v === 'criativo' || v === '1') {
      return { type: 'gamemode', mode: 'creative' };
    }
    if (v === 's' || v === 'survival' || v === 'sobrevivencia' || v === '0') {
      return { type: 'gamemode', mode: 'survival' };
    }
    return { type: 'error', message: 'Use: /gamemode creative | survival' };
  }
  if (cmd === 'fly' || cmd === 'voar') return { type: 'fly' };
  if (cmd === 'speed' || cmd === 'vel') {
    const v = Number(args[0]);
    if (!Number.isFinite(v) || v < 0.2 || v > 8) {
      return { type: 'error', message: 'Use: /speed 0.5 .. 8' };
    }
    return { type: 'speed', value: v };
  }
  if (cmd === 'heal' || cmd === 'curar') return { type: 'heal' };
  if (cmd === 'feed' || cmd === 'comer') return { type: 'feed' };
  if (cmd === 'clear' || cmd === 'limpar') return { type: 'clear' };
  if (cmd === 'kit') return { type: 'kit' };
  if (cmd === 'spawn') return { type: 'spawn' };
  if (cmd === 'setspawn') return { type: 'setspawn' };
  if (cmd === 'save' || cmd === 'salvar') return { type: 'save' };
  if (cmd === 'give' || cmd === 'dar') {
    if (!args.length) return { type: 'error', message: 'Use: /give <id|nome> [qtd]' };
    const maybeAmt = args.length >= 2 ? Number(args[args.length - 1]) : NaN;
    const hasAmt = Number.isFinite(maybeAmt) && maybeAmt > 0;
    const term = hasAmt ? args.slice(0, -1).join(' ') : args.join(' ');
    const amount = hasAmt ? Math.min(64, Math.max(1, Math.round(maybeAmt))) : 16;
    return { type: 'give', term, amount };
  }

  return { type: 'error', message: `Comando desconhecido: /${cmd}. Digite /help.` };
}
