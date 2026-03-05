export function getLuminance(color: string): number {
  const rgb = parseColor(color);
  const [r, g, b] = rgb.map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function parseColor(color: string): [number, number, number] {
  if (color.startsWith('hsl')) {
    const matches = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (matches) {
      const h = parseInt(matches[1], 10) / 360;
      const s = parseInt(matches[2], 10) / 100;
      const l = parseInt(matches[3], 10) / 100;
      return hslToRgb(h, s, l);
    }
  }
  const hex = color.replace('#', '');
  return [
    parseInt(hex.substring(0, 2), 16),
    parseInt(hex.substring(2, 4), 16),
    parseInt(hex.substring(4, 6), 16)
  ];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r = 0, g = 0, b = 0;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export function darkenColor(color: string, amount: number = 0.3): string {
  const rgb = parseColor(color);
  return `rgb(${rgb.map(c => Math.round(c * (1 - amount))).join(',')})`;
}

export function lightenColor(color: string, amount: number = 0.3): string {
  const rgb = parseColor(color);
  return `rgb(${rgb.map(c => Math.min(255, Math.round(c + (255 - c) * amount))).join(',')})`;
}
