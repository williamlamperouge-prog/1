import React from 'react';
import { Lock, Minus, Plus, Check, RotateCcw } from 'lucide-react';
import type { CyoaOption, CyoaTag, EntryOverride } from '../types/cyoa';
import { formatCpDelta, formatRankEditValue, parseCpInput, parsePrerequisitesInput, parseRankEditValue } from '../utils/cyoaEngine';
import { InlineEditField } from './InlineEditField';
import { CardDescription } from './CardDescription';
import { CardImageSlot } from './CardImageSlot';
import { useUiPreferences } from './UiPreferences';
import { formatRequirementFailure } from '../utils/prereqLogic';

const PRIMARY_TAG_OPTIONS: CyoaTag[] = [
  'Mental',
  'Physical',
  'Wardrobe',
  'Enemy',
  'Movement',
  'Social',
  'Behaviour',
  'Species',
  'Power',
  'Device',
  'System',
  'Meta Perk',
];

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

export const OptionCard: React.FC<OptionCardProps> = ({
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
  const { showEditor, showPrerequisites, lockCardEditing } = useUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const isMultiRank = Boolean(option.maxRank && option.maxRank > 1);
  const effectiveDelta = option.cpDelta * (isSelected && isMultiRank ? rank : 1);
  const primaryTag = option.tags[0] ?? 'System';
  const secondaryTags = option.tags.slice(1);
  const requiresValue = (option.requires ?? []).join(', ');
  const failureReason = formatRequirementFailure({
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
      className={`flex flex-col justify-between rounded-md border p-5 transition-colors duration-150 ${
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
            {onUpdateOverride ? (
              <InlineEditField
                testId={`edit-universe-${option.id}`}
                value={option.universe}
                fieldLabel="Universe / Setting"
                mode="text"
                placeholder="e.g., Universal, Worm"
                onCommit={(nextVal) =>
                  onUpdateOverride(option.id, { universe: nextVal })
                }
              />
            ) : (
              <span>{option.universe}</span>
            )}
            <span aria-hidden="true">·</span>
            {onUpdateOverride ? (
              <InlineEditField
                testId={`edit-tag-${option.id}`}
                value={primaryTag}
                fieldLabel="Primary Tag"
                mode="tag-select"
                selectOptions={PRIMARY_TAG_OPTIONS}
                onCommit={(nextVal) =>
                  onUpdateOverride(option.id, { primaryTag: nextVal })
                }
              />
            ) : (
              <span>{primaryTag}</span>
            )}
            {secondaryTags.length > 0 && (
              <span>/ {secondaryTags.join(' / ')}</span>
            )}
          </div>
          <span className={`font-mono text-xs font-semibold whitespace-nowrap ${costToneClass}`}>
            {onUpdateOverride ? (
              <InlineEditField
                testId={`edit-cp-${option.id}`}
                value={String(option.cpDelta)}
                fieldLabel="Choice Points"
                mode="text"
                placeholder="-10 cost or 10 gain"
                inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                renderDisplay={() => (
                  <>
                    {formatCpDelta(effectiveDelta)}
                    {isMultiRank && !isSelected ? ' / rank' : ''}
                  </>
                )}
                onCommit={(nextVal) => {
                  const parsed = parseCpInput(nextVal);
                  if (parsed !== null) {
                    onUpdateOverride(option.id, { cpDelta: parsed });
                  }
                }}
              />
            ) : (
              <>
                {formatCpDelta(effectiveDelta)}
                {isMultiRank && !isSelected ? ' / rank' : ''}
              </>
            )}
          </span>
        </div>

        <h3 className="font-display mt-2 text-2xl font-semibold leading-snug text-[#FACC15]">
          {onUpdateOverride ? (
            <InlineEditField
              testId={`edit-title-${option.id}`}
              value={option.title}
              fieldLabel="Title"
              mode="text"
              displayClassName="block"
              inputClassName="font-display text-lg font-semibold text-[#FACC15]"
              onCommit={(nextVal) => onUpdateOverride(option.id, { title: nextVal })}
            />
          ) : (
            option.title
          )}
        </h3>

        <div className="mt-1 text-xs">
          {onUpdateOverride ? (
            <InlineEditField
              testId={`edit-prereq-${option.id}`}
              value={requiresValue}
              fieldLabel="Prerequisites"
              mode="text"
              allowEmpty
              placeholder="Comma-separated (empty = none)"
              displayClassName={
                requiresValue
                  ? 'font-medium text-[#FB923C]'
                  : 'text-[#94A3B8]'
              }
              renderDisplay={() =>
                requiresValue ? (
                  <>
                    Requires: {requiresValue}
                    {!requirementsMet && failureReason
                      ? ` (Locked — ${failureReason})`
                      : ' (Unlocked)'}
                  </>
                ) : (
                  'Prerequisites: None'
                )
              }
              onCommit={(nextVal) =>
                onUpdateOverride(option.id, {
                  requires: parsePrerequisitesInput(nextVal),
                })
              }
            />
          ) : (
            showPrerequisites &&
            option.requires &&
            option.requires.length > 0 && (
              <p className="font-medium text-[#FB923C]">
                Requires: {option.requires.join(', ')}
                {!requirementsMet && failureReason
                  ? ` (Locked — ${failureReason})`
                  : ' (Unlocked)'}
              </p>
            )
          )}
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
          {onUpdateOverride ? (
            <InlineEditField
              testId={`edit-description-${option.id}`}
              value={option.description}
              fieldLabel="Description"
              mode="textarea"
              block
              renderDisplay={() =>
                option.description ? (
                  <CardDescription text={option.description} />
                ) : canEditCard ? (
                  <p className="italic text-[#64748B]">
                    Double-click to add a description
                  </p>
                ) : null
              }
              onCommit={(nextVal) =>
                onUpdateOverride(option.id, { description: nextVal })
              }
            />
          ) : (
            <CardDescription text={option.description} />
          )}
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
};

