import React from 'react';
import { Check, Lock, RotateCcw, Trash2 } from 'lucide-react';
import type { SectionEntryOption } from '../types/cyoa';
import { formatCpDelta, parsePrerequisitesInput } from '../utils/cyoaEngine';
import {
  CardCpField,
  CardDescriptionField,
  CardPrerequisitesField,
  CardTagField,
  CardTitleField,
  CardUniverseField,
} from './EditableCardFields';
import { InlineEditField } from './InlineEditField';
import { CardImageSlot } from './CardImageSlot';
import { useCardUiPreferences } from './UiPreferences';
import { formatRequirementFailure } from '../utils/prereqLogic';

interface CustomSectionEntryCardProps {
  entry: SectionEntryOption;
  isSelected: boolean;
  missingRequirements: string[] | null;
  forbiddenRequirements?: string[];
  requirementSummary?: string;
  customValue?: string;
  hasOverride?: boolean;
  onToggle: (entryId: string) => void;
  onDelete: (entryId: string) => void;
  onChangeCustomInput?: (entryId: string, value: string) => void;
  onClearOverride?: (entryId: string) => void;
  /** When set, the card's fields become double-click editable (custom entries only). */
  onUpdate?: (entry: SectionEntryOption) => void;
}

export const CustomSectionEntryCard: React.FC<CustomSectionEntryCardProps> = React.memo(({
  entry,
  isSelected,
  missingRequirements,
  forbiddenRequirements = [],
  requirementSummary,
  customValue = '',
  hasOverride = false,
  onToggle,
  onDelete,
  onChangeCustomInput,
  onClearOverride,
  onUpdate,
}) => {
  const { showEditor, showPrerequisites, lockCardEditing } = useCardUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const locked =
    (missingRequirements !== null && missingRequirements.length > 0) ||
    forbiddenRequirements.length > 0;
  const failureReason = locked
    ? formatRequirementFailure({
        missing: missingRequirements ?? [],
        forbidden: forbiddenRequirements,
        summary: requirementSummary,
      })
    : '';
  const isDifficulty = entry.section === 'difficulty';
  const cpLabel = isDifficulty
    ? `${entry.cpDelta} Start CP`
    : formatCpDelta(entry.cpDelta);
  const editable = Boolean(onUpdate) && canEditCard;
  const grantsValue = (entry.grantsTags ?? []).join(', ');

  const update = (patch: Partial<SectionEntryOption>) => {
    onUpdate?.({ ...entry, ...patch });
  };

  return (
    <article
      data-testid={`custom-entry-card-${entry.id}`}
      className={`codex-card-cv flex flex-col justify-between rounded-md border p-5 transition-colors ${
        isSelected
          ? 'border-[#FACC15] bg-[#1B2B5C]'
          : locked
          ? 'border-[#3F3518] bg-[#040507] opacity-75'
          : 'border-[#856414] bg-black hover:border-[#FACC15]'
      }`}
    >
      <div>
        <CardImageSlot
          entryId={entry.id}
          title={entry.title}
          isSelected={isSelected}
          isLocked={locked}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
          <div className="flex flex-wrap items-center gap-1.5">
            <CardUniverseField
              testId={`edit-custom-universe-${entry.id}`}
              value={entry.universe ?? 'Universal'}
              editable={editable}
              placeholder="e.g., Universal"
              onCommit={(nextVal) => update({ universe: nextVal })}
            />
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true">·</span>
              <CardTagField
                testId={`edit-custom-tag-${entry.id}`}
                value={entry.categoryLabel}
                editable={editable}
                onCommit={(nextVal) => update({ categoryLabel: nextVal })}
              />
            </span>
            {entry.category && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span aria-hidden="true">·</span>
                <span className="text-[#94A3B8]">{entry.category}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true">·</span>
              <span className="rounded border border-[#856414]/60 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-[#CA8A04]">
                Forged
              </span>
            </span>
          </div>
          <span
            className={`font-mono font-semibold whitespace-nowrap shrink-0 ${
              entry.cpDelta < 0 ? 'text-[#93C5FD]' : entry.cpDelta > 0 ? 'text-[#FBBF24]' : 'text-[#CBD5E1]'
            }`}
          >
            <CardCpField
              testId={`edit-custom-cp-${entry.id}`}
              cpDelta={entry.cpDelta}
              displayLabel={cpLabel}
              editable={editable}
              onCommit={(parsed) => update({ cpDelta: parsed })}
            />
          </span>
        </div>

        <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
          <CardTitleField
            testId={`edit-custom-title-${entry.id}`}
            value={entry.title}
            editable={editable}
            onCommit={(nextVal) => update({ title: nextVal })}
          />
        </h3>

        {(grantsValue || editable) && (
          <div className="mt-1 text-xs">
            {editable ? (
              <InlineEditField
                testId={`edit-custom-grants-${entry.id}`}
                value={grantsValue}
                fieldLabel="Grants Tags"
                mode="text"
                allowEmpty
                placeholder="Comma-separated tags granted"
                displayClassName={grantsValue ? 'font-medium text-[#FDE047]' : 'text-[#94A3B8]'}
                renderDisplay={() =>
                  grantsValue
                    ? `Grants prerequisite tags: ${grantsValue}`
                    : 'Grants tags: None'
                }
                onCommit={(nextVal) => {
                  const parsed = parsePrerequisitesInput(nextVal);
                  update({ grantsTags: parsed.length > 0 ? parsed : undefined });
                }}
              />
            ) : (
              <p className="font-medium text-[#FDE047]">
                Grants prerequisite tags: {grantsValue}
              </p>
            )}
          </div>
        )}

        {showPrerequisites && (
          <div className="mt-1 text-xs">
            <CardPrerequisitesField
              testId={`edit-custom-prereq-${entry.id}`}
              requires={entry.requires}
              editable={editable}
              locked={locked}
              failureReason={failureReason}
              showWhenEmptyReadOnly
              onCommit={(parsed) => update({ requires: parsed })}
            />
          </div>
        )}

        <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
          <CardDescriptionField
            testId={`edit-custom-description-${entry.id}`}
            value={entry.description}
            editable={editable}
            canEditCard={canEditCard}
            onCommit={(nextVal) => update({ description: nextVal })}
          />
        </div>

        {entry.customInputLabel && isSelected && onChangeCustomInput && (
          <div className="mt-4 border-t border-[#856414]/40 pt-3">
            <label
              htmlFor={`custom-entry-input-${entry.id}`}
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              {entry.customInputLabel}
            </label>
            <input
              id={`custom-entry-input-${entry.id}`}
              type="text"
              value={customValue}
              onChange={(e) => onChangeCustomInput(entry.id, e.target.value)}
              placeholder={entry.customInputPlaceholder ?? 'Enter details'}
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-1.5 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
        <div className="flex items-center gap-2">
          {canEditCard && (
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              aria-label={`Delete forged entry ${entry.title}`}
              className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>Delete</span>
            </button>
          )}
          {hasOverride && onClearOverride && (
            <button
              type="button"
              onClick={() => onClearOverride(entry.id)}
              aria-label={`Reset edits for ${entry.title}`}
              className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset Edits</span>
            </button>
          )}
        </div>
        {locked ? (
          <button
            type="button"
            disabled
            aria-label={`${entry.title} locked, ${failureReason || 'requirements not met'}`}
            className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Locked</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggle(entry.id)}
            aria-pressed={isSelected}
            aria-label={isSelected ? `Remove ${entry.title}` : `Select ${entry.title}`}
            className={`inline-flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isSelected
                ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
            }`}
          >
            {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{isSelected ? 'Selected' : 'Select'}</span>
          </button>
        )}
      </div>
    </article>
  );
});
