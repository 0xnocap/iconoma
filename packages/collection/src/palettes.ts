export interface Palette {
  name: string;
  colors: string[];
}

export const palettes = {
  sunset:  ['#FF6B6B', '#FF8E53', '#FFC857', '#E85D75', '#4A1942'],
  ocean:   ['#0077B6', '#00B4D8', '#90E0EF', '#023E8A', '#CAF0F8'],
  forest:  ['#2D6A4F', '#40916C', '#74C69D', '#1B4332', '#D8F3DC'],
  neon:    ['#FF006E', '#8338EC', '#3A86FF', '#FFBE0B', '#FB5607'],
  pastel:  ['#FFB5A7', '#FCD5CE', '#F8EDEB', '#F9DCC4', '#FEC89A'],
  earth:   ['#BC6C25', '#DDA15E', '#606C38', '#283618', '#FEFAE0'],
  mono:    ['#F8F9FA', '#DEE2E6', '#ADB5BD', '#495057', '#212529'],
  candy:   ['#F72585', '#7209B7', '#3A0CA3', '#4361EE', '#4CC9F0'],
} as const;

export type PaletteName = keyof typeof palettes;

export const paletteNames = Object.keys(palettes) as PaletteName[];

export const DEFAULT_PALETTE: PaletteName = 'neon';
export const DEFAULT_COLORS = palettes[DEFAULT_PALETTE];
