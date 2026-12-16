// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { CustomSectionEntryCard } from './CustomSectionEntryCard';
import { OptionCard } from './OptionCard';
import type { SectionEntryOption } from '../types/cyoa';

const ENTRY: SectionEntryOption = {
  id: 'custom-sec-1',
  section: 'items',
  title: 'Created Entry',
  universe: 'Universal',
  categoryLabel: 'Custom',
  cpDelta: 0,
  description: '',
  isCustom: true,
};

describe('empty description on created entries is editable', () => {
  it('CustomSectionEntryCard: double-click the placeholder opens the editor and saves', () => {
    const onUpdate = vi.fn();
    render(
      <CustomSectionEntryCard
        entry={ENTRY}
        isSelected={false}
        missingRequirements={[]}
        onToggle={() => undefined}
        onDelete={() => undefined}
        onUpdate={onUpdate}
      />
    );

    const placeholder = screen.getByText('Double-click to add a description');
    fireEvent.doubleClick(placeholder);

    const editor = screen.getByLabelText('Edit Description');
    fireEvent.change(editor, { target: { value: 'Added later' } });
    fireEvent.click(screen.getByLabelText('Save Description'));

    expect(onUpdate).toHaveBeenCalledTimes(1);
    const updated = onUpdate.mock.calls[0][0];
    expect(updated.id).toBe('custom-sec-1');
    expect(updated.description).toBe('Added later');
  });

  it('CustomSectionEntryCard without onUpdate stays read-only', () => {
    render(
      <CustomSectionEntryCard
        entry={ENTRY}
        isSelected={false}
        missingRequirements={[]}
        onToggle={() => undefined}
        onDelete={() => undefined}
      />
    );
    expect(screen.queryByText('Double-click to add a description')).toBeNull();
    expect(screen.queryByLabelText('Edit Description')).toBeNull();
  });

  it('OptionCard shows an editable placeholder for an empty description', () => {
    render(
      <OptionCard
        option={{
          id: 'opt-a',
          title: 'Option A',
          universe: 'Universal',
          tags: [],
          cpDelta: -5,
          description: '',
        }}
        isSelected={false}
        rank={1}
        customValue=""
        requirementsMet={true}
        missingRequirements={[]}
        onToggle={() => undefined}
        onChangeRank={() => undefined}
        onChangeCustomInput={() => undefined}
        onUpdateOverride={() => undefined}
      />
    );

    expect(screen.getByText('Double-click to add a description')).toBeTruthy();
    fireEvent.doubleClick(screen.getByText('Double-click to add a description'));
    expect(screen.getByLabelText('Edit Description')).toBeTruthy();
  });
});
