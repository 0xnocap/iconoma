import fs from 'fs';
import path from 'path';

const dir = 'packages/collection/src';
const files = [
	'pixel.ts',
	'pixelated.ts',
	'mondrian.ts',
	'gradient.ts',
	'mosaic.ts',
	'waves.ts',
	'polycon.ts',
	'inkblot.ts'
];

for (const file of files) {
	const filePath = path.join(dir, file);
	let content = fs.readFileSync(filePath, 'utf8');

	const styleName = file.replace('.ts', '');

	// Fix the empty options fallback
	content = content.replace(
		/const params = options\.styleOptions \|\| \{\};/g,
		`const params = { ...DEFAULT_PARAMETERS.${styleName}, ...(options.styleOptions || {}) } as any;`
	);

	// Fix specifically the typings inside pixel.ts that were mismatched from the schema
	if (styleName === 'pixel') {
		content = content.replace(/import type \{ PixelParams \} from '\.\/types';/g, "import type { BlockyParams } from './types';");
		content = content.replace(/export const pixel: Style<PixelParams> = \(rng: any, options: Options<PixelParams>\): string => \{/g, "export const pixel: Style<BlockyParams> = (rng: any, options: Options<BlockyParams>): string => {");
	}

	fs.writeFileSync(filePath, content);
}

console.log('Successfully patched collection parameter merges!');
