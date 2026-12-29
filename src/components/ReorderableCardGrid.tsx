import React from "react";
import { Check, ChevronLeft, ChevronRight, GripVertical, X } from "lucide-react";
import {
  useCardGridDragDrop,
  type CrossGridDropPayload,
} from "../hooks/useCardGridDragDrop";
import { useVirtualizedSlice } from "../hooks/useVirtualizedSlice";
import { resolveGridClassName, useLayoutPreferences } from "./UiPreferences";

export type { CrossGridDropPayload };

export interface ReorderableGridItem {
  id: string;
  node: React.ReactNode;
}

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
  /** Initial rendered card count before progressive windowing kicks in (default: 24). */
  virtualizeInitialSize?: number;
}

/**
 * Card grid with drag-and-drop and keyboard reordering (delegated to
 * `useCardGridDragDrop`), multi-select entry moving, ghost quick-add strips,
 * and progressive viewport windowing for large sections.
 */
export const ReorderableCardGrid: React.FC<ReorderableCardGridProps> = ({
  orderKey,
  items,
  onQuickAdd,
  gridClassName = "grid grid-cols-1 gap-4 md:grid-cols-2",
  dragScope,
  onCrossGridDrop,
  emptyDropLabel = "Drop cards here to move them into this section",
  virtualizeInitialSize = 24,
}) => {
  const { showQuickAdd, showCardReorder, gridColumns } = useLayoutPreferences();
  const effectiveGridClassName = resolveGridClassName(gridColumns, gridClassName);
  const quickAddEnabled = Boolean(onQuickAdd) && showQuickAdd;

  const drag = useCardGridDragDrop({
    orderKey,
    items,
    enabled: showCardReorder,
    dragScope,
    onCrossGridDrop,
  });

  // Disable windowing while actively dragging or multi-selecting so targets remain mounted.
  const disableWindowing = Boolean(drag.draggingId) || drag.selectionCount > 0;
  const windowState = useVirtualizedSlice({
    totalCount: drag.orderedItems.length,
    initialSize: virtualizeInitialSize,
    batchSize: virtualizeInitialSize,
    disabled: disableWindowing,
    resetKey: orderKey,
  });

  const visibleItems = drag.orderedItems.slice(0, windowState.visibleCount);

  return (
    <div className="@container">
      {showCardReorder && drag.selectionCount > 0 && (
        <div
          role="toolbar"
          aria-label="Move selected entries"
          className="mb-3 flex flex-wrap items-center gap-2 rounded border border-[#FACC15] bg-[#060910]/95 px-3 py-2 text-xs text-[#FACC15]"
        >
          <span className="font-medium">
            {drag.selectionCount} selected
          </span>
          <button
            type="button"
            aria-label="Move selected entries left"
            title="Move selection left"
            onClick={() => drag.shiftSelection(-1)}
            className="flex h-7 w-7 items-center justify-center rounded border border-[#856414] text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Move selected entries right"
            title="Move selection right"
            onClick={() => drag.shiftSelection(1)}
            className="flex h-7 w-7 items-center justify-center rounded border border-[#856414] text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={drag.clearSelection}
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
        onDragOver={showCardReorder && dragScope ? drag.handleGridDragOver : undefined}
        onDrop={showCardReorder && dragScope ? drag.handleGridDrop : undefined}
        onDragLeave={showCardReorder && dragScope ? drag.handleGridDragLeave : undefined}
        className={`${effectiveGridClassName} rounded-md transition-colors ${
          drag.crossGridHover
            ? "ring-2 ring-dashed ring-[#FACC15] bg-[#1B2B5C]/20 p-1 -m-1"
            : ""
        }`}
      >
        {visibleItems.map((item, index) => {
          const isDropTarget =
            showCardReorder &&
            drag.dropHint?.id === item.id &&
            (drag.draggingId !== null || drag.crossGridHover);
          const isSelected = showCardReorder && drag.selectedIds.has(item.id);
          return (
            <div
              key={item.id}
              className={`group/card relative rounded-md ${
                isSelected ? 'outline outline-2 outline-[#FACC15]' : ''
              }`}
              onDragOver={showCardReorder ? drag.handleDragOver(item.id) : undefined}
              onDrop={showCardReorder ? drag.handleDrop(item.id) : undefined}
              onDragLeave={showCardReorder ? drag.handleCardDragLeave : undefined}
            >
              {item.node}

              {showCardReorder && (
                <>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Select card ${index + 1} for multi-move`}
                    title={isSelected ? 'Deselect (Shift-click for range)' : 'Select for multi-move (Shift-click for range)'}
                    onClick={(e) => drag.toggleSelected(item.id, e.shiftKey)}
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
                        drag.dropHint?.before ? "-left-2.5" : "-right-2.5"
                      }`}
                    />
                  )}

                  <button
                    type="button"
                    draggable
                    onDragStart={drag.handleDragStart(item.id)}
                    onDragEnd={drag.clearDragState}
                    onKeyDown={drag.handleHandleKeyDown(item.id)}
                    aria-label={`Drag to reorder this card (position ${index + 1})`}
                    title={dragScope ? "Drag or use arrow keys to reorder / move across sections" : "Drag or use arrow keys to reorder"}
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

        {drag.orderedItems.length === 0 && (quickAddEnabled || (showCardReorder && dragScope && onCrossGridDrop)) && (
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

      {windowState.hasMore && (
        <div
          ref={windowState.sentinelRef}
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            onClick={windowState.showMore}
            className="rounded border border-[#856414] bg-black px-3.5 py-1.5 text-xs font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C]"
          >
            Show next {Math.min(virtualizeInitialSize, windowState.remainingCount)} ({windowState.remainingCount} more)
          </button>
          <button
            type="button"
            onClick={windowState.showAll}
            className="rounded border border-[#856414]/60 bg-black px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            Show all {drag.orderedItems.length}
          </button>
        </div>
      )}
    </div>
  );
};
