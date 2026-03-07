import type { Style, Options } from '@iconoma-icons/core';
import type { BlockyParams } from './types';
import { DEFAULT_PARAMETERS } from './types';
import { getLuminance, darkenColor, lightenColor, parseColor, hslToRgb } from './utils';

export const pixel: Style = (rng, options): string => {
  const size = options.size || 500;
  const colors = options.colors || [];
  
  let finalColors = [...colors];
  const p: any = options.styleOptions || DEFAULT_PARAMETERS.pixel;
  
  if (p && p.colorsPerIcon) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorsPerIcon);
  } else if (p && p.colorCount) {
    const shuffled = rng.shuffle([...colors]);
    finalColors = shuffled.slice(0, p.colorCount);
  }

  // Temporary migration shim since original code used config.styleParameters directly
  const config = { styleParameters: { pixel: p }, isCircle: options.isCircle, borderRadius: options.borderRadius };

  const params = { ...DEFAULT_PARAMETERS.pixel, ...(options.styleOptions || {}) } as any;
  
  const gridSize = 7;
  const halfGrid = 4; // Left half + center column
  
  // Helper: Count neighbors (including diagonals)
  function countNeighbors(grid: boolean[][], row: number, col: number): number {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue; // Skip self
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < gridSize && nc >= 0 && nc < halfGrid) {
          if (grid[nr][nc]) count++;
        }
      }
    }
    return count;
  }
  
  // Helper: Run one generation of cellular automaton
  function runGeneration(grid: boolean[][]): boolean[][] {
    const newGrid: boolean[][] = Array(gridSize).fill(0).map(() => Array(halfGrid).fill(false));
    
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < halfGrid; col++) {
        const neighbors = countNeighbors(grid, row, col);
        const isAlive = grid[row][col];
        
        if (!isAlive) {
          // Birth: dead cell becomes alive if exactly 3 neighbors
          newGrid[row][col] = neighbors === 3;
        } else {
          // Survival: live cell stays alive if 2, 3, or 4 neighbors
          newGrid[row][col] = neighbors === 2 || neighbors === 3 || neighbors === 4;
        }
      }
    }
    
    return newGrid;
  }
  
  // Helper: Count alive cells
  function countAliveCells(grid: boolean[][]): number {
    let count = 0;
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < halfGrid; col++) {
        if (grid[row][col]) count++;
      }
    }
    return count;
  }
  
  // Generate grid with cellular automaton
  let grid: boolean[][] = [];
  let attempts = 0;
  
  // Try until we get a valid shape (between 8 and maxCells)
  while (attempts < 50) {
    // 1. SEED THE GRID: Use seedDensity parameter
    grid = Array(gridSize).fill(0).map(() => 
      Array(halfGrid).fill(0).map(() => rng.random() < params.seedDensity)
    );
    
    // 2. RUN CELLULAR AUTOMATON for N generations
    for (let gen = 0; gen < params.generations; gen++) {
      grid = runGeneration(grid);
    }
    
    // 3. ENSURE VALID SHAPE: Check if we have between 8 and maxCells
    const cellCount = countAliveCells(grid);
    if (cellCount >= 8 && cellCount <= params.maxCells) {
      break;
    }
    
    attempts++;
  }
  
  // 4. MIRROR: Create full grid by mirroring left to right
  const fullGrid: boolean[][] = Array(gridSize).fill(0).map(() => Array(gridSize).fill(false));
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < halfGrid; col++) {
      fullGrid[row][col] = grid[row][col];
      // Mirror to right side
      const mirrorCol = gridSize - 1 - col;
      fullGrid[row][mirrorCol] = grid[row][col];
    }
  }
  
  // 5. CALCULATE BOUNDING BOX for centering
  let minRow = gridSize, maxRow = -1;
  let minCol = gridSize, maxCol = -1;
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      if (fullGrid[row][col]) {
        minRow = Math.min(minRow, row);
        maxRow = Math.max(maxRow, row);
        minCol = Math.min(minCol, col);
        maxCol = Math.max(maxCol, col);
      }
    }
  }
  
  const shapeWidth = maxCol - minCol + 1;
  const shapeHeight = maxRow - minRow + 1;
  
  // Calculate cell size with configurable margins
  const margin = size * params.marginSize;
  const availableSize = size - (margin * 2);
  const cellSize = Math.ceil(availableSize / Math.max(shapeWidth, shapeHeight));
  
  // Center the shape
  const totalWidth = shapeWidth * cellSize;
  const totalHeight = shapeHeight * cellSize;
  const offsetX = (size - totalWidth) / 2 - minCol * cellSize;
  const offsetY = (size - totalHeight) / 2 - minRow * cellSize;
  
  // 6. RENDER: Pick 2 colors (bg + fg) with contrast check
  // Ensure we have at least 2 colors
  if (colors.length < 2) {
    let svg = `<rect width="${size}" height="${size}" fill="${colors[0] || '#000000'}"/>`;
    const fgColor = lightenColor(colors[0] || '#000000', 0.5);
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        if (fullGrid[row][col]) {
          const x = offsetX + col * cellSize;
          const y = offsetY + row * cellSize;
          svg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${fgColor}"/>`;
        }
      }
    }
    return svg;
  }
  
  // Pick a random background color
  const bgIndex = rng.randomInt(0, colors.length - 1);
  let bgColor = colors[bgIndex];
  
  // Pick a different random foreground color
  const remainingColors = colors.filter((_, i) => i !== bgIndex);
  let fgColor = rng.randomElement(remainingColors);
  
  // Ensure sufficient contrast (luminance difference >= 0.15)
  const bgLuminance = getLuminance(bgColor);
  const fgLuminance = getLuminance(fgColor);
  const luminanceDiff = Math.abs(bgLuminance - fgLuminance);
  
  if (luminanceDiff < 0.15) {
    // Not enough contrast - adjust the colors
    if (bgLuminance < fgLuminance) {
      bgColor = darkenColor(bgColor, 0.4);
    } else {
      bgColor = darkenColor(bgColor, 0.4);
    }
    if (fgLuminance > bgLuminance) {
      fgColor = lightenColor(fgColor, 0.3);
    } else {
      fgColor = lightenColor(fgColor, 0.3);
    }
  }
  
  // Background
  let svg = `<rect width="${size}" height="${size}" fill="${bgColor}"/>`;
  
  // Foreground shape - NO GAPS between cells
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      if (fullGrid[row][col]) {
        const x = offsetX + col * cellSize;
        const y = offsetY + row * cellSize;
        svg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${fgColor}"/>`;
      }
    }
  }
  
  return svg;

};