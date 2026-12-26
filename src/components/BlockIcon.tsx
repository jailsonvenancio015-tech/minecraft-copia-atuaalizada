/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import type { BlockDef } from '../types/game.ts';
import { getBlockIconDataUrl } from '../game/engine/ChunkMesher.ts';

function hexColor(c: number): string {
  return '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
}

interface BlockIconProps {
  def?: BlockDef;
  size?: number;
  className?: string;
}

export function BlockIcon({ def, size = 32, className = '' }: BlockIconProps) {
  const src = useMemo(() => {
    if (!def) return null;
    return getBlockIconDataUrl(def);
  }, [def]);

  if (!def) {
    return (
      <div
        className={`rounded-sm bg-white/5 border border-white/10 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  if (src) {
    return (
      <img
        src={src}
        alt={def.name}
        width={size}
        height={size}
        draggable={false}
        className={`pixelated object-contain rounded-[3px] ${className}`}
        style={{ width: size, height: size, opacity: def.transparent && def.id === 9 ? 0.78 : 1 }}
      />
    );
  }

  const base = hexColor(def.color);
  return (
    <div
      aria-label={def.name}
      className={`rounded-[3px] border border-black/35 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: base,
      }}
    />
  );
}
