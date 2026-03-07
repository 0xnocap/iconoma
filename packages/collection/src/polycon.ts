import type { Style, Options } from '@iconoma-icons/core';
import type { PolyconParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const polycon: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.polycon;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { polycon: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.polycon, ...(options.styleOptions || {}) } as any;
  const gridSize = params.gridSize;
  const emptyProb = params.emptyProbability;
  const fullSquareProb = params.fullSquareProbability;
  
  // Match canvas: shuffle colors and pick colorsPerIcon (canvas does this inside the function)
  const shuffledAllColors = rng.shuffle([...colors]);
  const selectedColors = shuffledAllColors.slice(0, params.colorsPerIcon);
  
  // 1. OUTER BACKGROUND
  const outerColor = selectedColors[0];
  let svg = `<rect width="${size}" height="${size}" fill="${outerColor}"/>`;
  
  // 2. INNER SQUARE - darkest color
  const innerSquareSizeRaw = size * 0.65;
  // Snap cell size to integer to prevent fractional subpixel anti-aliasing gaps
  const cellSize = Math.floor(innerSquareSizeRaw / gridSize);
  const innerSquareSize = cellSize * gridSize;
  const innerSquareX = Math.floor((size - innerSquareSize) / 2);
  const innerSquareY = Math.floor((size - innerSquareSize) / 2);
  
  const sortedByLuminance = [...selectedColors].sort((a, b) => getLuminance(a) - getLuminance(b));
  const darkColor = sortedByLuminance[0]; // Darkest
  
  // Sharp rectangle for inner square
  svg += `<rect x="${innerSquareX}" y="${innerSquareY}" width="${innerSquareSize}" height="${innerSquareSize}" fill="${darkColor}" stroke="none" stroke-width="0"/>`;
  
  const brightColors = sortedByLuminance.slice(1);
  if (brightColors.length === 0) brightColors.push(sortedByLuminance[0]);
  
  const triangleProb = 1 - emptyProb - fullSquareProb;
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const x = innerSquareX + col * cellSize;
      const y = innerSquareY + row * cellSize;
      
      const rand = rng.random();
      
      if (rand < emptyProb) {
        continue; // leave dark background showing
      } else if (rand < emptyProb + fullSquareProb) {
        // FULL SQUARE - Strict geometric bounds, no strokes to prevent miter spikes
        const color = rng.randomElement(brightColors);
        svg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${color}" stroke="none" stroke-width="0"/>`;
      } else {
        // TRIANGLE
        const triangleRand = rng.random();
        let triangleType: number;
        
        if (triangleRand < 0.25) {
          triangleType = 0; // Top-left
        } else if (triangleRand < 0.5) {
          triangleType = 1; // Top-right
        } else if (triangleRand < 0.75) {
          triangleType = 2; // Bottom-right
        } else {
          triangleType = 3; // Bottom-left
        }
        
        let points = '';
        switch (triangleType) {
          case 0: // Top-left triangle
            points = `${x},${y} ${x + cellSize},${y} ${x},${y + cellSize}`;
            break;
          case 1: // Top-right triangle
            points = `${x},${y} ${x + cellSize},${y} ${x + cellSize},${y + cellSize}`;
            break;
          case 2: // Bottom-right triangle
            points = `${x + cellSize},${y} ${x + cellSize},${y + cellSize} ${x},${y + cellSize}`;
            break;
          case 3: // Bottom-left triangle
            points = `${x},${y} ${x},${y + cellSize} ${x + cellSize},${y + cellSize}`;
            break;
        }
        
        const color = rng.randomElement(brightColors);
        svg += `<polygon points="${points}" fill="${color}" stroke="none" stroke-width="0"/>`;
      }
    }
  }
  
  return svg;

};