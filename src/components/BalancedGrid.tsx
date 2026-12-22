import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { computeMaxColumns, splitBalancedRows } from '../utils/layout';

const GRID_COLS_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

interface BalancedGridProps<T> {
  items: readonly T[];
  keyExtractor: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  minCardWidth?: number;
  maxColsCap?: number;
  gap?: number;
  className?: string;
}

export function BalancedGrid<T>({
  items,
  keyExtractor,
  renderItem,
  minCardWidth = 270,
  maxColsCap = 6,
  gap = 20,
  className = '',
}: BalancedGridProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [maxCols, setMaxCols] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    return computeMaxColumns(Math.max(0, window.innerWidth - 160), minCardWidth, gap, maxColsCap);
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = (width: number) => {
      const next = computeMaxColumns(width, minCardWidth, gap, maxColsCap);
      setMaxCols((prev) => (prev === next ? prev : next));
    };

    update(el.getBoundingClientRect().width);

    if (typeof ResizeObserver === 'undefined') {
      const handleResize = () => update(el.getBoundingClientRect().width);
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        update(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [minCardWidth, gap, maxColsCap]);

  const rows = useMemo(() => splitBalancedRows(items, maxCols), [items, maxCols]);
  const isCompactGap = gap <= 16;
  const gapClass = isCompactGap ? 'gap-4' : 'gap-5';
  const stackClass = isCompactGap ? 'space-y-4' : 'space-y-5';
  const singleCenterWidth = isCompactGap ? 'w-[calc(50%-0.5rem)]' : 'w-[calc(50%-0.625rem)]';

  if (items.length === 0) return null;

  return (
    <div ref={containerRef} className={`${stackClass} ${className}`}>
      {rows.map((row, rowIdx) => {
        const colClass = GRID_COLS_CLASS[row.length] ?? 'grid-cols-1';
        const rowOffset = rows.slice(0, rowIdx).reduce((sum, prev) => sum + prev.length, 0);
        const centerSoloCard = maxCols === 2 && items.length > 1 && row.length === 1;

        if (items.length === 1) {
          return (
            <div key={`row-${rowIdx}-only`} className="mx-auto w-full max-w-2xl">
              <div key={keyExtractor(row[0], rowOffset)} className="min-w-0">
                {renderItem(row[0], rowOffset)}
              </div>
            </div>
          );
        }

        if (centerSoloCard) {
          return (
            <div key={`row-${rowIdx}-solo`} className="flex justify-center">
              <div key={keyExtractor(row[0], rowOffset)} className={`min-w-0 ${singleCenterWidth}`}>
                {renderItem(row[0], rowOffset)}
              </div>
            </div>
          );
        }

        return (
          <div key={`row-${rowIdx}-${row.length}`} className={`grid ${colClass} ${gapClass}`}>
            {row.map((item, colIdx) => {
              const absoluteIdx = rowOffset + colIdx;
              return (
                <div key={keyExtractor(item, absoluteIdx)} className="min-w-0">
                  {renderItem(item, absoluteIdx)}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
