import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { CyoaGroup, EntryOverride } from '../../types/cyoa';
import { InlineEditField } from '../InlineEditField';

interface CompendiumGroupHeaderProps {
  group: CyoaGroup;
  groupOverrideKey: string;
  resolved: { eyebrow: string; title: string; subtitle: string };
  totalCount: number;
  isOpen: boolean;
  onToggleOpen: () => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
}

export const CompendiumGroupHeader: React.FC<CompendiumGroupHeaderProps> = ({
  group,
  groupOverrideKey,
  resolved,
  totalCount,
  isOpen,
  onToggleOpen,
  onUpdateOverride,
}) => (
  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#856414]/60 pb-3">
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
        <InlineEditField
          testId={`edit-group-eyebrow-${group.id}`}
          editScope="chapter"
          value={resolved.eyebrow}
          fieldLabel="Chapter Label"
          mode="text"
          allowEmpty
          onCommit={(nextVal) => onUpdateOverride(groupOverrideKey, { universe: nextVal })}
        />
      </p>
      <h2
        id={`heading-${group.id}`}
        className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
      >
        <span className="mr-1.5">{group.number}.</span>
        <InlineEditField
          testId={`edit-group-title-${group.id}`}
          editScope="chapter"
          value={resolved.title}
          fieldLabel="Chapter Title"
          mode="text"
          inputClassName="font-display text-xl font-semibold text-[#FACC15]"
          onCommit={(nextVal) => onUpdateOverride(groupOverrideKey, { title: nextVal })}
        />
      </h2>
      <div className="mt-1 text-sm text-[#CBD5E1]">
        <InlineEditField
          testId={`edit-group-subtitle-${group.id}`}
          editScope="chapter"
          value={resolved.subtitle}
          fieldLabel="Chapter Subtitle"
          mode="textarea"
          allowEmpty
          block
          onCommit={(nextVal) => onUpdateOverride(groupOverrideKey, { description: nextVal })}
        />
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-3 self-center">
      <span className="font-mono text-xs text-[#CA8A04]">
        {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
      </span>
      <button
        type="button"
        data-testid={`toggle-chapter-${group.id}`}
        aria-expanded={isOpen}
        aria-controls={`chapter-body-${group.id}`}
        aria-label={`${isOpen ? 'Collapse' : 'Expand'} chapter ${group.number}. ${resolved.title}`}
        onClick={onToggleOpen}
        className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-2.5 py-1 text-xs font-medium text-[#EAB308] transition-colors hover:border-[#FACC15] hover:bg-[#1B2B5C] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
      >
        {isOpen ? (
          <>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hide</span>
          </>
        ) : (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open</span>
          </>
        )}
      </button>
    </div>
  </div>
);
