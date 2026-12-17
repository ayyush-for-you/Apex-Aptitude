import { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2, X } from 'lucide-react';
import { PressButton } from './PressButton';

interface RoughSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  scratchText: string;
  onScratchTextChange: (value: string) => void;
}

const PEN_COLORS = [
  { label: 'White', hex: '#F8FAFC' },
  { label: 'Cobalt', hex: '#2E5BFF' },
  { label: 'Emerald', hex: '#22C55E' },
  { label: 'Amber', hex: '#F59E0B' },
  { label: 'Rose', hex: '#F43F5E' },
] as const;

export function RoughSheetDrawer({
  open,
  onClose,
  scratchText,
  onScratchTextChange,
}: RoughSheetDrawerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [isEraser, setIsEraser] = useState(false);

  const initCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const temp = document.createElement('canvas');
    temp.width = canvas.width;
    temp.height = canvas.height;
    const tempCtx = temp.getContext('2d');
    if (tempCtx && canvas.width > 0 && canvas.height > 0) {
      tempCtx.drawImage(canvas, 0, 0);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, rect.width, rect.height);
      if (temp.width > 0 && temp.height > 0) {
        ctx.drawImage(temp, 0, 0, rect.width, rect.height);
      }
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    initCanvasSize();
    const handleResize = () => initCanvasSize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [open, initCanvasSize]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getLocalCoords(e);
    lastPointRef.current = pt;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isEraser ? 8 : 1.2, 0, Math.PI * 2);
      ctx.fillStyle = isEraser ? '#0F172A' : penColor;
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    const prev = lastPointRef.current;
    if (!ctx || !prev) return;

    const next = getLocalCoords(e);
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(next.x, next.y);
    ctx.strokeStyle = isEraser ? '#0F172A' : penColor;
    ctx.lineWidth = isEraser ? 16 : 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastPointRef.current = next;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = container.getBoundingClientRect();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, rect.width, rect.height);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-label="Rough Sheet"
    >
      <div className="liquid-glass-panel flex h-full w-full max-w-md flex-col rounded-l-[28px]">
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div>
            <h2 className="text-base font-medium text-white">Rough Sheet</h2>
            <p className="text-xs text-white/60">Freehand canvas and scratchpad (R to toggle)</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rough sheet"
            className="liquid-glass rounded-full p-2 text-white/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-5 py-3">
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((color) => {
              const active = !isEraser && penColor === color.hex;
              return (
                <button
                  key={color.hex}
                  type="button"
                  onClick={() => {
                    setIsEraser(false);
                    setPenColor(color.hex);
                  }}
                  aria-label={`Pen color ${color.label}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                    active ? 'border-white ring-2 ring-white/60' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: color.hex }}
                >
                  {active && <PenTool className="h-3 w-3 text-slate-900" />}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <PressButton
              type="button"
              variant={isEraser ? 'primary' : 'secondary'}
              className="px-3 py-1.5 text-xs"
              onClick={() => setIsEraser((v) => !v)}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Eraser</span>
            </PressButton>
            <PressButton
              type="button"
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              onClick={clearCanvas}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </PressButton>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
          <div
            ref={containerRef}
            className="h-72 w-full shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-900"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-full w-full cursor-crosshair touch-none"
            />
          </div>

          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="rough-scratchpad" className="text-xs font-medium text-white/75">
              Text Scratchpad
            </label>
            <textarea
              id="rough-scratchpad"
              value={scratchText}
              onChange={(e) => onScratchTextChange(e.target.value)}
              placeholder="Write intermediate steps, ratios, or equations here..."
              className="liquid-glass min-h-36 flex-1 resize-none rounded-2xl p-3.5 font-mono text-sm text-white placeholder:text-white/40"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
