import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  resetActiveCrossGridDrag,
  useCardGridDragDrop,
} from './useCardGridDragDrop';

function makeDragEvent(clientX = 0) {
  return {
    clientX,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    currentTarget: {
      getBoundingClientRect: () => ({ left: 0, width: 100 }),
      contains: () => false,
    },
    relatedTarget: null,
    dataTransfer: {
      effectAllowed: '',
      dropEffect: '',
      setData: vi.fn(),
    },
  } as unknown as React.DragEvent;
}

const ITEMS = [
  { id: 'a' },
  { id: 'b' },
  { id: 'c' },
  { id: 'd' },
];

describe('useCardGridDragDrop', () => {
  beforeEach(() => {
    localStorage.clear();
    resetActiveCrossGridDrag();
  });

  it('reorders cards via keyboard ArrowLeft/ArrowRight', () => {
    const { result } = renderHook(() =>
      useCardGridDragDrop({ orderKey: 'test-kbd', items: ITEMS, enabled: true })
    );

    act(() => {
      result.current.handleHandleKeyDown('b')({
        key: 'ArrowRight',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent);
    });
    expect(result.current.orderedItems.map((i) => i.id)).toEqual(['a', 'c', 'b', 'd']);

    act(() => {
      result.current.handleHandleKeyDown('b')({
        key: 'ArrowLeft',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent);
    });
    expect(result.current.orderedItems.map((i) => i.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('supports Shift-range multi-select and block shifting', () => {
    const { result } = renderHook(() =>
      useCardGridDragDrop({ orderKey: 'test-multi', items: ITEMS, enabled: true })
    );

    act(() => {
      result.current.toggleSelected('a', false);
    });
    act(() => {
      result.current.toggleSelected('c', true);
    });
    expect([...result.current.selectedIds]).toEqual(['a', 'b', 'c']);

    act(() => {
      result.current.shiftSelection(1);
    });
    expect(result.current.orderedItems.map((i) => i.id)).toEqual(['d', 'a', 'b', 'c']);
  });

  it('transfers cards across grids sharing a dragScope and clears state on unmount', () => {
    const onDrop = vi.fn();
    const source = renderHook(() =>
      useCardGridDragDrop({
        orderKey: 'grid-src',
        items: ITEMS,
        enabled: true,
        dragScope: 'shared',
      })
    );
    const target = renderHook(() =>
      useCardGridDragDrop({
        orderKey: 'grid-dst',
        items: [{ id: 'x' }, { id: 'y' }],
        enabled: true,
        dragScope: 'shared',
        onCrossGridDrop: onDrop,
      })
    );

    act(() => {
      source.result.current.handleDragStart('b')(makeDragEvent());
    });
    act(() => {
      target.result.current.handleGridDragOver(makeDragEvent());
    });
    act(() => {
      target.result.current.handleGridDrop(makeDragEvent());
    });

    expect(onDrop).toHaveBeenCalledWith({
      sourceOrderKey: 'grid-src',
      movingIds: ['b'],
      targetOrderKey: 'grid-dst',
      insertAt: 2,
    });

    // Unmounting mid-drag must clear active drag so other grids cannot receive stale drops
    act(() => {
      source.result.current.handleDragStart('a')(makeDragEvent());
    });
    source.unmount();
    onDrop.mockClear();
    act(() => {
      target.result.current.handleGridDrop(makeDragEvent());
    });
    expect(onDrop).not.toHaveBeenCalled();
  });
});
