import React, { useState } from 'react';
import { Check, Lock, RotateCcw } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaTag,
  EntryOverride,
  EntrySectionType,
  FranchiseEntry,
  SectionEntryOption,
} from '../../types/cyoa';
import { SECTION_ENTRIES } from '../../data/sectionsCatalog';
import {
  applySectionEntryOverride,
  areRequirementsMet,
  formatCpDelta,
  parseCpInput,
  parsePrerequisitesInput,
} from '../../utils/cyoaEngine';
import { insertCardIdAt } from '../../utils/cardOrder';
import { applyTombstonesById } from '../../utils/tombstones';
import { resolveSectionHeader, sectionOverrideKey } from '../../utils/sectionLayout';
import { formatRequirementFailure } from '../../utils/prereqLogic';
import { useCatalogSelectionContext } from '../../hooks/useCatalogSelectors';
import { CatalogSectionHeader } from '../catalog/CatalogSectionHeader';
import { CustomSectionEntryCard } from '../CustomSectionEntryCard';
import { InlineEditField } from '../InlineEditField';
import { CardDescription } from '../CardDescription';
import { ReorderableCardGrid } from '../ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from '../QuickAddChoiceModal';
import { useCanEdit, useCardDisplayPreferences } from '../UiPreferences';
import { CardImageSlot } from '../CardImageSlot';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from '../LockStateFilterBar';

const PRIMARY_TAG_OPTIONS: CyoaTag[] = [
  'System',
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
  'Meta Perk',
];

export interface GenericEntrySectionProps {
  section: EntrySectionType;
  eyebrow: string;
  title: string;
  subtitle: string;
  state: BuildState;
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  onToggleEntry: (entryId: string) => void;
  onToggleCustomEntry: (entryId: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onChangeCustomInput: (entryId: string, value: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry?: (entry: SectionEntryOption) => void;
}

export const EntrySectionPanel: React.FC<GenericEntrySectionProps> = ({
  section,
  eyebrow,
  title,
  subtitle,
  state,
  groups,
  franchises,
  onToggleEntry,
  onToggleCustomEntry,
  onDeleteCustomEntry,
  onChangeCustomInput,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onUpdateCustomSectionEntry,
}) => {
  const canEditCard = useCanEdit('card');
  const { showUnlockedBadge } = useCardDisplayPreferences();
  const [quickAddIndex, setQuickAddIndex] = useState<number | null>(null);
  const [lockFilter, setLockFilter] = useState<LockStateFilter>('all');
  const entries = applyTombstonesById(
    SECTION_ENTRIES.filter((e) => e.section === section),
    state.deletedIds
  ).map((e) => applySectionEntryOverride(e, state.entryOverrides));
  const customEntriesForSection = state.customSectionEntries.filter(
    (e) => e.section === section
  );
  const totalOptionCount = entries.length + customEntriesForSection.length;
  const {
    optionIndex,
    activeOrigins: activeOrigin,
    entryIds: selectedAllEntries,
  } = useCatalogSelectionContext(state, groups, franchises);

  const isEntrySelected = (id: string): boolean => {
    switch (section) {
      case 'meta':
        return state.selectedMetaIds.includes(id);
      case 'character':
        return state.selectedCharacterIds.includes(id);
      case 'powers-origin':
        return state.selectedPowersOriginId === id;
      case 'skills':
        return state.selectedSkillIds.includes(id);
      case 'items':
        return state.selectedItemIds.includes(id);
      case 'companions':
        return state.selectedCompanionIds.includes(id);
      case 'missions':
        return state.selectedMissionIds.includes(id);
      default:
        return false;
    }
  };

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (quickAddIndex === null) return;
    const id = `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: SectionEntryOption = {
      id,
      section,
      title: draft.title,
      universe: draft.universe,
      categoryLabel: draft.categoryLabel ?? 'Custom',
      cpDelta: draft.cpDelta,
      description: draft.description,
      isCustom: true,
    };
    if (draft.requires.length > 0) entry.requires = draft.requires;
    if (draft.grantsTags && draft.grantsTags.length > 0) entry.grantsTags = draft.grantsTags;
    if (draft.customInputLabel) entry.customInputLabel = draft.customInputLabel;
    onAddCustomSectionEntry?.(entry);
    insertCardIdAt(
      `section:${section}`,
      [
        ...entries.map((e) => e.id),
        ...customEntriesForSection.map((e) => e.id),
      ],
      id,
      quickAddIndex
    );
    setQuickAddIndex(null);
  };

  const panelHeaderKey = sectionOverrideKey(section);
  const panelHeader = resolveSectionHeader(state.entryOverrides, panelHeaderKey, {
    eyebrow,
    title,
    subtitle,
  });

  return (
    <section
      aria-labelledby={`section-panel-${section}`}
      className="rounded-md border border-[#CA8A04] bg-[#060910] p-6"
    >
      <CatalogSectionHeader
        headerKey={panelHeaderKey}
        headingId={`section-panel-${section}`}
        eyebrowTestId={`edit-section-eyebrow-${section}`}
        titleTestId={`edit-panel-title-${section}`}
        subtitleTestId={`edit-panel-subtitle-${section}`}
        eyebrow={panelHeader.eyebrow}
        title={panelHeader.title}
        subtitle={panelHeader.subtitle}
        onUpdateOverride={onUpdateOverride}
        actions={
          <span className="font-mono text-xs text-[#CA8A04]">
            {totalOptionCount} {totalOptionCount === 1 ? 'option' : 'options'}
          </span>
        }
      />

      <div className="mt-4 flex flex-wrap items-center justify-end">
        <LockStateFilterBar
          value={lockFilter}
          onChange={setLockFilter}
          ariaLabel={`Filter ${title} by lock state`}
        />
      </div>

      <div className="mt-4">
        <ReorderableCardGrid
          orderKey={`section:${section}`}
          items={[
            ...entries.map((entry) => {
              const isSelected = isEntrySelected(entry.id);
              const hasOverride = Boolean(state.entryOverrides?.[entry.id]);
              const universeLabel = entry.universe ?? 'Universal';
              const requiresValue = (entry.requires ?? []).join(', ');
              const reqCheck = areRequirementsMet(
                entry,
                state.selectedOptionIds,
                optionIndex,
                activeOrigin,
                state.selectedPowerIds,
                selectedAllEntries,
                state.entryOverrides,
                state.selectedSettingModifierIds,
                state.selectedScenarioId,
                state.customSectionEntries
              );

              if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) {
                return null;
              }
              const failureReason = formatRequirementFailure(reqCheck);
              const cpTone =
                entry.cpDelta < 0
                  ? 'text-[#93C5FD]'
                  : entry.cpDelta > 0
                  ? 'text-[#FBBF24]'
                  : 'text-[#CBD5E1]';

              return {
                id: entry.id,
                node: (
                  <article
                    key={entry.id}
                    data-testid={`entry-card-${entry.id}`}
                    className={`flex flex-col justify-between rounded-md border p-5 transition-colors ${
                      isSelected
                        ? 'border-[#FACC15] bg-[#1B2B5C]'
                        : !reqCheck.met
                        ? 'border-[#3F3518] bg-[#040507] opacity-75'
                        : 'border-[#856414] bg-black hover:border-[#FACC15]'
                    }`}
                  >
                    <div>
                      <CardImageSlot
                        entryId={entry.id}
                        title={entry.title}
                        isSelected={isSelected}
                        isLocked={!reqCheck.met}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <InlineEditField
                            testId={`edit-universe-${entry.id}`}
                            value={universeLabel}
                            fieldLabel="Universe / Setting"
                            mode="text"
                            placeholder="e.g., Universal"
                            onCommit={(nextVal) =>
                              onUpdateOverride(entry.id, { universe: nextVal })
                            }
                          />
                          <span aria-hidden="true">·</span>
                          <InlineEditField
                            testId={`edit-tag-${entry.id}`}
                            value={entry.categoryLabel}
                            fieldLabel="Primary Tag"
                            mode="tag-select"
                            selectOptions={PRIMARY_TAG_OPTIONS}
                            onCommit={(nextVal) =>
                              onUpdateOverride(entry.id, { primaryTag: nextVal })
                            }
                          />
                        </div>
                        <span
                          className={`font-mono font-semibold whitespace-nowrap shrink-0 ${cpTone}`}
                        >
                          <InlineEditField
                            testId={`edit-cp-${entry.id}`}
                            value={String(entry.cpDelta)}
                            fieldLabel="Choice Points"
                            mode="text"
                            placeholder="-10 cost or 10 gain"
                            inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                            renderDisplay={() => formatCpDelta(entry.cpDelta)}
                            onCommit={(nextVal) => {
                              const parsed = parseCpInput(nextVal);
                              if (parsed !== null) {
                                onUpdateOverride(entry.id, { cpDelta: parsed });
                              }
                            }}
                          />
                        </span>
                      </div>

                      <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
                        <InlineEditField
                          testId={`edit-title-${entry.id}`}
                          value={entry.title}
                          fieldLabel="Title"
                          mode="text"
                          displayClassName="block"
                          inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                          onCommit={(nextVal) => onUpdateOverride(entry.id, { title: nextVal })}
                        />
                      </h3>

                      {entry.grantsTags && entry.grantsTags.length > 0 && (
                        <p className="mt-1 text-xs font-medium text-[#FDE047]">
                          Grants prerequisite tags: {entry.grantsTags.join(', ')}
                        </p>
                      )}

                      <div className="mt-1 text-xs">
                        <InlineEditField
                          testId={`edit-prereq-${entry.id}`}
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
                                {!reqCheck.met && failureReason
                                  ? ` (Locked — ${failureReason})`
                                  : showUnlockedBadge
                                  ? ' (Unlocked)'
                                  : null}
                              </>
                            ) : (
                              'Prerequisites: None'
                            )
                          }
                          onCommit={(nextVal) =>
                            onUpdateOverride(entry.id, {
                              requires: parsePrerequisitesInput(nextVal),
                            })
                          }
                        />
                      </div>

                      <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
                        <InlineEditField
                          testId={`edit-description-${entry.id}`}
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
                          onCommit={(nextVal) =>
                            onUpdateOverride(entry.id, { description: nextVal })
                          }
                        />
                      </div>

                      {entry.customInputLabel && isSelected && (
                        <div className="mt-4 border-t border-[#856414]/40 pt-3">
                          <label
                            htmlFor={`entry-input-${entry.id}`}
                            className="block text-xs font-medium text-[#CBD5E1]"
                          >
                            {entry.customInputLabel}
                          </label>
                          <input
                            id={`entry-input-${entry.id}`}
                            type="text"
                            value={state.customInputs[entry.id] ?? ''}
                            onChange={(e) => onChangeCustomInput(entry.id, e.target.value)}
                            placeholder={entry.customInputPlaceholder ?? 'Enter details'}
                            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-1.5 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
                      <div>
                        {hasOverride && (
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
                      {!reqCheck.met ? (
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
                          onClick={() => onToggleEntry(entry.id)}
                          aria-pressed={isSelected}
                          aria-label={
                            isSelected ? `Remove ${entry.title}` : `Select ${entry.title}`
                          }
                          className={`inline-flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                              : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>
                            {isSelected
                              ? section === 'powers-origin'
                                ? 'Active Origin'
                                : 'Selected'
                              : 'Select'}
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                ),
              };
            }),
            ...state.customSectionEntries
              .filter((e) => e.section === section)
              .map((entry) => {
                const reqCheck = areRequirementsMet(
                  entry,
                  state.selectedOptionIds,
                  optionIndex,
                  activeOrigin,
                  state.selectedPowerIds,
                  selectedAllEntries,
                  state.entryOverrides,
                  state.selectedSettingModifierIds,
                  state.selectedScenarioId,
                  state.customSectionEntries
                );
                if (
                  !matchesLockStateFilter(
                    lockFilter,
                    isEntrySelected(entry.id),
                    reqCheck.met
                  )
                ) {
                  return null;
                }
                return {
                  id: entry.id,
                  node: (
                    <CustomSectionEntryCard
                      entry={entry}
                      isSelected={isEntrySelected(entry.id)}
                      missingRequirements={reqCheck.met ? [] : reqCheck.missing}
                      forbiddenRequirements={reqCheck.forbidden}
                      requirementSummary={reqCheck.summary}
                      customValue={state.customInputs[entry.id] ?? ''}
                      hasOverride={Boolean(state.entryOverrides?.[entry.id])}
                      onToggle={onToggleCustomEntry}
                      onDelete={onDeleteCustomEntry}
                      onChangeCustomInput={onChangeCustomInput}
                      onClearOverride={onClearOverride}
                      onUpdate={onUpdateCustomSectionEntry}
                    />
                  ),
                };
              }),
          ].filter((item): item is NonNullable<typeof item> => item !== null)}
          onQuickAdd={
            onAddCustomSectionEntry ? (index) => setQuickAddIndex(index) : undefined
          }
        />
      </div>

      <QuickAddChoiceModal
        isOpen={quickAddIndex !== null}
        heading={
          quickAddIndex !== null
            ? `Insert a custom choice into ${title} at position ${quickAddIndex + 1}.`
            : ''
        }
        onClose={() => setQuickAddIndex(null)}
        onCreate={handleQuickAddCreate}
      />
    </section>
  );
};
