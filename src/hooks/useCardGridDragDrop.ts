import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  loadCardOrder,
  mergeCardOrder,
  moveIdBlock,
  saveCardOrder,
  shiftIdBlock,
  subscribeCardOrder,
} from '../utils/cardOrder';

export interface CrossGridDropPayload {
  sourceOrderKey: string;
  movingIds: string[];
  targetOrderKey: string;
  insertAt: number;
}

interface ActiveCrossGridDrag {
  scope: string;
  sourceOrderKey: string;
  movingIds: string[];
}

// Module-level active drag state avoids relying on dataTransfer.getData(),
// which browsers hide during dragover and minimal test mocks omit.
let activeCrossGridDrag: ActiveCrossGridDrag | null = null;

/** Clears any lingering module-level cross-grid drag state (e.g. on abort or tests). */
export function resetActiveCrossGridDrag(): void {
  activeCrossGridDrag = null;
}

export interface UseCardGridDragDropOptions<T extends { id: string }> {
  orderKey: string;
  items: T[];
  enabled: boolean;
  dragScope?: string;
  onCrossGridDrop?: (payload: CrossGridDropPayload) => void;
}

export interface DropHint {
  id: string;
  before: boolean;
}

/**
 * Unified drag-and-drop and keyboard reordering controller for card grids.
 * Handles within-grid reorder, Shift-range multi-select block moves,
 * cross-grid drops within a shared `dragScope`, Arrow-key nudges on drag
 * handles, and cleanup of module-level drag state on unmount/disable.
 */
export function useCardGridDragDrop<T extends { id: string }>({
  orderKey,
  items,
  enabled,
  dragScope,
  onCrossGridDrop,
}: UseCardGridDragDropOptions<T>) {
  const [storedOrder, setStoredOrder] = useState<string[]>(() =>
    loadCardOrder(orderKey)
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<DropHint | null>(null);
  const [crossGridHover, setCrossGridHover] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastSelectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    setStoredOrder(loadCardOrder(orderKey));
    return subscribeCardOrder((changedKey) => {
      if (changedKey === orderKey) {
        setStoredOrder(loadCardOrder(orderKey));
      }
    });
  }, [orderKey]);

  const clearDragState = useCallback(() => {
    setDraggingId(null);
    setDropHint(null);
    setCrossGridHover(false);
    if (activeCrossGridDrag?.sourceOrderKey === orderKey) {
      activeCrossGridDrag = null;
    }
  }, [orderKey]);

  useEffect(() => {
    setSelectedIds(new Set());
    lastSelectedIdRef.current = null;
    clearDragState();
  }, [orderKey, clearDragState]);

  useEffect(() => {
    if (!enabled) {
      setSelectedIds(new Set());
      setDraggingId(null);
      setDropHint(null);
      setCrossGridHover(false);
      if (activeCrossGridDrag?.sourceOrderKey === orderKey) {
        activeCrossGridDrag = null;
      }
    }
  }, [enabled, orderKey]);

  // Never leak module-level drag state if a source grid unmounts mid-drag.
  useEffect(() => {
    return () => {
      if (activeCrossGridDrag?.sourceOrderKey === orderKey) {
        activeCrossGridDrag = null;
      }
    };
  }, [orderKey]);

  const orderedItems = useMemo(
    () => mergeCardOrder(items, storedOrder),
    [items, storedOrder]
  );

  const commitOrder = useCallback(
    (ids: string[]) => {
      saveCardOrder(orderKey, ids);
      setStoredOrder(ids);
    },
    [orderKey]
  );

  const canAcceptCrossGrid = useCallback(
    () =>
      Boolean(
        enabled &&
          dragScope &&
          onCrossGridDrop &&
          activeCrossGridDrag &&
          activeCrossGridDrag.scope === dragScope &&
          activeCrossGridDrag.sourceOrderKey !== orderKey
      ),
    [enabled, dragScope, onCrossGridDrop, orderKey]
  );

  const toggleSelected = useCallback(
    (id: string, rangeAnchor: boolean) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (rangeAnchor) {
          const ids = orderedItems.map((item) => item.id);
          const anchorId =
            lastSelectedIdRef.current && ids.includes(lastSelectedIdRef.current)
              ? lastSelectedIdRef.current
              : null;
          const anchor = anchorId
            ? ids.indexOf(anchorId)
            : prev.size > 0
              ? ids.findIndex((cid) => prev.has(cid))
              : -1;
          const target = ids.indexOf(id);
          if (anchor !== -1 && target !== -1 && anchor !== target) {
            for (let i = Math.min(anchor, target); i <= Math.max(anchor, target); i++) {
              next.add(ids[i]);
            }
            lastSelectedIdRef.current = id;
            return next;
          }
        }
        if (next.has(id)) next.delete(id);
        else next.add(id);
        lastSelectedIdRef.current = id;
        return next;
      });
    },
    [orderedItems]
  );

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const shiftSelection = useCallback(
    (offset: -1 | 1) => {
      const ids = orderedItems.map((item) => item.id);
      const next = shiftIdBlock(ids, [...selectedIds], offset);
      if (next) commitOrder(next);
    },
    [orderedItems, selectedIds, commitOrder]
  );

  /** Keyboard nudge for an individual card (or its entire multi-selection block). */
  const moveCardByOffset = useCallback(
    (id: string, offset: -1 | 1) => {
      if (!enabled) return;
      const ids = orderedItems.map((item) => item.id);
      const movingIds =
        selectedIds.has(id) && selectedIds.size > 1
          ? ids.filter((cid) => selectedIds.has(cid))
          : [id];
      const next = shiftIdBlock(ids, movingIds, offset);
      if (next) commitOrder(next);
    },
    [enabled, orderedItems, selectedIds, commitOrder]
  );

  const handleDragStart = useCallback(
    (id: string) => (e: React.DragEvent) => {
      setDraggingId(id);
      if (dragScope) {
        const movingIds =
          selectedIds.has(id) && selectedIds.size > 1
            ? orderedItems.map((item) => item.id).filter((cid) => selectedIds.has(cid))
            : [id];
        activeCrossGridDrag = {
          scope: dragScope,
          sourceOrderKey: orderKey,
          movingIds,
        };
      }
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', id);
    },
    [dragScope, selectedIds, orderedItems, orderKey]
  );

  const handleDragOver = useCallback(
    (id: string) => (e: React.DragEvent) => {
      const isCross = !draggingId && canAcceptCrossGrid();
      if (!isCross && (!draggingId || draggingId === id)) return;
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';
      const rect = e.currentTarget.getBoundingClientRect();
      const before = e.clientX < rect.left + rect.width / 2;
      setDropHint((prev) =>
        prev && prev.id === id && prev.before === before ? prev : { id, before }
      );
      if (isCross) setCrossGridHover(true);
    },
    [draggingId, canAcceptCrossGrid]
  );

  const handleDrop = useCallback(
    (id: string) => (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const ids = orderedItems.map((item) => item.id);
      const targetIndex = ids.indexOf(id);

      if (!draggingId && canAcceptCrossGrid() && activeCrossGridDrag && onCrossGridDrop) {
        const payload = activeCrossGridDrag;
        const insertAt =
          targetIndex === -1
            ? ids.length
            : dropHint?.id === id && !dropHint.before
              ? targetIndex + 1
              : targetIndex;
        activeCrossGridDrag = null;
        setDropHint(null);
        setCrossGridHover(false);
        onCrossGridDrop({
          sourceOrderKey: payload.sourceOrderKey,
          movingIds: payload.movingIds,
          targetOrderKey: orderKey,
          insertAt,
        });
        return;
      }

      if (!draggingId || draggingId === id) {
        clearDragState();
        return;
      }
      if (targetIndex === -1 || !ids.includes(draggingId)) {
        clearDragState();
        return;
      }
      const insertAt =
        dropHint?.id === id && !dropHint.before ? targetIndex + 1 : targetIndex;
      const movingIds =
        selectedIds.has(draggingId) && selectedIds.size > 1
          ? ids.filter((cid) => selectedIds.has(cid))
          : [draggingId];
      const anchorCount = movingIds.filter((cid) => ids.indexOf(cid) < insertAt).length;
      commitOrder(moveIdBlock(ids, movingIds, insertAt - anchorCount));
      clearDragState();
    },
    [
      orderedItems,
      draggingId,
      canAcceptCrossGrid,
      onCrossGridDrop,
      dropHint,
      orderKey,
      selectedIds,
      commitOrder,
      clearDragState,
    ]
  );

  const handleGridDragOver = useCallback(
    (e: React.DragEvent) => {
      if (!canAcceptCrossGrid()) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setCrossGridHover(true);
    },
    [canAcceptCrossGrid]
  );

  const handleGridDrop = useCallback(
    (e: React.DragEvent) => {
      if (!canAcceptCrossGrid() || !activeCrossGridDrag || !onCrossGridDrop) return;
      e.preventDefault();
      e.stopPropagation();
      const payload = activeCrossGridDrag;
      activeCrossGridDrag = null;
      setDropHint(null);
      setCrossGridHover(false);
      onCrossGridDrop({
        sourceOrderKey: payload.sourceOrderKey,
        movingIds: payload.movingIds,
        targetOrderKey: orderKey,
        insertAt: orderedItems.length,
      });
    },
    [canAcceptCrossGrid, onCrossGridDrop, orderKey, orderedItems.length]
  );

  const handleGridDragLeave = useCallback((e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setCrossGridHover(false);
      setDropHint(null);
    }
  }, []);

  const handleCardDragLeave = useCallback((e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDropHint(null);
    }
  }, []);

  const handleHandleKeyDown = useCallback(
    (id: string) => (e: React.KeyboardEvent) => {
      if (!enabled) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        moveCardByOffset(id, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        moveCardByOffset(id, 1);
      }
    },
    [enabled, moveCardByOffset]
  );

  return {
    orderedItems,
    draggingId,
    dropHint,
    crossGridHover,
    selectedIds,
    selectionCount: selectedIds.size,
    clearDragState,
    toggleSelected,
    clearSelection,
    shiftSelection,
    moveCardByOffset,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleGridDragOver,
    handleGridDrop,
    handleGridDragLeave,
    handleCardDragLeave,
    handleHandleKeyDown,
  };
}
