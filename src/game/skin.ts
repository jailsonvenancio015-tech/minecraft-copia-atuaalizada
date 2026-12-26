import { SkinArmModel } from '../types/game';

export type SkinFormat = 'modern_64x64' | 'legacy_64x32' | 'hd_square' | 'hd_legacy' | 'custom_image';

export interface SkinAnalysisResult {
  format: SkinFormat;
  detectedModel: SkinArmModel;
  width: number;
  height: number;
  isNativeMinecraftLayout: boolean;
  rgba64: Uint8ClampedArray; // 64 * 64 * 4 canonical Minecraft skin pixels
}

/**
 * Pure algorithm that recognizes standard Minecraft 64x64, legacy 64x32,
 * proportional HD skins (e.g. 128x128, 128x64, 256x256), and converts them
 * into a canonical 64x64 RGBA buffer with Alex (slim) vs Steve (classic) detection.
 */
export function normalizeSkinPixels(
  width: number,
  height: number,
  rgba: Uint8ClampedArray,
): SkinAnalysisResult {
  if (width <= 0 || height <= 0 || rgba.length < width * height * 4) {
    throw new Error('Imagem de skin inválida.');
  }

  const out = new Uint8ClampedArray(64 * 64 * 4);
  const ratio = width / height;
  const isSquare = Math.abs(ratio - 1) < 0.02;
  const isLegacy = Math.abs(ratio - 2) < 0.02;

  let format: SkinFormat = 'custom_image';
  if (width === 64 && height === 64) format = 'modern_64x64';
  else if (width === 64 && height === 32) format = 'legacy_64x32';
  else if (isSquare && width >= 64) format = 'hd_square';
  else if (isLegacy && width >= 64) format = 'hd_legacy';

  const isNativeMinecraftLayout = format !== 'custom_image';

  const sampleNearest = (
    srcX: number,
    srcY: number,
    dstX: number,
    dstY: number,
  ) => {
    const sx = Math.max(0, Math.min(width - 1, Math.floor(srcX)));
    const sy = Math.max(0, Math.min(height - 1, Math.floor(srcY)));
    const si = (sy * width + sx) * 4;
    const di = (dstY * 64 + dstX) * 4;
    out[di] = rgba[si];
    out[di + 1] = rgba[si + 1];
    out[di + 2] = rgba[si + 2];
    out[di + 3] = rgba[si + 3];
  };

  if (format === 'modern_64x64') {
    out.set(rgba.subarray(0, 64 * 64 * 4));
  } else if (format === 'hd_square') {
    const scale = width / 64;
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        sampleNearest(x * scale + scale * 0.5, y * scale + scale * 0.5, x, y);
      }
    }
  } else if (format === 'legacy_64x32' || format === 'hd_legacy') {
    const sxScale = width / 64;
    const syScale = height / 32;
    // Copy top 64x32 region directly into top half of 64x64
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 64; x++) {
        sampleNearest(x * sxScale + sxScale * 0.5, y * syScale + syScale * 0.5, x, y);
      }
    }
    // Upgrade legacy 64x32: mirror Right Leg [0..15, 16..31] -> Left Leg [16..31, 48..63]
    copyMirroredLimb(out, 0, 16, 16, 48);
    // Mirror Right Arm [40..55, 16..31] -> Left Arm [32..47, 48..63]
    copyMirroredLimb(out, 40, 16, 32, 48);
  } else {
    // Non-standard image fallback: map it cleanly onto a usable Steve base so it never breaks
    const scaleX = width / 64;
    const scaleY = height / 64;
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        sampleNearest(x * scaleX, y * scaleY, x, y);
      }
    }
  }

  // Detect Alex (slim 3px arms) vs Steve (classic 4px arms)
  // In 64x64 layout, classic right arm back face covers x=52..55, y=20..31.
  // Slim skins leave x=54..55, y=20..31 (and x=50..51, y=16..19) transparent (alpha === 0).
  let detectedModel: SkinArmModel = 'classic';
  if (format === 'modern_64x64' || format === 'hd_square') {
    let transparentCount = 0;
    let totalChecked = 0;
    for (let y = 20; y < 32; y++) {
      for (let x = 54; x < 56; x++) {
        totalChecked++;
        const alpha = out[(y * 64 + x) * 4 + 3];
        if (alpha === 0) transparentCount++;
      }
    }
    if (transparentCount === totalChecked && totalChecked > 0) {
      detectedModel = 'slim';
    }
  }

  return {
    format,
    detectedModel,
    width,
    height,
    isNativeMinecraftLayout,
    rgba64: out,
  };
}

function copyRectMirroredX(
  buf: Uint8ClampedArray,
  sx: number,
  sy: number,
  dx: number,
  dy: number,
  w: number,
  h: number,
) {
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const si = ((sy + row) * 64 + (sx + (w - 1 - col))) * 4;
      const di = ((dy + row) * 64 + (dx + col)) * 4;
      buf[di] = buf[si];
      buf[di + 1] = buf[si + 1];
      buf[di + 2] = buf[si + 2];
      buf[di + 3] = buf[si + 3];
    }
  }
}

function copyMirroredLimb(
  buf: Uint8ClampedArray,
  sx: number,
  sy: number,
  dx: number,
  dy: number,
) {
  // Top (4x4), Bottom (4x4)
  copyRectMirroredX(buf, sx + 4, sy, dx + 4, dy, 4, 4);
  copyRectMirroredX(buf, sx + 8, sy, dx + 8, dy, 4, 4);
  // Swap outer/inner faces when mirroring limb: right->left, front->front, left->right, back->back
  copyRectMirroredX(buf, sx + 8, sy + 4, dx, dy + 4, 4, 12);
  copyRectMirroredX(buf, sx + 4, sy + 4, dx + 4, dy + 4, 4, 12);
  copyRectMirroredX(buf, sx, sy + 4, dx + 8, dy + 4, 4, 12);
  copyRectMirroredX(buf, sx + 12, sy + 4, dx + 12, dy + 4, 4, 12);
}

export interface PresetSkinSpec {
  id: string;
  name: string;
  model: SkinArmModel;
  skin: string;
  hair: string;
  eyes: string;
  shirt: string;
  pants: string;
  shoes: string;
  accent?: string;
}

export const PRESET_SKINS: PresetSkinSpec[] = [
  {
    id: 'steve',
    name: 'Steve Clássico',
    model: 'classic',
    skin: '#d2a27d',
    hair: '#3d2817',
    eyes: '#3b4cc0',
    shirt: '#00a8b5',
    pants: '#3440a8',
    shoes: '#525252',
    accent: '#008c99',
  },
  {
    id: 'alex',
    name: 'Alex Exploradora',
    model: 'slim',
    skin: '#f2c7a5',
    hair: '#c85a17',
    eyes: '#3a7d2c',
    shirt: '#5b8a3c',
    pants: '#4a3520',
    shoes: '#3f3f46',
    accent: '#7aa84f',
  },
  {
    id: 'knight',
    name: 'Cavaleiro de Ferro',
    model: 'classic',
    skin: '#e0b898',
    hair: '#1f2937',
    eyes: '#38bdf8',
    shirt: '#94a3b8',
    pants: '#475569',
    shoes: '#1e293b',
    accent: '#cbd5e1',
  },
  {
    id: 'mage',
    name: 'Mago Arcano',
    model: 'slim',
    skin: '#e7c5aa',
    hair: '#f8fafc',
    eyes: '#a855f7',
    shirt: '#4c1d95',
    pants: '#2e1065',
    shoes: '#1e1b4b',
    accent: '#fbbf24',
  },
  {
    id: 'nether',
    name: 'Guardião Carmesim',
    model: 'classic',
    skin: '#c48367',
    hair: '#18181b',
    eyes: '#f97316',
    shirt: '#7f1d1d',
    pants: '#27272a',
    shoes: '#18181b',
    accent: '#facc15',
  },
];

function fillBox64(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  w: number,
  h: number,
  d: number,
  color: string,
  shadeFactor = 0.85,
) {
  const shade = (hex: string, factor: number) => {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
    const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
    return `rgb(${r},${g},${b})`;
  };
  ctx.fillStyle = color;
  // Top & Bottom
  ctx.fillRect(ox + d, oy, w, d);
  ctx.fillStyle = shade(color, shadeFactor * 0.9);
  ctx.fillRect(ox + d + w, oy, w, d);
  // Front & Back
  ctx.fillStyle = color;
  ctx.fillRect(ox + d, oy + d, w, h);
  ctx.fillStyle = shade(color, shadeFactor);
  ctx.fillRect(ox + d + w + d, oy + d, w, h);
  // Left & Right
  ctx.fillStyle = shade(color, shadeFactor * 0.95);
  ctx.fillRect(ox, oy + d, d, h);
  ctx.fillRect(ox + d + w, oy + d, d, h);
}

/**
 * Generates a valid canonical 64x64 Minecraft PNG skin Data URL in browser.
 */
export function generatePresetSkinDataUrl(spec: PresetSkinSpec): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.clearRect(0, 0, 64, 64);

  // Head (8x8x8 at 0,0)
  fillBox64(ctx, 0, 0, 8, 8, 8, spec.skin, 0.92);
  // Hair top/back/sides
  ctx.fillStyle = spec.hair;
  ctx.fillRect(8, 0, 8, 8); // top
  ctx.fillRect(24, 8, 8, 8); // back
  ctx.fillRect(8, 8, 8, 2); // bangs
  ctx.fillRect(0, 8, 8, 3); // right side hair
  ctx.fillRect(16, 8, 8, 3); // left side hair
  // Eyes & mouth on front face (8..15, 8..15)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(9, 12, 2, 1);
  ctx.fillRect(13, 12, 2, 1);
  ctx.fillStyle = spec.eyes;
  ctx.fillRect(10, 12, 1, 1);
  ctx.fillRect(13, 12, 1, 1);
  ctx.fillStyle = '#8b5a42';
  ctx.fillRect(11, 14, 2, 1);

  // Hat outer overlay (32, 0) subtle bangs/crown
  ctx.fillStyle = spec.hair;
  ctx.fillRect(40, 8, 8, 1);
  if (spec.accent) {
    ctx.fillStyle = spec.accent;
    ctx.fillRect(40, 7, 8, 1);
  }

  // Torso (8x12x4 at 16,16)
  fillBox64(ctx, 16, 16, 8, 12, 4, spec.shirt, 0.88);
  if (spec.accent) {
    ctx.fillStyle = spec.accent;
    ctx.fillRect(20, 20, 8, 2);
    ctx.fillRect(23, 22, 2, 6);
  }

  const armW = spec.model === 'slim' ? 3 : 4;
  // Right Leg (4x12x4 at 0,16) + Left Leg (16,48)
  fillBox64(ctx, 0, 16, 4, 12, 4, spec.pants, 0.88);
  fillBox64(ctx, 16, 48, 4, 12, 4, spec.pants, 0.88);
  // Shoes at bottom 2px
  ctx.fillStyle = spec.shoes;
  ctx.fillRect(0, 30, 16, 2);
  ctx.fillRect(16, 62, 16, 2);

  // Right Arm (at 40,16) + Left Arm (at 32,48)
  fillBox64(ctx, 40, 16, armW, 12, 4, spec.shirt, 0.9);
  fillBox64(ctx, 32, 48, armW, 12, 4, spec.shirt, 0.9);
  // Hands on lower 4px of arms
  ctx.fillStyle = spec.skin;
  ctx.fillRect(40, 26, armW * 2 + 8, 6);
  ctx.fillRect(32, 58, armW * 2 + 8, 6);

  return canvas.toDataURL('image/png');
}

export async function processUploadedSkinFile(file: File): Promise<{
  skinDataUrl: string;
  faceDataUrl: string;
  model: SkinArmModel;
  format: SkinFormat;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => reject(new Error('Falha ao ler arquivo'));
    fr.readAsDataURL(file);
  });
  return processSkinDataUrl(dataUrl);
}

export async function processSkinDataUrl(dataUrl: string): Promise<{
  skinDataUrl: string;
  faceDataUrl: string;
  model: SkinArmModel;
  format: SkinFormat;
}> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Imagem de skin inválida'));
    el.src = dataUrl;
  });

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.width;
  srcCanvas.height = img.height;
  const sctx = srcCanvas.getContext('2d');
  if (!sctx) throw new Error('Contexto 2D indisponível');
  sctx.imageSmoothingEnabled = false;
  sctx.drawImage(img, 0, 0);
  const imgData = sctx.getImageData(0, 0, img.width, img.height);

  const analysis = normalizeSkinPixels(img.width, img.height, imgData.data);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = 64;
  outCanvas.height = 64;
  const octx = outCanvas.getContext('2d')!;
  const outImg = new ImageData(new Uint8ClampedArray(analysis.rgba64), 64, 64);
  octx.putImageData(outImg, 0, 0);

  const faceDataUrl = extractSkinFaceDataUrl(outCanvas);
  return {
    skinDataUrl: outCanvas.toDataURL('image/png'),
    faceDataUrl,
    model: analysis.detectedModel,
    format: analysis.format,
  };
}

export function extractSkinFaceDataUrl(skinCanvasOrImg: HTMLCanvasElement | HTMLImageElement): string {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;
  // Base face: (8,8,8,8) -> (0,0,64,64)
  ctx.drawImage(skinCanvasOrImg, 8, 8, 8, 8, 0, 0, 64, 64);
  // Hat overlay: (40,8,8,8) -> (0,0,64,64)
  ctx.drawImage(skinCanvasOrImg, 40, 8, 8, 8, 0, 0, 64, 64);
  return cv.toDataURL('image/png');
}

export async function extractFaceFromSkinDataUrl(skinDataUrl: string): Promise<string> {
  if (!skinDataUrl || typeof document === 'undefined') return '';
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = skinDataUrl;
  });
  return extractSkinFaceDataUrl(img);
}
