import React from 'react';
import { Plus } from 'lucide-react';
import type { EntryOverride } from '../../types/cyoa';
import { InlineEditField } from '../InlineEditField';
import { isInteractiveChild, type UnifiedCategoryMeta } from './powerTypes';

interface OopSectionsMatrixProps {
  oopHeaderKey: string;
  oopHeader: { eyebrow: string; title: string; subtitle: string };
  sections: UnifiedCategoryMeta[];
  selectedOopSection: string;
  showQuickAdd: boolean;
  getSectionMeta: (sec: UnifiedCategoryMeta) => {
    key: string;
    resolved: { eyebrow: string; title: string; subtitle: string };
  };
  getSectionCount: (sectionId: string) => number;
  onSelectSection: (sectionId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onQuickAddSection: (insertIndex: number) => void;
}

export const OopSectionsMatrix: React.FC<OopSectionsMatrixProps> = ({
  oopHeaderKey,
  oopHeader,
  sections,
  selectedOopSection,
  showQuickAdd,
  getSectionMeta,
  getSectionCount,
  onSelectSection,
  onUpdateOverride,
  onQuickAddSection,
}) => (
  <div
    data-testid="oop-sections-panel"
    className="space-y-3 rounded-md border border-[#CA8A04]/80 bg-black p-4"
  >
    <h4 className="font-display text-center text-2xl font-semibold text-[#EAB308]">
      <InlineEditField
        testId="edit-oop-sections-heading"
        editScope="section"
        value={oopHeader.title}
        fieldLabel="Objects of Power Sections Heading"
        mode="text"
        inputClassName="font-display text-center text-lg font-semibold text-[#FACC15]"
        onCommit={(nextVal) => onUpdateOverride(oopHeaderKey, { title: nextVal })}
      />
    </h4>

    <div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        if (isInteractiveChild(e.target)) return;
        onSelectSection('ALL');
      }}
      onKeyDown={(e) => {
        if (isInteractiveChild(e.target)) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectSection('ALL');
        }
      }}
      aria-pressed={selectedOopSection === 'ALL'}
      data-testid="oop-open-all"
      className={`w-full cursor-pointer rounded-md border px-4 py-2.5 text-center font-display text-xl font-semibold tracking-wide transition-colors ${
        selectedOopSection === 'ALL'
          ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
          : 'border-[#CA8A04] bg-[#0B0F14] text-[#EAB308] hover:border-[#FACC15] hover:bg-[#111827]'
      }`}
    >
      <InlineEditField
        testId="edit-oop-open-all"
        editScope="section"
        value={oopHeader.eyebrow}
        fieldLabel="Open All Button Label"
        mode="text"
        inputClassName="font-display text-center text-base font-semibold text-[#FACC15]"
        onCommit={(nextVal) => onUpdateOverride(oopHeaderKey, { universe: nextVal })}
      />
    </div>

    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {sections.map((sec, idx) => {
        const { key: secKey, resolved: secResolved } = getSectionMeta(sec);
        const isSelected = selectedOopSection === sec.id;
        const secCount = getSectionCount(sec.id);

        return (
          <div key={sec.id} className="group/oop relative flex">
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => {
                if (isInteractiveChild(e.target)) return;
                onSelectSection(sec.id);
              }}
              onKeyDown={(e) => {
                if (isInteractiveChild(e.target)) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSection(sec.id);
                }
              }}
              aria-pressed={isSelected}
              data-testid={`oop-section-btn-${sec.id}`}
              className={`flex min-h-[60px] w-full cursor-pointer flex-col items-center justify-center rounded-md border px-3 py-2.5 text-center transition-colors ${
                isSelected
                  ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                  : 'border-[#CA8A04] bg-[#111317] text-[#EAB308] hover:border-[#FACC15] hover:bg-[#1A1F28]'
              }`}
            >
              <span className="font-display text-lg font-medium leading-snug">
                <InlineEditField
                  testId={`edit-oop-btn-${sec.id}`}
                  editScope="section"
                  value={secResolved.title}
                  fieldLabel="Objects of Power Section Title"
                  mode="text"
                  inputClassName="font-display text-center text-sm font-semibold text-[#FACC15]"
                  onCommit={(nextVal) => onUpdateOverride(secKey, { title: nextVal })}
                />
              </span>
              {secCount > 0 && (
                <span className="font-mono mt-0.5 text-[10px] text-[#CA8A04]">({secCount})</span>
              )}
            </div>

            {showQuickAdd && (
              <div className="absolute inset-y-0 -right-2.5 z-20 flex w-5 items-center justify-end opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                <button
                  type="button"
                  aria-label={`Insert an Objects of Power section after ${secResolved.title}`}
                  title="Insert section here"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAddSection(idx + 1);
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>

    {showQuickAdd && (
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => onQuickAddSection(sections.length)}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#856414] px-3 py-1 text-[11px] font-medium text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>Insert section here</span>
        </button>
      </div>
    )}
  </div>
);
