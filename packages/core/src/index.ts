export { SeededRandom } from './seededRandom';
import { SeededRandom } from './seededRandom';

export interface Options {
  /** Unique string seed — same seed always produces the same icon */
  seed?: string;
  /** Icon size in pixels (default: 128) */
  size?: number;
  /** Color palette to use. Falls back to a built-in default if omitted */
  colors?: string[];
  /** Clip to a circle */
  isCircle?: boolean;
  /** Rounded corner radius (ignored if isCircle is true) */
  borderRadius?: number;
  /** Style-specific parameters (e.g. blockSize, waveCount, etc.) */
  styleOptions?: Record<string, any>;
}

export interface Result {
  /** Returns the raw SVG markup string */
  toString: () => string;
  /** Returns a data URI suitable for <img src="..."> */
  toDataUri: () => string;
}

export type Style = {
  (rng: SeededRandom, options: Options): string;
};

const FALLBACK_COLORS = ['#FF006E', '#8338EC', '#3A86FF', '#FFBE0B', '#FB5607'];

function hashSeed(seedString: string): number {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = Math.imul(31, hash) + seedString.charCodeAt(i) | 0;
  }
  return hash;
}

export function createIcon(style: Style, options: Options = {}): Result {
  const seedString = options.seed !== undefined ? String(options.seed) : Math.random().toString();
  const rngSeed = hashSeed(seedString);
  const rng = new SeededRandom(rngSeed);

  const size = options.size || 128;

  // Ensure colors are always available
  const resolvedOptions: Options = {
    ...options,
    size,
    colors: (options.colors && options.colors.length > 0) ? options.colors : FALLBACK_COLORS,
  };

  const svgBody = style(rng, resolvedOptions);

  let clipPathDef = '';
  let clipGroupStart = '<g stroke="none" stroke-width="0">';
  const clipGroupEnd = '</g>';

  if (options.isCircle) {
    const clipPathId = 'circle-clip-' + rngSeed;
    clipPathDef = `<clipPath id="${clipPathId}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}"/></clipPath>`;
    clipGroupStart = `<g clip-path="url(#${clipPathId})" stroke="none" stroke-width="0">`;
  } else if (options.borderRadius && options.borderRadius > 0) {
    const clipPathId = 'rounded-clip-' + rngSeed;
    const r = Math.min(options.borderRadius, size / 2);
    clipPathDef = `<clipPath id="${clipPathId}"><rect width="${size}" height="${size}" rx="${r}"/></clipPath>`;
    clipGroupStart = `<g clip-path="url(#${clipPathId})" stroke="none" stroke-width="0">`;
  }

  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" shape-rendering="crispEdges">${clipPathDef ? `<defs>${clipPathDef}</defs>` : ''}${clipGroupStart}${svgBody}${clipGroupEnd}</svg>`;

  return {
    toString: () => svgString,
    toDataUri: () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`
  };
}
