import type { Style, Options } from '@iconoma-icons/core';
import type { MondrianParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const mondrian: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.mondrian;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { mondrian: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.mondrian, ...(options.styleOptions || {}) } as any;
  const divisionCount = params.divisionCount;
  const lineThickness = params.lineThickness;
  const balance = params.balance;
  
  const sortedColors = [...colors].sort((a, b) => getLuminance(a) - getLuminance(b));
  let svg = `<rect width="${size}" height="${size}" fill="${sortedColors[0]}"/>`;
  
  const rectangles: Array<{ x: number; y: number; w: number; h: number; color: string }> = [];
  
  function subdivide(x: number, y: number, w: number, h: number, depth: number) {
    if (depth <= 0 || (w < size * 0.1 && h < size * 0.1)) {
      rectangles.push({ x, y, w, h, color: rng.randomElement(colors) });
      return;
    }
    
    const splitHorizontal = rng.random() > 0.5;
    const minSize = size * (0.1 + balance * 0.1);
    
    if (splitHorizontal && h > minSize) {
      const splitRatio = balance < 0.5 ? 0.4 + rng.random() * 0.2 : 0.2 + rng.random() * 0.6;
      const splitY = y + h * splitRatio;
      subdivide(x, y, w, splitY - y - lineThickness, depth - 1);
      subdivide(x, splitY + lineThickness, w, y + h - splitY - lineThickness, depth - 1);
    } else if (!splitHorizontal && w > minSize) {
      const splitRatio = balance < 0.5 ? 0.4 + rng.random() * 0.2 : 0.2 + rng.random() * 0.6;
      const splitX = x + w * splitRatio;
      subdivide(x, y, splitX - x - lineThickness, h, depth - 1);
      subdivide(splitX + lineThickness, y, x + w - splitX - lineThickness, h, depth - 1);
    } else {
      rectangles.push({ x, y, w, h, color: rng.randomElement(colors) });
    }
  }
  
  const depth = Math.ceil(divisionCount / 4);
  subdivide(0, 0, size / 2, size, depth);
  
  rectangles.forEach(rect => {
    svg += `<rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" fill="${rect.color}"/>`;
    svg += `<rect x="${size - rect.x - rect.w}" y="${rect.y}" width="${rect.w}" height="${rect.h}" fill="${rect.color}"/>`;
  });
  
  return svg;

};