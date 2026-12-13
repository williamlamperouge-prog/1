import React, { useMemo, useState } from 'react';
import { Check, Lock, RotateCcw, Search } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaTag,
  EntryOverride,
  FranchiseEntry,
  SettingCategory,
} from '../types/cyoa';
import {
  SCENARIO_OPTIONS,
  SETTING_CATEGORIES,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import {
  applyScenarioOverride,
  applySettingOverride,
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  findOriginById,
  formatCpDelta,
  parseCpInput,
  parsePrerequisitesInput,
} from '../utils/cyoaEngine';
import { InlineEditField } from './InlineEditField';
import { LoreText } from './LoreText';

const SCENARIO_TAG_OPTIONS: string[] = [
  'Scenario',
  'System',
  'Meta Perk',
  'Social',
  'Enemy',
  'Movement',
  'Behaviour',
];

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

const UNIVERSE_GENRE_TABS: UniverseGenreFilter[] = [
  'ALL',
  'Sci-Fi',
  'Fantasy',
  'Superhero',
  'Anime & Isekai',
  'Crossover Rules',
];

interface ScenarioPanelProps {
  state: BuildState;
  groups?: CyoaGroup[];
  franchises?: FranchiseEntry[];
  onSelectScenario: (scenarioId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
}

export const ScenarioPanel: React.FC<ScenarioPanelProps> = ({
  state,
  groups = [],
  franchises = [],
  onSelectScenario,
  onUpdateOverride,
  onClearOverride,
}) => {
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const originHit = findOriginById(
    state.selectedOriginId,
    franchises,
    state.entryOverrides
  );
  const activeOrigin = originHit?.origin ?? null;
  const entryIds = collectAllSelectedEntryIds(state);

  return (
    <section
      aria-labelledby="scenario-module-heading"
      className="rounded-md border border-[#CA8A04] bg-[#060910] p-6"
    >
      <div className="border-b border-[#856414]/50 pb-4">
        <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
          Scenario · Insertion Timing
        </p>
        <h2
          id="scenario-module-heading"
          className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
        >
          At what point will you arrive?
        </h2>
        <p className="mt-1 text-sm text-[#CBD5E1]">
          Choose your temporal insertion point relative to canon events. Early arrival
          provides preparation time; crisis insertion awards extra Choice Points.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {SCENARIO_OPTIONS.map((rawScenario) => {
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
            state.selectedScenarioId
          );

          const cpTone =
            scenario.cpDelta < 0
              ? 'text-[#93C5FD]'
              : scenario.cpDelta > 0
              ? 'text-[#FBBF24]'
              : 'text-[#CBD5E1]';
          return (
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
                          {!reqCheck.met
                            ? ` (Locked — missing ${reqCheck.missing.join(', ')})`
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
                      <p>
                        <LoreText text={scenario.summary} />
                      </p>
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
                    aria-label={`${scenario.title} locked, requires ${reqCheck.missing.join(', ')}`}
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
          );
        })}
      </div>
    </section>
  );
};

interface SettingPanelProps {
  state: BuildState;
  groups?: CyoaGroup[];
  franchises?: FranchiseEntry[];
  activeOriginLabel: string | null;
  onToggleSettingModifier: (modifierId: string) => void;
  onOpenCharacterOrigins: () => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
}

export const SettingPanel: React.FC<SettingPanelProps> = ({
  state,
  groups = [],
  franchises = [],
  activeOriginLabel,
  onToggleSettingModifier,
  onOpenCharacterOrigins,
  onUpdateOverride,
  onClearOverride,
}) => {
  const [selectedSettingCat, setSelectedSettingCat] = useState<SettingCategory | 'ALL'>(
    'ALL'
  );
  const [universeGenre, setUniverseGenre] = useState<UniverseGenreFilter>('ALL');
  const [universeSearch, setUniverseSearch] = useState('');
  const [selectedUniversesOnly, setSelectedUniversesOnly] = useState(false);

  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const originHit = findOriginById(
    state.selectedOriginId,
    franchises,
    state.entryOverrides
  );
  const activeOrigin = originHit?.origin ?? null;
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
    return SETTING_CATEGORIES.filter(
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
    selectedSettingCat,
    allOverriddenModifiers,
    universeGenre,
    universeSearch,
    selectedUniversesOnly,
    state.selectedSettingModifierIds,
  ]);

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="setting-module-heading"
        className="rounded-md border border-[#CA8A04] bg-[#060910] p-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#856414]/50 pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              Setting Section · 9 Modifier Domains
            </p>
            <h2
              id="setting-module-heading"
              className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
            >
              Setting &amp; World Modifiers
            </h2>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              Multi-select from 60+ sci-fi, fantasy, superhero, and anime Franchise Universes
              plus world, biological, historical, power, organizational, and cultural
              modifiers.
            </p>
          </div>
          <span className="font-mono text-xs text-[#FACC15]">
            {state.selectedSettingModifierIds.length} active selections
          </span>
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
            ALL ({SETTING_MODIFIER_OPTIONS.length})
          </button>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SETTING_CATEGORIES.map((cat) => {
              const isSelected = selectedSettingCat === cat.id;
              const selectedInCat = SETTING_MODIFIER_OPTIONS.filter(
                (m) =>
                  m.category === cat.id &&
                  state.selectedSettingModifierIds.includes(m.id)
              ).length;
              const totalInCat = SETTING_MODIFIER_OPTIONS.filter(
                (m) => m.category === cat.id
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedSettingCat(cat.id)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between gap-2 rounded border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                      : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15]'
                  }`}
                >
                  <span className="truncate">{cat.id}</span>
                  <span className="font-mono shrink-0 text-[11px] text-[#FDE047]">
                    {selectedInCat > 0 ? `${selectedInCat}/${totalInCat}` : `(${totalInCat})`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="space-y-10">
        {visibleSettingGroups.map(({ category, items, totalCount }) => (
          <section key={category.id} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#856414]/60 pb-2.5">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                  {category.id}{' '}
                  <span className="font-mono text-sm font-normal text-[#CA8A04]">
                    ({items.length}
                    {items.length !== totalCount ? ` / ${totalCount}` : ''})
                  </span>
                </h3>
                <p className="mt-0.5 text-sm text-[#CBD5E1]">
                  {category.description}
                </p>
              </div>
              {category.id === 'Franchise Universe' && (
                <button
                  type="button"
                  onClick={onOpenCharacterOrigins}
                  className="text-xs font-medium text-[#93C5FD] underline underline-offset-4 hover:text-[#FACC15]"
                >
                  Open 32-Franchise Origins ({activeOriginLabel ?? 'Unassigned'})
                </button>
              )}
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

            {items.length === 0 ? (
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
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {items.map((mod) => {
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
                    state.selectedScenarioId
                  );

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

                  return (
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
                            {mod.rating === 'mature' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#FB923C]">Mature</span>
                              </>
                            )}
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
                                  {!reqCheck.met
                                    ? ` (Locked — missing ${reqCheck.missing.join(', ')})`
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
                              <p>
                                <LoreText text={mod.description} />
                              </p>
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
                            aria-label={`${mod.title} locked, requires ${reqCheck.missing.join(', ')}`}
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
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};
