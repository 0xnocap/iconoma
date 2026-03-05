export interface BlockyParams {
  seedDensity: number; // 0.3-0.6, controls initial random cell population
  generations: number; // 2-5, number of cellular automaton iterations
  maxCells: number; // 12-20, maximum cells allowed (rejects dense patterns)
  marginSize: number; // 0.1-0.2, margin around shape (proportion of canvas)
}

export interface PixelParams {
  blockSize: number; // 4 to 16
  patternType: 'random' | 'diagonal' | 'concentric' | 'scattered' | 'clustered';
  colorVariation: number; // 0 to 1
  colorsPerIcon: number; // 2-5
}

export interface MondrianParams {
  divisionCount: number; // 4 to 20
  lineThickness: number; // 1 to 8
  balance: number; // 0 (structured) to 1 (random)
  colorsPerIcon: number; // 2-5
}

export interface GradientParams {
  waveComplexity: number; // 1 to 5
  direction: 'horizontal' | 'vertical' | 'diagonal' | 'radial' | 'randomize';
  blendSmoothness: number; // 0 to 1
}

export interface MosaicParams {
  tileCount: number; // 20 to 200
  tileSizeVariation: number; // 0 to 1
  gapSize: number; // 0 to 4
  colorsPerIcon: number; // 2-5
}

export interface WavesParams {
  waveCount: number; // 1 to 8
  amplitude: number; // 0.1 to 0.5
  frequency: number; // 1 to 8
  direction: 'horizontal' | 'vertical' | 'diagonal' | 'radial' | 'randomize';
}

export interface PolyconParams {
  gridSize: 2 | 3 | 4; // 2x2, 3x3, or 4x4 grid
  emptyProbability: number; // 0-1, chance of empty cell (dark shows through)
  fullSquareProbability: number; // 0-1, chance of full square (rest are triangles)
  colorsPerIcon: number; // 2-5, how many colors from palette to use
}

export interface InkblotParams {
  blobCount: number; // 1 to 6
  spread: number; // 0.2 to 0.8
  symmetry: 'none' | 'horizontal' | 'vertical' | 'both';
  centered: boolean;
}

export type StyleParameters = {
  pixel: BlockyParams;
  pixelated: PixelParams;
  mondrian: MondrianParams;
  gradient: GradientParams;
  mosaic: MosaicParams;
  waves: WavesParams;
  polycon: PolyconParams;
  inkblot: InkblotParams;
};

export const DEFAULT_PARAMETERS: StyleParameters = {
  pixel: {
    seedDensity: 0.45,
    generations: 3,
    maxCells: 15,
    marginSize: 0.15,
  },
  pixelated: {
    blockSize: 8,
    patternType: 'random',
    colorVariation: 0.5,
    colorsPerIcon: 4,
  },
  mondrian: {
    divisionCount: 10,
    lineThickness: 3,
    balance: 0.5,
    colorsPerIcon: 4,
  },
  gradient: {
    waveComplexity: 3,
    direction: 'diagonal',
    blendSmoothness: 0.7,
  },
  mosaic: {
    tileCount: 80,
    tileSizeVariation: 0.5,
    gapSize: 1,
    colorsPerIcon: 4,
  },
  waves: {
    waveCount: 4,
    amplitude: 0.25,
    frequency: 3,
    direction: 'horizontal',
  },
  polycon: {
    gridSize: 2,
    emptyProbability: 0.15,
    fullSquareProbability: 0.10,
    colorsPerIcon: 3,
  },
  inkblot: {
    blobCount: 3,
    spread: 0.5,
    symmetry: 'vertical',
    centered: false,
  },
};