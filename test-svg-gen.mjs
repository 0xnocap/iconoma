import fs from 'fs';
import { createIcon } from '@iconoma-icons/core';
import { pixel, polycon, waves } from '@iconoma-icons/collection';

// High contrast palette
const colors = ['#1A1A24', '#F2F2F2', '#E13B56', '#41B883', '#397ECE'];

const styles = [
  { name: 'pixel', style: pixel },
  { name: 'polycon', style: polycon },
  { name: 'waves', style: waves }
];

for (const { name, style } of styles) {
  const icon = createIcon(style, {
    seed: `test-seed-${name}-123`,
    size: 500,
    colors: colors,
    isCircle: true,
  });

  const rawSvgString = icon.toString();
  fs.writeFileSync(`test-output-${name}.svg`, rawSvgString);
  console.log(`✅ Successfully wrote test-output-${name}.svg!`);
}
