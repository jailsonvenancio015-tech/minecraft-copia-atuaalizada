/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BLOCK_SIZE } from './blocks.ts';

export const BASE_GRAVITY = 28;

export function computeJumpVelocity(jumpBlocks: number, gravityMult: number): number {
  const g = Math.max(0.2, gravityMult) * BASE_GRAVITY;
  const h = Math.max(0.8, jumpBlocks) * BLOCK_SIZE + 0.35;
  return Math.sqrt(2 * g * h);
}

export function computeDoubleJumpVelocity(doubleJumpHeight: number, gravityMult: number): number {
  const g = Math.max(0.2, gravityMult) * BASE_GRAVITY;
  const h = Math.max(1, doubleJumpHeight) * BLOCK_SIZE + 0.25;
  return Math.sqrt(2 * g * h);
}

export function computeFallDamage(
  fallBlocks: number,
  options: { fallDamageEnabled: boolean; flying: boolean; inWater: boolean; onBounce: boolean },
): number {
  if (!options.fallDamageEnabled || options.flying || options.inWater || options.onBounce) return 0;
  if (fallBlocks <= 3.5) return 0;
  return Math.max(1, Math.floor(fallBlocks - 3));
}

export interface WaterOverlayState {
  active: boolean;
  darknessOpacity: number;
  raysOpacity: number;
  atSurface: boolean;
  airRatio: number;
  bubblesCount: number;
}

export function computeWaterDepthOverlay(
  headInWater: boolean,
  feetInWater: boolean,
  depthBlocks: number,
  airSeconds: number,
  maxAirSec: number,
  clarityPct: number,
): WaterOverlayState {
  const clampedClarity = Math.max(30, Math.min(250, clarityPct || 100)) / 100;
  const d = Math.max(0, depthBlocks);
  const darknessOpacity = headInWater ? Math.min(0.82, Math.max(0.08, (d * 0.045) / clampedClarity)) : 0;
  const raysOpacity = headInWater ? Math.max(0.12, 0.72 - d * 0.04) : 0;
  const ratio = Math.max(0, Math.min(1, airSeconds / Math.max(1, maxAirSec)));
  const bubblesCount = headInWater ? Math.ceil(ratio * 10) : 10;
  return {
    active: headInWater,
    darknessOpacity,
    raysOpacity,
    atSurface: !headInWater && feetInWater,
    airRatio: ratio,
    bubblesCount,
  };
}

export function computeChunkPriority(
  cx: number,
  cz: number,
  pcx: number,
  pcz: number,
  lookDx: number,
  lookDz: number,
): number {
  const dx = cx - pcx;
  const dz = cz - pcz;
  const dist2 = dx * dx + dz * dz;
  if (dist2 <= 2) return dist2 * 0.2;
  const len = Math.sqrt(dist2);
  const dot = (dx / len) * lookDx + (dz / len) * lookDz; // -1..1
  return dist2 * (1.28 - dot * 0.48);
}

export function isStandaloneProtocol(protocol?: string): boolean {
  if (protocol !== undefined) return protocol === 'file:';
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}
