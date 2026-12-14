import React, { useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import type {
  BuildState,
  ContentRating,
  CyoaGroup,
  CyoaTag,
  EntryOverride,
  FranchiseEntry,
} from '../types/cyoa';
import {
  areRequirementsMet,
  buildCustomCatalog,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  filterGroups,
  findOriginById,
  type CompendiumFilters,
} from '../utils/cyoaEngine';
import { resolveCodexImage } from '../assets/plateImages';
import { OptionCard } from './OptionCard';

interface CompendiumViewProps {
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  state: BuildState;
  filters: CompendiumFilters;
  headingOverride?: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  onUpdateFilters: (next: Partial<CompendiumFilters>) => void;
  onToggleOption: (optionId: string) => void;
  onChangeRank: (optionId: string, rank: number) => void;
  onChangeCustomInput: (optionId: string, value: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
}

const ALL_TAGS: (CyoaTag | 'All')[] = [
  'All',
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

const CHAPTERS: (CyoaGroup['chapter'] | 'All')[] = [
  'All',
  'Mind & Psyche',
  'Form & Species',
  'Wardrobe & Restraint',
  'Fate & Systems',
  'Drawbacks Meta',
];

export const CompendiumView: React.FC<CompendiumViewProps> = ({
  groups,
  franchises,
  state,
  filters,
  headingOverride,
  onUpdateFilters,
  onToggleOption,
  onChangeRank,
  onChangeCustomInput,
  onUpdateOverride,
  onClearOverride,
}) => {
  const [failedPlates, setFailedPlates] = useState<Record<string, boolean>>({});
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const originHit = findOriginById(
    state.selectedOriginId,
    franchises,
    state.entryOverrides
  );
  const activeOrigin = originHit?.origin ?? null;
  const entryIds = collectAllSelectedEntryIds(state);

  const visibleGroups = filterGroups(allGroups, state, franchises, filters);

  const resetFilters = () => {
    onUpdateFilters({
      searchQuery: '',
      selectedTag: 'All',
      ratingFilter: 'all',
      selectionFilter: 'all',
      chapterFilter: 'All',
      polarityFilter: 'all',
    });
  };

  return (
    <div className="space-y-6">
      {headingOverride && (
        <div className="rounded-md border border-[#CA8A04] bg-[#060910] p-5">
          <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
            {headingOverride.eyebrow}
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
            {headingOverride.title}
          </h2>
          <p className="mt-1 text-sm text-[#CBD5E1]">{headingOverride.subtitle}</p>
        </div>
      )}

      {/* Perks / Drawbacks / Drawbacks Meta Sub-Module Bar */}
      <section
        aria-label="Perks and Drawbacks Modules"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {(
          [
            {
              id: 'all',
              title: 'ALL Compendium',
              subtitle: 'Browse every chapter and trait in the codex.',
            },
            {
              id: 'perks',
              title: 'Perks',
              subtitle: 'Things that help you and cost points.',
            },
            {
              id: 'drawbacks',
              title: 'Drawbacks',
              subtitle: 'Things that harm you but give you points.',
            },
            {
              id: 'drawbacks-meta',
              title: 'Drawbacks Meta',
              subtitle: 'Countdown waivers, timers, and acclimation rules.',
            },
          ] as const
        ).map((mod) => {
          const isActive = filters.polarityFilter === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() =>
                onUpdateFilters({
                  polarityFilter: mod.id,
                  chapterFilter: mod.id === 'drawbacks-meta' ? 'Drawbacks Meta' : 'All',
                })
              }
              aria-pressed={isActive}
              className={`flex flex-col justify-between rounded-md border p-4 text-left transition-colors ${
                isActive
                  ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                  : 'border-[#856414] bg-black text-[#EAB308] hover:border-[#FACC15]'
              }`}
            >
              <span className="font-display text-xl font-semibold">{mod.title}</span>
              <span className="mt-1 text-xs leading-snug text-[#E5E7EB]">
                {mod.subtitle}
              </span>
            </button>
          );
        })}
      </section>

      {/* Filter & Chapter Toolbar */}
      <section
        aria-label="Compendium filters"
        className="rounded-md border border-[#856414] bg-[#060910] p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="compendium-search"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Search perks, drawbacks, or universes
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CA8A04]"
                aria-hidden="true"
              />
              <input
                id="compendium-search"
                type="search"
                value={filters.searchQuery}
                onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
                placeholder="Search Mind-Palace, Countdown, Quarian, Gor..."
                className="w-full rounded border border-[#856414] bg-[#0B0F19] py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="tag-filter"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Trait Category
            </label>
            <select
              id="tag-filter"
              value={filters.selectedTag}
              onChange={(e) =>
                onUpdateFilters({ selectedTag: e.target.value as CyoaTag | 'All' })
              }
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
            >
              {ALL_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag === 'All' ? 'All Categories' : tag}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <span className="block text-xs font-medium text-[#CBD5E1]">
              Content Rating
            </span>
            <div className="mt-1.5 flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'sfw', label: 'SFW' },
                  { id: 'mature', label: 'Mature' },
                ] as { id: 'all' | ContentRating; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateFilters({ ratingFilter: item.id })}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filters.ratingFilter === item.id
                      ? 'bg-[#1B2B5C] text-[#FACC15] border border-[#FACC15]/70'
                      : 'text-[#CBD5E1] hover:text-[#FACC15]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#856414]/40 pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHAPTERS.map((chapter) => (
              <button
                key={chapter}
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    chapterFilter: chapter,
                    polarityFilter:
                      chapter === 'Drawbacks Meta'
                        ? 'drawbacks-meta'
                        : filters.polarityFilter === 'drawbacks-meta'
                        ? 'all'
                        : filters.polarityFilter,
                  })
                }
                className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  filters.chapterFilter === chapter
                    ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                    : 'border-transparent bg-transparent text-[#CBD5E1] hover:border-[#856414] hover:text-[#FACC15]'
                }`}
              >
                {chapter}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Jump to group"
              value=""
              onChange={(e) => {
                const target = document.getElementById(e.target.value);
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="rounded border border-[#856414] bg-[#0B0F19] px-2.5 py-1.5 text-xs font-medium text-[#E5E7EB] focus:border-[#FACC15] focus:outline-none"
            >
              <option value="" disabled>
                Jump to Group...
              </option>
              {visibleGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.number}. {g.title}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
              {(
                [
                  { id: 'all', label: 'All Traits' },
                  { id: 'unlocked', label: 'Unlocked' },
                  { id: 'selected', label: 'Selected' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateFilters({ selectionFilter: item.id })}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    filters.selectionFilter === item.id
                      ? 'bg-[#1B2B5C] text-[#FACC15]'
                      : 'text-[#CBD5E1] hover:text-[#FACC15]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              aria-label="Clear compendium filters"
              className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </section>

      {/* Group Sections */}
      {visibleGroups.length === 0 ? (
        <div className="rounded-md border border-[#856414] bg-[#060910] p-10 text-center">
          <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
            No matching codex entries
          </h3>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            Try broadening your search query, category filter, or selection view.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-medium text-[#FACC15] hover:bg-[#1E3A8A]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {visibleGroups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`heading-${group.id}`}
              className="space-y-5"
            >
              {group.plateImage && !failedPlates[group.id] && (
                <figure className="overflow-hidden rounded-md border border-[#856414] bg-[#060910]">
                  <img
                    src={resolveCodexImage(group.plateImage)}
                    alt={group.plateCaption ?? group.title}
                    onError={() =>
                      setFailedPlates((prev) => ({ ...prev, [group.id]: true }))
                    }
                    className="h-52 w-full object-cover opacity-85 sm:h-60"
                  />
                  {group.plateCaption && (
                    <figcaption className="border-t border-[#856414]/40 px-4 py-2 font-display text-sm italic text-[#CA8A04]">
                      {group.plateCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#856414]/60 pb-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                    Chapter {group.number} · {group.chapter}
                  </p>
                  <h2
                    id={`heading-${group.id}`}
                    className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
                  >
                    {group.number}. {group.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#CBD5E1]">{group.subtitle}</p>
                </div>
                <span className="font-mono text-xs text-[#CA8A04]">
                  {group.options.length}{' '}
                  {group.options.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.options.map((option) => {
                  const isSelected = state.selectedOptionIds.includes(option.id);
                  const reqCheck = areRequirementsMet(
                    option,
                    state.selectedOptionIds,
                    optionIndex,
                    activeOrigin,
                    state.selectedPowerIds,
                    entryIds,
                    state.entryOverrides,
                    state.selectedSettingModifierIds,
                    state.selectedScenarioId,
                    buildCustomCatalog(state)
                  );
                  return (
                    <OptionCard
                      key={option.id}
                      option={option}
                      isSelected={isSelected}
                      rank={state.optionRanks[option.id] ?? 1}
                      customValue={state.customInputs[option.id] ?? ''}
                      requirementsMet={reqCheck.met}
                      missingRequirements={reqCheck.missing}
                      hasOverride={Boolean(state.entryOverrides?.[option.id])}
                      onToggle={onToggleOption}
                      onChangeRank={onChangeRank}
                      onChangeCustomInput={onChangeCustomInput}
                      onUpdateOverride={onUpdateOverride}
                      onClearOverride={onClearOverride}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
