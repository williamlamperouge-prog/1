import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CYOA_GROUPS, PERSISTED_EDITS } from '../data/cyoaGroups';
import { combineGroups } from '../utils/engine/lookups';
import { CustomForgeView } from './CustomForgeView';

describe('CustomForgeView group deduplication', () => {
  it('renders standalone custom groups only once when baseGroups already contains merged groups', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const mergedGroups = combineGroups(CYOA_GROUPS, PERSISTED_EDITS.customGroups);
      const standaloneCustomGroups = PERSISTED_EDITS.customGroups.filter((g) => {
        if (!g.id.endsWith('-custom')) return true;
        const baseId = g.id.slice(0, -'-custom'.length);
        return !CYOA_GROUPS.some((base) => base.id === baseId);
      });

      const { container } = render(
        <CustomForgeView
          baseGroups={mergedGroups}
          customGroups={standaloneCustomGroups}
          customSectionEntries={[]}
          onAddCustomOption={vi.fn()}
          onAddCustomGroup={vi.fn()}
          onRemoveCustomGroup={vi.fn()}
          onUpdateCustomOption={vi.fn()}
          onDeleteCustomOption={vi.fn()}
          onCreateCustomSectionEntry={vi.fn()}
          onUpdateCustomSectionEntry={vi.fn()}
          onDeleteCustomSectionEntry={vi.fn()}
        />
      );

      const optionValues = Array.from(
        container.querySelectorAll('#forge-group option')
      ).map((el) => (el as HTMLOptionElement).value);
      expect(optionValues.length).toBe(new Set(optionValues).size);
      expect(optionValues.length).toBe(CYOA_GROUPS.length + standaloneCustomGroups.length);

      const duplicateKeyErrors = consoleErrorSpy.mock.calls.filter((args) =>
        args.some(
          (arg) =>
            typeof arg === 'string' &&
            arg.includes('Encountered two children with the same key')
        )
      );
      expect(duplicateKeyErrors).toEqual([]);
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
