import React from 'react';
import { CYOA_TAG_VALUES } from '../data/constants';
import {
  formatCpDelta,
  parseCpInput,
  parsePrerequisitesInput,
} from '../utils/cyoaEngine';
import { CardDescription } from './CardDescription';
import { InlineEditField } from './InlineEditField';
import { useCardDisplayPreferences } from './UiPreferences';

const PRIMARY_TAG_OPTIONS = [...CYOA_TAG_VALUES];

interface CardUniverseFieldProps {
  testId: string;
  value: string;
  editable: boolean;
  placeholder?: string;
  onCommit: (nextValue: string) => void;
}

export const CardUniverseField: React.FC<CardUniverseFieldProps> = ({
  testId,
  value,
  editable,
  placeholder = 'e.g., Universal, Worm',
  onCommit,
}) => {
  if (!editable) return <span>{value}</span>;
  return (
    <InlineEditField
      testId={testId}
      value={value}
      fieldLabel="Universe / Setting"
      mode="text"
      placeholder={placeholder}
      onCommit={onCommit}
    />
  );
};

interface CardTagFieldProps {
  testId: string;
  value: string;
  editable: boolean;
  onCommit: (nextValue: string) => void;
}

export const CardTagField: React.FC<CardTagFieldProps> = ({
  testId,
  value,
  editable,
  onCommit,
}) => {
  if (!editable) return <span>{value}</span>;
  return (
    <InlineEditField
      testId={testId}
      value={value}
      fieldLabel="Primary Tag"
      mode="tag-select"
      selectOptions={PRIMARY_TAG_OPTIONS}
      onCommit={onCommit}
    />
  );
};

interface CardCpFieldProps {
  testId: string;
  cpDelta: number;
  displayLabel: string;
  editable: boolean;
  onCommit: (nextCp: number) => void;
}

export const CardCpField: React.FC<CardCpFieldProps> = ({
  testId,
  cpDelta,
  displayLabel,
  editable,
  onCommit,
}) => {
  if (!editable) return <>{displayLabel}</>;
  return (
    <InlineEditField
      testId={testId}
      value={String(cpDelta)}
      fieldLabel="Choice Points"
      mode="text"
      placeholder="-10 cost or 10 gain"
      inputClassName="w-24 font-mono text-xs text-[#FACC15]"
      renderDisplay={() => <>{displayLabel || formatCpDelta(cpDelta)}</>}
      onCommit={(nextVal) => {
        const parsed = parseCpInput(nextVal);
        if (parsed !== null) {
          onCommit(parsed);
        }
      }}
    />
  );
};

interface CardTitleFieldProps {
  testId: string;
  value: string;
  editable: boolean;
  onCommit: (nextValue: string) => void;
}

export const CardTitleField: React.FC<CardTitleFieldProps> = ({
  testId,
  value,
  editable,
  onCommit,
}) => {
  if (!editable) return <>{value}</>;
  return (
    <InlineEditField
      testId={testId}
      value={value}
      fieldLabel="Title"
      mode="text"
      displayClassName="block"
      inputClassName="font-display text-lg font-semibold text-[#FACC15]"
      onCommit={onCommit}
    />
  );
};

interface CardPrerequisitesFieldProps {
  testId: string;
  requires?: string[];
  editable: boolean;
  locked: boolean;
  failureReason: string;
  /** When true, show "(Unlocked)" when requirements are met (OptionCard style). */
  showUnlockedBadge?: boolean;
  /** When true, always render "Prerequisites: None" even in read-only mode. */
  showWhenEmptyReadOnly?: boolean;
  onCommit: (nextRequires: string[]) => void;
}

export const CardPrerequisitesField: React.FC<CardPrerequisitesFieldProps> = ({
  testId,
  requires,
  editable,
  locked,
  failureReason,
  showUnlockedBadge = false,
  showWhenEmptyReadOnly = false,
  onCommit,
}) => {
  const { showPrerequisites, showUnlockedBadge: showUnlockedPref } = useCardDisplayPreferences();
  const requiresValue = (requires ?? []).join(', ');

  if (!editable && !showPrerequisites) {
    return null;
  }

  const renderLabel = () => {
    if (!requiresValue) return 'Prerequisites: None';
    if (locked && failureReason) {
      return `Requires: ${requiresValue} (Locked — ${failureReason})`;
    }
    return `Requires: ${requiresValue}${showUnlockedBadge && showUnlockedPref ? ' (Unlocked)' : ''}`;
  };

  if (editable) {
    return (
      <InlineEditField
        testId={testId}
        value={requiresValue}
        fieldLabel="Prerequisites"
        mode="text"
        allowEmpty
        placeholder="Comma-separated (empty = none)"
        displayClassName={requiresValue ? 'font-medium text-[#FB923C]' : 'text-[#94A3B8]'}
        renderDisplay={() => renderLabel()}
        onCommit={(nextVal) => onCommit(parsePrerequisitesInput(nextVal))}
      />
    );
  }

  if (!requiresValue && !showWhenEmptyReadOnly) {
    return null;
  }

  return (
    <p className={requiresValue ? 'font-medium text-[#FB923C]' : 'text-[#94A3B8]'}>
      {renderLabel()}
    </p>
  );
};

interface CardDescriptionFieldProps {
  testId: string;
  value: string;
  editable: boolean;
  canEditCard: boolean;
  onCommit: (nextValue: string) => void;
}

export const CardDescriptionField: React.FC<CardDescriptionFieldProps> = ({
  testId,
  value,
  editable,
  canEditCard,
  onCommit,
}) => {
  if (!editable) {
    return <CardDescription text={value} />;
  }
  return (
    <InlineEditField
      testId={testId}
      value={value}
      fieldLabel="Description"
      mode="textarea"
      block
      renderDisplay={() =>
        value ? (
          <CardDescription text={value} />
        ) : canEditCard ? (
          <p className="italic text-[#64748B]">Double-click to add a description</p>
        ) : null
      }
      onCommit={onCommit}
    />
  );
};
