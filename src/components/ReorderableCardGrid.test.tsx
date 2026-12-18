// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import React from 'react';
import { ReorderableCardGrid } from './ReorderableCardGrid';

const ITEMS = ['opt-a', 'opt-b', 'opt-c'].map((id) => ({
  id,
  node: <div>{id}</div>,
}));

function dragData() {
  return {
    dataTransfer: {
      setData: () => undefined,
      effectAllowed: '',
      dropEffect: '',
    },
  };
}

describe('ReorderableCardGrid', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('reorders a dropped card after its drop target and persists the order', () => {
    const { container, getByLabelText } = render(
      <ReorderableCardGrid orderKey="test-grid" items={ITEMS} />
    );

    fireEvent.dragStart(getByLabelText('Drag to reorder this card (position 1)'), dragData());

    const wrappers = Array.from(
      container.querySelectorAll('div[class*="group/card"]')
    );
    expect(wrappers.length).toBe(3);

    fireEvent.dragOver(wrappers[1], { ...dragData(), clientX: 100 });
    fireEvent.drop(wrappers[1], { ...dragData(), clientX: 100 });

    const saved = JSON.parse(
      localStorage.getItem('multiverse_codex_card_order_v1') ?? '{}'
    );
    expect(saved['test-grid']).toEqual(['opt-b', 'opt-a', 'opt-c']);

    const renderedOrder = Array.from(
      container.querySelectorAll('div[class*="group/card"] > div:first-child')
    ).map((el) => el.textContent);
    expect(renderedOrder).toEqual(['opt-b', 'opt-a', 'opt-c']);
  });

  it('re-renders with the saved order for new items and keeps unknown ids out', () => {
    localStorage.setItem(
      'multiverse_codex_card_order_v1',
      JSON.stringify({ 'test-grid': ['opt-c', 'opt-a', 'gone'] })
    );
    const { container } = render(<ReorderableCardGrid orderKey="test-grid" items={ITEMS} />);
    const renderedOrder = Array.from(
      container.querySelectorAll('div[class*="group/card"] > div:first-child')
    ).map((el) => el.textContent);
    expect(renderedOrder).toEqual(['opt-c', 'opt-a', 'opt-b']);
  });

  it('moves dragged cards across two grids sharing the same dragScope', () => {
    const onDropTarget = vi.fn();
    const { getAllByLabelText, getByTestId } = render(
      <div>
        <ReorderableCardGrid
          orderKey="compendium:group-a"
          dragScope="compendium"
          onCrossGridDrop={vi.fn()}
          items={[{ id: 'card-1', node: <div>Card 1</div> }]}
        />
        <ReorderableCardGrid
          orderKey="compendium:group-b"
          dragScope="compendium"
          onCrossGridDrop={onDropTarget}
          items={[{ id: 'card-2', node: <div>Card 2</div> }]}
        />
      </div>
    );

    fireEvent.dragStart(getAllByLabelText('Drag to reorder this card (position 1)')[0], dragData());
    const targetGrid = getByTestId('reorder-grid-compendium:group-b');
    fireEvent.dragOver(targetGrid, dragData());
    fireEvent.drop(targetGrid, dragData());

    expect(onDropTarget).toHaveBeenCalledWith({
      sourceOrderKey: 'compendium:group-a',
      movingIds: ['card-1'],
      targetOrderKey: 'compendium:group-b',
      insertAt: 1,
    });
  });

  it('allows dropping onto an empty grid with matching dragScope and rejects mismatched scopes', () => {
    const onEmptyDrop = vi.fn();
    const onOtherScopeDrop = vi.fn();
    const { getByLabelText, getByTestId } = render(
      <div>
        <ReorderableCardGrid
          orderKey="powers:cat-a"
          dragScope="powers"
          onCrossGridDrop={vi.fn()}
          items={[{ id: 'pwr-1', node: <div>Power 1</div> }]}
        />
        <ReorderableCardGrid
          orderKey="powers:cat-b"
          dragScope="powers"
          onCrossGridDrop={onEmptyDrop}
          items={[]}
          emptyDropLabel="Drop powers here"
        />
        <ReorderableCardGrid
          orderKey="compendium:group-z"
          dragScope="compendium"
          onCrossGridDrop={onOtherScopeDrop}
          items={[]}
        />
      </div>
    );

    fireEvent.dragStart(getByLabelText('Drag to reorder this card (position 1)'), dragData());

    const wrongScope = getByTestId('reorder-grid-compendium:group-z');
    fireEvent.dragOver(wrongScope, dragData());
    fireEvent.drop(wrongScope, dragData());
    expect(onOtherScopeDrop).not.toHaveBeenCalled();

    const emptyTarget = getByTestId('reorder-grid-powers:cat-b');
    fireEvent.dragOver(emptyTarget, dragData());
    fireEvent.drop(emptyTarget, dragData());
    expect(onEmptyDrop).toHaveBeenCalledWith({
      sourceOrderKey: 'powers:cat-a',
      movingIds: ['pwr-1'],
      targetOrderKey: 'powers:cat-b',
      insertAt: 0,
    });
  });
});

