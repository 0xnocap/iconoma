import type { Style, Options } from '@iconoma-icons/core';
import type { GradientParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const gradient: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.gradient;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { gradient: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.gradient, ...(options.styleOptions || {}) } as any;
  const maxComplexity = params.waveComplexity;
  let direction = params.direction;
  const blendSmoothness = params.blendSmoothness;
  
  if (direction === 'randomize') {
    direction = rng.randomElement(['horizontal', 'vertical', 'diagonal', 'radial']) as any;
  }
  
  const numPoints = Math.min(colors.length, 2 + rng.randomInt(1, maxComplexity + 1));
  
  const startOffset = rng.random() * 0.2;
  const endOffset = 1 - rng.random() * 0.2;
  
  let gradDef = '';
  const gradId = 'grad';
  
  if (direction === 'radial') {
    const offsetX = (rng.random() - 0.5) * 0.3;
    const offsetY = (rng.random() - 0.5) * 0.3;
    const cx = 50 + offsetX * 100;
    const cy = 50 + offsetY * 100;
    gradDef = `<radialGradient id="${gradId}" cx="${cx}%" cy="${cy}%">`;
  } else {
    let x1 = '0%', y1 = '50%', x2 = '100%', y2 = '50%';
    
    if (direction === 'horizontal') {
      x1 = `${startOffset * 100}%`; y1 = '50%'; x2 = `${endOffset * 100}%`; y2 = '50%';
    } else if (direction === 'vertical') {
      x1 = '50%'; y1 = `${startOffset * 100}%`; x2 = '50%'; y2 = `${endOffset * 100}%`;
    } else if (direction === 'diagonal') {
      const angle = rng.random() * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      x1 = `${50 + cos * 50}%`;
      y1 = `${50 + sin * 50}%`;
      x2 = `${50 - cos * 50}%`;
      y2 = `${50 - sin * 50}%`;
    }
    
    gradDef = `<linearGradient id="${gradId}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`;
  }
  
  const shuffledColors = rng.shuffle([...colors]);
  for (let i = 0; i < numPoints; i++) {
    const position = i / (numPoints - 1);
    const adjustedPosition = blendSmoothness > 0.5
      ? position
      : Math.pow(position, 1 + (1 - blendSmoothness));
    gradDef += `<stop offset="${(adjustedPosition * 100).toFixed(1)}%" stop-color="${shuffledColors[i % shuffledColors.length]}"/>`;
  }
  
  gradDef += direction === 'radial' ? '</radialGradient>' : '</linearGradient>';
  
  let svg = `<defs>${gradDef}</defs>`;
  svg += `<rect width="${size}" height="${size}" fill="url(#${gradId})"/>`;
  
  return svg;

};