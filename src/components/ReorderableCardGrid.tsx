import React, { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, GripVertical, X } from "lucide-react";
import {
  loadCardOrder,
  mergeCardOrder,
  moveIdBlock,
  saveCardOrder,
  shiftIdBlock,
  subscribeCardOrder,
} from "../utils/cardOrder";
import { resolveGridClassName, useUiPreferences } from "./UiPreferences";

export interface ReorderableGridItem {
  id: string;
  node: React.ReactNode;
}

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

interface ReorderableCardGridProps {
  /** Stable key identifying this grid's persisted visual order. */
  orderKey: string;
  items: ReorderableGridItem[];
  /** When set, hovering between two cards reveals a + button that inserts a choice at that spot. */
  onQuickAdd?: (index: number) => void;
  /** Optional grid layout classes; defaults to 1 column on mobile and 2 columns on md+. */
  gridClassName?: string;
  /** When two grids share the same dragScope, cards can be dragged between them. */
  dragScope?: string;
  /** Called when cards dragged from another grid with the same dragScope are dropped here. */
  onCrossGridDrop?: (payload: CrossGridDropPayload) => void;
  /** Optional placeholder shown when a cross-grid drop target has no cards. */
  emptyDropLabel?: string;
}

/**
 * Card grid with drag-and-drop reordering (within a grid and optionally across
 * grids sharing the same `dragScope`), multi-select entry moving (checkbox-select
 * several cards, then drag or nudge them as one block), and ghost quick-add
 * strips between neighbouring cards. The visual order persists to localStorage
 * keyed by `orderKey`.
 */
export const ReorderableCardGrid: React.FC<ReorderableCardGridProps> = ({
  orderKey,
  items,
  onQuickAdd,
  gridClassName = "grid grid-cols-1 gap-4 md:grid-cols-2",
  dragScope,
  onCrossGridDrop,
  emptyDropLabel = "Drop cards here to move them into this section",
}) => {
  const { showQuickAdd, showCardReorder, gridColumns } = useUiPreferences();
  const effectiveGridClassName = resolveGridClassName(gridColumns, gridClassName);
  const quickAddEnabled = Boolean(onQuickAdd) && showQuickAdd;
  const [storedOrder, setStoredOrder] = useState<string[]>(() =>
    loadCardOrder(orderKey),
  );

  useEffect(() => {
    setStoredOrder(loadCardOrder(orderKey));
    return subscribeCardOrder((changedKey) => {
      if (changedKey === orderKey) {
        setStoredOrder(loadCardOrder(orderKey));
      }
    });
  }, [orderKey]);

  const orderedItems = useMemo(
    () => mergeCardOrder(items, storedOrder),
    [items, storedOrder],
  );

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<{
    id: string;
    before: boolean;
  } | null>(null);
  const [crossGridHover, setCrossGridHover] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelectedIds(new Set());
  }, [orderKey]);

  useEffect(() => {
    if (!showCardReorder) {
      setSelectedIds(new Set());
      setDraggingId(null);
      setDropHint(null);
      setCrossGridHover(false);
      activeCrossGridDrag = null;
    }
  }, [showCardReorder]);

  const canAcceptCrossGrid = () =>
    Boolean(
      showCardReorder &&
        dragScope &&
        onCrossGridDrop &&
        activeCrossGridDrag &&
        activeCrossGridDrag.scope === dragScope &&
        activeCrossGridDrag.sourceOrderKey !== orderKey,
    );

  const clearDragState = () => {
    setDraggingId(null);
    setDropHint(null);
    setCrossGridHover(false);
    if (activeCrossGridDrag?.sourceOrderKey === orderKey) {
      activeCrossGridDrag = null;
    }
  };

  const toggleSelected = (id: string, rangeAnchor: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (rangeAnchor) {
        const ids = orderedItems.map((item) => item.id);
        const anchor = prev.size > 0
          ? ids.findIndex((cid) => prev.has(cid))
          : -1;
        const target = ids.indexOf(id);
        if (anchor !== -1 && target !== -1 && anchor !== target) {
          for (
            let i = Math.min(anchor, target);
            i <= Math.max(anchor, target);
            i++
          ) {
            next.add(ids[i]);
          }
          return next;
        }
      }
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDragStart = (id: string) => (e: React.DragEvent) => {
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
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const commitOrder = (ids: string[]) => {
    saveCardOrder(orderKey, ids);
    setStoredOrder(ids);
  };

  const shiftSelection = (offset: -1 | 1) => {
    const ids = orderedItems.map((item) => item.id);
    const next = shiftIdBlock(ids, [...selectedIds], offset);
    if (next) commitOrder(next);
  };

  const handleDragOver = (id: string) => (e: React.DragEvent) => {
    const isCross = !draggingId && canAcceptCrossGrid();
    if (!isCross && (!draggingId || draggingId === id)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    const rect = e.currentTarget.getBoundingClientRect();
    const before = e.clientX < rect.left + rect.width / 2;
    setDropHint((prev) =>
      prev && prev.id === id && prev.before === before ? prev : { id, before },
    );
    if (isCross) setCrossGridHover(true);
  };

  const handleDrop = (id: string) => (e: React.DragEvent) => {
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
        ? [...selectedIds]
        : [draggingId];
    const anchorCount = movingIds.filter(
      (cid) => ids.indexOf(cid) < insertAt,
    ).length;
    commitOrder(moveIdBlock(ids, movingIds, insertAt - anchorCount));
    clearDragState();
  };

  const handleGridDragOver = (e: React.DragEvent) => {
    if (!canAcceptCrossGrid()) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setCrossGridHover(true);
  };

  const handleGridDrop = (e: React.DragEvent) => {
    if (!canAcceptCrossGrid() || !activeCrossGridDrag || !onCrossGridDrop) return;
    e.preventDefault();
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
  };

  const selectionCount = selectedIds.size;

  return (
    <div>
      {showCardReorder && selectionCount > 0 && (
        <div
          role="toolbar"
          aria-label="Move selected entries"
          className="mb-3 flex flex-wrap items-center gap-2 rounded border border-[#FACC15] bg-[#060910]/95 px-3 py-2 text-xs text-[#FACC15]"
        >
          <span className="font-medium">
            {selectionCount} selected
          </span>
          <button
            type="button"
            aria-label="Move selected entries left"
            title="Move selection left"
            onClick={() => shiftSelection(-1)}
            className="flex h-7 w-7 items-center justify-center rounded border border-[#856414] text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Move selected entries right"
            title="Move selection right"
            onClick={() => shiftSelection(1)}
            className="flex h-7 w-7 items-center justify-center rounded border border-[#856414] text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds(new Set())}
            className="inline-flex items-center gap-1 rounded border border-[#856414] px-2 py-1 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            <span>Clear selection</span>
          </button>
          <span className="text-[#94A3B8]">
            {dragScope
              ? "Drag any selected card to reorder or move to another section"
              : "Drag any selected card to move them together"}
          </span>
        </div>
      )}

      <div
        data-testid={`reorder-grid-${orderKey}`}
        onDragOver={showCardReorder && dragScope ? handleGridDragOver : undefined}
        onDrop={showCardReorder && dragScope ? handleGridDrop : undefined}
        onDragLeave={
          showCardReorder && dragScope
            ? (e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setCrossGridHover(false);
                  setDropHint(null);
                }
              }
            : undefined
        }
        className={`${effectiveGridClassName} rounded-md transition-colors ${
          crossGridHover
            ? "ring-2 ring-dashed ring-[#FACC15] bg-[#1B2B5C]/20 p-1 -m-1"
            : ""
        }`}
      >
        {orderedItems.map((item, index) => {
          const isDropTarget =
            showCardReorder &&
            dropHint?.id === item.id &&
            (draggingId !== null || crossGridHover);
          const isSelected = showCardReorder && selectedIds.has(item.id);
          return (
            <div
              key={item.id}
              className={`group/card relative rounded-md ${
                isSelected ? 'outline outline-2 outline-[#FACC15]' : ''
              }`}
              onDragOver={showCardReorder ? handleDragOver(item.id) : undefined}
              onDrop={showCardReorder ? handleDrop(item.id) : undefined}
              onDragLeave={
                showCardReorder
                  ? (e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setDropHint(null);
                      }
                    }
                  : undefined
              }
            >
              {item.node}

              {showCardReorder && (
                <>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Select ${`card ${index + 1}`} for multi-move`}
                    title={isSelected ? 'Deselect (Shift-click for range)' : 'Select for multi-move (Shift-click for range)'}
                    onClick={(e) => toggleSelected(item.id, e.shiftKey)}
                    className={`absolute left-2 top-2 z-20 flex h-6 w-6 items-center justify-center rounded border transition-opacity ${
                      isSelected
                        ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15] opacity-100'
                        : 'border-[#856414] bg-[#060910]/90 text-transparent hover:text-[#CA8A04] opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {isDropTarget && (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-y-0 z-10 w-1 rounded bg-[#FACC15] shadow-[0_0_8px_#FACC15] ${
                        dropHint?.before ? "-left-2.5" : "-right-2.5"
                      }`}
                    />
                  )}

                  <button
                    type="button"
                    draggable
                    onDragStart={handleDragStart(item.id)}
                    onDragEnd={clearDragState}
                    aria-label={`Drag to reorder this card (position ${index + 1})`}
                    title={dragScope ? "Drag to reorder or move across sections" : "Drag to reorder"}
                    className="absolute right-2 top-2 z-20 flex h-6 w-6 cursor-grab items-center justify-center rounded border border-[#856414] bg-[#060910]/90 text-[#CA8A04] opacity-0 transition-opacity hover:border-[#FACC15] hover:text-[#FACC15] focus-visible:opacity-100 group-hover/card:opacity-100 active:cursor-grabbing"
                  >
                    <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}

              {quickAddEnabled && (
                <>
                  <div className="absolute inset-y-0 -left-3 z-20 flex w-6 items-center justify-start opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                    <button
                      type="button"
                      aria-label={`Insert a choice before this card (position ${index + 1})`}
                      title="Insert a choice here"
                      onClick={() => onQuickAdd?.(index)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                    >
                      <span aria-hidden="true" className="text-lg leading-none">
                        +
                      </span>
                    </button>
                  </div>
                  <div className="absolute inset-y-0 -right-3 z-20 flex w-6 items-center justify-end opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                    <button
                      type="button"
                      aria-label={`Insert a choice after this card (position ${index + 2})`}
                      title="Insert a choice here"
                      onClick={() => onQuickAdd?.(index + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                    >
                      <span aria-hidden="true" className="text-lg leading-none">
                        +
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}

        {orderedItems.length === 0 && (quickAddEnabled || (showCardReorder && dragScope && onCrossGridDrop)) && (
          <div className="col-span-full flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#856414]/70 py-6 text-center text-xs text-[#94A3B8]">
            {showCardReorder && dragScope && onCrossGridDrop && (
              <span>{emptyDropLabel}</span>
            )}
            {quickAddEnabled && (
              <button
                type="button"
                onClick={() => onQuickAdd?.(0)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-[#CA8A04] text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
                aria-label="Insert a choice"
                title="Insert a choice here"
              >
                <span aria-hidden="true" className="text-lg leading-none">
                  +
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

