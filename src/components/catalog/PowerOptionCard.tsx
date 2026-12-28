import React from 'react';
import { Check, Lock, RotateCcw } from 'lucide-react';
import type { EntryOverride, PowerOption } from '../../types/cyoa';
import { formatCpDelta } from '../../utils/cyoaEngine';
import { formatRequirementFailure } from '../../utils/prereqLogic';
import { CardImageSlot } from '../CardImageSlot';
import {
  CardCpField,
  CardDescriptionField,
  CardPrerequisitesField,
  CardTagField,
  CardTitleField,
  CardUniverseField,
} from '../EditableCardFields';
import { useCardUiPreferences } from '../UiPreferences';

interface PowerOptionCardProps {
  power: PowerOption;
  isSelected: boolean;
  requirementsMet: boolean;
  missingRequirements: string[];
  forbiddenRequirements?: string[];
  requirementSummary?: string;
  hasOverride?: boolean;
  onToggle: (powerId: string) => void;
  onUpdateOverride?: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride?: (entryId: string) => void;
}

/**
 * Reusable built-in PowerOption card shared by PowersView and CompendiumView
 * so cards moved across catalogs keep identical visuals, editing, images, and
 * selection wiring.
 */
export const PowerOptionCard: React.FC<PowerOptionCardProps> = React.memo(({
  power,
  isSelected,
  requirementsMet,
  missingRequirements,
  forbiddenRequirements = [],
  requirementSummary,
  hasOverride = false,
  onToggle,
  onUpdateOverride,
  onClearOverride,
}) => {
  const { showEditor, lockCardEditing } = useCardUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const primaryTag = power.primaryTag ?? power.category;
  const failureReason = requirementsMet
    ? ''
    : formatRequirementFailure({
        missing: missingRequirements,
        forbidden: forbiddenRequirements,
        summary: requirementSummary,
      });

  return (
    <article
      data-testid={`power-card-${power.id}`}
      data-selected={isSelected ? 'true' : 'false'}
      className={`codex-card-cv flex flex-col justify-between rounded-md border p-5 transition-colors ${
        isSelected
          ? 'border-[#FACC15] bg-[#1B2B5C]'
          : !requirementsMet
          ? 'border-[#3F3518] bg-[#040507] opacity-75'
          : 'border-[#856414] bg-black hover:border-[#FACC15]'
      }`}
    >
      <div>
        <CardImageSlot
          entryId={power.id}
          title={power.title}
          isSelected={isSelected}
          isLocked={!requirementsMet}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
          <div className="flex flex-wrap items-center gap-1.5">
            <CardUniverseField
              testId={`edit-universe-${power.id}`}
              value={power.universe}
              editable={Boolean(onUpdateOverride)}
              onCommit={(nextVal) => onUpdateOverride?.(power.id, { universe: nextVal })}
            />
            <span aria-hidden="true">·</span>
            <CardTagField
              testId={`edit-tag-${power.id}`}
              value={primaryTag}
              editable={Boolean(onUpdateOverride)}
              onCommit={(nextVal) => onUpdateOverride?.(power.id, { primaryTag: nextVal })}
            />
          </div>
          <span
            className={`font-mono font-semibold whitespace-nowrap shrink-0 ${
              power.cpDelta < 0
                ? 'text-[#93C5FD]'
                : power.cpDelta > 0
                ? 'text-[#FBBF24]'
                : 'text-[#CBD5E1]'
            }`}
          >
            <CardCpField
              testId={`edit-cp-${power.id}`}
              cpDelta={power.cpDelta}
              displayLabel={formatCpDelta(power.cpDelta)}
              editable={Boolean(onUpdateOverride)}
              onCommit={(parsed) => onUpdateOverride?.(power.id, { cpDelta: parsed })}
            />
          </span>
        </div>

        <h4 className="font-display mt-2 text-2xl font-semibold text-[#FACC15]">
          <CardTitleField
            testId={`edit-title-${power.id}`}
            value={power.title}
            editable={Boolean(onUpdateOverride)}
            onCommit={(nextVal) => onUpdateOverride?.(power.id, { title: nextVal })}
          />
        </h4>

        <div className="mt-1 text-xs">
          <CardPrerequisitesField
            testId={`edit-prereq-${power.id}`}
            requires={power.requires}
            editable={Boolean(onUpdateOverride)}
            locked={!requirementsMet}
            failureReason={failureReason}
            showUnlockedBadge
            showWhenEmptyReadOnly
            onCommit={(nextRequires) =>
              onUpdateOverride?.(power.id, { requires: nextRequires })
            }
          />
        </div>

        <div className="mt-2.5 text-sm leading-relaxed text-[#E5E7EB]">
          <CardDescriptionField
            testId={`edit-description-${power.id}`}
            value={power.description}
            editable={Boolean(onUpdateOverride)}
            canEditCard={canEditCard}
            onCommit={(nextVal) => onUpdateOverride?.(power.id, { description: nextVal })}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
        <div>
          {hasOverride && onClearOverride && (
            <button
              type="button"
              onClick={() => onClearOverride(power.id)}
              aria-label={`Reset edits for ${power.title}`}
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
            aria-label={`${power.title} locked, ${failureReason || 'requirements not met'}`}
            className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-2 text-xs font-medium text-[#94A3B8] cursor-not-allowed"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Locked</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggle(power.id)}
            aria-pressed={isSelected}
            aria-label={isSelected ? `Remove ${power.title}` : `Select ${power.title}`}
            className={`inline-flex items-center gap-1.5 rounded border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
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
