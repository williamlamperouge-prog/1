import React, { useMemo, useState } from 'react';
import { Check, Lock, RotateCcw } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  EntryOverride,
  FranchiseEntry,
  SectionEntryOption,
} from '../types/cyoa';
import { SCENARIO_OPTIONS } from '../data/powersAndSetting';
import {
  applyScenarioOverride,
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  formatCpDelta,
  getActiveOrigins,
  parseCpInput,
  parsePrerequisitesInput,
  combineGroups,
} from '../utils/cyoaEngine';
import { insertCardIdAt, removeCardIdsFromOrder } from '../utils/cardOrder';
import { applyTombstonesById } from '../utils/tombstones';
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
} from '../utils/sectionLayout';
import { CatalogSectionHeader } from './catalog/CatalogSectionHeader';
import { CustomSectionEntryCard } from './CustomSectionEntryCard';
import { InlineEditField } from './InlineEditField';
import { InsertSectionStrip } from './InsertSectionStrip';
import { CardDescription } from './CardDescription';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { QuickAddSectionModal, type QuickAddSectionDraft } from './QuickAddSectionModal';
import { ReorderableCardGrid } from './ReorderableCardGrid';
import { CardImageSlot } from './CardImageSlot';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from './LockStateFilterBar';
import { formatRequirementFailure } from '../utils/prereqLogic';

const SCENARIO_TAG_OPTIONS: string[] = [
  'Scenario',
  'System',
  'Meta Perk',
  'Social',
  'Enemy',
  'Movement',
  'Behaviour',
];


interface ScenarioPanelProps {
  state: BuildState;
  groups?: CyoaGroup[];
  franchises?: FranchiseEntry[];
  onSelectScenario: (scenarioId: string) => void;
  onToggleCustomEntry: (entryId: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry?: (entry: SectionEntryOption) => void;
}

export const ScenarioPanel: React.FC<ScenarioPanelProps> = ({
  state,
  groups = [],
  franchises = [],
  onSelectScenario,
  onToggleCustomEntry,
  onDeleteCustomEntry,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onUpdateCustomSectionEntry,
}) => {
  const [quickAddIndex, setQuickAddIndex] = useState<number | null>(null);
  const [quickAddSectionIndex, setQuickAddSectionIndex] = useState<number | null>(null);
  const [lockFilter, setLockFilter] = useState<LockStateFilter>('all');
  const [customSections, setCustomSections] = useState<CustomSectionRecord[]>(() =>
    loadCustomSections('scenario')
  );
  const allGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups],
  );
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  const liveScenarios = useMemo(
    () => applyTombstonesById(SCENARIO_OPTIONS, state.deletedIds),
    [state.deletedIds]
  );

  const reconciledSections = useMemo<CustomSectionRecord[]>(
    () =>
      reconcileCustomSections({
        scope: 'scenario',
        localSections: customSections,
        entryOverrides: state.entryOverrides,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
        builtInIds: [],
      }),
    [customSections, state.entryOverrides, state.customSectionEntries, state.deletedIds]
  );

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (quickAddIndex === null) return;
    const id = `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: SectionEntryOption = {
      id,
      section: 'scenario',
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
      'section:scenario',
      [
        ...liveScenarios.map((s) => s.id),
        ...state.customSectionEntries
          .filter((e) => e.section === 'scenario')
          .map((e) => e.id),
      ],
      id,
      quickAddIndex
    );
    setQuickAddIndex(null);
  };

  const handleQuickAddSectionCreate = (draft: QuickAddSectionDraft) => {
    if (quickAddSectionIndex === null) return;
    const id = makeCustomSectionId('custom-scen-sec');
    const description = draft.subtitle || 'Custom scenario section.';
    const nextList = addCustomSection('scenario', {
      id,
      title: draft.title,
      description,
      isCustom: true,
    });
    setCustomSections(nextList);
    onUpdateOverride(sectionOverrideKey(id), { title: draft.title, description });
    insertCardIdAt(
      SECTION_ORDER_KEYS.scenarios,
      reconciledSections.map((s) => s.id),
      id,
      quickAddSectionIndex
    );
    setQuickAddSectionIndex(null);
  };

  const handleDeleteCustomSection = (id: string) => {
    const nextList = removeCustomSection('scenario', id);
    setCustomSections(nextList);
    onClearOverride(sectionOverrideKey(id));
    removeCardIdsFromOrder(SECTION_ORDER_KEYS.scenarios, [id]);
  };

  const scenarioHeaderKey = sectionOverrideKey('scenario');
  const scenarioHeader = resolveSectionHeader(state.entryOverrides, scenarioHeaderKey, {
    eyebrow: 'Scenario · Insertion Timing',
    title: 'At what point will you arrive?',
    subtitle:
      'Choose your temporal insertion point relative to canon events. Early arrival provides preparation time; crisis insertion awards extra Choice Points.',
  });

  return (
    <section
      aria-labelledby="scenario-module-heading"
      className="rounded-md border border-[#CA8A04] bg-[#060910] p-6"
    >
      <CatalogSectionHeader
        headerKey={scenarioHeaderKey}
        headingId="scenario-module-heading"
        eyebrowTestId="edit-section-eyebrow-scenario"
        titleTestId="edit-panel-title-scenario"
        subtitleTestId="edit-panel-subtitle-scenario"
        eyebrow={scenarioHeader.eyebrow}
        title={scenarioHeader.title}
        subtitle={scenarioHeader.subtitle}
        onUpdateOverride={onUpdateOverride}
        actions={
          <LockStateFilterBar
            value={lockFilter}
            onChange={setLockFilter}
            ariaLabel="Filter scenarios by lock state"
          />
        }
      />

      <div className="mt-4">
        <InsertSectionStrip
          ariaLabel="Insert a scenario section before scenarios"
          label="Insert section here"
          onInsert={() => setQuickAddSectionIndex(0)}
        />
      </div>

      <div className="mt-4">
        <ReorderableCardGrid
          orderKey="section:scenario"
          items={[
            ...liveScenarios.map((rawScenario) => {
              const scenario = applyScenarioOverride(rawScenario, state.entryOverrides);
              const isSelected = state.selectedScenarioId === scenario.id;
              const hasOverride = Boolean(state.entryOverrides?.[scenario.id]);
              const universeLabel = scenario.universe ?? 'Universal';
              const primaryTag = scenario.primaryTag ?? 'Scenario';
              const requiresValue = (scenario.requires ?? []).join(', ');
              const reqCheck = areRequirementsMet(
                scenario,
                state.selectedOptionIds,
                optionIndex,
                activeOrigin,
                state.selectedPowerIds,
                entryIds,
                state.entryOverrides,
                state.selectedSettingModifierIds,
                state.selectedScenarioId,
                state.customSectionEntries,
              );

              if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) {
                return null;
              }
              const failureReason = formatRequirementFailure(reqCheck);
              const cpTone =
                scenario.cpDelta < 0
                  ? 'text-[#93C5FD]'
                  : scenario.cpDelta > 0
                  ? 'text-[#FBBF24]'
                  : 'text-[#CBD5E1]';
              return {
                id: scenario.id,
                node: (
            <article
              key={scenario.id}
              data-testid={`scenario-card-${scenario.id}`}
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
                  entryId={scenario.id}
                  title={scenario.title}
                  isSelected={isSelected}
                  isLocked={!reqCheck.met}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <InlineEditField
                      testId={`edit-universe-${scenario.id}`}
                      value={universeLabel}
                      fieldLabel="Universe / Setting"
                      mode="text"
                      placeholder="e.g., Universal"
                      onCommit={(nextVal) =>
                        onUpdateOverride(scenario.id, { universe: nextVal })
                      }
                    />
                    <span aria-hidden="true">·</span>
                    <InlineEditField
                      testId={`edit-tag-${scenario.id}`}
                      value={primaryTag}
                      fieldLabel="Primary Tag"
                      mode="tag-select"
                      selectOptions={SCENARIO_TAG_OPTIONS}
                      onCommit={(nextVal) =>
                        onUpdateOverride(scenario.id, { primaryTag: nextVal })
                      }
                    />
                  </div>
                  <span className={`font-mono font-semibold whitespace-nowrap ${cpTone}`}>
                    <InlineEditField
                      testId={`edit-cp-${scenario.id}`}
                      value={String(scenario.cpDelta)}
                      fieldLabel="Choice Points"
                      mode="text"
                      placeholder="-10 cost or 10 gain"
                      inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                      renderDisplay={() => formatCpDelta(scenario.cpDelta)}
                      onCommit={(nextVal) => {
                        const parsed = parseCpInput(nextVal);
                        if (parsed !== null) {
                          onUpdateOverride(scenario.id, { cpDelta: parsed });
                        }
                      }}
                    />
                  </span>
                </div>

                <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
                  <InlineEditField
                    testId={`edit-title-${scenario.id}`}
                    value={scenario.title}
                    fieldLabel="Title"
                    mode="text"
                    displayClassName="block"
                    inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                    onCommit={(nextVal) =>
                      onUpdateOverride(scenario.id, { title: nextVal })
                    }
                  />
                </h3>

                <div className="mt-1 text-xs">
                  <InlineEditField
                    testId={`edit-prereq-${scenario.id}`}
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
                            : ' (Unlocked)'}
                        </>
                      ) : (
                        'Prerequisites: None'
                      )
                    }
                    onCommit={(nextVal) =>
                      onUpdateOverride(scenario.id, {
                        requires: parsePrerequisitesInput(nextVal),
                      })
                    }
                  />
                </div>

                <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
                  <InlineEditField
                    testId={`edit-description-${scenario.id}`}
                    value={scenario.summary}
                    fieldLabel="Description"
                    mode="textarea"
                    block
                    renderDisplay={() => (
                      <CardDescription text={scenario.summary} />
                    )}
                    onCommit={(nextVal) =>
                      onUpdateOverride(scenario.id, { description: nextVal })
                    }
                  />
                </div>
                <p className="mt-2 text-xs text-[#94A3B8]">{scenario.insertionNotes}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
                <div>
                  {hasOverride && (
                    <button
                      type="button"
                      onClick={() => onClearOverride(scenario.id)}
                      aria-label={`Reset edits for ${scenario.title}`}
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
                    aria-label={`${scenario.title} locked, ${failureReason || 'requirements not met'}`}
                    className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Locked</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectScenario(scenario.id)}
                    aria-pressed={isSelected}
                    aria-label={
                      isSelected
                        ? `Deselect ${scenario.title} scenario`
                        : `Select ${scenario.title} scenario`
                    }
                    className={`inline-flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                        : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{isSelected ? 'Active Scenario' : 'Select Timing'}</span>
                  </button>
                )}
              </div>
            </article>
                ),
              };
            }),
            ...state.customSectionEntries
              .filter((e) => e.section === 'scenario')
              .map((entry) => {
                const reqCheck = areRequirementsMet(
                  entry,
                  state.selectedOptionIds,
                  optionIndex,
                  activeOrigin,
                  state.selectedPowerIds,
                  entryIds,
                  state.entryOverrides,
                  state.selectedSettingModifierIds,
                  state.selectedScenarioId,
                  state.customSectionEntries
                );
                if (
                  !matchesLockStateFilter(
                    lockFilter,
                    state.selectedScenarioId === entry.id,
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
                      isSelected={state.selectedScenarioId === entry.id}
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
                        testId={`edit-scenario-sec-title-${sec.id}`}
                        editScope="section"
                        value={resolved.title}
                        fieldLabel="Section Title"
                        mode="text"
                        onCommit={(nextVal) => onUpdateOverride(secKey, { title: nextVal })}
                      />
                    </h3>
                    <div className="mt-0.5 text-xs text-[#CBD5E1]">
                      <InlineEditField
                        testId={`edit-scenario-sec-desc-${sec.id}`}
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
                    ariaLabel={`Insert a scenario section after ${resolved.title}`}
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
          ariaLabel="Insert a scenario section after scenarios"
          label="Insert section here"
          onInsert={() => setQuickAddSectionIndex(reconciledSections.length)}
        />
      </div>

      <QuickAddChoiceModal
        isOpen={quickAddIndex !== null}
        heading={
          quickAddIndex !== null
            ? `Insert a custom scenario into Scenario at position ${quickAddIndex + 1}.`
            : ''
        }
        onClose={() => setQuickAddIndex(null)}
        onCreate={handleQuickAddCreate}
      />

      <QuickAddSectionModal
        isOpen={quickAddSectionIndex !== null}
        modalTitle="Insert Scenario Section"
        heading={
          quickAddSectionIndex !== null
            ? `Insert a custom scenario section at position ${quickAddSectionIndex + 1}.`
            : ''
        }
        titlePlaceholder="e.g., Alternate Timelines"
        subtitlePlaceholder="Describe the scenarios in this section..."
        onClose={() => setQuickAddSectionIndex(null)}
        onCreate={handleQuickAddSectionCreate}
      />
    </section>
  );
};
