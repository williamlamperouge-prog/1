import React from 'react';
import { Lock, Minus, Plus, Check, RotateCcw } from 'lucide-react';
import type { CyoaOption, EntryOverride } from '../types/cyoa';
import { formatCpDelta, formatRankEditValue, parseRankEditValue } from '../utils/cyoaEngine';
import { InlineEditField } from './InlineEditField';
import {
  CardCpField,
  CardDescriptionField,
  CardPrerequisitesField,
  CardTagField,
  CardTitleField,
  CardUniverseField,
} from './EditableCardFields';
import { CardImageSlot } from './CardImageSlot';
import { useCardUiPreferences } from './UiPreferences';
import { formatRequirementFailure } from '../utils/prereqLogic';

interface OptionCardProps {
  option: CyoaOption;
  isSelected: boolean;
  rank: number;
  customValue: string;
  requirementsMet: boolean;
  missingRequirements: string[];
  forbiddenRequirements?: string[];
  requirementSummary?: string;
  hasOverride?: boolean;
  onToggle: (optionId: string) => void;
  onChangeRank: (optionId: string, nextRank: number) => void;
  onChangeCustomInput: (optionId: string, value: string) => void;
  onUpdateOverride?: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride?: (entryId: string) => void;
}

export const OptionCard: React.FC<OptionCardProps> = React.memo(({
  option,
  isSelected,
  rank,
  customValue,
  requirementsMet,
  missingRequirements,
  forbiddenRequirements = [],
  requirementSummary,
  hasOverride = false,
  onToggle,
  onChangeRank,
  onChangeCustomInput,
  onUpdateOverride,
  onClearOverride,
}) => {
  const { showEditor, lockCardEditing } = useCardUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const isMultiRank = Boolean(option.maxRank && option.maxRank > 1);
  const effectiveDelta = option.cpDelta * (isSelected && isMultiRank ? rank : 1);
  const primaryTag = option.tags[0] ?? 'System';
  const secondaryTags = option.tags.length > 1 ? option.tags.slice(1) : EMPTY_TAGS;
  const failureReason = requirementsMet
    ? ''
    : formatRequirementFailure({
        missing: missingRequirements,
        forbidden: forbiddenRequirements,
        summary: requirementSummary,
      });
  const costToneClass =
    option.cpDelta < 0
      ? 'text-[#93C5FD]'
      : option.cpDelta > 0
      ? 'text-[#FBBF24]'
      : 'text-[#CBD5E1]';

  return (
    <article
      data-testid={`option-card-${option.id}`}
      data-selected={isSelected ? 'true' : 'false'}
      className={`codex-card-cv flex flex-col justify-between rounded-md border p-5 transition-colors duration-150 ${
        isSelected
          ? 'border-[#FACC15] bg-[#1B2B5C]'
          : !requirementsMet
          ? 'border-[#3F3518] bg-[#040507] opacity-75'
          : 'border-[#856414] bg-black hover:border-[#FACC15]'
      }`}
    >
      <div>
        <CardImageSlot
          entryId={option.id}
          title={option.title}
          isSelected={isSelected}
          isLocked={!requirementsMet}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
          <div className="flex flex-wrap items-center gap-1.5">
            <CardUniverseField
              testId={`edit-universe-${option.id}`}
              value={option.universe}
              editable={Boolean(onUpdateOverride)}
              onCommit={(nextVal) => onUpdateOverride?.(option.id, { universe: nextVal })}
            />
            <span aria-hidden="true">·</span>
            <CardTagField
              testId={`edit-tag-${option.id}`}
              value={primaryTag}
              editable={Boolean(onUpdateOverride)}
              onCommit={(nextVal) => onUpdateOverride?.(option.id, { primaryTag: nextVal })}
            />
            {secondaryTags.length > 0 && (
              <span>/ {secondaryTags.join(' / ')}</span>
            )}
          </div>
          <span className={`font-mono text-xs font-semibold whitespace-nowrap ${costToneClass}`}>
            <CardCpField
              testId={`edit-cp-${option.id}`}
              cpDelta={option.cpDelta}
              displayLabel={`${formatCpDelta(effectiveDelta)}${isMultiRank && !isSelected ? ' / rank' : ''}`}
              editable={Boolean(onUpdateOverride)}
              onCommit={(parsed) => onUpdateOverride?.(option.id, { cpDelta: parsed })}
            />
          </span>
        </div>

        <h3 className="font-display mt-2 text-2xl font-semibold leading-snug text-[#FACC15]">
          <CardTitleField
            testId={`edit-title-${option.id}`}
            value={option.title}
            editable={Boolean(onUpdateOverride)}
            onCommit={(nextVal) => onUpdateOverride?.(option.id, { title: nextVal })}
          />
        </h3>

        <div className="mt-1 text-xs">
          <CardPrerequisitesField
            testId={`edit-prereq-${option.id}`}
            requires={option.requires}
            editable={Boolean(onUpdateOverride)}
            locked={!requirementsMet}
            failureReason={failureReason}
            showUnlockedBadge
            onCommit={(parsed) => onUpdateOverride?.(option.id, { requires: parsed })}
          />
        </div>

        {onUpdateOverride && (canEditCard || isMultiRank) && (
          <div className="mt-1 text-xs">
            <InlineEditField
              testId={`edit-ranks-${option.id}`}
              value={formatRankEditValue(option.maxRank, option.rankLabels)}
              fieldLabel="Ranks"
              mode="text"
              allowEmpty
              placeholder="e.g., 3; Novice; Adept; Master"
              displayClassName={isMultiRank ? 'font-medium text-[#CA8A04]' : 'text-[#94A3B8]'}
              renderDisplay={() => {
                const maxRank = option.maxRank ?? 1;
                const labels = option.rankLabels ?? [];
                if (maxRank > 1) {
                  return (
                    <span>
                      Ranks: {maxRank}
                      {labels.length > 0 ? ` · ${labels.join(' / ')}` : ''}
                    </span>
                  );
                }
                return canEditCard ? (
                  <span className="italic">Ranks: 1 — double-click to add ranks</span>
                ) : null;
              }}
              onCommit={(nextVal) => {
                const parsed = parseRankEditValue(nextVal);
                if (parsed) {
                  onUpdateOverride(option.id, parsed);
                }
              }}
            />
          </div>
        )}

        <div className="mt-2.5 text-sm leading-relaxed text-[#E5E7EB]">
          <CardDescriptionField
            testId={`edit-description-${option.id}`}
            value={option.description}
            editable={Boolean(onUpdateOverride)}
            canEditCard={canEditCard}
            onCommit={(nextVal) => onUpdateOverride?.(option.id, { description: nextVal })}
          />
        </div>

        {isMultiRank && isSelected && (
          <div className="mt-4 border-t border-[#856414]/40 pt-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#CBD5E1]">
                Length Tier ({rank}/{option.maxRank})
                {option.rankLabels?.[rank - 1] ? ` · ${option.rankLabels[rank - 1]}` : ''}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Decrease rank for ${option.title}`}
                  onClick={() => onChangeRank(option.id, rank - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded border border-[#CA8A04] bg-[#0B0F19] text-[#FACC15] hover:bg-[#0B1226]"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-6 text-center font-mono text-xs font-semibold text-[#FACC15]">
                  {rank}
                </span>
                <button
                  type="button"
                  aria-label={`Increase rank for ${option.title}`}
                  disabled={rank >= (option.maxRank ?? 1)}
                  onClick={() => onChangeRank(option.id, rank + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded border border-[#CA8A04] bg-[#0B0F19] text-[#FACC15] hover:bg-[#0B1226] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {option.customInputLabel && isSelected && (
          <div className="mt-4 border-t border-[#856414]/40 pt-3">
            <label
              htmlFor={`custom-input-${option.id}`}
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              {option.customInputLabel}
            </label>
            <input
              id={`custom-input-${option.id}`}
              type="text"
              value={customValue}
              onChange={(e) => onChangeCustomInput(option.id, e.target.value)}
              placeholder={option.customInputPlaceholder ?? 'Enter custom note'}
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-1.5 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
        <div>
          {hasOverride && onClearOverride && (
            <button
              type="button"
              onClick={() => onClearOverride(option.id)}
              aria-label={`Reset edits for ${option.title}`}
              className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset Edits</span>
            </button>
          )}
        </div>
        {!requirementsMet ? (
          <button
            type="button"
            disabled
            aria-label={`${option.title} locked, ${failureReason || 'requirements not met'}`}
            className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-2 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Locked</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggle(option.id)}
            aria-pressed={isSelected}
            aria-label={isSelected ? `Remove ${option.title}` : `Select ${option.title}`}
            className={`inline-flex items-center gap-1.5 rounded border px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
              isSelected
                ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                : 'border-[#CA8A04] bg-transparent text-[#FACC15] hover:bg-[#1B2B5C]'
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

const EMPTY_TAGS: string[] = [];

