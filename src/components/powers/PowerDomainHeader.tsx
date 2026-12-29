import React from 'react';
import type { EntryOverride } from '../../types/cyoa';
import { InlineEditField } from '../InlineEditField';

interface PowerDomainHeaderProps {
  id: string;
  titleTestId: string;
  descTestId: string;
  overrideKey: string;
  title: string;
  subtitle: string;
  countLabel: string;
  headingLevel?: 'h3' | 'h4';
  fieldLabelPrefix: string;
  isCustom?: boolean;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onRemoveSection?: () => void;
}

export const PowerDomainHeader: React.FC<PowerDomainHeaderProps> = ({
  titleTestId,
  descTestId,
  overrideKey,
  title,
  subtitle,
  countLabel,
  headingLevel = 'h3',
  fieldLabelPrefix,
  isCustom = false,
  onUpdateOverride,
  onRemoveSection,
}) => {
  const isSub = headingLevel === 'h4';
  const headingClass = isSub
    ? 'font-display text-xl font-semibold text-[#FACC15]'
    : 'font-display text-2xl font-semibold text-[#FACC15]';
  const inputClass = isSub
    ? 'font-display text-lg font-semibold text-[#FACC15]'
    : 'font-display text-xl font-semibold text-[#FACC15]';
  const descClass = isSub ? 'mt-0.5 text-xs text-[#CBD5E1]' : 'mt-0.5 text-sm text-[#CBD5E1]';
  const containerClass = isSub
    ? 'flex flex-wrap items-baseline justify-between gap-2 border-b border-[#856414]/40 pb-2'
    : 'flex flex-wrap items-baseline justify-between gap-2 border-b border-[#856414]/60 pb-2.5';

  const headingContent = (
    <InlineEditField
      testId={titleTestId}
      editScope="section"
      value={title}
      fieldLabel={`${fieldLabelPrefix} Title`}
      mode="text"
      inputClassName={inputClass}
      onCommit={(nextVal) => onUpdateOverride(overrideKey, { title: nextVal })}
    />
  );

  return (
    <div className={containerClass}>
      <div className="min-w-0 flex-1">
        {isSub ? (
          <h4 className={headingClass}>{headingContent}</h4>
        ) : (
          <h3 className={headingClass}>{headingContent}</h3>
        )}
        <div className={descClass}>
          <InlineEditField
            testId={descTestId}
            editScope="section"
            value={subtitle}
            fieldLabel={`${fieldLabelPrefix} Description`}
            mode="textarea"
            allowEmpty
            block
            onCommit={(nextVal) => onUpdateOverride(overrideKey, { description: nextVal })}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-[#CA8A04]">{countLabel}</span>
        {isCustom && onRemoveSection && (
          <button
            type="button"
            onClick={onRemoveSection}
            className="rounded border border-[#856414] px-2 py-0.5 text-[10px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            Remove Section
          </button>
        )}
      </div>
    </div>
  );
};
