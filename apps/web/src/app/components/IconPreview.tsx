import { useEffect, useRef, useState } from 'react';

interface IconPreviewProps {
  canvas: HTMLCanvasElement;
  index: number;
  onClick: (index: number) => void;
  shape?: 'square' | 'squircle' | 'circle';
}

export function IconPreview({ canvas, index, onClick, shape = 'square' }: IconPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        ctx.drawImage(canvas, 0, 0);
      }
    }
    
    // Staggered fade-in (initial load only)
    if (!isLoaded) {
      const timer = setTimeout(() => {
        setIsLoaded(true);
      }, index * 30);
      return () => clearTimeout(timer);
    }
  }, [canvas, index, isLoaded]);

  // Dynamic border radius based on shape - use percentages for smooth transitions
  const shapeClass = shape === 'circle' 
    ? 'rounded-[50%]' 
    : shape === 'squircle' 
      ? 'rounded-[20%]' 
      : 'rounded-[0%]';

  return (
    <div
      onClick={() => onClick(index)}
      className={`relative aspect-square bg-white/[0.04] rounded-lg overflow-hidden cursor-pointer group
        transition-all duration-300 ease-out
        ${ isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
        hover:scale-[1.02] hover:shadow-[0_8px_30px_rgb(255,255,255,0.12)]`}
    >
      <div className="w-full h-full p-4 flex items-center justify-center">
        <div className={`relative w-full h-full overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${shapeClass}`}>
          <canvas 
            ref={canvasRef}
            width={canvas.width}
            height={canvas.height}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      
      {/* Subtle overlay on hover */}
      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/[0.03] transition-colors duration-300 pointer-events-none" />
    </div>
  );
}