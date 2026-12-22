import React from 'react';
import { Check, Lock, Trash2 } from 'lucide-react';
import type { SectionEntryOption } from '../types/cyoa';
import {
  formatCpDelta,
  parseCpInput,
  parsePrerequisitesInput,
} from '../utils/cyoaEngine';
import { InlineEditField } from './InlineEditField';
import { CardDescription } from './CardDescription';
import { CardImageSlot } from './CardImageSlot';
import { useUiPreferences } from './UiPreferences';
import { formatRequirementFailure } from '../utils/prereqLogic';

interface CustomSectionEntryCardProps {
  entry: SectionEntryOption;
  isSelected: boolean;
  missingRequirements: string[] | null;
  forbiddenRequirements?: string[];
  requirementSummary?: string;
  onToggle: (entryId: string) => void;
  onDelete: (entryId: string) => void;
  /** When set, the card's fields become double-click editable (custom entries only). */
  onUpdate?: (entry: SectionEntryOption) => void;
}

export const CustomSectionEntryCard: React.FC<CustomSectionEntryCardProps> = ({
  entry,
  isSelected,
  missingRequirements,
  forbiddenRequirements = [],
  requirementSummary,
  onToggle,
  onDelete,
  onUpdate,
}) => {
  const { showEditor, showPrerequisites, lockCardEditing } = useUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const locked =
    (missingRequirements !== null && missingRequirements.length > 0) ||
    forbiddenRequirements.length > 0;
  const failureReason = formatRequirementFailure({
    missing: missingRequirements ?? [],
    forbidden: forbiddenRequirements,
    summary: requirementSummary,
  });
  const isDifficulty = entry.section === 'difficulty';
  const cpLabel = isDifficulty
    ? `${entry.cpDelta} Start CP`
    : formatCpDelta(entry.cpDelta);
  const requiresValue = (entry.requires ?? []).join(', ');
  const editable = Boolean(onUpdate);

  const update = (patch: Partial<SectionEntryOption>) => {
    onUpdate?.({ ...entry, ...patch });
  };

  return (
    <article
      data-testid={`custom-entry-card-${entry.id}`}
      className={`flex flex-col justify-between rounded-md border p-5 transition-colors ${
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
            {editable ? (
              <InlineEditField
                testId={`edit-custom-universe-${entry.id}`}
                value={entry.universe ?? 'Universal'}
                fieldLabel="Universe / Setting"
                mode="text"
                placeholder="e.g., Universal"
                onCommit={(nextVal) => update({ universe: nextVal })}
              />
            ) : (
              <span>{entry.universe ?? 'Universal'}</span>
            )}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true">·</span>
              <span>{entry.categoryLabel}</span>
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
            {editable ? (
              <InlineEditField
                testId={`edit-custom-cp-${entry.id}`}
                value={String(entry.cpDelta)}
                fieldLabel="Choice Points"
                mode="text"
                placeholder="-10 cost or 10 gain"
                inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                renderDisplay={() => cpLabel}
                onCommit={(nextVal) => {
                  const parsed = parseCpInput(nextVal);
                  if (parsed !== null) {
                    update({ cpDelta: parsed });
                  }
                }}
              />
            ) : (
              cpLabel
            )}
          </span>
        </div>

        <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
          {editable ? (
            <InlineEditField
              testId={`edit-custom-title-${entry.id}`}
              value={entry.title}
              fieldLabel="Title"
              mode="text"
              displayClassName="block"
              inputClassName="font-display text-lg font-semibold text-[#FACC15]"
              onCommit={(nextVal) => update({ title: nextVal })}
            />
          ) : (
            entry.title
          )}
        </h3>

        {showPrerequisites && (
          <div className="mt-1 text-xs">
            {editable ? (
              <InlineEditField
                testId={`edit-custom-prereq-${entry.id}`}
                value={requiresValue}
                fieldLabel="Prerequisites"
                mode="text"
                allowEmpty
                placeholder="Comma-separated (empty = none)"
                displayClassName={
                  requiresValue ? 'font-medium text-[#FB923C]' : 'text-[#94A3B8]'
                }
                renderDisplay={() =>
                  requiresValue ? (
                    <>
                      Requires: {requiresValue}
                      {locked && failureReason ? ` (Locked — ${failureReason})` : ''}
                    </>
                  ) : (
                    'Prerequisites: None'
                  )
                }
                onCommit={(nextVal) =>
                  update({ requires: parsePrerequisitesInput(nextVal) })
                }
              />
            ) : (
              <p
                className={`${
                  requiresValue ? 'font-medium text-[#FB923C]' : 'text-[#94A3B8]'
                }`}
              >
                {requiresValue
                  ? `Requires: ${requiresValue}${
                      locked && failureReason ? ` (Locked — ${failureReason})` : ''
                    }`
                  : 'Prerequisites: None'}
              </p>
            )}
          </div>
        )}

        <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
          {editable ? (
            <InlineEditField
              testId={`edit-custom-description-${entry.id}`}
              value={entry.description}
              fieldLabel="Description"
              mode="textarea"
              block
              renderDisplay={() =>
                entry.description ? (
                  <CardDescription text={entry.description} />
                ) : canEditCard ? (
                  <p className="italic text-[#64748B]">
                    Double-click to add a description
                  </p>
                ) : null
              }
              onCommit={(nextVal) => update({ description: nextVal })}
            />
          ) : (
            <CardDescription text={entry.description} />
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
        <button
          type="button"
          onClick={() => onDelete(entry.id)}
          aria-label={`Delete forged entry ${entry.title}`}
          className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Delete</span>
        </button>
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
};
