import { useEffect, useRef, useState } from 'react';
import { X, Download, Copy, Check, FileCode } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import type { IconConfig } from '../utils/iconGenerator';
import { generateIcon, generateSVGString } from '../utils/iconGenerator';

interface IconModalProps {
  canvas: HTMLCanvasElement;
  config: IconConfig;
  colors: string[];
  onClose: () => void;
  onDownload: () => void;
  borderRadius: number;
  isCircle: boolean;
}

export function IconModal({ canvas, config, colors, onClose, onDownload, borderRadius, isCircle }: IconModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copiedSVG, setCopiedSVG] = useState(false);
  const [copiedPNG, setCopiedPNG] = useState(false);
  const [shapedCanvas, setShapedCanvas] = useState<HTMLCanvasElement | null>(null);

  // Generate icon with actual shape on mount
  useEffect(() => {
    const exportConfig: IconConfig = {
      ...config,
      borderRadius: isCircle ? config.size / 2 : borderRadius,
      isCircle,
    };
    
    const loadShaped = async () => {
      const shaped = await generateIcon(exportConfig);
      setShapedCanvas(shaped);
    };
    
    loadShaped();
  }, [config, borderRadius, isCircle]);

  // Draw the shaped canvas to the display canvas
  useEffect(() => {
    if (canvasRef.current && shapedCanvas) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        ctx.drawImage(shapedCanvas, 0, 0);
      }
    }
  }, [shapedCanvas]);

  const handleDownloadSVG = () => {
    const exportConfig: IconConfig = {
      ...config,
      borderRadius: isCircle ? config.size / 2 : borderRadius,
      isCircle,
    };
    
    const svgString = generateSVGString(exportConfig, colors);
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    
    // file-saver's saveAs has a known bug in modern Chrome/Mac for SVGs where it
    // dispatches a click via setTimeout, which loses the user gesture context.
    // Chrome then strips the filename and saves it as a UUID.
    // The fix is to use standard HTML5 download synchronously:
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `icon-${config.seed}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 40000);
  };

  const handleCopyPNG = async () => {
    if (!shapedCanvas) return;
    
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        shapedCanvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob'));
        }, 'image/png');
      });
      
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      
      setCopiedPNG(true);
      setTimeout(() => setCopiedPNG(false), 2000);
    } catch (err) {
      console.error('Failed to copy PNG:', err);
    }
  };

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  if (!shapedCanvas) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="relative bg-[#09090B] border border-white/10 rounded-2xl p-8 max-w-lg w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Icon preview */}
        <div className="mb-6 flex items-center justify-center bg-white/[0.04] rounded-xl p-8">
          <canvas 
            ref={canvasRef}
            width={shapedCanvas.width}
            height={shapedCanvas.height}
            className="max-w-full max-h-[300px] object-contain"
          />
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={onDownload}
            className="w-full bg-white text-black hover:bg-white/90 font-medium text-sm tracking-[0.05em] h-11"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PNG
          </Button>

          <Button
            onClick={handleDownloadSVG}
            className="w-full bg-white/10 text-white hover:bg-white/20 font-medium text-sm tracking-[0.05em] h-11"
          >
            <FileCode className="h-4 w-4 mr-2" />
            Download SVG
          </Button>

          <Button
            onClick={handleCopyPNG}
            variant="outline"
            className="w-full border-white/10 bg-white/[0.04] text-white hover:bg-white/10 hover:border-white/20 font-medium text-sm tracking-[0.05em] h-11"
          >
            {copiedPNG ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy PNG
              </>
            )}
          </Button>
        </div>

        {/* Info */}
        <div className="mt-6 pt-6 border-t border-white/10 text-xs text-white/40 text-center">
          Seed: {config.seed} • {config.size}×{config.size}px
        </div>
      </div>
    </div>
  );
}