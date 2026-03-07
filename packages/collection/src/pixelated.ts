import type { Style, Options } from '@iconoma-icons/core';
import type { PixelParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const pixelated: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.pixelated;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { pixelated: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.pixelated, ...(options.styleOptions || {}) } as any;
  const blockSize = params.blockSize;
  const patternType = params.patternType;
  const colorVariation = params.colorVariation;
  
  const gridSize = Math.floor(size / blockSize);
  
  // Pick a base set of colors for this icon
  const baseColor = rng.randomElement(colors);
  const accentColors = colors.filter(c => c !== baseColor);
  
  let svg = `<rect width="${size}" height="${size}" fill="${baseColor}"/>`;
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < Math.ceil(gridSize / 2); col++) {
      let shouldFill = false;
      switch (patternType) {
        case 'random':
          shouldFill = rng.random() > 0.4;
          break;
        case 'diagonal':
          shouldFill = (row + col) % 3 !== 0 && rng.random() > 0.3;
          break;
        case 'concentric':
          const centerDist = Math.abs(row - gridSize / 2) + Math.abs(col - gridSize / 4);
          shouldFill = Math.floor(centerDist) % 2 === 0 && rng.random() > 0.2;
          break;
        case 'scattered':
          shouldFill = rng.random() > 0.6;
          break;
        case 'clustered':
          const clusterHash = (Math.floor(col / 3) * 31 + Math.floor(row / 3) * 17) % 5;
          shouldFill = clusterHash < 3 && rng.random() > 0.3;
          break;
      }
      
      if (shouldFill) {
        const fillColor = rng.random() < colorVariation 
          ? rng.randomElement(accentColors.length > 0 ? accentColors : colors)
          : (accentColors[0] || colors[1] || colors[0]);
        const x = Math.floor(col * blockSize);
        const y = Math.floor(row * blockSize);
        svg += `<rect x="${x}" y="${y}" width="${Math.ceil(blockSize)}" height="${Math.ceil(blockSize)}" fill="${fillColor}"/>`;
        const mirrorCol = gridSize - 1 - col;
        if (mirrorCol !== col) {
          svg += `<rect x="${Math.floor(mirrorCol * blockSize)}" y="${y}" width="${Math.ceil(blockSize)}" height="${Math.ceil(blockSize)}" fill="${fillColor}"/>`;
        }
      }
    }
  }
  
  return svg;

};