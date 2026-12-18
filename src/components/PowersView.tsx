import React, { useMemo, useState } from 'react';
import { Check, Lock, RotateCcw, Search } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaTag,
  EntryOverride,
  FranchiseEntry,
  PowerCategory,
  SectionEntryOption,
} from '../types/cyoa';
import { POWER_CATEGORIES, POWER_OPTIONS } from '../data/powersAndSetting';
import {
  applyPowerOverride,
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  formatCpDelta,
  getActiveOrigins,
  parseCpInput,
  parsePrerequisitesInput,
  combineGroups,
} from '../utils/cyoaEngine';
import {
  clearCardContainers,
  insertCardIdAt,
  insertCardIdsAt,
  loadCardContainers,
  removeCardIdsFromOrder,
  setCardContainers,
} from '../utils/cardOrder';
import { CustomSectionEntryCard } from './CustomSectionEntryCard';
import { InlineEditField } from './InlineEditField';
import { LoreText } from './LoreText';
import { ReorderableCardGrid, type CrossGridDropPayload } from './ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { useUiPreferences } from './UiPreferences';

const PRIMARY_TAG_OPTIONS: CyoaTag[] = [
  'Power',
  'Mental',
  'Physical',
  'Wardrobe',
  'Enemy',
  'Movement',
  'Social',
  'Behaviour',
  'Species',
  'Device',
  'System',
  'Meta Perk',
];

interface PowersViewProps {
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  state: BuildState;
  onTogglePower: (powerId: string) => void;
  onToggleCustomEntry: (entryId: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onMoveCustomPowersToCategory?: (entryIds: string[], targetCategory: string) => void;
}

export const PowersView: React.FC<PowersViewProps> = ({
  groups,
  franchises,
  state,
  onTogglePower,
  onToggleCustomEntry,
  onDeleteCustomEntry,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onUpdateCustomSectionEntry,
  onMoveCustomPowersToCategory,
}) => {
  const { showEditor } = useUiPreferences();
  const [selectedCategory, setSelectedCategory] = useState<PowerCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickAdd, setQuickAdd] = useState<{ categoryId: string; index: number } | null>(null);
  const [cardContainers, setCardContainersState] = useState<Record<string, string>>(() =>
    loadCardContainers('powers')
  );

  const allGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups],
  );
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  const homeCategoryByPowerId = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of POWER_OPTIONS) {
      map.set(p.id, p.category);
    }
    return map;
  }, []);

  const customPowerEntries = useMemo(
    () => state.customSectionEntries.filter((e) => e.section === 'powers'),
    [state.customSectionEntries]
  );

  const customPowerIdSet = useMemo(
    () => new Set(customPowerEntries.map((e) => e.id)),
    [customPowerEntries]
  );

  const validCategoryIds = useMemo(
    () => new Set<string>(POWER_CATEGORIES.map((c) => c.id)),
    []
  );

  const effectivePowers = useMemo(
    () =>
      POWER_OPTIONS.map((p) => {
        const overridden = applyPowerOverride(p, state.entryOverrides);
        const movedCat = cardContainers[p.id];
        if (movedCat && validCategoryIds.has(movedCat) && movedCat !== p.category) {
          return { ...overridden, category: movedCat as PowerCategory };
        }
        return overridden;
      }),
    [state.entryOverrides, cardContainers, validCategoryIds]
  );

  const movedCount = useMemo(
    () =>
      Object.entries(cardContainers).filter(([powerId, targetCat]) => {
        const homeCat = homeCategoryByPowerId.get(powerId);
        return homeCat && homeCat !== targetCat;
      }).length,
    [cardContainers, homeCategoryByPowerId]
  );

  const groupedPowers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return POWER_CATEGORIES.filter(
      (cat) => selectedCategory === 'ALL' || cat.id === selectedCategory
    )
      .map((cat) => {
        const items = effectivePowers
          .filter((p) => p.category === cat.id)
          .filter((p) => {
            if (!q) return true;
            return `${p.title} ${p.universe} ${p.primaryTag ?? ''} ${p.category} ${p.description}`
              .toLowerCase()
              .includes(q);
          });
        return { category: cat, items };
      })
      .filter(
        (entry) =>
          !q ||
          entry.items.length > 0 ||
          customPowerEntries.some((e) => (e.category ?? '') === entry.category.id)
      );
  }, [selectedCategory, searchQuery, effectivePowers, customPowerEntries]);

  const handleCrossGridDrop = ({
    sourceOrderKey,
    movingIds,
    targetOrderKey,
    insertAt,
  }: CrossGridDropPayload) => {
    const prefix = 'powers:';
    if (!targetOrderKey.startsWith(prefix)) return;
    const targetCategoryId = targetOrderKey.slice(prefix.length);
    if (!validCategoryIds.has(targetCategoryId)) return;

    const currentTargetIds = [
      ...effectivePowers.filter((p) => p.category === targetCategoryId).map((p) => p.id),
      ...customPowerEntries
        .filter((e) => (e.category ?? '') === targetCategoryId)
        .map((e) => e.id),
    ];

    removeCardIdsFromOrder(sourceOrderKey, movingIds);
    insertCardIdsAt(targetOrderKey, currentTargetIds, movingIds, insertAt);

    const customMovingIds = movingIds.filter((id) => customPowerIdSet.has(id));
    const builtInMovingIds = movingIds.filter((id) => !customPowerIdSet.has(id));

    if (builtInMovingIds.length > 0) {
      const nextMap = setCardContainers(
        'powers',
        builtInMovingIds,
        targetCategoryId,
        homeCategoryByPowerId
      );
      setCardContainersState(nextMap);
    }
    if (customMovingIds.length > 0 && onMoveCustomPowersToCategory) {
      onMoveCustomPowersToCategory(customMovingIds, targetCategoryId);
    }
  };

  const handleResetMovedPowers = () => {
    clearCardContainers('powers');
    setCardContainersState({});
  };

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (!quickAdd) return;
    const id = `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: SectionEntryOption = {
      id,
      section: 'powers',
      title: draft.title,
      universe: draft.universe,
      category: quickAdd.categoryId,
      categoryLabel: 'Custom',
      cpDelta: draft.cpDelta,
      description: draft.description,
      isCustom: true,
    };
    if (draft.requires.length > 0) entry.requires = draft.requires;
    onAddCustomSectionEntry?.(entry);
    const currentIds = [
      ...POWER_OPTIONS.filter((p) => p.category === quickAdd.categoryId).map((p) => p.id),
      ...state.customSectionEntries
        .filter((e) => e.section === 'powers' && (e.category ?? '') === quickAdd.categoryId)
        .map((e) => e.id),
    ];
    insertCardIdAt(`powers:${quickAdd.categoryId}`, currentIds, id, quickAdd.index);
    setQuickAdd(null);
  };

  return (
    <div className="space-y-8">
      {/* Powers Sub-Navigation Matrix matching gold-on-obsidian reference */}
      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#856414]/50 pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              Powers Architecture · 15 Domains
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
              Powers
            </h2>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              Choose your powers across 15 specialized domains, from Lesser utility gifts
              and Foundation cores to Objects of Power and Fusions &amp; Upgrades.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {movedCount > 0 && (
              <button
                type="button"
                onClick={handleResetMovedPowers}
                aria-label="Reset moved power cards"
                className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1 text-xs font-medium text-[#FDE047] hover:border-[#FACC15] whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Moves ({movedCount})</span>
              </button>
            )}
            <span className="font-mono text-xs text-[#FACC15]">
              {state.selectedPowerIds.length} selected
            </span>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="powers-search" className="sr-only">
            Search powers
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CA8A04]"
              aria-hidden="true"
            />
            <input
              id="powers-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search powers by name, domain, or effect..."
              className="w-full rounded border border-[#856414] bg-[#0B0F19] py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            aria-pressed={selectedCategory === 'ALL'}
            className={`w-full rounded border px-4 py-2.5 text-center font-display text-lg font-semibold tracking-wide transition-colors ${
              selectedCategory === 'ALL'
                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
            }`}
          >
            ALL ({POWER_OPTIONS.length})
          </button>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {POWER_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const selectedInCat = effectivePowers.filter(
                (p) => p.category === cat.id && state.selectedPowerIds.includes(p.id)
              ).length + customPowerEntries.filter(
                (e) => (e.category ?? '') === cat.id && state.selectedPowerIds.includes(e.id)
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between gap-2 rounded border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                      : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
                  }`}
                >
                  <span className="truncate">{cat.id}</span>
                  {selectedInCat > 0 && (
                    <span className="font-mono shrink-0 text-[11px] text-[#FDE047]">
                      ({selectedInCat})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Powers Grid */}
      {groupedPowers.length === 0 ? (
        <div className="rounded-md border border-[#856414] bg-[#060910] p-10 text-center">
          <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
            No matching powers found
          </h3>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            Clear your search query or select ALL to view every domain.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedPowers.map(({ category, items }) => (
            <section key={category.id} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#856414]/60 pb-2.5">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                    {category.id}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#CBD5E1]">
                    {category.description}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#CA8A04]">
                  {items.length} {items.length === 1 ? 'power' : 'powers'}
                </span>
              </div>

              <ReorderableCardGrid
                orderKey={`powers:${category.id}`}
                dragScope="powers"
                onCrossGridDrop={handleCrossGridDrop}
                emptyDropLabel="Drop powers here to move them into this domain"
                items={[
                  ...items.map((power) => {
                  const isSelected = state.selectedPowerIds.includes(power.id);
                  const hasOverride = Boolean(state.entryOverrides?.[power.id]);
                  const primaryTag = power.primaryTag ?? power.category;
                  const requiresValue = (power.requires ?? []).join(', ');
                  const reqCheck = areRequirementsMet(
                    power,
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
                  return {
                    id: power.id,
                    node: (
                    <article
                      key={power.id}
                      data-testid={`power-card-${power.id}`}
                      className={`flex flex-col justify-between rounded-md border p-5 transition-colors ${
                        isSelected
                          ? 'border-[#FACC15] bg-[#1B2B5C]'
                          : !reqCheck.met
                          ? 'border-[#3F3518] bg-[#040507] opacity-75'
                          : 'border-[#856414] bg-black hover:border-[#FACC15]'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <InlineEditField
                              testId={`edit-universe-${power.id}`}
                              value={power.universe}
                              fieldLabel="Universe / Setting"
                              mode="text"
                              placeholder="e.g., Universal, Worm"
                              onCommit={(nextVal) =>
                                onUpdateOverride(power.id, { universe: nextVal })
                              }
                            />
                            <span aria-hidden="true">·</span>
                            <InlineEditField
                              testId={`edit-tag-${power.id}`}
                              value={primaryTag}
                              fieldLabel="Primary Tag"
                              mode="tag-select"
                              selectOptions={PRIMARY_TAG_OPTIONS}
                              onCommit={(nextVal) =>
                                onUpdateOverride(power.id, { primaryTag: nextVal })
                              }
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
                            <InlineEditField
                              testId={`edit-cp-${power.id}`}
                              value={String(power.cpDelta)}
                              fieldLabel="Choice Points"
                              mode="text"
                              placeholder="-10 cost or 10 gain"
                              inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                              renderDisplay={() => formatCpDelta(power.cpDelta)}
                              onCommit={(nextVal) => {
                                const parsed = parseCpInput(nextVal);
                                if (parsed !== null) {
                                  onUpdateOverride(power.id, { cpDelta: parsed });
                                }
                              }}
                            />
                          </span>
                        </div>
                        <h4 className="font-display mt-2 text-2xl font-semibold text-[#FACC15]">
                          <InlineEditField
                            testId={`edit-title-${power.id}`}
                            value={power.title}
                            fieldLabel="Title"
                            mode="text"
                            displayClassName="block"
                            inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                            onCommit={(nextVal) =>
                              onUpdateOverride(power.id, { title: nextVal })
                            }
                          />
                        </h4>

                        <div className="mt-1 text-xs">
                          <InlineEditField
                            testId={`edit-prereq-${power.id}`}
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
                                  {!reqCheck.met
                                    ? ` (Locked — missing ${reqCheck.missing.join(', ')})`
                                    : ' (Unlocked)'}
                                </>
                              ) : (
                                'Prerequisites: None'
                              )
                            }
                            onCommit={(nextVal) =>
                              onUpdateOverride(power.id, {
                                requires: parsePrerequisitesInput(nextVal),
                              })
                            }
                          />
                        </div>

                        <div className="mt-2.5 text-sm leading-relaxed text-[#E5E7EB]">
                          <InlineEditField
                            testId={`edit-description-${power.id}`}
                            value={power.description}
                            fieldLabel="Description"
                            mode="textarea"
                            block
                            renderDisplay={() =>
                              power.description ? (
                                <p>
                                  <LoreText text={power.description} />
                                </p>
                              ) : showEditor ? (
                                <p className="italic text-[#64748B]">
                                  Double-click to add a description
                                </p>
                              ) : null
                            }
                            onCommit={(nextVal) =>
                              onUpdateOverride(power.id, { description: nextVal })
                            }
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
                        <div>
                          {hasOverride && (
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
                        {!reqCheck.met ? (
                          <button
                            type="button"
                            disabled
                            aria-label={`${power.title} locked, requires ${reqCheck.missing.join(', ')}`}
                            className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-2 text-xs font-medium text-[#94A3B8] cursor-not-allowed"
                          >
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Locked</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onTogglePower(power.id)}
                            aria-pressed={isSelected}
                            aria-label={
                              isSelected ? `Remove ${power.title}` : `Select ${power.title}`
                            }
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
                    ),
                  };
                  }),

                  ...customPowerEntries
                    .filter((entry) => {
                      if ((entry.category ?? '') !== category.id) return false;
                      if (!searchQuery.trim()) return true;
                      const q = searchQuery.trim().toLowerCase();
                      return `${entry.title} ${entry.universe ?? ''} ${entry.categoryLabel} ${entry.description}`
                        .toLowerCase()
                        .includes(q);
                    })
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
                      return {
                        id: entry.id,
                        node: (
                          <CustomSectionEntryCard
                            entry={entry}
                            isSelected={state.selectedPowerIds.includes(entry.id)}
                            missingRequirements={reqCheck.met ? [] : reqCheck.missing}
                            onUpdate={onUpdateCustomSectionEntry}
                            onToggle={onToggleCustomEntry}
                            onDelete={onDeleteCustomEntry}
                          />
                        ),
                      };
                    }),
                ]}
                onQuickAdd={
                  onAddCustomSectionEntry
                    ? (index) => setQuickAdd({ categoryId: category.id, index })
                    : undefined
                }
              />
            </section>
          ))}
        </div>
      )}

      <QuickAddChoiceModal
        isOpen={quickAdd !== null}
        heading={
          quickAdd
            ? `Insert a custom power into ${quickAdd.categoryId} at position ${quickAdd.index + 1}.`
            : ''
        }
        onClose={() => setQuickAdd(null)}
        onCreate={handleQuickAddCreate}
      />
    </div>
  );
};

