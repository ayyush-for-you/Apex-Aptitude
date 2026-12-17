import { useRef, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';

interface SlideToConfirmProps {
  label?: string;
  onConfirm: () => void;
  className?: string;
}

export function SlideToConfirm({
  label = 'Done',
  onConfirm,
  className = '',
}: SlideToConfirmProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const maxTravelRef = useRef(0);

  const [offsetX, setOffsetX] = useState(0);
  const [snapping, setSnapping] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const track = trackRef.current;
    if (!track) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = track.getBoundingClientRect();
    // 44px thumb + 6px left/right padding = 56px reserved
    maxTravelRef.current = Math.max(1, rect.width - 56);
    startXRef.current = e.clientX - offsetX;
    draggingRef.current = true;
    setSnapping(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const raw = e.clientX - startXRef.current;
    const clamped = Math.max(0, Math.min(maxTravelRef.current, raw));
    setOffsetX(clamped);
  };

  const finishDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    draggingRef.current = false;
    setSnapping(true);

    const progress = offsetX / Math.max(1, maxTravelRef.current);
    if (progress >= 0.85) {
      setOffsetX(maxTravelRef.current);
      window.setTimeout(() => {
        onConfirm();
        setOffsetX(0);
      }, 150);
    } else {
      setOffsetX(0);
    }
  };

  return (
    <div
      ref={trackRef}
      className={`liquid-glass relative flex h-14 w-full select-none items-center rounded-full px-1.5 ${className}`}
    >
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onConfirm();
          }
        }}
        aria-label={label}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: snapping ? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        className="z-10 flex h-11 w-11 shrink-0 cursor-grab items-center justify-center rounded-full bg-white text-gray-800 shadow-sm active:cursor-grabbing"
      >
        <ArrowRight className="h-5 w-5 text-gray-800" />
      </button>

      <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-medium text-white/75">
        {label}
      </span>

      <div
        className="pointer-events-none ml-auto flex items-center pr-3"
        aria-hidden="true"
      >
        <ChevronRight className="-mr-1.5 h-3.5 w-3.5 text-white/40" />
        <ChevronRight className="-mr-1.5 h-3.5 w-3.5 text-white/50" />
        <ChevronRight className="h-3.5 w-3.5 text-white/60" />
      </div>
    </div>
  );
}
