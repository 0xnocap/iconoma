import { RotateCcw } from 'lucide-react';
import type { IconStyle } from '../utils/iconGenerator';
import type {
  BlockyParams,
  PixelParams,
  MondrianParams,
  GradientParams,
  MosaicParams,
  WavesParams,
  PolyconParams,
  InkblotParams,
  StyleParameters,
  DEFAULT_PARAMETERS,
} from '../types/styleParameters';

interface StyleParametersPanelProps {
  style: IconStyle;
  parameters: StyleParameters;
  onParametersChange: (style: IconStyle, params: any) => void;
  onReset: () => void;
}

const STYLE_DISPLAY_NAMES: Record<IconStyle, string> = {
  pixel: 'Blocky',
  pixelated: 'Pixel',
  mondrian: 'Mondrian',
  gradient: 'Gradient',
  mosaic: 'Mosaic',
  waves: 'Waves',
  polycon: 'Polycon',
  inkblot: 'Inkblot',
};

export function StyleParametersPanel({
  style,
  parameters,
  onParametersChange,
  onReset,
}: StyleParametersPanelProps) {
  const handleChange = (key: string, value: any) => {
    const currentParams = parameters[style];
    onParametersChange(style, { ...currentParams, [key]: value });
  };

  const styleName = STYLE_DISPLAY_NAMES[style];

  return (
    <div className="space-y-3">
      <div className="text-[11px] uppercase tracking-[0.1em] text-white/30">
        {styleName} Parameters
      </div>

      <div className="space-y-4">
        {style === 'pixel' && <BlockyControls params={parameters.pixel} onChange={handleChange} />}
        {style === 'pixelated' && <PixelControls params={parameters.pixelated} onChange={handleChange} />}
        {style === 'mondrian' && <MondrianControls params={parameters.mondrian} onChange={handleChange} />}
        {style === 'gradient' && <GradientControls params={parameters.gradient} onChange={handleChange} />}
        {style === 'mosaic' && <MosaicControls params={parameters.mosaic} onChange={handleChange} />}
        {style === 'waves' && <WavesControls params={parameters.waves} onChange={handleChange} />}
        {style === 'polycon' && <PolyconControls params={parameters.polycon} onChange={handleChange} />}
        {style === 'inkblot' && <InkblotControls params={parameters.inkblot} onChange={handleChange} />}

        <button
          onClick={onReset}
          className="w-full mt-4 py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 text-xs rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw className="h-3 w-3" />
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}

// Blocky Controls
function BlockyControls({ params, onChange }: { params: BlockyParams; onChange: (key: string, value: any) => void }) {
  // Ensure all values have defaults
  const seedDensity = params.seedDensity ?? 0.45;
  const generations = params.generations ?? 3;
  const maxCells = params.maxCells ?? 15;
  const marginSize = params.marginSize ?? 0.15;

  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Seed Density: {Math.round(seedDensity * 100)}%</label>
        <input
          type="range"
          min="0.3"
          max="0.6"
          step="0.05"
          value={seedDensity}
          onChange={(e) => onChange('seedDensity', Number(e.target.value))}
          className="w-full accent-white"
        />
        <p className="text-[10px] text-white/30 mt-1">Initial cell population probability</p>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Generations: {generations}</label>
        <input
          type="range"
          min="2"
          max="5"
          step="1"
          value={generations}
          onChange={(e) => onChange('generations', Number(e.target.value))}
          className="w-full accent-white"
        />
        <p className="text-[10px] text-white/30 mt-1">Cellular automaton iterations</p>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Max Cells: {maxCells}</label>
        <input
          type="range"
          min="12"
          max="20"
          step="1"
          value={maxCells}
          onChange={(e) => onChange('maxCells', Number(e.target.value))}
          className="w-full accent-white"
        />
        <p className="text-[10px] text-white/30 mt-1">Lower = sparser, logo-like shapes</p>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Margin: {Math.round(marginSize * 100)}%</label>
        <input
          type="range"
          min="0.1"
          max="0.25"
          step="0.05"
          value={marginSize}
          onChange={(e) => onChange('marginSize', Number(e.target.value))}
          className="w-full accent-white"
        />
        <p className="text-[10px] text-white/30 mt-1">Space around the shape</p>
      </div>
    </>
  );
}

// Pixel Controls
function PixelControls({ params, onChange }: { params: PixelParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Block Size: {params.blockSize}px</label>
        <input
          type="range"
          min="4"
          max="16"
          step="2"
          value={params.blockSize}
          onChange={(e) => onChange('blockSize', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Pattern Type</label>
        <select
          value={params.patternType}
          onChange={(e) => onChange('patternType', e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
        >
          <option value="random">Random</option>
          <option value="diagonal">Diagonal</option>
          <option value="concentric">Concentric</option>
          <option value="scattered">Scattered</option>
          <option value="clustered">Clustered</option>
        </select>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Color Variation: {Math.round(params.colorVariation * 100)}%</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={params.colorVariation}
          onChange={(e) => onChange('colorVariation', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Colors Per Icon: {params.colorsPerIcon}</label>
        <input
          type="range"
          min="2"
          max="5"
          step="1"
          value={params.colorsPerIcon}
          onChange={(e) => onChange('colorsPerIcon', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>
    </>
  );
}

// Mondrian Controls
function MondrianControls({ params, onChange }: { params: MondrianParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Division Count: {params.divisionCount}</label>
        <input
          type="range"
          min="4"
          max="20"
          step="1"
          value={params.divisionCount}
          onChange={(e) => onChange('divisionCount', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Line Thickness: {params.lineThickness}px</label>
        <input
          type="range"
          min="1"
          max="8"
          step="1"
          value={params.lineThickness}
          onChange={(e) => onChange('lineThickness', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Balance</label>
        <select
          value={params.balance}
          onChange={(e) => onChange('balance', Number(e.target.value))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
        >
          <option value={0.25}>Structured</option>
          <option value={0.5}>Mixed</option>
          <option value={0.75}>Random</option>
        </select>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Colors Per Icon: {params.colorsPerIcon}</label>
        <input
          type="range"
          min="2"
          max="5"
          step="1"
          value={params.colorsPerIcon}
          onChange={(e) => onChange('colorsPerIcon', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>
    </>
  );
}

// Gradient Controls
function GradientControls({ params, onChange }: { params: GradientParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Wave Complexity: {params.waveComplexity}</label>
        <input
          type="range"
          min="1"
          max="5"
          step="1"
          value={params.waveComplexity}
          onChange={(e) => onChange('waveComplexity', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Direction</label>
        <select
          value={params.direction}
          onChange={(e) => onChange('direction', e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
        >
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
          <option value="diagonal">Diagonal</option>
          <option value="radial">Radial</option>
          <option value="randomize">Randomize</option>
        </select>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Blend Smoothness: {Math.round(params.blendSmoothness * 100)}%</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={params.blendSmoothness}
          onChange={(e) => onChange('blendSmoothness', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>
    </>
  );
}

// Mosaic Controls
function MosaicControls({ params, onChange }: { params: MosaicParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Tile Count: {params.tileCount}</label>
        <input
          type="range"
          min="20"
          max="200"
          step="10"
          value={params.tileCount}
          onChange={(e) => onChange('tileCount', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Tile Size Variation: {Math.round(params.tileSizeVariation * 100)}%</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={params.tileSizeVariation}
          onChange={(e) => onChange('tileSizeVariation', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Gap Size: {params.gapSize}px</label>
        <input
          type="range"
          min="0"
          max="4"
          step="1"
          value={params.gapSize}
          onChange={(e) => onChange('gapSize', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Colors Per Icon: {params.colorsPerIcon}</label>
        <input
          type="range"
          min="2"
          max="5"
          step="1"
          value={params.colorsPerIcon}
          onChange={(e) => onChange('colorsPerIcon', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>
    </>
  );
}

// Waves Controls
function WavesControls({ params, onChange }: { params: WavesParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Wave Count: {params.waveCount}</label>
        <input
          type="range"
          min="1"
          max="8"
          step="1"
          value={params.waveCount}
          onChange={(e) => onChange('waveCount', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Amplitude: {Math.round(params.amplitude * 100)}%</label>
        <input
          type="range"
          min="0.1"
          max="0.5"
          step="0.05"
          value={params.amplitude}
          onChange={(e) => onChange('amplitude', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Frequency: {params.frequency}</label>
        <input
          type="range"
          min="1"
          max="8"
          step="1"
          value={params.frequency}
          onChange={(e) => onChange('frequency', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Direction</label>
        <select
          value={params.direction}
          onChange={(e) => onChange('direction', e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
        >
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
          <option value="diagonal">Diagonal</option>
          <option value="radial">Radial</option>
          <option value="randomize">Randomize</option>
        </select>
      </div>
    </>
  );
}

// Polycon Controls
function PolyconControls({ params, onChange }: { params: PolyconParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Grid Size</label>
        <select
          value={params.gridSize}
          onChange={(e) => onChange('gridSize', Number(e.target.value))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
        >
          <option value={2}>2×2 Grid</option>
          <option value={3}>3×3 Grid</option>
          <option value={4}>4×4 Grid</option>
        </select>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Empty Cells: {Math.round(params.emptyProbability * 100)}%</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={params.emptyProbability}
          onChange={(e) => onChange('emptyProbability', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Full Squares: {Math.round(params.fullSquareProbability * 100)}%</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={params.fullSquareProbability}
          onChange={(e) => onChange('fullSquareProbability', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Colors Per Icon: {params.colorsPerIcon}</label>
        <input
          type="range"
          min="2"
          max="5"
          step="1"
          value={params.colorsPerIcon}
          onChange={(e) => onChange('colorsPerIcon', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>
    </>
  );
}

// Inkblot Controls
function InkblotControls({ params, onChange }: { params: InkblotParams; onChange: (key: string, value: any) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs text-white/50 mb-2">Blob Count: {params.blobCount}</label>
        <input
          type="range"
          min="1"
          max="6"
          step="1"
          value={params.blobCount}
          onChange={(e) => onChange('blobCount', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Spread: {Math.round(params.spread * 100)}%</label>
        <input
          type="range"
          min="0.2"
          max="0.8"
          step="0.05"
          value={params.spread}
          onChange={(e) => onChange('spread', Number(e.target.value))}
          className="w-full accent-white"
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Symmetry</label>
        <select
          value={params.symmetry}
          onChange={(e) => onChange('symmetry', e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
        >
          <option value="none">None</option>
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
          <option value="both">Both</option>
        </select>
      </div>

      <div>
        <label className="flex items-center gap-2 text-xs text-white/50 cursor-pointer">
          <input
            type="checkbox"
            checked={params.centered}
            onChange={(e) => onChange('centered', e.target.checked)}
            className="accent-white"
          />
          Center blobs when mirrored
        </label>
      </div>
    </>
  );
}