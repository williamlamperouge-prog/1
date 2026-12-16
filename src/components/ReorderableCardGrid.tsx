import React, { useEffect, useMemo, useState } from "react";
import { GripVertical } from "lucide-react";
import {
  loadCardOrder,
  mergeCardOrder,
  saveCardOrder,
} from "../utils/cardOrder";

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
}

/**
 * Card grid with drag-and-drop reordering (works across rows) and ghost
 * quick-add strips between neighbouring cards. The visual order persists to
 * localStorage keyed by `orderKey`.
 */
export const ReorderableCardGrid: React.FC<ReorderableCardGridProps> = ({
  orderKey,
  items,
  onQuickAdd,
}) => {
  const [storedOrder, setStoredOrder] = useState<string[]>(() =>
    loadCardOrder(orderKey),
  );

  useEffect(() => {
    setStoredOrder(loadCardOrder(orderKey));
  }, [orderKey]);

  const orderedItems = useMemo(
    () => mergeCardOrder(items, storedOrder),
    [items, storedOrder],
  );

  const [armedId, setArmedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<{
    id: string;
    before: boolean;
  } | null>(null);

  const clearDragState = () => {
    setArmedId(null);
    setDraggingId(null);
    setDropHint(null);
  };

  const handleDragStart = (id: string) => (e: React.DragEvent) => {
    setDraggingId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragOver = (id: string) => (e: React.DragEvent) => {
    if (!draggingId || draggingId === id) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const rect = e.currentTarget.getBoundingClientRect();
    const before = e.clientX < rect.left + rect.width / 2;
    setDropHint((prev) =>
      prev && prev.id === id && prev.before === before ? prev : { id, before },
    );
  };

  const handleDrop = (id: string) => (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggingId || draggingId === id) {
      clearDragState();
      return;
    }
    const ids = orderedItems.map((item) => item.id);
    const fromIndex = ids.indexOf(draggingId);
    const targetIndex = ids.indexOf(id);
    if (fromIndex === -1 || targetIndex === -1) {
      clearDragState();
      return;
    }
    const insertAt =
      dropHint?.id === id && !dropHint.before ? targetIndex + 1 : targetIndex;
    ids.splice(fromIndex, 1);
    ids.splice(fromIndex < insertAt ? insertAt - 1 : insertAt, 0, draggingId);
    saveCardOrder(orderKey, ids);
    setStoredOrder(ids);
    clearDragState();
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {orderedItems.map((item, index) => {
        const isDropTarget = dropHint?.id === item.id && draggingId !== null;
        return (
          <div
            key={item.id}
            className="group/card relative"
            draggable={armedId === item.id}
            onDragStart={handleDragStart(item.id)}
            onDragOver={handleDragOver(item.id)}
            onDrop={handleDrop(item.id)}
            onDragEnd={clearDragState}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setDropHint(null);
              }
            }}
            onMouseUp={() => setArmedId(null)}
          >
            {item.node}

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
              aria-label={`Drag to reorder this card (position ${index + 1})`}
              title="Drag to reorder"
              onMouseDown={(e) => {
                e.preventDefault();
                setArmedId(item.id);
              }}
              className="absolute right-2 top-2 z-20 flex h-6 w-6 cursor-grab items-center justify-center rounded border border-[#856414] bg-[#060910]/90 text-[#CA8A04] opacity-0 transition-opacity hover:border-[#FACC15] hover:text-[#FACC15] focus-visible:opacity-100 group-hover/card:opacity-100 active:cursor-grabbing"
            >
              <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {onQuickAdd && (
              <>
                <div className="absolute inset-y-0 -left-3 z-20 flex w-6 items-center justify-start opacity-0 transition-opacity hover:opacity-100">
                  <button
                    type="button"
                    aria-label={`Insert a choice before this card (position ${index + 1})`}
                    title="Insert a choice here"
                    onClick={() => onQuickAdd(index)}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                  >
                    <span aria-hidden="true" className="text-lg leading-none">
                      +
                    </span>
                  </button>
                </div>
                <div className="absolute inset-y-0 -right-3 z-20 flex w-6 items-center justify-end opacity-0 transition-opacity hover:opacity-100">
                  <button
                    type="button"
                    aria-label={`Insert a choice after this card (position ${index + 2})`}
                    title="Insert a choice here"
                    onClick={() => onQuickAdd(index + 1)}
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

      {onQuickAdd && orderedItems.length === 0 && (
        <div className="flex justify-center py-4">
          <button
            type="button"
            onClick={() => onQuickAdd(0)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-[#CA8A04] text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
            aria-label="Insert a choice"
            title="Insert a choice here"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
