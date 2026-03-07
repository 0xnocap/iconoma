import type { Style, Options } from '@iconoma-icons/core';
import type { MosaicParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const mosaic: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.mosaic;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { mosaic: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.mosaic, ...(options.styleOptions || {}) } as any;
  const tileCount = params.tileCount;
  const tileSizeVariation = params.tileSizeVariation;
  const gapSize = params.gapSize;
  
  const seedPoints: Array<{ x: number; y: number; color: string }> = [];
  const minDistance = size / Math.sqrt(tileCount) * (1 - tileSizeVariation * 0.8);
  
  let attempts = 0;
  while (seedPoints.length < tileCount && attempts < tileCount * 50) {
    attempts++;
    const x = rng.random() * size;
    const y = rng.random() * size;
    
    let tooClose = false;
    for (const existing of seedPoints) {
      const dx = x - existing.x;
      const dy = y - existing.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDistance * (1 - tileSizeVariation * rng.random())) {
        tooClose = true;
        break;
      }
    }
    
    if (!tooClose) {
      seedPoints.push({ x, y, color: rng.randomElement(colors) });
    }
  }
  
  if (seedPoints.length === 0) {
    return `<rect width="${size}" height="${size}" fill="${colors[0] || '#000'}"/>`;
  }
  
  // Build Voronoi polygons by sampling boundary points between regions
  // For each seed point, find its polygon by scanning angles around it
  let svg = `<rect width="${size}" height="${size}" fill="${colors[0]}"/>`;
  
  // Exact half-plane intersection (Sutherland-Hodgman)
  function clipPolygon(poly: Array<{x: number, y: number}>, p1: {x: number, y: number}, p2: {x: number, y: number}) {
    // Perpendicular bisector of p1 and p2 separates their Voronoi cells
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    // Normal vector pointing from p1 to p2
    const nx = p2.x - p1.x;
    const ny = p2.y - p1.y;

    // A point p is inside the half-plane of p1 if dot(p - m, n) <= 0
    const isInside = (p: {x: number, y: number}) => (p.x - mx) * nx + (p.y - my) * ny <= 0.00001;

    const getIntersect = (A: {x: number, y: number}, B: {x: number, y: number}) => {
      const num = (mx - A.x) * nx + (my - A.y) * ny;
      const den = (B.x - A.x) * nx + (B.y - A.y) * ny;
      const t = num / den;
      return { x: A.x + t * (B.x - A.x), y: A.y + t * (B.y - A.y) };
    };

    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i];
      const prev = poly[(i - 1 + poly.length) % poly.length];
      const curIn = isInside(cur);
      const prevIn = isInside(prev);
      
      if (curIn !== prevIn) {
        out.push(getIntersect(prev, cur));
      }
      if (curIn) {
        out.push(cur);
      }
    }
    return out;
  }
  
  for (let i = 0; i < seedPoints.length; i++) {
    const sp = seedPoints[i];
    
    // Start with a bounding box polygon covering the whole canvas, plus a little extra for safety
    let poly = [
      {x: -10, y: -10},
      {x: size + 10, y: -10},
      {x: size + 10, y: size + 10},
      {x: -10, y: size + 10}
    ];
    
    // Clip against all other points
    for (let j = 0; j < seedPoints.length; j++) {
      if (i === j) continue;
      poly = clipPolygon(poly, sp, seedPoints[j]);
      if (poly.length < 3) break;
    }
    
    if (poly.length >= 3) {
      const pointsStr = poly.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
      
      // Canvas draws gaps by overlaying a black 30% alpha rect.
      // In SVG we can simulate the gap visually by using a stroke of the background color or black.
      svg += `<polygon points="${pointsStr}" fill="${sp.color}"`;
      if (gapSize > 0) {
        svg += ` stroke="rgba(0,0,0,0.3)" stroke-width="${gapSize * 2}" stroke-linejoin="miter"`;
      } else {
        // Prevent hairline anti-aliasing gaps when no gapSize
        svg += ` stroke="${sp.color}" stroke-width="0.5"`;
      }
      svg += `/>`;
    }
  }
  
  return svg;

};