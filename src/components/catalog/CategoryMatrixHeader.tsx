import React from 'react';
import { Plus } from 'lucide-react';
import type { EntryOverride } from '../../types/cyoa';
import { InlineEditField } from '../InlineEditField';

export interface CategoryMatrixItem {
  id: string;
  overrideKey: string;
  title: string;
  selectedCount: number;
  totalCount: number;
}

interface CategoryMatrixHeaderProps {
  allLabel: string;
  selectedCategoryId: string;
  items: CategoryMatrixItem[];
  editFieldLabel: string;
  editTestIdPrefix: string;
  onSelectCategory: (id: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  showQuickAdd?: boolean;
  quickAddLabel?: string;
  onQuickAdd?: () => void;
}

function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}

/**
 * Shared "ALL" button + 3-column inline-editable category selector matrix
 * used by PowersView and SettingView.
 */
export const CategoryMatrixHeader: React.FC<CategoryMatrixHeaderProps> = ({
  allLabel,
  selectedCategoryId,
  items,
  editFieldLabel,
  editTestIdPrefix,
  onSelectCategory,
  onUpdateOverride,
  showQuickAdd = false,
  quickAddLabel = 'Insert section here',
  onQuickAdd,
}) => (
  <div className="mt-5 space-y-2.5">
    <button
      type="button"
      onClick={() => onSelectCategory('ALL')}
      aria-pressed={selectedCategoryId === 'ALL'}
      className={`w-full rounded border px-4 py-2.5 text-center font-display text-lg font-semibold tracking-wide transition-colors ${
        selectedCategoryId === 'ALL'
          ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
          : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
      }`}
    >
      {allLabel}
    </button>

    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const isSelected = selectedCategoryId === item.id;
        return (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              if (isInteractiveChild(e.target)) return;
              onSelectCategory(item.id);
            }}
            onKeyDown={(e) => {
              if (isInteractiveChild(e.target)) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectCategory(item.id);
              }
            }}
            aria-pressed={isSelected}
            className={`flex cursor-pointer items-center justify-between gap-2 rounded border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
              isSelected
                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
            }`}
          >
            <span className="truncate">
              <InlineEditField
                testId={`${editTestIdPrefix}-${item.id}`}
                editScope="section"
                value={item.title}
                fieldLabel={editFieldLabel}
                mode="text"
                onCommit={(nextVal) => onUpdateOverride(item.overrideKey, { title: nextVal })}
              />
            </span>
            <span className="font-mono shrink-0 text-[11px] text-[#FDE047]">
              {item.selectedCount > 0 ? `${item.selectedCount}/${item.totalCount}` : `(${item.totalCount})`}
            </span>
          </div>
        );
      })}
    </div>

    {showQuickAdd && onQuickAdd && (
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onQuickAdd}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#856414] px-3 py-1 text-[11px] font-medium text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>{quickAddLabel}</span>
        </button>
      </div>
    )}
  </div>
);
