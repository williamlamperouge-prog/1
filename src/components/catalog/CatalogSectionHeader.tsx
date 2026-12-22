import React from 'react';
import type { EntryOverride } from '../../types/cyoa';
import { InlineEditField } from '../InlineEditField';

interface CatalogSectionHeaderProps {
  headerKey: string;
  headingId?: string;
  eyebrowTestId: string;
  titleTestId: string;
  subtitleTestId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  actions?: React.ReactNode;
}

/**
 * Shared editable catalog panel header (eyebrow, display title, subtitle, and
 * right-aligned action/count controls) used by Powers, Setting, and Compendium views.
 */
export const CatalogSectionHeader: React.FC<CatalogSectionHeaderProps> = ({
  headerKey,
  headingId,
  eyebrowTestId,
  titleTestId,
  subtitleTestId,
  eyebrow,
  title,
  subtitle,
  onUpdateOverride,
  actions,
}) => (
  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#856414]/50 pb-4">
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
        <InlineEditField
          testId={eyebrowTestId}
          editScope="section"
          value={eyebrow}
          fieldLabel="Section Eyebrow"
          mode="text"
          allowEmpty
          onCommit={(nextVal) => onUpdateOverride(headerKey, { universe: nextVal })}
        />
      </p>
      <h2
        id={headingId}
        className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
      >
        <InlineEditField
          testId={titleTestId}
          editScope="section"
          value={title}
          fieldLabel="Section Title"
          mode="text"
          inputClassName="font-display text-xl font-semibold text-[#FACC15]"
          onCommit={(nextVal) => onUpdateOverride(headerKey, { title: nextVal })}
        />
      </h2>
      <div className="mt-1 text-sm text-[#CBD5E1]">
        <InlineEditField
          testId={subtitleTestId}
          editScope="section"
          value={subtitle}
          fieldLabel="Section Subtitle"
          mode="textarea"
          allowEmpty
          block
          onCommit={(nextVal) => onUpdateOverride(headerKey, { description: nextVal })}
        />
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
  </div>
);
