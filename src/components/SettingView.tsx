import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lock, Plus, RotateCcw, Search } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaTag,
  EntryOverride,
  FranchiseEntry,
  SectionEntryOption,
} from '../types/cyoa';
import {
  SETTING_CATEGORIES,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import {
  applySettingOverride,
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
  insertCardIdAt,
  loadCardOrder,
  mergeCardOrder,
  removeCardIdsFromOrder,
  subscribeCardOrder,
} from '../utils/cardOrder';
import {
  addCustomSection,
  loadCustomSections,
  makeCustomSectionId,
  removeCustomSection,
  resolveSectionHeader,
  SECTION_ORDER_KEYS,
  sectionOverrideKey,
  settingCategoryOverrideKey,
  type CustomSectionRecord,
} from '../utils/sectionLayout';
import { CustomSectionEntryCard } from './CustomSectionEntryCard';
import { InlineEditField } from './InlineEditField';
import { InsertSectionStrip } from './InsertSectionStrip';
import { CardDescription } from './CardDescription';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { QuickAddSectionModal, type QuickAddSectionDraft } from './QuickAddSectionModal';
import { ReorderableCardGrid } from './ReorderableCardGrid';
import { useUiPreferences } from './UiPreferences';
import { CardImageSlot } from './CardImageSlot';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from './LockStateFilterBar';
import { formatRequirementFailure } from '../utils/prereqLogic';

const SETTING_TAG_OPTIONS: string[] = [
  'Sci-Fi',
  'Fantasy',
  'Superhero',
  'Anime & Isekai',
  'Crossover Rules',
  'Franchise Universe',
  'Location',
  'World & Reality Modifiers',
  'Biology & Species Modifiers',
  'Event & History Modifiers',
  'Powers Modifiers',
  'Character & Organization',
  'Social, Cultural & Political Modifiers',
  'Other Modifiers',
  'System',
  'Meta Perk',
];

type UniverseGenreFilter =
  | 'ALL'
  | 'Sci-Fi'
  | 'Fantasy'
  | 'Superhero'
  | 'Anime & Isekai'
  | 'Crossover Rules';

const UNIVERSE_GENRE_TABS: UniverseGenreFilter[] = ['ALL'];

function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}

interface UnifiedSettingCategory {
  id: string;
  description: string;
  isCustom?: boolean;
}

interface SettingPanelProps {
  state: BuildState;
  groups?: CyoaGroup[];
  franchises?: FranchiseEntry[];
  activeOriginLabel: string | null;
  onToggleSettingModifier: (modifierId: string) => void;
  onToggleCustomEntry: (entryId: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onOpenCharacterOrigins: () => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry?: (entry: SectionEntryOption) => void;
}

export const SettingPanel: React.FC<SettingPanelProps> = ({
  state,
  groups = [],
  franchises = [],
  activeOriginLabel,
  onToggleSettingModifier,
  onToggleCustomEntry,
  onDeleteCustomEntry,
  onOpenCharacterOrigins,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onUpdateCustomSectionEntry,
}) => {
  const { showQuickAdd } = useUiPreferences();
  const [selectedSettingCat, setSelectedSettingCat] = useState<string>('ALL');
  const [quickAdd, setQuickAdd] = useState<{ categoryId: string; label: string; index: number } | null>(null);
  const [quickAddSectionIndex, setQuickAddSectionIndex] = useState<number | null>(null);
  const [customSettingCats, setCustomSettingCats] = useState<CustomSectionRecord[]>(() =>
    loadCustomSections('setting')
  );
  const [settingCatOrder, setSettingCatOrder] = useState<string[]>(() =>
    loadCardOrder(SECTION_ORDER_KEYS.setting)
  );
  const [universeGenre, setUniverseGenre] = useState<UniverseGenreFilter>('ALL');
  const [universeSearch, setUniverseSearch] = useState('');
  const [selectedUniversesOnly, setSelectedUniversesOnly] = useState(false);
  const [lockFilter, setLockFilter] = useState<LockStateFilter>('all');

  useEffect(() => {
    setSettingCatOrder(loadCardOrder(SECTION_ORDER_KEYS.setting));
    return subscribeCardOrder((key) => {
      if (key === SECTION_ORDER_KEYS.setting) {
        setSettingCatOrder(loadCardOrder(SECTION_ORDER_KEYS.setting));
      }
    });
  }, []);

  const allSettingCategories = useMemo<UnifiedSettingCategory[]>(() => {
    const merged: UnifiedSettingCategory[] = [
      ...SETTING_CATEGORIES.map((c) => ({ id: c.id as string, description: c.description })),
      ...customSettingCats.map((c) => ({ id: c.id, description: c.description, isCustom: true })),
    ];
    return mergeCardOrder(merged, settingCatOrder);
  }, [customSettingCats, settingCatOrder]);

  const getSettingCatMeta = (cat: UnifiedSettingCategory) => {
    const customRec = customSettingCats.find((c) => c.id === cat.id);
    const defaultTitle = customRec ? customRec.title : cat.id;
    const key = settingCategoryOverrideKey(cat.id);
    return {
      key,
      resolved: resolveSectionHeader(state.entryOverrides, key, {
        eyebrow: '',
        title: defaultTitle,
        subtitle: cat.description,
      }),
    };
  };

  const allGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups]
  );
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  const allOverriddenModifiers = useMemo(
    () =>
      SETTING_MODIFIER_OPTIONS.map((m) =>
        applySettingOverride(m, state.entryOverrides)
      ),
    [state.entryOverrides]
  );

  const franchiseUniverseAll = useMemo(
    () => allOverriddenModifiers.filter((m) => m.category === 'Franchise Universe'),
    [allOverriddenModifiers]
  );

  const selectedUniverseCount = useMemo(
    () =>
      franchiseUniverseAll.filter((m) =>
        state.selectedSettingModifierIds.includes(m.id)
      ).length,
    [franchiseUniverseAll, state.selectedSettingModifierIds]
  );

  const visibleSettingGroups = useMemo(() => {
    const uQuery = universeSearch.trim().toLowerCase();
    return allSettingCategories.filter(
      (cat) => selectedSettingCat === 'ALL' || cat.id === selectedSettingCat
    ).map((cat) => {
      const baseItems = allOverriddenModifiers.filter((m) => m.category === cat.id);
      if (cat.id !== 'Franchise Universe') {
        return { category: cat, items: baseItems, totalCount: baseItems.length };
      }
      const filtered = baseItems.filter((m) => {
        if (universeGenre !== 'ALL' && m.primaryTag !== universeGenre) {
          return false;
        }
        if (
          selectedUniversesOnly &&
          !state.selectedSettingModifierIds.includes(m.id)
        ) {
          return false;
        }
        if (uQuery) {
          const haystack = [
            m.title,
            m.universe ?? '',
            m.primaryTag ?? '',
            m.description,
            ...(m.requires ?? []),
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(uQuery)) return false;
        }
        return true;
      });
      return { category: cat, items: filtered, totalCount: baseItems.length };
    });
  }, [
    allSettingCategories,
    selectedSettingCat,
    allOverriddenModifiers,
    universeGenre,
    universeSearch,
    selectedUniversesOnly,
    state.selectedSettingModifierIds,
  ]);

  const customSettingEntries = useMemo(
    () => state.customSectionEntries.filter((entry) => entry.section === 'setting'),
    [state.customSectionEntries]
  );

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (!quickAdd) return;
    const id = `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: SectionEntryOption = {
      id,
      section: 'setting',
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
      ...SETTING_MODIFIER_OPTIONS.filter((m) => m.category === quickAdd.categoryId).map((m) => m.id),
      ...customSettingEntries
        .filter((e) => (e.category ?? '') === quickAdd.categoryId)
        .map((e) => e.id),
    ];
    insertCardIdAt(`setting:${quickAdd.categoryId}`, currentIds, id, quickAdd.index);
    setQuickAdd(null);
  };

  const handleQuickAddSectionCreate = (draft: QuickAddSectionDraft) => {
    if (quickAddSectionIndex === null) return;
    const id = makeCustomSectionId('custom-set-cat');
    const nextList = addCustomSection('setting', {
      id,
      title: draft.title,
      description: draft.subtitle || 'Custom setting modifier section.',
      isCustom: true,
    });
    setCustomSettingCats(nextList);
    insertCardIdAt(
      SECTION_ORDER_KEYS.setting,
      allSettingCategories.map((c) => c.id),
      id,
      quickAddSectionIndex
    );
    setSelectedSettingCat(id);
    setQuickAddSectionIndex(null);
  };

  const handleDeleteCustomSection = (id: string) => {
    const nextList = removeCustomSection('setting', id);
    setCustomSettingCats(nextList);
    removeCardIdsFromOrder(SECTION_ORDER_KEYS.setting, [id]);
    if (selectedSettingCat === id) setSelectedSettingCat('ALL');
  };

  const settingHeaderKey = sectionOverrideKey('setting');
  const settingHeader = resolveSectionHeader(state.entryOverrides, settingHeaderKey, {
    eyebrow: `Setting Section · ${allSettingCategories.length} Modifier Domains`,
    title: 'Setting & World Modifiers',
    subtitle:
      'Multi-select from 60+ sci-fi, fantasy, superhero, and anime Franchise Universes plus world, biological, historical, power, organizational, and cultural modifiers.',
  });

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="setting-module-heading"
        className="rounded-md border border-[#CA8A04] bg-[#060910] p-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#856414]/50 pb-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              <InlineEditField
                testId="edit-section-eyebrow-setting"
                editScope="section"
                value={settingHeader.eyebrow}
                fieldLabel="Section Eyebrow"
                mode="text"
                allowEmpty
                onCommit={(nextVal) =>
                  onUpdateOverride(settingHeaderKey, { universe: nextVal })
                }
              />
            </p>
            <h2
              id="setting-module-heading"
              className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
            >
              <InlineEditField
                testId="edit-panel-title-setting"
                editScope="section"
                value={settingHeader.title}
                fieldLabel="Section Title"
                mode="text"
                inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                onCommit={(nextVal) =>
                  onUpdateOverride(settingHeaderKey, { title: nextVal })
                }
              />
            </h2>
            <div className="mt-1 text-sm text-[#CBD5E1]">
              <InlineEditField
                testId="edit-panel-subtitle-setting"
                editScope="section"
                value={settingHeader.subtitle}
                fieldLabel="Section Subtitle"
                mode="textarea"
                allowEmpty
                block
                onCommit={(nextVal) =>
                  onUpdateOverride(settingHeaderKey, { description: nextVal })
                }
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LockStateFilterBar
              value={lockFilter}
              onChange={setLockFilter}
              ariaLabel="Filter setting modifiers by lock state"
            />
            <span className="font-mono text-xs text-[#FACC15]">
              {state.selectedSettingModifierIds.length} active selections
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => setSelectedSettingCat('ALL')}
            aria-pressed={selectedSettingCat === 'ALL'}
            className={`w-full rounded border px-4 py-2.5 text-center font-display text-lg font-semibold tracking-wide transition-colors ${
              selectedSettingCat === 'ALL'
                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
            }`}
          >
            ALL ({SETTING_MODIFIER_OPTIONS.length + customSettingEntries.length})
          </button>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {allSettingCategories.map((cat) => {
              const { key: catKey, resolved } = getSettingCatMeta(cat);
              const isSelected = selectedSettingCat === cat.id;
              const selectedInCat =
                SETTING_MODIFIER_OPTIONS.filter(
                  (m) =>
                    m.category === cat.id &&
                    state.selectedSettingModifierIds.includes(m.id)
                ).length +
                customSettingEntries.filter(
                  (e) =>
                    (e.category ?? '') === cat.id &&
                    state.selectedSettingModifierIds.includes(e.id)
                ).length;
              const totalInCat =
                SETTING_MODIFIER_OPTIONS.filter((m) => m.category === cat.id).length +
                customSettingEntries.filter((e) => (e.category ?? '') === cat.id).length;
              return (
                <div
                  key={cat.id}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    if (isInteractiveChild(e.target)) return;
                    setSelectedSettingCat(cat.id);
                  }}
                  onKeyDown={(e) => {
                    if (isInteractiveChild(e.target)) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedSettingCat(cat.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                      : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
                  }`}
                >
                  <span className="truncate">
                    <InlineEditField
                      testId={`edit-setting-cat-btn-${cat.id}`}
                      editScope="section"
                      value={resolved.title}
                      fieldLabel="Setting Category Title"
                      mode="text"
                      onCommit={(nextVal) => onUpdateOverride(catKey, { title: nextVal })}
                    />
                  </span>
                  <span className="font-mono shrink-0 text-[11px] text-[#FDE047]">
                    {selectedInCat > 0 ? `${selectedInCat}/${totalInCat}` : `(${totalInCat})`}
                  </span>
                </div>
              );
            })}
          </div>

          {showQuickAdd && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setQuickAddSectionIndex(allSettingCategories.length)}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#856414] px-3 py-1 text-[11px] font-medium text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Insert setting section here</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="space-y-4">
        <InsertSectionStrip
          ariaLabel="Insert a setting section before the first category"
          label="Insert section here"
          onInsert={() => setQuickAddSectionIndex(0)}
        />

        {visibleSettingGroups.map(({ category, items, totalCount }) => {
          const { key: catKey, resolved: catResolved } = getSettingCatMeta(category);
          const fullIdx = allSettingCategories.findIndex((c) => c.id === category.id);
          const customForCat = customSettingEntries.filter(
            (entry) => (entry.category ?? '') === category.id
          );
          const displayCount = items.length + customForCat.length;
          return (
            <React.Fragment key={category.id}>
              <section className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#856414]/60 pb-2.5">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                      <InlineEditField
                        testId={`edit-setting-cat-title-${category.id}`}
                        editScope="section"
                        value={catResolved.title}
                        fieldLabel="Setting Category Title"
                        mode="text"
                        inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                        onCommit={(nextVal) => onUpdateOverride(catKey, { title: nextVal })}
                      />{' '}
                      <span className="font-mono text-sm font-normal text-[#CA8A04]">
                        ({displayCount}
                        {items.length !== totalCount ? ` / ${totalCount}` : ''})
                      </span>
                    </h3>
                    <div className="mt-0.5 text-sm text-[#CBD5E1]">
                      <InlineEditField
                        testId={`edit-setting-cat-desc-${category.id}`}
                        editScope="section"
                        value={catResolved.subtitle}
                        fieldLabel="Setting Category Description"
                        mode="textarea"
                        allowEmpty
                        block
                        onCommit={(nextVal) => onUpdateOverride(catKey, { description: nextVal })}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {category.id === 'Franchise Universe' && (
                      <button
                        type="button"
                        onClick={onOpenCharacterOrigins}
                        className="text-xs font-medium text-[#93C5FD] underline underline-offset-4 hover:text-[#FACC15]"
                      >
                        Open 32-Franchise Origins ({activeOriginLabel ?? 'Unassigned'})
                      </button>
                    )}
                    {category.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomSection(category.id)}
                        className="rounded border border-[#856414] px-2 py-0.5 text-[10px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
                      >
                        Remove Section
                      </button>
                    )}
                  </div>
                </div>

                {category.id === 'Franchise Universe' && (
                  <div
                    data-testid="franchise-universe-toolbar"
                    className="space-y-3 rounded-md border border-[#856414]/70 bg-[#060910] p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="relative flex-1">
                        <label htmlFor="universe-search" className="sr-only">
                          Search Franchise Universes
                        </label>
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CA8A04]"
                          aria-hidden="true"
                        />
                        <input
                          id="universe-search"
                          type="search"
                          value={universeSearch}
                          onChange={(e) => setUniverseSearch(e.target.value)}
                          placeholder="Search 60+ universes (e.g., Worm, Wheel of Time, Star Wars, Naruto, Dune)..."
                          className="w-full rounded border border-[#856414] bg-black py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedUniversesOnly((prev) => !prev)}
                        aria-pressed={selectedUniversesOnly}
                        className={`rounded border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          selectedUniversesOnly
                            ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                            : 'border-[#856414] bg-black text-[#CBD5E1] hover:border-[#FACC15]'
                        }`}
                      >
                        Selected Worlds ({selectedUniverseCount})
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {UNIVERSE_GENRE_TABS.map((tab) => {
                        const count =
                          tab === 'ALL'
                            ? franchiseUniverseAll.length
                            : franchiseUniverseAll.filter((m) => m.primaryTag === tab).length;
                        const active = universeGenre === tab;
                        return (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setUniverseGenre(tab)}
                            aria-pressed={active}
                            className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                                : 'border-[#856414]/80 bg-black text-[#CBD5E1] hover:border-[#CA8A04] hover:text-[#FACC15]'
                            }`}
                          >
                            {tab === 'ALL' ? 'All Worlds' : tab} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {items.length === 0 && customForCat.length === 0 && !category.isCustom ? (
                  <div className="rounded-md border border-[#856414] bg-[#060910] p-8 text-center">
                    <p className="font-display text-xl font-semibold text-[#FACC15]">
                      No matching universes
                    </p>
                    <p className="mt-1 text-xs text-[#CBD5E1]">
                      Clear the universe search or reset genre filters to view all{' '}
                      {totalCount} entries.
                    </p>
                  </div>
                ) : (
                  <ReorderableCardGrid
                    orderKey={`setting:${category.id}`}
                    items={[
                      ...items.map((mod) => {
                        const isSelected = state.selectedSettingModifierIds.includes(mod.id);
                        const hasOverride = Boolean(state.entryOverrides?.[mod.id]);
                        const universeLabel =
                          mod.universe ??
                          (mod.category === 'Franchise Universe' ? mod.title : 'Universal');
                        const primaryTag = mod.primaryTag ?? mod.category;
                        const requiresValue = (mod.requires ?? []).join(', ');
                        const reqCheck = areRequirementsMet(
                          mod,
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

                        if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) {
                          return null;
                        }
                        const failureReason = formatRequirementFailure(reqCheck);
                        const cpTone =
                          mod.cpDelta < 0
                            ? 'text-[#93C5FD]'
                            : mod.cpDelta > 0
                            ? 'text-[#FBBF24]'
                            : 'text-[#CBD5E1]';

                        const tagSelectOptions = Array.from(
                          new Set<string>([
                            primaryTag,
                            ...SETTING_TAG_OPTIONS,
                            ...(['System', 'Meta Perk'] as CyoaTag[]),
                          ])
                        );

                        return {
                          id: mod.id,
                          node: (
                            <article
                              key={mod.id}
                              data-testid={`setting-card-${mod.id}`}
                              data-selected={isSelected ? 'true' : 'false'}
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
                                  entryId={mod.id}
                                  title={mod.title}
                                  isSelected={isSelected}
                                  isLocked={!reqCheck.met}
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <InlineEditField
                                      testId={`edit-universe-${mod.id}`}
                                      value={universeLabel}
                                      fieldLabel="Universe / Setting"
                                      mode="text"
                                      placeholder="e.g., Worm, Universal"
                                      onCommit={(nextVal) =>
                                        onUpdateOverride(mod.id, { universe: nextVal })
                                      }
                                    />
                                    <span aria-hidden="true">·</span>
                                    <InlineEditField
                                      testId={`edit-tag-${mod.id}`}
                                      value={primaryTag}
                                      fieldLabel="Primary Tag"
                                      mode="tag-select"
                                      selectOptions={tagSelectOptions}
                                      onCommit={(nextVal) =>
                                        onUpdateOverride(mod.id, { primaryTag: nextVal })
                                      }
                                    />
                                  </div>
                                  <span
                                    className={`font-mono font-semibold whitespace-nowrap shrink-0 ${cpTone}`}
                                  >
                                    <InlineEditField
                                      testId={`edit-cp-${mod.id}`}
                                      value={String(mod.cpDelta)}
                                      fieldLabel="Choice Points"
                                      mode="text"
                                      placeholder="-10 cost or 10 gain"
                                      inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                                      renderDisplay={() => formatCpDelta(mod.cpDelta)}
                                      onCommit={(nextVal) => {
                                        const parsed = parseCpInput(nextVal);
                                        if (parsed !== null) {
                                          onUpdateOverride(mod.id, { cpDelta: parsed });
                                        }
                                      }}
                                    />
                                  </span>
                                </div>

                                <h4 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
                                  <InlineEditField
                                    testId={`edit-title-${mod.id}`}
                                    value={mod.title}
                                    fieldLabel="Title"
                                    mode="text"
                                    displayClassName="block"
                                    inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                                    onCommit={(nextVal) =>
                                      onUpdateOverride(mod.id, { title: nextVal })
                                    }
                                  />
                                </h4>

                                <div className="mt-1 text-xs">
                                  <InlineEditField
                                    testId={`edit-prereq-${mod.id}`}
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
                                      onUpdateOverride(mod.id, {
                                        requires: parsePrerequisitesInput(nextVal),
                                      })
                                    }
                                  />
                                </div>

                                <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
                                  <InlineEditField
                                    testId={`edit-description-${mod.id}`}
                                    value={mod.description}
                                    fieldLabel="Description"
                                    mode="textarea"
                                    block
                                    renderDisplay={() => (
                                      <CardDescription text={mod.description} />
                                    )}
                                    onCommit={(nextVal) =>
                                      onUpdateOverride(mod.id, { description: nextVal })
                                    }
                                  />
                                </div>
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
                                <div>
                                  {hasOverride && (
                                    <button
                                      type="button"
                                      onClick={() => onClearOverride(mod.id)}
                                      aria-label={`Reset edits for ${mod.title}`}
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
                                    aria-label={`${mod.title} locked, ${failureReason || 'requirements not met'}`}
                                    className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
                                  >
                                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Locked</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onToggleSettingModifier(mod.id)}
                                    aria-pressed={isSelected}
                                    aria-label={
                                      isSelected ? `Remove ${mod.title}` : `Select ${mod.title}`
                                    }
                                    className={`inline-flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                      isSelected
                                        ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                                        : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
                                    }`}
                                  >
                                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                                    <span>{isSelected ? 'Active' : 'Select'}</span>
                                  </button>
                                )}
                              </div>
                            </article>
                          ),
                        };
                      }),
                      ...customForCat.map((entry) => {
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
                            state.selectedSettingModifierIds.includes(entry.id),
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
                              isSelected={state.selectedSettingModifierIds.includes(entry.id)}
                              missingRequirements={reqCheck.met ? [] : reqCheck.missing}
                              forbiddenRequirements={reqCheck.forbidden}
                              requirementSummary={reqCheck.summary}
                              onUpdate={onUpdateCustomSectionEntry}
                              onToggle={onToggleCustomEntry}
                              onDelete={onDeleteCustomEntry}
                            />
                          ),
                        };
                      }),
                    ].filter((item): item is NonNullable<typeof item> => item !== null)}
                    onQuickAdd={
                      onAddCustomSectionEntry
                        ? (index) =>
                            setQuickAdd({
                              categoryId: category.id,
                              label: catResolved.title,
                              index,
                            })
                        : undefined
                    }
                  />
                )}
              </section>

              <InsertSectionStrip
                ariaLabel={`Insert a setting section after ${catResolved.title}`}
                label="Insert section here"
                onInsert={() => setQuickAddSectionIndex(fullIdx + 1)}
              />
            </React.Fragment>
          );
        })}
      </div>

      <QuickAddChoiceModal
        isOpen={quickAdd !== null}
        heading={
          quickAdd
            ? `Insert a custom modifier into ${quickAdd.label} at position ${quickAdd.index + 1}.`
            : ''
        }
        onClose={() => setQuickAdd(null)}
        onCreate={handleQuickAddCreate}
      />

      <QuickAddSectionModal
        isOpen={quickAddSectionIndex !== null}
        modalTitle="Insert Setting Section"
        heading={
          quickAddSectionIndex !== null
            ? `Insert a custom setting modifier section at position ${quickAddSectionIndex + 1}.`
            : ''
        }
        titlePlaceholder="e.g., Cosmic Laws"
        subtitlePlaceholder="Describe the modifiers in this section..."
        onClose={() => setQuickAddSectionIndex(null)}
        onCreate={handleQuickAddSectionCreate}
      />
    </div>
  );
};
