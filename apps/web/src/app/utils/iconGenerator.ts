import { createIcon, SeededRandom } from '@iconoma-icons/core';
import * as collection from '@iconoma-icons/collection';
import { DEFAULT_COLORS } from '@iconoma-icons/collection';
import type { StyleParameters } from '../types/styleParameters';

export { SeededRandom };

export type IconStyle =
  | 'pixel' | 'pixelated' | 'mondrian' | 'gradient' | 'mosaic' | 'waves' | 'polycon' | 'inkblot';

export interface IconConfig {
  seed: number;
  size: number;
  borderRadius: number;
  isCircle: boolean;
  style: IconStyle;
  colors?: string[];
  useRandomColors?: boolean;
  styleParameters?: StyleParameters;
}

export function generateRandomColors(rng: SeededRandom, count: number = 5): string[] {
  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    const h = rng.randomInt(0, 360);
    const s = rng.randomInt(50, 100);
    const l = rng.randomInt(40, 70);
    colors.push(`hsl(${h}, ${s}%, ${l}%)`);
  }
  return colors;
}

export function generateSVGString(config: IconConfig, fallbackColors?: string[]): string {
  const rng = new SeededRandom(config.seed);
  
  let colors: string[];
  if (config.colors && config.colors.length > 0) {
    colors = config.colors;
  } else if (fallbackColors && fallbackColors.length > 0) {
    colors = fallbackColors;
  } else if (config.useRandomColors) {
    colors = generateRandomColors(rng, 5);
  } else {
    // We clone the array before shuffling because SeededRandom.shuffle mutates in place if not careful.
    const shuffled = rng.shuffle([...DEFAULT_COLORS]);
    colors = shuffled.slice(0, 5);
  }
  
  const styleFn = (collection as any)[config.style];
  if (!styleFn) {
    throw new Error(`Style ${config.style} not found in @iconoma-icons/collection`);
  }
  
  const icon = createIcon(styleFn, {
    seed: config.seed.toString(),
    size: config.size,
    colors: colors,
    styleOptions: config.styleParameters?.[config.style],
    isCircle: config.isCircle,
    borderRadius: config.borderRadius
  });
  
  return icon.toString();
}

export async function generateIcon(config: IconConfig): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = config.size;
  canvas.height = config.size;
  const ctx = canvas.getContext('2d')!;
  
  const svgString = generateSVGString(config, config.colors);
  
  // Convert the generated NPM SVG String into a data URI for Canvas rendering
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  const img = new Image();
  
  // Extract a fallback background color just in case we need one before the SVG loads
  let bg = '#000';
  if (config.colors && config.colors.length > 0) bg = config.colors[0];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, config.size, config.size);
  
  await new Promise<void>((resolve, reject) => {
    img.onload = () => {
      // Hard disable image smoothing so the native SVG crisp-edges flags operate exactly the same
      // when the vector is pushed onto the Canvas buffer 
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve();
    };
    img.onerror = reject;
    img.src = url;
  });
  
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: 'png' | 'svg' = 'png'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
  });
}