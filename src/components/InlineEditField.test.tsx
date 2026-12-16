// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { InlineEditField } from './InlineEditField';

describe('InlineEditField with an empty value', () => {
  it('renders a visible hint instead of an empty display', () => {
    render(
      <InlineEditField
        testId="edit-description-x"
        value=""
        fieldLabel="Description"
        mode="textarea"
        block
        onCommit={vi.fn()}
      />
    );

    expect(screen.getByText('Double-click to add description')).toBeTruthy();
  });

  it('opens the editor on double-click and commits typed text', () => {
    const onCommit = vi.fn();
    render(
      <InlineEditField
        testId="edit-description-x"
        value=""
        fieldLabel="Description"
        mode="textarea"
        block
        onCommit={onCommit}
      />
    );

    fireEvent.doubleClick(screen.getByTestId('edit-description-x'));
    const input = screen.getByTestId('edit-description-x-input') as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: 'New description' } });
    fireEvent.click(screen.getByLabelText('Save Description'));

    expect(onCommit).toHaveBeenCalledWith('New description');
  });
});
