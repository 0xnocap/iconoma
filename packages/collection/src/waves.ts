import type { Style, Options } from '@iconoma-icons/core';
import type { WavesParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const waves: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.waves;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { waves: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.waves, ...(options.styleOptions || {}) } as any;
  const maxWaveCount = params.waveCount;
  const maxAmplitude = params.amplitude * size;
  const maxFrequency = params.frequency;
  let direction = params.direction;
  
  if (direction === 'randomize') {
    direction = rng.randomElement(['horizontal', 'vertical', 'diagonal', 'radial']) as any;
  }
  
  const waveCount = rng.randomInt(Math.max(1, Math.floor(maxWaveCount * 0.5)), maxWaveCount + 1);
  const amplitude = maxAmplitude * (0.5 + rng.random() * 0.5);
  const frequency = rng.random() * maxFrequency;
  
  // Handle radial waves
  if (direction === 'radial') {
    const centerX = size / 2 + (rng.random() - 0.5) * size * 0.2;
    const centerY = size / 2 + (rng.random() - 0.5) * size * 0.2;
    const maxRadius = size / Math.sqrt(2);
    
    // Match Canvas: Shuffle is called here for radial
    const shuffledColors = rng.shuffle([...colors]);
    
    let svg = '';
    for (let i = waveCount; i >= 0; i--) {
      const radius = (i / waveCount) * maxRadius;
      svg += `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="${shuffledColors[i % shuffledColors.length]}"/>`;
    }
    return svg;
  }
  
  // Generate wave points as arrays (not path strings) for proper fill construction
  const spacing = size / (waveCount + 1);
  const wavePoints: Array<Array<{ x: number; y: number }>> = [];
  
  for (let w = 0; w < waveCount; w++) {
    const baseY = spacing * (w + 1);
    const points: Array<{ x: number; y: number }> = [];
    const phase = rng.random() * Math.PI * 2;
    
    // Start at i=0 to match canvas version
    for (let i = 0; i <= 100; i++) {
      const x = (i / 100) * size;
      const y = baseY + Math.sin((i / 100) * Math.PI * 2 * frequency + phase) * amplitude;
      points.push({ x, y });
    }
    
    wavePoints.push(points);
  }
  
  // Match Canvas: Shuffle is called AFTER generating path points for standard waves
  const shuffledColors = rng.shuffle([...colors]);
  
  // Helper to build a forward path string from points
  function pointsToPath(pts: Array<{ x: number; y: number }>): string {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i].x} ${pts[i].y}`;
    }
    return d;
  }
  
  // Helper to build a reversed path string from points (for closing fill regions)
  function pointsToReversePath(pts: Array<{ x: number; y: number }>): string {
    let d = '';
    for (let i = pts.length - 1; i >= 0; i--) {
      d += ` L ${pts[i].x} ${pts[i].y}`;
    }
    return d;
  }
  
  // Build SVG with proper transforms for direction
  let svg = '';
  let transformStart = '';
  let transformEnd = '';
  
  if (direction === 'vertical') {
    transformStart = `<g transform="translate(${size},0) rotate(90)">`;
    transformEnd = `</g>`;
  } else if (direction === 'diagonal') {
    transformStart = `<g transform="translate(${size/2},${size/2}) rotate(45) translate(-${size/2},-${size/2})">`;
    transformEnd = `</g>`;
  }
  
  svg += transformStart;
  
  // Top band: from top-right corner, along top edge to top-left, then first wave forward
  const firstWavePath = pointsToPath(wavePoints[0]);
  svg += `<path d="${firstWavePath} L ${size} 0 L 0 0 Z" fill="${shuffledColors[0]}"/>`;
  
  // Middle bands: top wave forward, then bottom wave reversed
  for (let w = 0; w < waveCount - 1; w++) {
    const topPath = pointsToPath(wavePoints[w]);
    const bottomReversed = pointsToReversePath(wavePoints[w + 1]);
    svg += `<path d="${topPath}${bottomReversed} Z" fill="${shuffledColors[(w + 1) % shuffledColors.length]}"/>`;
  }
  
  // Bottom band: last wave forward, then along bottom edge
  const lastWavePath = pointsToPath(wavePoints[waveCount - 1]);
  svg += `<path d="${lastWavePath} L ${size} ${size} L 0 ${size} Z" fill="${shuffledColors[waveCount % shuffledColors.length]}"/>`;
  
  svg += transformEnd;
  
  return svg;

};