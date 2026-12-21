import React, { useCallback, useEffect, useRef, useState } from 'react';

interface ResponsiveA4SheetScalerProps {
  /** Target fixed layout width of the A4 sheet (794px portrait, 1123px landscape) */
  targetWidthPx?: number;
  /** Backwards-compatible flag: true fits full sheet inside viewport, false zooms in relative to fit */
  fitToScreen?: boolean;
  /** Native app zoom multiplier relative to full-width fit (1 = full invoice visible end-to-end) */
  zoomMultiplier?: number;
  /** Optional callback when user double-taps or pinches to zoom directly on the invoice */
  onZoomMultiplierChange?: (nextZoom: number) => void;
  children: React.ReactNode;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Native mobile-app A4 sheet viewport:
 * - At 1x (default), the ENTIRE invoice/document fits end-to-end inside the mobile width
 *   with zero horizontal clipping and zero scrollbars, preserving exact desktop A4 proportions.
 * - Supports native double-tap & two-finger pinch-to-zoom with scrollbar-free panning when zoomed in.
 * - Keeps the inner DOM node at its exact unscaled targetWidthPx for crisp PDF export & A4 printing.
 */
export const ResponsiveA4SheetScaler: React.FC<ResponsiveA4SheetScalerProps> = ({
  targetWidthPx = 794,
  fitToScreen = true,
  zoomMultiplier,
  onZoomMultiplierChange,
  children,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const lastTapRef = useRef<number>(0);

  const [baseFitScale, setBaseFitScale] = useState(1);
  const [naturalHeight, setNaturalHeight] = useState<number>(0);
  const [internalZoom, setInternalZoom] = useState<number>(fitToScreen ? 1 : 1.5);

  const activeZoom = zoomMultiplier !== undefined ? zoomMultiplier : internalZoom;

  useEffect(() => {
    if (zoomMultiplier === undefined) {
      setInternalZoom(fitToScreen ? 1 : 1.5);
    }
  }, [fitToScreen, zoomMultiplier]);

  const setZoom = useCallback(
    (next: number) => {
      const clamped = clamp(Number(next.toFixed(2)), 1, 2.6);
      if (onZoomMultiplierChange) {
        onZoomMultiplierChange(clamped);
      } else {
        setInternalZoom(clamped);
      }
    },
    [onZoomMultiplierChange]
  );

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const recalc = () => {
      const availWidth = outer.clientWidth || outer.getBoundingClientRect().width;
      if (availWidth <= 0) return;
      const computedFit = clamp((availWidth - 4) / targetWidthPx, 0.24, 1);
      const naturalH = inner.offsetHeight || inner.scrollHeight;
      setBaseFitScale(computedFit);
      if (naturalH > 0) {
        setNaturalHeight(naturalH);
      }
    };

    recalc();
    const rafId = window.requestAnimationFrame(recalc);

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', recalc);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', recalc);
      };
    }

    const ro = new ResizeObserver(recalc);
    ro.observe(outer);
    ro.observe(inner);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [targetWidthPx]);

  const effectiveScale = baseFitScale * activeZoom;
  const isZoomed = activeZoom > 1.02;
  const scaledWidth = Math.ceil(targetWidthPx * effectiveScale);
  const scaledHeight =
    naturalHeight > 0 ? Math.ceil(naturalHeight * effectiveScale) : undefined;

  const getTouchDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      pinchStartDistRef.current = getTouchDistance(e.touches);
      pinchStartZoomRef.current = activeZoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dist = getTouchDistance(e.touches);
      if (dist > 0) {
        const ratio = dist / pinchStartDistRef.current;
        setZoom(pinchStartZoomRef.current * ratio);
      }
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  const handleDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, textarea, select, a')) return;
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      setZoom(isZoomed ? 1 : 1.65);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div
        ref={outerRef}
        dir="ltr"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleDoubleTap}
        className={`relative w-full scrollbar-none select-text ${
          isZoomed
            ? 'overflow-x-auto overflow-y-hidden touch-pan-x touch-pan-y cursor-grab active:cursor-grabbing'
            : 'overflow-hidden flex justify-center touch-pan-y'
        }`}
      >
        <div
          className="relative mx-auto"
          style={{
            width: `${scaledWidth}px`,
            height: scaledHeight ? `${scaledHeight}px` : undefined,
          }}
        >
          <div
            ref={innerRef}
            style={{
              width: `${targetWidthPx}px`,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
            }}
            className="shrink-0"
          >
            {children}
          </div>
        </div>
      </div>

      {isZoomed && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoom(1);
          }}
          className="mt-2 px-3 py-1 rounded-full bg-[#4A004F] text-white text-[10px] font-black shadow-sm border border-[#FFD966]/60 cursor-pointer print:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D000A8]/50 active:scale-95 transition-transform"
        >
          {Math.round(activeZoom * 100)}% · إرجاع للملاءمة الكاملة
        </button>
      )}
    </div>
  );
};
