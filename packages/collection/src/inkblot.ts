import type { Style, Options } from '@iconoma-icons/core';
import type { InkblotParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const inkblot: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.inkblot;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { inkblot: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.inkblot, ...(options.styleOptions || {}) } as any;
  const blobCount = params.blobCount;
  const spread = params.spread;
  const symmetry = params.symmetry;
  const centered = params.centered;
  
  const bgColor = rng.randomElement(colors);
  let inkColor = rng.randomElement(colors);
  if (bgColor === inkColor && colors.length > 1) {
    inkColor = colors[(colors.indexOf(inkColor) + 1) % colors.length];
  }
  
  let svg = `<rect width="${size}" height="${size}" fill="${bgColor}"/>`;
  
  const halfWidth = symmetry === 'vertical' || symmetry === 'both' ? Math.ceil(size / 2) : size;
  const halfHeight = symmetry === 'horizontal' || symmetry === 'both' ? Math.ceil(size / 2) : size;
  
  function drawBlob(centerX: number, centerY: number, radius: number): string {
    const numPoints = rng.randomInt(8, 13);
    const points: Array<{ x: number; y: number }> = [];
    
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const distance = radius * (0.6 + rng.random() * 0.8);
      points.push({
        x: centerX + Math.cos(angle) * distance,
        y: centerY + Math.sin(angle) * distance,
      });
    }
    
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < numPoints; i++) {
      const current = points[i];
      const next = points[(i + 1) % numPoints];
      const controlX = (current.x + next.x) / 2;
      const controlY = (current.y + next.y) / 2;
      path += ` Q ${current.x} ${current.y} ${controlX} ${controlY}`;
    }
    path += ' Z';
    
    return path;
  }
  
  let blobs = '';
  for (let i = 0; i < blobCount; i++) {
    const spreadRange = spread * (centered ? 0.3 : 0.7);
    const centerX = halfWidth * (0.5 - spreadRange + rng.random() * spreadRange * 2);
    const centerY = halfHeight * (0.5 - spreadRange + rng.random() * spreadRange * 2);
    const radius = size * (0.05 + rng.random() * 0.15);
    blobs += `<path d="${drawBlob(centerX, centerY, radius)}" fill="${inkColor}"/>`;
  }
  
  if (symmetry === 'none') {
    svg += blobs;
  } else if (symmetry === 'vertical') {
    svg += blobs;
    svg += `<g transform="scale(-1,1) translate(-${size},0)">${blobs}</g>`;
  } else if (symmetry === 'horizontal') {
    svg += blobs;
    svg += `<g transform="scale(1,-1) translate(0,-${size})">${blobs}</g>`;
  } else if (symmetry === 'both') {
    svg += blobs;
    svg += `<g transform="scale(-1,1) translate(-${size},0)">${blobs}</g>`;
    svg += `<g transform="scale(1,-1) translate(0,-${size})">${blobs}</g>`;
    svg += `<g transform="scale(-1,-1) translate(-${size},-${size})">${blobs}</g>`;
  }
  
  return svg;

};