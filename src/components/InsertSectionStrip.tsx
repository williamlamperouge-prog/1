import React from 'react';
import { Plus } from 'lucide-react';
import { useUiPreferences } from './UiPreferences';

interface InsertSectionStripProps {
  /** Accessible label describing where the section will be inserted. */
  ariaLabel: string;
  /** Visible hover/focus label, e.g. "Insert section here". */
  label?: string;
  /** Always show softly (useful for empty states or the end of a matrix). */
  alwaysVisible?: boolean;
  onInsert: () => void;
}

/**
 * Ghost horizontal insertion divider between sections/chapters, mirroring the
 * "Insert a choice here" ghost + buttons in ReorderableCardGrid. Honors the
 * `showQuickAdd` UI preference from the Settings menu.
 */
export const InsertSectionStrip: React.FC<InsertSectionStripProps> = ({
  ariaLabel,
  label = 'Insert section here',
  alwaysVisible = false,
  onInsert,
}) => {
  const { showQuickAdd } = useUiPreferences();
  if (!showQuickAdd) return null;

  return (
    <div
      className={`group/insert relative flex h-5 items-center justify-center transition-opacity ${
        alwaysVisible
          ? 'opacity-70 hover:opacity-100 focus-within:opacity-100'
          : 'opacity-0 hover:opacity-100 focus-within:opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="w-full border-t border-dashed border-[#CA8A04]/70 group-hover/insert:border-[#FACC15]"
      />
      <button
        type="button"
        onClick={onInsert}
        aria-label={ariaLabel}
        title={label}
        className="absolute inline-flex items-center gap-1 rounded-full border border-[#FACC15] bg-[#060910] px-2.5 py-0.5 text-[11px] font-medium text-[#FACC15] shadow-lg transition-colors hover:bg-[#1B2B5C] whitespace-nowrap"
      >
        <Plus className="h-3 w-3" aria-hidden="true" />
        <span>{label}</span>
      </button>
    </div>
  );
};
