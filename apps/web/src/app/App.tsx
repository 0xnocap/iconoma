import { useState, useEffect, useRef } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { ControlPanel, PALETTES } from './components/ControlPanel';
import { IconPreview } from './components/IconPreview';
import { IconModal } from './components/IconModal';
import { generateIcon, canvasToBlob, generateRandomColors } from './utils/iconGenerator';
import type { IconStyle, IconConfig } from './utils/iconGenerator';
import { SeededRandom } from './utils/iconGenerator';
import { Menu, Shuffle, Loader2 } from 'lucide-react';
import type { StyleParameters } from './types/styleParameters';
import { DEFAULT_PARAMETERS } from './types/styleParameters';

function App() {
  const [borderRadius, setBorderRadius] = useState(0);
  const [isCircle, setIsCircle] = useState(false);
  const [style, setStyle] = useState<IconStyle>('pixel');
  const [quantity, setQuantity] = useState(12);
  const [size, setSize] = useState(500);
  const [seed, setSeed] = useState('icongen');
  const [selectedPalette, setSelectedPalette] = useState('Neon');
  const [customColors, setCustomColors] = useState<string[]>([
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
  ]);
  const [generatedIcons, setGeneratedIcons] = useState<HTMLCanvasElement[]>([]);
  const [iconConfigs, setIconConfigs] = useState<IconConfig[]>([]);
  const [iconColors, setIconColors] = useState<string[][]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedIconIndex, setSelectedIconIndex] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Style Parameters
  const [styleParameters, setStyleParameters] = useState<StyleParameters>(DEFAULT_PARAMETERS);

  // Store persistent icon seeds (doesn't change unless quantity/seed/style changes)
  const [iconSeeds, setIconSeeds] = useState<number[]>([]);
  
  // Track previous values to detect what changed
  const prevStyleRef = useRef(style);
  const prevQuantityRef = useRef(quantity);
  const prevSeedRef = useRef(seed);
  const prevSizeRef = useRef(size);

  // Generate initial icons on mount
  useEffect(() => {
    generateIconsFromScratch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smart regeneration based on what changed
  useEffect(() => {
    if (generatedIcons.length === 0) return; // Skip if not initialized
    
    const styleChanged = prevStyleRef.current !== style;
    const quantityChanged = prevQuantityRef.current !== quantity;
    const seedChanged = prevSeedRef.current !== seed;
    const sizeChanged = prevSizeRef.current !== size;
    
    // Update refs
    prevStyleRef.current = style;
    prevQuantityRef.current = quantity;
    prevSeedRef.current = seed;
    prevSizeRef.current = size;
    
    // Full regeneration needed for these changes
    if (styleChanged || quantityChanged || seedChanged) {
      generateIconsFromScratch();
    }
    // Size change: regenerate with same seeds
    else if (sizeChanged) {
      regenerateWithCurrentSeeds();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style, quantity, seed, size]);

  // Palette changes: redraw with same seeds but new colors (no loading state)
  useEffect(() => {
    if (generatedIcons.length === 0) return;
    regenerateWithCurrentSeeds(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPalette, customColors]);

  // Style parameter changes: redraw with same seeds
  useEffect(() => {
    if (generatedIcons.length === 0) return;
    const timer = setTimeout(() => {
      regenerateWithCurrentSeeds(false);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [styleParameters]);

  const generateIconsFromScratch = async () => {
    setIsGenerating(true);
    
    // Small delay to allow UI to update
    await new Promise(resolve => setTimeout(resolve, 10));
    
    const icons: HTMLCanvasElement[] = [];
    const configs: IconConfig[] = [];
    const colorsUsed: string[][] = [];
    const seeds: number[] = [];
    
    for (let i = 0; i < quantity; i++) {
      const iconSeed = hashString(seed + i);
      seeds.push(iconSeed);
      const rng = new SeededRandom(iconSeed);
      
      // Determine colors for this icon
      let iconColorPalette: string[];
      if (selectedPalette === 'Random') {
        iconColorPalette = generateRandomColors(rng, 5);
      } else if (selectedPalette === 'Custom') {
        iconColorPalette = customColors.filter(c => c);
      } else {
        const palette = PALETTES.find(p => p.name === selectedPalette);
        iconColorPalette = palette?.colors || PALETTES[3].colors;
      }
      
      // Generate as SQUARE for display (CSS will handle shape)
      const iconConfig: IconConfig = {
        seed: iconSeed,
        size,
        borderRadius: 0,  // Always square for display
        isCircle: false,   // Always square for display
        style,
        colors: iconColorPalette,
        useRandomColors: false,
        styleParameters,
      };
      
      const icon = await generateIcon(iconConfig);
      icons.push(icon);
      configs.push(iconConfig);
      colorsUsed.push(iconColorPalette);
    }
    
    setIconSeeds(seeds);
    setGeneratedIcons(icons);
    setIconConfigs(configs);
    setIconColors(colorsUsed);
    toast.success(`Generated ${quantity} new icon${quantity > 1 ? 's' : ''}!`);
    setIsGenerating(false);
  };

  const regenerateWithCurrentSeeds = async (showLoading = true) => {
    if (iconSeeds.length === 0) return;
    
    if (showLoading) setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 10));
    
    const icons: HTMLCanvasElement[] = [];
    const configs: IconConfig[] = [];
    const colorsUsed: string[][] = [];
    
    for (let i = 0; i < iconSeeds.length; i++) {
      const iconSeed = iconSeeds[i];
      const rng = new SeededRandom(iconSeed);
      
      // Determine colors for this icon
      let iconColorPalette: string[];
      if (selectedPalette === 'Random') {
        iconColorPalette = generateRandomColors(rng, 5);
      } else if (selectedPalette === 'Custom') {
        iconColorPalette = customColors.filter(c => c);
      } else {
        const palette = PALETTES.find(p => p.name === selectedPalette);
        iconColorPalette = palette?.colors || PALETTES[3].colors;
      }
      
      // Generate as SQUARE for display (CSS will handle shape)
      const iconConfig: IconConfig = {
        seed: iconSeed,
        size,
        borderRadius: 0,  // Always square for display
        isCircle: false,   // Always square for display
        style,
        colors: iconColorPalette,
        useRandomColors: false,
        styleParameters,
      };
      
      const icon = await generateIcon(iconConfig);
      icons.push(icon);
      configs.push(iconConfig);
      colorsUsed.push(iconColorPalette);
    }
    
    setGeneratedIcons(icons);
    setIconConfigs(configs);
    setIconColors(colorsUsed);
    // No toast for updates - keep it clean
    if (showLoading) setIsGenerating(false);
  };

  const downloadSingleIcon = async (index: number) => {
    // Regenerate with proper shape for export
    const iconSeed = iconSeeds[index];
    const rng = new SeededRandom(iconSeed);
    const iconColorPalette = iconColors[index];
    
    const exportConfig: IconConfig = {
      seed: iconSeed,
      size,
      borderRadius: isCircle ? size / 2 : borderRadius,
      isCircle,
      style,
      colors: iconColorPalette,
      useRandomColors: false,
      styleParameters,
    };
    
    const shapedIcon = await generateIcon(exportConfig);
    const blob = await canvasToBlob(shapedIcon, 'png');
    saveAs(blob, `icon-${index + 1}.png`);
    toast.success(`Downloaded icon #${index + 1}`);
  };

  const exportAllIcons = async () => {
    setIsExporting(true);
    
    try {
      const zip = new JSZip();
      const folder = zip.folder('icons');
      
      if (!folder) {
        throw new Error('Failed to create folder');
      }

      for (let i = 0; i < iconSeeds.length; i++) {
        // Regenerate with proper shape for export
        const iconSeed = iconSeeds[i];
        const iconColorPalette = iconColors[i];
        
        const exportConfig: IconConfig = {
          seed: iconSeed,
          size,
          borderRadius: isCircle ? size / 2 : borderRadius,
          isCircle,
          style,
          colors: iconColorPalette,
          useRandomColors: false,
          styleParameters,
        };
        
        const shapedIcon = await generateIcon(exportConfig);
        const blob = await canvasToBlob(shapedIcon, 'png');
        folder.file(`icon-${i + 1}.png`, blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, `icons-${seed}-${Date.now()}.zip`);
      toast.success(`Exported ${iconSeeds.length} icons!`);
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export icons');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShapeChange = (shape: 'square' | 'squircle' | 'circle') => {
    if (shape === 'circle') {
      setIsCircle(true);
      setBorderRadius(size / 2);
    } else if (shape === 'squircle') {
      setIsCircle(false);
      setBorderRadius(Math.round(size * 0.2));
    } else {
      setIsCircle(false);
      setBorderRadius(0);
    }
  };

  const handleRegenerate = () => {
    // Randomize seed and regenerate
    setSeed(Math.random().toString(36).substring(2, 15));
  };

  const handleParametersChange = (style: IconStyle, params: any) => {
    setStyleParameters(prev => ({
      ...prev,
      [style]: params,
    }));
  };

  const handleResetParameters = () => {
    setStyleParameters(DEFAULT_PARAMETERS);
    toast.success('Reset to default parameters');
  };

  const currentShape = isCircle ? 'circle' : borderRadius > 0 ? 'squircle' : 'square';

  return (
    <div className="flex h-screen bg-[#09090B]">
      <Toaster position="bottom-center" duration={2000} offset={80} />
      
      {/* Mobile Menu Button - Top Right */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="fixed top-8 right-8 z-40 lg:hidden bg-[#1C1C26] border border-white/10 text-white p-3 rounded-lg hover:bg-[#232330] transition-colors"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 sm:p-8 lg:pr-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8 sm:mb-12">
              <h1 className="text-[22px] font-extralight tracking-[0.2em] text-white m-[0px]">Iconoma</h1>
              <p className="text-[11px] text-white/30 mb-2 tracking-[0.05em]">Icon design reimagined</p>
              <p className="text-sm text-white/35">
                {generatedIcons.length} icon{generatedIcons.length !== 1 ? 's' : ''} • {size}×{size}px • {currentShape} • {style}
              </p>
            </div>

            {generatedIcons.length === 0 ? (
              <div className="flex items-center justify-center h-64 text-white/30">
                <p>Click "Regenerate" to create your icon set</p>
              </div>
            ) : isGenerating && generatedIcons.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-24 lg:pb-4">
                {Array.from({ length: quantity }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-square bg-[#13131A] rounded-lg"
                    style={{ animation: 'pulse 1.5s ease-in-out infinite' }}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-24 lg:pb-4">
                {generatedIcons.map((icon, index) => (
                  <IconPreview
                    key={index}
                    canvas={icon}
                    index={index}
                    onClick={() => setSelectedIconIndex(index)}
                    shape={currentShape}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Control Panel - Right Side */}
      <ControlPanel
        currentShape={currentShape}
        onShapeChange={handleShapeChange}
        style={style}
        setStyle={setStyle}
        quantity={quantity}
        setQuantity={setQuantity}
        size={size}
        setSize={setSize}
        seed={seed}
        setSeed={setSeed}
        selectedPalette={selectedPalette}
        setSelectedPalette={setSelectedPalette}
        customColors={customColors}
        setCustomColors={setCustomColors}
        onExport={exportAllIcons}
        isExporting={isExporting}
        isGenerating={isGenerating}
        onRegenerate={handleRegenerate}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        styleParameters={styleParameters}
        onParametersChange={handleParametersChange}
        onResetParameters={handleResetParameters}
      />

      {/* Floating Action Button (FAB) - Mobile Only - Left Side */}
      <button
        onClick={handleRegenerate}
        disabled={isGenerating}
        className="fixed bottom-6 left-6 z-30 lg:hidden bg-white text-black p-4 rounded-full shadow-2xl hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-wait"
        aria-label="Regenerate icons"
      >
        {isGenerating ? <Loader2 className="h-6 w-6 animate-spin" /> : <Shuffle className="h-6 w-6" />}
      </button>

      {/* Icon Modal */}
      {selectedIconIndex !== null && (
        <IconModal
          canvas={generatedIcons[selectedIconIndex]}
          config={iconConfigs[selectedIconIndex]}
          colors={iconColors[selectedIconIndex]}
          onClose={() => setSelectedIconIndex(null)}
          onDownload={() => downloadSingleIcon(selectedIconIndex)}
          borderRadius={borderRadius}
          isCircle={isCircle}
        />
      )}
    </div>
  );
}

// Simple hash function to convert string to number
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

export default App;