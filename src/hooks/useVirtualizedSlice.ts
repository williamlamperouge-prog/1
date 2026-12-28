import { useCallback, useEffect, useRef, useState } from 'react';

interface UseVirtualizedSliceOptions {
  totalCount: number;
  /** Initial window size when totalCount exceeds this threshold. */
  initialSize?: number;
  /** Number of additional items appended when scrolling near the sentinel. */
  batchSize?: number;
  /** Disable windowing (e.g. during active drag-and-drop or tests). */
  disabled?: boolean;
  /** Reset key (e.g. filter hash or section id) so the window resets on change. */
  resetKey?: string;
}

/**
 * Progressive viewport windowing hook for large card grids and expanded
 * compendium views. Keeps small lists unwindowed while lazily revealing large
 * catalogs via IntersectionObserver (with a manual "Show more" fallback).
 */
export function useVirtualizedSlice({
  totalCount,
  initialSize = 24,
  batchSize = 24,
  disabled = false,
  resetKey,
}: UseVirtualizedSliceOptions) {
  const [visibleCount, setVisibleCount] = useState(initialSize);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const totalCountRef = useRef(totalCount);
  const batchSizeRef = useRef(batchSize);
  totalCountRef.current = totalCount;
  batchSizeRef.current = batchSize;

  useEffect(() => {
    setVisibleCount(initialSize);
  }, [initialSize, resetKey]);

  const effectiveCount = disabled ? totalCount : Math.min(totalCount, visibleCount);
  const hasMore = !disabled && effectiveCount < totalCount;
  const remainingCount = Math.max(0, totalCount - effectiveCount);

  const showMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(totalCountRef.current, prev + batchSizeRef.current));
  }, []);

  const showAll = useCallback(() => {
    setVisibleCount(totalCountRef.current);
  }, []);

  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === 'undefined') return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          showMore();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, showMore]);

  return {
    visibleCount: effectiveCount,
    hasMore,
    remainingCount,
    sentinelRef,
    showMore,
    showAll,
  };
}
