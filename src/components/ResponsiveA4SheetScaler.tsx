import React, { useEffect, useRef, useState } from 'react';

interface ResponsiveA4SheetScalerProps {
  /** Target fixed layout width of the A4 sheet (794px portrait, 1123px landscape) */
  targetWidthPx?: number;
  /** When true, scales sheet proportionally to fit mobile screens cleanly without crushed columns */
  fitToScreen?: boolean;
  children: React.ReactNode;
}

/**
 * Renders a fixed desktop-width A4 sheet inside a responsive CSS transform container
 * so tables, 2x2 invoice boxes, and bilingual labels never collapse or overlap on narrow mobile viewports,
 * while preserving the exact unscaled DOM node for PDF export and A4 printing.
 */
export const ResponsiveA4SheetScaler: React.FC<ResponsiveA4SheetScalerProps> = ({
  targetWidthPx = 794,
  fitToScreen = true,
  children,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const recalc = () => {
      if (!fitToScreen) {
        setScale(1);
        setScaledHeight(undefined);
        return;
      }
      const availWidth = outer.clientWidth;
      if (availWidth <= 0) return;
      const nextScale = Math.min(1, Math.max(0.28, (availWidth - 4) / targetWidthPx));
      const naturalH = inner.offsetHeight || inner.scrollHeight;
      setScale(nextScale);
      setScaledHeight(naturalH > 0 ? Math.ceil(naturalH * nextScale) : undefined);
    };

    recalc();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', recalc);
      return () => window.removeEventListener('resize', recalc);
    }

    const ro = new ResizeObserver(recalc);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [fitToScreen, targetWidthPx]);

  if (!fitToScreen) {
    return (
      <div className="w-full overflow-x-auto pb-2">
        <div className="mx-auto" style={{ width: `${targetWidthPx}px` }}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={outerRef}
      className="w-full overflow-hidden flex justify-center"
      style={scaledHeight ? { height: `${scaledHeight}px` } : undefined}
    >
      <div
        ref={innerRef}
        style={{
          width: `${targetWidthPx}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
        }}
        className="shrink-0"
      >
        {children}
      </div>
    </div>
  );
};
