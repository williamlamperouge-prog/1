import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Folder, FolderOpen, List, Search, RotateCcw } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  EntryOverride,
  FranchiseEntry,
} from '../types/cyoa';
import {
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  getActiveOrigins,
  combineGroups,
  type CompendiumFilters,
} from '../utils/cyoaEngine';
import {
  clearCardContainers,
  insertCardIdAt,
  insertCardIdsAt,
  loadCardContainers,
  removeCardIdsFromOrder,
  setCardContainers,
} from '../utils/cardOrder';
import { readRaw, readJson, StorageKeys, writeJson, writeRaw } from '../utils/storage';
import { useWorkerFilterGroups } from '../utils/useWorkerFilterGroups';
import { OptionCard } from './OptionCard';
import { ReorderableCardGrid, type CrossGridDropPayload } from './ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';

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
  onAddCustomOption?: (groupId: string, option: CyoaOption) => void;
  onMoveCustomOptionsToGroup?: (optionIds: string[], targetGroupId: string) => void;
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

type CompendiumLayout = 'list' | 'folders';

function loadLayout(): CompendiumLayout {
  return readRaw(StorageKeys.COMPENDIUM_LAYOUT) === 'folders' ? 'folders' : 'list';
}

function loadFolderState(): Record<string, boolean> {
  const parsed = readJson(StorageKeys.FOLDER_STATE);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
  const state: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof value === 'boolean') state[key] = value;
  }
  return state;
}

function saveFolderState(state: Record<string, boolean>): void {
  // Storage failures are reported centrally by the storage module.
  writeJson(StorageKeys.FOLDER_STATE, state);
}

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
  onAddCustomOption,
  onMoveCustomOptionsToGroup,
}) => {
  const [quickAdd, setQuickAdd] = useState<{
    groupId: string;
    groupTitle: string;
    index: number;
  } | null>(null);
  const [layout, setLayout] = useState<CompendiumLayout>(loadLayout);
  const [folderState, setFolderState] = useState<Record<string, boolean>>(loadFolderState);
  const [cardContainers, setCardContainersState] = useState<Record<string, string>>(() =>
    loadCardContainers('compendium')
  );

  useEffect(() => {
    writeRaw(StorageKeys.COMPENDIUM_LAYOUT, layout);
  }, [layout]);

  const toggleFolder = (key: string) => {
    setFolderState((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveFolderState(next);
      return next;
    });
  };

  const isFolderOpen = (key: string, defaultOpen: boolean) =>
    folderState[key] ?? defaultOpen;

  const combinedGroups = useMemo(() => combineGroups(groups, state.customGroups), [groups, state.customGroups]);

  const homeGroupByOptionId = useMemo(() => {
    const map = new Map<string, string>();
    for (const group of combinedGroups) {
      for (const opt of group.options) {
        map.set(opt.id, group.id);
      }
    }
    return map;
  }, [combinedGroups]);

  const customOptionIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const group of state.customGroups) {
      for (const opt of group.options) {
        set.add(opt.id);
      }
    }
    return set;
  }, [state.customGroups]);

  const allGroups = useMemo(() => {
    const entries = Object.entries(cardContainers);
    if (entries.length === 0) return combinedGroups;
    const validGroupIds = new Set(combinedGroups.map((g) => g.id));
    const movedOptions = new Map<string, CyoaOption[]>();
    const moveTarget = new Map<string, string>();
    for (const [optId, targetGroupId] of entries) {
      if (!customOptionIdSet.has(optId) && validGroupIds.has(targetGroupId)) {
        const homeId = homeGroupByOptionId.get(optId);
        if (homeId && homeId !== targetGroupId) {
          moveTarget.set(optId, targetGroupId);
        }
      }
    }
    if (moveTarget.size === 0) return combinedGroups;
    const stripped = combinedGroups.map((group) => {
      const remaining: CyoaOption[] = [];
      for (const opt of group.options) {
        const target = moveTarget.get(opt.id);
        if (target) {
          const list = movedOptions.get(target) ?? [];
          list.push(opt);
          movedOptions.set(target, list);
        } else {
          remaining.push(opt);
        }
      }
      return remaining.length === group.options.length ? group : { ...group, options: remaining };
    });
    return stripped.map((group) => {
      const additions = movedOptions.get(group.id);
      if (!additions || additions.length === 0) return group;
      return { ...group, options: [...group.options, ...additions] };
    });
  }, [combinedGroups, cardContainers, customOptionIdSet, homeGroupByOptionId]);

  const movedCount = useMemo(
    () =>
      Object.entries(cardContainers).filter(([optId, targetGroupId]) => {
        const homeId = homeGroupByOptionId.get(optId);
        return !customOptionIdSet.has(optId) && homeId && homeId !== targetGroupId;
      }).length,
    [cardContainers, homeGroupByOptionId, customOptionIdSet]
  );

  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  // Filtering (including search matching) runs off the main thread when a
  // worker is available, keeping typing smooth as the catalog grows.
  const visibleGroups = useWorkerFilterGroups(allGroups, state, franchises, filters);

  const handleCrossGridDrop = ({
    sourceOrderKey,
    movingIds,
    targetOrderKey,
    insertAt,
  }: CrossGridDropPayload) => {
    const prefix = 'compendium:';
    if (!targetOrderKey.startsWith(prefix)) return;
    const targetGroupId = targetOrderKey.slice(prefix.length);
    const targetGroup = allGroups.find((g) => g.id === targetGroupId);
    if (!targetGroup) return;

    removeCardIdsFromOrder(sourceOrderKey, movingIds);
    insertCardIdsAt(
      targetOrderKey,
      targetGroup.options.map((o) => o.id),
      movingIds,
      insertAt
    );

    const customMovingIds = movingIds.filter((id) => customOptionIdSet.has(id));
    const builtInMovingIds = movingIds.filter((id) => !customOptionIdSet.has(id));

    if (builtInMovingIds.length > 0) {
      const nextMap = setCardContainers(
        'compendium',
        builtInMovingIds,
        targetGroupId,
        homeGroupByOptionId
      );
      setCardContainersState(nextMap);
    }
    if (customMovingIds.length > 0 && onMoveCustomOptionsToGroup) {
      onMoveCustomOptionsToGroup(customMovingIds, targetGroupId);
    }
  };

  const handleResetMovedCards = () => {
    clearCardContainers('compendium');
    setCardContainersState({});
  };

  const resetFilters = () => {
    onUpdateFilters({
      searchQuery: '',
      selectedTag: 'All',
      selectionFilter: 'all',
      chapterFilter: 'All',
      polarityFilter: 'all',
    });
  };

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (!quickAdd) return;
    const id = `custom-opt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const option: CyoaOption = {
      id,
      title: draft.title,
      universe: draft.universe,
      tags: [],
      cpDelta: draft.cpDelta,
      description: draft.description,
      isCustom: true,
    };
    if (draft.requires.length > 0) option.requires = draft.requires;
    onAddCustomOption?.(quickAdd.groupId, option);
    const targetGroup = allGroups.find((g) => g.id === quickAdd.groupId);
    if (targetGroup) {
      insertCardIdAt(
        `compendium:${targetGroup.id}`,
        targetGroup.options.map((o) => o.id),
        id,
        quickAdd.index
      );
    }
    setQuickAdd(null);
  };

  const renderGroupBody = (group: CyoaGroup) => (
    <>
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

      <ReorderableCardGrid
        orderKey={`compendium:${group.id}`}
        dragScope="compendium"
        onCrossGridDrop={handleCrossGridDrop}
        emptyDropLabel="Drop traits here to move them into this chapter"
        items={group.options.map((option) => {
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
            state.customSectionEntries
          );
          return {
            id: option.id,
            node: (
              <OptionCard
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
            ),
          };
        })}
        onQuickAdd={
          onAddCustomOption
            ? (index) => setQuickAdd({ groupId: group.id, groupTitle: group.title, index })
            : undefined
        }
      />
    </>
  );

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

            <div
              className="flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1"
              role="group"
              aria-label="Layout mode"
            >
              {(
                [
                  { id: 'list', label: 'List', icon: List },
                  { id: 'folders', label: 'Folders', icon: Folder },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={layout === item.id}
                  title={item.id === 'folders' ? 'Side-by-side collapsible chapter folders' : 'Stacked chapter list'}
                  onClick={() => setLayout(item.id)}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    layout === item.id
                      ? 'bg-[#1B2B5C] text-[#FACC15]'
                      : 'text-[#CBD5E1] hover:text-[#FACC15]'
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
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

            {movedCount > 0 && (
              <button
                type="button"
                onClick={handleResetMovedCards}
                aria-label="Reset moved compendium cards"
                className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-xs font-medium text-[#FDE047] hover:border-[#FACC15] whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Moves ({movedCount})</span>
              </button>
            )}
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
      ) : layout === 'folders' ? (
        <FolderLayout
          groups={visibleGroups}
          isFolderOpen={isFolderOpen}
          onToggleFolder={toggleFolder}
          renderGroupBody={renderGroupBody}
        />
      ) : (
        <div className="space-y-10">
          {visibleGroups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`heading-${group.id}`}
              className="space-y-5"
            >
              <LazyMount>{renderGroupBody(group)}</LazyMount>
            </section>
          ))}
        </div>
      )}

      <QuickAddChoiceModal
        isOpen={quickAdd !== null}
        heading={
          quickAdd
            ? `Insert a custom choice into ${quickAdd.groupTitle} at position ${quickAdd.index + 1}.`
            : ''
        }
        onClose={() => setQuickAdd(null)}
        onCreate={handleQuickAddCreate}
      />
    </div>
  );
};

/** Placeholder height keeps the page from jumping while group content is deferred. */
const LAZY_PLACEHOLDER_HEIGHT = 320;

/**
 * Defers mounting expensive children until the placeholder scrolls near the viewport.
 * Mounts once and stays mounted, so scroll-back never re-mounts or flickers.
 */
function LazyMount({
  children,
  minHeight = LAZY_PLACEHOLDER_HEIGHT,
}: {
  children: React.ReactNode;
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={visible ? undefined : { minHeight }}>
      {visible ? children : null}
    </div>
  );
}

interface FolderLayoutProps {
  groups: CyoaGroup[];
  isFolderOpen: (key: string, defaultOpen: boolean) => boolean;
  onToggleFolder: (key: string) => void;
  renderGroupBody: (group: CyoaGroup) => React.ReactNode;
}

/**
 * Side-by-side collapsible chapter folders: each chapter is a folder arranged
 * in a responsive multi-column grid, and the groups inside it are nested
 * collapsible subfolders. Open/closed state persists to localStorage.
 */
function FolderLayout({
  groups,
  isFolderOpen,
  onToggleFolder,
  renderGroupBody,
}: FolderLayoutProps) {
  const chapters = useMemo(() => {
    const byChapter = new Map<string, CyoaGroup[]>();
    for (const group of groups) {
      const list = byChapter.get(group.chapter) ?? [];
      list.push(group);
      byChapter.set(group.chapter, list);
    }
    return [...byChapter.entries()];
  }, [groups]);

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {chapters.map(([chapter, chapterGroups]) => {
        const chapterKey = `chapter:${chapter}`;
        const chapterOpen = isFolderOpen(chapterKey, true);
        const entryCount = chapterGroups.reduce(
          (sum, g) => sum + g.options.length,
          0,
        );
        return (
          <section
            key={chapter}
            aria-label={`${chapter} folder`}
            className="rounded-md border border-[#856414] bg-[#060910]"
          >
            <button
              type="button"
              onClick={() => onToggleFolder(chapterKey)}
              aria-expanded={chapterOpen}
              className="flex w-full items-center justify-between gap-2 rounded-md px-4 py-3 text-left hover:bg-[#0B1226]"
            >
              <span className="flex min-w-0 items-center gap-2">
                {chapterOpen ? (
                  <FolderOpen className="h-4 w-4 shrink-0 text-[#FACC15]" aria-hidden="true" />
                ) : (
                  <Folder className="h-4 w-4 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                )}
                <span className="font-display truncate text-lg font-semibold text-[#FACC15]">
                  {chapter}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[11px] text-[#CA8A04]">
                  {chapterGroups.length} · {entryCount}
                </span>
                {chapterOpen ? (
                  <ChevronDown className="h-4 w-4 text-[#CA8A04]" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#CA8A04]" aria-hidden="true" />
                )}
              </span>
            </button>

            {chapterOpen && (
              <div className="space-y-2 border-t border-[#856414]/40 p-3">
                {chapterGroups.map((group) => {
                  const groupKey = `group:${group.id}`;
                  const groupOpen = isFolderOpen(groupKey, false);
                  return (
                    <div
                      key={group.id}
                      id={group.id}
                      className="rounded border border-[#856414]/60 bg-black"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleFolder(groupKey)}
                        aria-expanded={groupOpen}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-[#0B1226]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {groupOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                          )}
                          <span className="truncate text-sm font-medium text-[#FACC15]">
                            {group.number}. {group.title}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-[#CA8A04]">
                          {group.options.length}
                        </span>
                      </button>
                      {groupOpen && (
                        <div className="space-y-4 border-t border-[#856414]/30 p-3">
                          <p className="text-xs text-[#CBD5E1]">{group.subtitle}</p>
                          <LazyMount minHeight={240}>
                            {renderGroupBody(group)}
                          </LazyMount>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
