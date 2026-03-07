import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Shuffle, Download, X, Loader2 } from 'lucide-react';
import type { IconStyle } from '../utils/iconGenerator';
import { useEffect, useRef } from 'react';
import { generateIcon } from '../utils/iconGenerator';
import { StyleParametersPanel } from './StyleParametersPanel';
import type { StyleParameters } from '../types/styleParameters';
import { palettes, paletteNames } from '@iconoma-icons/collection';

interface ControlPanelProps {
  currentShape: 'square' | 'squircle' | 'circle';
  onShapeChange: (shape: 'square' | 'squircle' | 'circle') => void;
  style: IconStyle;
  setStyle: (style: IconStyle) => void;
  quantity: number;
  setQuantity: (quantity: number) => void;
  size: number;
  setSize: (size: number) => void;
  seed: string;
  setSeed: (seed: string) => void;
  selectedPalette: string;
  setSelectedPalette: (palette: string) => void;
  customColors: string[];
  setCustomColors: (colors: string[]) => void;
  onExport: () => void;
  isExporting: boolean;
  isGenerating: boolean;
  onRegenerate: () => void;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
  styleParameters: StyleParameters;
  onParametersChange: (style: IconStyle, params: any) => void;
  onResetParameters: () => void;
}

export const STYLES: { value: IconStyle; label: string }[] = [
  { value: 'pixel', label: 'Blocky' },
  { value: 'pixelated', label: 'Pixel' },
  { value: 'mondrian', label: 'Mondrian' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'mosaic', label: 'Mosaic' },
  { value: 'waves', label: 'Waves' },
  { value: 'polycon', label: 'Polycon' },
  { value: 'inkblot', label: 'Inkblot' },
];

// Build PALETTES from @iconoma/collection's palettes + special entries
export const PALETTES: { name: string; colors: string[] }[] = [
  ...paletteNames.map(name => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    colors: [...palettes[name]],
  })),
  { name: 'Random', colors: [] },
  { name: 'Custom', colors: [] },
];

// Component to render style preview
function StylePreview({ 
  styleValue, 
  colors, 
  shape 
}: { 
  styleValue: IconStyle; 
  colors: string[]; 
  shape: 'square' | 'squircle' | 'circle' 
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || colors.length === 0) return;

    const renderPreview = async () => {
      const dpr = window.devicePixelRatio || 1;
      const displaySize = 56;
      const actualSize = Math.round(displaySize * dpr);

      // Border radius should be proportional to size (30/500 = 6% for squircle)
      const borderRadius = shape === 'squircle' ? Math.round(actualSize * 0.06) : 0;
      const isCircle = shape === 'circle';

      // Generate icon at actual pixel size for the device
      const generatedCanvas = await generateIcon({
        seed: 42,
        size: actualSize,
        borderRadius,
        isCircle,
        style: styleValue,
        colors,
        useRandomColors: false,
      });

      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, actualSize, actualSize);
        
        // For pixel-art styles, disable smoothing to keep pixels crisp
        ctx.imageSmoothingEnabled = (!['pixel', 'pixelated', 'mondrian'].includes(styleValue));
        
        // Draw the high-res generated canvas, which is actual pixel scale
        ctx.drawImage(generatedCanvas, 0, 0, actualSize, actualSize);
      }
    };

    renderPreview();
  }, [styleValue, colors, shape]);

  const dpr = window.devicePixelRatio || 1;
  const displaySize = 56;
  const actualSize = Math.round(displaySize * dpr);

  return (
    <canvas 
      ref={canvasRef} 
      width={actualSize} 
      height={actualSize} 
      style={{ width: displaySize, height: displaySize, display: 'block' }}
    />
  );
}

export function ControlPanel({
  currentShape,
  onShapeChange,
  style,
  setStyle,
  quantity,
  setQuantity,
  size,
  setSize,
  seed,
  setSeed,
  selectedPalette,
  setSelectedPalette,
  customColors,
  setCustomColors,
  onExport,
  isExporting,
  isGenerating,
  onRegenerate,
  isMobileMenuOpen,
  onMobileMenuClose,
  styleParameters,
  onParametersChange,
  onResetParameters,
}: ControlPanelProps) {
  const randomizeSeed = () => {
    setSeed(Math.random().toString(36).substring(2, 15))
  };

  const updateColor = (index: number, color: string) => {
    const newColors = [...customColors];
    newColors[index] = color;
    setCustomColors(newColors);
  };

  // Get current palette colors for previews
  const currentColors = selectedPalette === 'Custom' 
    ? customColors 
    : PALETTES.find(p => p.name === selectedPalette)?.colors || PALETTES[3].colors; // Default to Neon

  return (
    <div className={`
      w-80 bg-[#0F0F13] border-l border-white/[0.06] flex flex-col h-screen
      fixed lg:relative top-0 right-0 z-50 lg:z-auto
      transition-transform duration-300 ease-in-out
      ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
    `}>
      {/* Mobile Close Button */}
      <button
        onClick={onMobileMenuClose}
        className="absolute top-6 left-6 z-10 lg:hidden text-white/40 hover:text-white/80 transition-colors"
        aria-label="Close menu"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto p-6 pb-32">
        <div className="space-y-5">
          {/* Header - Right aligned */}
          <div className="text-right">
            <h1 className="text-[18px] font-light tracking-[0.15em] text-white m-[0px]">Iconoma</h1>
            <p className="text-[11px] text-white/30">Icon design reimagined</p>
          </div>

          {/* Shape Controls */}
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-[0.1em] text-white/30">Shape</Label>
            
            <div className="flex gap-2">
              {(['square', 'squircle', 'circle'] as const).map((shape) => (
                <button
                  key={shape}
                  onClick={() => onShapeChange(shape)}
                  disabled={isGenerating}
                  className={`flex-1 py-1.5 px-3 rounded-full text-[11px] font-medium transition-all ${
                    currentShape === shape
                      ? 'bg-white text-black'
                      : 'bg-transparent border border-white/10 text-white/60 hover:text-white/80 hover:border-white/20'
                  } ${isGenerating ? 'opacity-50 cursor-wait' : ''}`}
                >
                  {shape.charAt(0).toUpperCase() + shape.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-white/[0.04]" />

          {/* Palette Selection */}
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-[0.1em] text-white/30">Color Palette</Label>
            
            <div className="grid grid-cols-2 gap-2">
              {PALETTES.map((palette) => {
                const isSelected = selectedPalette === palette.name;
                const borderColor = isSelected && palette.colors.length > 0 
                  ? palette.colors[0] 
                  : 'transparent';
                
                return (
                  <button
                    key={palette.name}
                    onClick={() => setSelectedPalette(palette.name)}
                    disabled={isGenerating}
                    className={`p-1.5 rounded-lg transition-all ${
                      isSelected
                        ? 'bg-[#13131A]'
                        : 'bg-[#13131A] border border-transparent hover:border-white/10'
                    } ${isGenerating ? 'opacity-50 cursor-wait' : ''}`}
                    style={{
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: isSelected ? borderColor : 'transparent',
                    }}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      {palette.name === 'Random' ? (
                        <Shuffle className="h-2.5 w-2.5 text-white/60" />
                      ) : palette.colors.length > 0 ? (
                        palette.colors.map((color, i) => (
                          <div
                            key={i}
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        ))
                      ) : (
                        <div className="flex gap-1">
                          {customColors.slice(0, 5).map((color, i) => (
                            <div
                              key={i}
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-[9px] text-white/60 text-left">{palette.name}</div>
                  </button>
                );
              })}
            </div>

            {/* Custom Color Pickers - only show when Custom is selected */}
            {selectedPalette === 'Custom' && (
              <div className="pt-2 space-y-2">
                <Label className="text-[10px] text-white/40">Custom Colors</Label>
                <div className="flex gap-2">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <div key={index} className={`relative ${isGenerating ? 'opacity-50 cursor-wait' : ''}`}>
                      <input
                        type="color"
                        value={customColors[index] || '#000000'}
                        onChange={(e) => updateColor(index, e.target.value)}
                        disabled={isGenerating}
                        className="w-8 h-8 rounded-full cursor-pointer opacity-0 absolute inset-0 disabled:cursor-wait"
                      />
                      <div
                        className="w-8 h-8 rounded-full border border-white/10 cursor-pointer"
                        style={{ backgroundColor: customColors[index] || '#000000' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-white/[0.04]" />

          {/* Style Selection with Visual Previews */}
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-[0.1em] text-white/30">Style</Label>
            
            <div className="grid grid-cols-4 gap-2">
              {STYLES.map(({ value, label }) => {
                // Dynamic border radius based on current shape - use percentages for smooth transitions
                const shapeClass = currentShape === 'circle' 
                  ? 'rounded-[50%]' 
                  : currentShape === 'squircle' 
                    ? 'rounded-[20%]' 
                    : 'rounded-[0%]';
                
                return (
                  <button
                    key={value}
                    onClick={() => setStyle(value)}
                    disabled={isGenerating}
                    className={`relative w-14 h-14 overflow-hidden
                      transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${shapeClass}
                      ${style === value
                        ? 'border-2 border-white'
                        : 'border-2 border-transparent hover:border-white/15'
                    } ${isGenerating ? 'opacity-50 cursor-wait' : ''}`}
                  >
                    {/* Preview fills entire button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <StylePreview 
                        styleValue={value} 
                        colors={selectedPalette === 'Random' ? PALETTES[3].colors : currentColors}
                        shape={currentShape}
                      />
                    </div>
                    
                    {/* Style name overlay at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center py-1">
                      <span 
                        className="text-[8px] text-white font-medium"
                        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
                      >
                        {label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-white/[0.04]" />

          {/* Style Parameters Panel - Moved here to be more prominent */}
          <StyleParametersPanel
            style={style}
            parameters={styleParameters}
            onParametersChange={onParametersChange}
            onReset={onResetParameters}
          />

          <div className="h-px bg-white/[0.04]" />

          {/* Settings - Compact layout */}
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-[0.1em] text-white/30">Settings</Label>
            
            {/* Quantity and Size side by side */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="quantity" className="text-[10px] text-white/40">
                  Quantity
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max="50"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  disabled={isGenerating}
                  className="bg-[#16161D] border-white/[0.08] text-white text-sm disabled:opacity-50 disabled:cursor-wait"
                />
              </div>
              
              <div className="space-y-1.5">
                <Label htmlFor="size" className="text-[10px] text-white/40">
                  Size (px)
                </Label>
                <Input
                  id="size"
                  type="number"
                  min="64"
                  max="1024"
                  step="32"
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value) || 256)}
                  disabled={isGenerating}
                  className="bg-[#16161D] border-white/[0.08] text-white text-sm disabled:opacity-50 disabled:cursor-wait"
                />
              </div>
            </div>

            {/* Seed - Full width */}
            <div className="space-y-1.5">
              <Label htmlFor="seed" className="text-[10px] text-white/40">
                Seed
              </Label>
              <div className="flex gap-2">
                <Input
                  id="seed"
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                  placeholder="Enter seed..."
                  disabled={isGenerating}
                  className="bg-[#16161D] border-white/[0.08] text-white placeholder:text-white/30 text-sm disabled:opacity-50 disabled:cursor-wait"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={randomizeSeed}
                  title="Randomize seed"
                  disabled={isGenerating}
                  className="bg-[#16161D] border-white/[0.08] text-white hover:bg-[#1C1C26] hover:text-white disabled:opacity-50"
                >
                  <Shuffle className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky footer with action buttons */}
      <div className="border-t border-white/[0.06] bg-[#0D0D14] p-6">
        <div className="space-y-2">
          <Button
            onClick={onRegenerate}
            className="w-full bg-white text-black hover:bg-white/90 font-medium tracking-[0.05em]"
            disabled={isGenerating}
          >
            {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Shuffle className="h-4 w-4 mr-2" />}
            {isGenerating ? 'Generating...' : 'Regenerate'}
          </Button>
          <Button
            onClick={onExport}
            variant="outline"
            className="w-full bg-transparent border-white/15 text-white hover:bg-white/5 hover:text-white"
            disabled={isExporting || isGenerating}
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Export All as ZIP'}
          </Button>
        </div>
      </div>
    </div>
  );
}