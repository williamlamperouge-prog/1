import React, { useState } from 'react';
import { Check, Lock, RotateCcw } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  EntryOverride,
  FranchiseEntry,
  SectionEntryOption,
} from '../../types/cyoa';
import { DIFFICULTY_OPTIONS } from '../../data/sectionsCatalog';
import {
  applyDifficultyOverride,
  areRequirementsMet,
  parsePrerequisitesInput,
  parseStartingCpInput,
} from '../../utils/cyoaEngine';
import { insertCardIdAt, removeCardIdsFromOrder } from '../../utils/cardOrder';
import { applyTombstonesById } from '../../utils/tombstones';
import {
  addCustomSection,
  loadCustomSections,
  makeCustomSectionId,
  reconcileCustomSections,
  removeCustomSection,
  resolveSectionHeader,
  SECTION_ORDER_KEYS,
  sectionOverrideKey,
  type CustomSectionRecord,
} from '../../utils/sectionLayout';
import { formatRequirementFailure } from '../../utils/prereqLogic';
import { useCatalogSelectionContext } from '../../hooks/useCatalogSelectors';
import { CatalogSectionHeader } from '../catalog/CatalogSectionHeader';
import { CustomSectionEntryCard } from '../CustomSectionEntryCard';
import { InlineEditField } from '../InlineEditField';
import { InsertSectionStrip } from '../InsertSectionStrip';
import { CardDescription } from '../CardDescription';
import { ReorderableCardGrid } from '../ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from '../QuickAddChoiceModal';
import { QuickAddSectionModal, type QuickAddSectionDraft } from '../QuickAddSectionModal';
import { useCanEdit, useCardDisplayPreferences } from '../UiPreferences';
import { CardImageSlot } from '../CardImageSlot';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from '../LockStateFilterBar';

const DIFFICULTY_TAG_OPTIONS: string[] = [
  'Difficulty',
  'System',
  'Meta Perk',
  'Behaviour',
  'Social',
];

export interface DifficultySectionProps {
  state: BuildState;
  groups?: CyoaGroup[];
  franchises?: FranchiseEntry[];
  onSelectDifficulty: (difficultyId: string) => void;
  onToggleCustomEntry: (entryId: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry?: (entry: SectionEntryOption) => void;
}

export const DifficultySectionPanel: React.FC<DifficultySectionProps> = ({
  state,
  groups = [],
  franchises = [],
  onSelectDifficulty,
  onToggleCustomEntry,
  onDeleteCustomEntry,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onUpdateCustomSectionEntry,
}) => {
  const canEditCard = useCanEdit('card');
  const { showUnlockedBadge } = useCardDisplayPreferences();
  const [quickAddIndex, setQuickAddIndex] = useState<number | null>(null);
  const [quickAddSectionIndex, setQuickAddSectionIndex] = useState<number | null>(null);
  const [lockFilter, setLockFilter] = useState<LockStateFilter>('all');
  const [customSections, setCustomSections] = useState<CustomSectionRecord[]>(() =>
    loadCustomSections('difficulty')
  );
  const {
    optionIndex,
    activeOrigins: activeOrigin,
    entryIds: selectedAllEntries,
  } = useCatalogSelectionContext(state, groups, franchises);

  const liveDifficulties = applyTombstonesById(DIFFICULTY_OPTIONS, state.deletedIds);
  const reconciledSections = reconcileCustomSections({
    scope: 'difficulty',
    localSections: customSections,
    entryOverrides: state.entryOverrides,
    customSectionEntries: state.customSectionEntries,
    deletedIds: state.deletedIds,
    builtInIds: [],
  });

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (quickAddIndex === null) return;
    const id = `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: SectionEntryOption = {
      id,
      section: 'difficulty',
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
      'section:difficulty',
      [
        ...liveDifficulties.map((d) => d.id),
        ...state.customSectionEntries
          .filter((e) => e.section === 'difficulty')
          .map((e) => e.id),
      ],
      id,
      quickAddIndex
    );
    setQuickAddIndex(null);
  };

  const handleQuickAddSectionCreate = (draft: QuickAddSectionDraft) => {
    if (quickAddSectionIndex === null) return;
    const id = makeCustomSectionId('custom-diff-sec');
    const description = draft.subtitle || 'Custom difficulty section.';
    const nextList = addCustomSection('difficulty', {
      id,
      title: draft.title,
      description,
      isCustom: true,
    });
    setCustomSections(nextList);
    onUpdateOverride(sectionOverrideKey(id), { title: draft.title, description });
    insertCardIdAt(
      SECTION_ORDER_KEYS.difficulties,
      reconciledSections.map((s) => s.id),
      id,
      quickAddSectionIndex
    );
    setQuickAddSectionIndex(null);
  };

  const handleDeleteCustomSection = (id: string) => {
    const nextList = removeCustomSection('difficulty', id);
    setCustomSections(nextList);
    onClearOverride(sectionOverrideKey(id));
    removeCardIdsFromOrder(SECTION_ORDER_KEYS.difficulties, [id]);
  };

  const diffHeaderKey = sectionOverrideKey('difficulty');
  const diffHeader = resolveSectionHeader(state.entryOverrides, diffHeaderKey, {
    eyebrow: 'Difficulty · Budget & Point Multipliers',
    title: 'Difficulty',
    subtitle:
      'How many points do you start with and are granted by Scenarios and Drawbacks? Has no impact otherwise.',
  });

  return (
    <section
      aria-labelledby="difficulty-heading"
      className="rounded-md border border-[#CA8A04] bg-[#060910] p-6"
    >
      <CatalogSectionHeader
        headerKey={diffHeaderKey}
        headingId="difficulty-heading"
        eyebrowTestId="edit-section-eyebrow-difficulty"
        titleTestId="edit-panel-title-difficulty"
        subtitleTestId="edit-panel-subtitle-difficulty"
        eyebrow={diffHeader.eyebrow}
        title={diffHeader.title}
        subtitle={diffHeader.subtitle}
        onUpdateOverride={onUpdateOverride}
      />

      <div className="mt-4 flex flex-wrap items-center justify-end">
        <LockStateFilterBar
          value={lockFilter}
          onChange={setLockFilter}
          ariaLabel="Filter difficulty options by lock state"
        />
      </div>

      <div className="mt-4">
        <InsertSectionStrip
          ariaLabel="Insert a difficulty section before difficulties"
          label="Insert section here"
          onInsert={() => setQuickAddSectionIndex(0)}
        />
      </div>

      <div className="mt-4">
        <ReorderableCardGrid
          orderKey="section:difficulty"
          items={[
            ...liveDifficulties.map((rawDiff) => {
              const diff = applyDifficultyOverride(rawDiff, state.entryOverrides);
              const isSelected = state.selectedDifficultyId === diff.id;
              const hasOverride = Boolean(state.entryOverrides?.[diff.id]);
              const universeLabel = diff.universe ?? 'Universal';
              const primaryTag = diff.primaryTag ?? 'Difficulty';
              const requiresValue = (diff.requires ?? []).join(', ');
              const reqCheck = areRequirementsMet(
                diff,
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
              return {
                id: diff.id,
                node: (
                  <article
                    key={diff.id}
                    data-testid={`difficulty-card-${diff.id}`}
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
                        entryId={diff.id}
                        title={diff.title}
                        isSelected={isSelected}
                        isLocked={!reqCheck.met}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <InlineEditField
                            testId={`edit-universe-${diff.id}`}
                            value={universeLabel}
                            fieldLabel="Universe / Setting"
                            mode="text"
                            placeholder="e.g., Universal"
                            onCommit={(nextVal) =>
                              onUpdateOverride(diff.id, { universe: nextVal })
                            }
                          />
                          <span aria-hidden="true">·</span>
                          <InlineEditField
                            testId={`edit-tag-${diff.id}`}
                            value={primaryTag}
                            fieldLabel="Primary Tag"
                            mode="tag-select"
                            selectOptions={DIFFICULTY_TAG_OPTIONS}
                            onCommit={(nextVal) =>
                              onUpdateOverride(diff.id, { primaryTag: nextVal })
                            }
                          />
                          <span aria-hidden="true">·</span>
                          <span>
                            {diff.drawbackMultiplier}× / {diff.scenarioMultiplier}×
                          </span>
                        </div>
                        <span className="font-mono font-semibold text-[#FACC15] whitespace-nowrap">
                          <InlineEditField
                            testId={`edit-cp-${diff.id}`}
                            value={String(diff.startingCP)}
                            fieldLabel="Starting Choice Points"
                            mode="text"
                            placeholder="e.g., 50"
                            inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                            renderDisplay={() => <>{diff.startingCP} Start CP</>}
                            onCommit={(nextVal) => {
                              const parsed = parseStartingCpInput(nextVal);
                              if (parsed !== null) {
                                onUpdateOverride(diff.id, { cpDelta: parsed });
                              }
                            }}
                          />
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
                        <InlineEditField
                          testId={`edit-title-${diff.id}`}
                          value={diff.title}
                          fieldLabel="Title"
                          mode="text"
                          displayClassName="block"
                          inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                          onCommit={(nextVal) => onUpdateOverride(diff.id, { title: nextVal })}
                        />
                      </h3>

                      <div className="mt-1 text-xs">
                        <InlineEditField
                          testId={`edit-prereq-${diff.id}`}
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
                            onUpdateOverride(diff.id, {
                              requires: parsePrerequisitesInput(nextVal),
                            })
                          }
                        />
                      </div>

                      <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
                        <InlineEditField
                          testId={`edit-description-${diff.id}`}
                          value={diff.summary}
                          fieldLabel="Description"
                          mode="textarea"
                          block
                          renderDisplay={() =>
                            diff.summary ? (
                              <CardDescription text={diff.summary} />
                            ) : canEditCard ? (
                              <p className="italic text-[#64748B]">
                                Double-click to add a description
                              </p>
                            ) : null
                          }
                          onCommit={(nextVal) =>
                            onUpdateOverride(diff.id, { description: nextVal })
                          }
                        />
                      </div>
                      <p className="mt-2 text-xs text-[#94A3B8]">{diff.notes}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
                      <div>
                        {hasOverride && (
                          <button
                            type="button"
                            onClick={() => onClearOverride(diff.id)}
                            aria-label={`Reset edits for ${diff.title}`}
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
                          aria-label={`${diff.title} locked, ${failureReason || 'requirements not met'}`}
                          className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Locked</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectDifficulty(diff.id)}
                          aria-pressed={isSelected}
                          aria-label={`Select ${diff.title} difficulty`}
                          className={`inline-flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                              : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>{isSelected ? 'Active Difficulty' : 'Select Difficulty'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                ),
              };
            }),
            ...state.customSectionEntries
              .filter((e) => e.section === 'difficulty')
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
                    state.selectedDifficultyId === entry.id,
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
                      isSelected={state.selectedDifficultyId === entry.id}
                      missingRequirements={reqCheck.met ? [] : reqCheck.missing}
                      forbiddenRequirements={reqCheck.forbidden}
                      requirementSummary={reqCheck.summary}
                      hasOverride={Boolean(state.entryOverrides?.[entry.id])}
                      onToggle={onToggleCustomEntry}
                      onDelete={onDeleteCustomEntry}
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

      {reconciledSections.length > 0 && (
        <div className="mt-6 space-y-4">
          {reconciledSections.map((sec, idx) => {
            const secKey = sectionOverrideKey(sec.id);
            const resolved = resolveSectionHeader(state.entryOverrides, secKey, {
              eyebrow: '',
              title: sec.title,
              subtitle: sec.description,
            });
            return (
              <div
                key={sec.id}
                className="rounded-md border border-dashed border-[#856414] bg-black/60 p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-semibold text-[#FACC15]">
                      <InlineEditField
                        testId={`edit-difficulty-sec-title-${sec.id}`}
                        editScope="section"
                        value={resolved.title}
                        fieldLabel="Section Title"
                        mode="text"
                        onCommit={(nextVal) => onUpdateOverride(secKey, { title: nextVal })}
                      />
                    </h3>
                    <div className="mt-0.5 text-xs text-[#CBD5E1]">
                      <InlineEditField
                        testId={`edit-difficulty-sec-desc-${sec.id}`}
                        editScope="section"
                        value={resolved.subtitle}
                        fieldLabel="Section Description"
                        mode="textarea"
                        allowEmpty
                        block
                        onCommit={(nextVal) => onUpdateOverride(secKey, { description: nextVal })}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomSection(sec.id)}
                    className="rounded border border-[#856414] px-2 py-0.5 text-[10px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
                  >
                    Remove Section
                  </button>
                </div>
                <div className="mt-3">
                  <InsertSectionStrip
                    ariaLabel={`Insert a difficulty section after ${resolved.title}`}
                    label="Insert section here"
                    onInsert={() => setQuickAddSectionIndex(idx + 1)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4">
        <InsertSectionStrip
          ariaLabel="Insert a difficulty section after difficulties"
          label="Insert section here"
          onInsert={() => setQuickAddSectionIndex(reconciledSections.length)}
        />
      </div>

      <QuickAddChoiceModal
        isOpen={quickAddIndex !== null}
        heading={
          quickAddIndex !== null
            ? `Insert a custom difficulty into Difficulty at position ${quickAddIndex + 1}.`
            : ''
        }
        onClose={() => setQuickAddIndex(null)}
        onCreate={handleQuickAddCreate}
      />

      <QuickAddSectionModal
        isOpen={quickAddSectionIndex !== null}
        modalTitle="Insert Difficulty Section"
        heading={
          quickAddSectionIndex !== null
            ? `Insert a custom difficulty section at position ${quickAddSectionIndex + 1}.`
            : ''
        }
        titlePlaceholder="e.g., Alternate Rulesets"
        subtitlePlaceholder="Describe the difficulty modifiers in this section..."
        onClose={() => setQuickAddSectionIndex(null)}
        onCreate={handleQuickAddSectionCreate}
      />
    </section>
  );
};
