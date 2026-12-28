import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  EntryOverride,
  FranchiseEntry,
  PowerOption,
} from '../types/cyoa';
import {
  classifyObjectOfPowerSection,
  POWER_OPTIONS,
} from '../data/powersAndSetting';
import { CYOA_TAG_VALUES } from '../data/constants';
import {
  applyPowerOverride,
  areRequirementsMet,
  combineGroups,
  type CompendiumFilters,
} from '../utils/cyoaEngine';
import { applyTombstonesById } from '../utils/tombstones';
import {
  insertCardIdAt,
  insertCardIdsAt,
  mergeCardOrder,
  removeCardIdsFromOrder,
} from '../utils/cardOrder';
import {
  CATALOG_DRAG_SCOPE,
  clearCatalogMovesForSide,
  countCatalogMovesForSide,
  formatCompendiumToken,
  formatOopToken,
  formatPowerToken,
  parseCatalogToken,
  setCatalogCardTargets,
  useCatalogContainers,
} from '../utils/catalogTransfers';
import { matchesSearchFields } from '../utils/filterSelectors';
import {
  chapterOverrideKey,
  compendiumModuleOverrideKey,
  groupOverrideKey,
  makeCustomSectionId,
  resolveSectionHeader,
  SECTION_ORDER_KEYS,
  sectionOverrideKey,
} from '../utils/sectionLayout';
import { readRaw, readJson, StorageKeys, writeJson, writeRaw } from '../utils/storage';
import { useWorkerFilterGroups } from '../utils/useWorkerFilterGroups';
import { useCatalogSelectionContext } from '../hooks/useCatalogSelectors';
import { usePersistedSectionOrder } from '../hooks/usePersistedSectionOrder';
import { useVirtualizedSlice } from '../hooks/useVirtualizedSlice';
import { CompendiumFilterBar, type CompendiumLayout } from './catalog/CompendiumFilterBar';
import { CompendiumFolderLayout, LazyMount } from './catalog/CompendiumFolderLayout';
import { PowerOptionCard } from './catalog/PowerOptionCard';
import { InlineEditField } from './InlineEditField';
import { InsertSectionStrip } from './InsertSectionStrip';
import { OptionCard } from './OptionCard';
import { ReorderableCardGrid, type CrossGridDropPayload } from './ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { QuickAddSectionModal, type QuickAddSectionDraft } from './QuickAddSectionModal';

interface CompendiumViewProps {
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  state: BuildState;
  filters: CompendiumFilters;
  headingOverride?: {
    sectionId?: string;
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  onUpdateFilters: (next: Partial<CompendiumFilters>) => void;
  onToggleOption: (optionId: string) => void;
  onTogglePower?: (powerId: string) => void;
  onChangeRank: (optionId: string, rank: number) => void;
  onChangeCustomInput: (optionId: string, value: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomOption?: (groupId: string, option: CyoaOption) => void;
  onAddCustomGroup?: (group: CyoaGroup) => void;
  onMoveCustomOptionsToGroup?: (optionIds: string[], targetGroupId: string) => void;
  onMoveCustomOptionsToPowers?: (optionIds: string[], targetCategory: string) => void;
  onMoveCustomPowersToCompendium?: (entryIds: string[], targetGroupId: string) => void;
  onMoveCustomPowersToCategory?: (entryIds: string[], targetCategory: string) => void;
  onNotice?: (message: string) => void;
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

function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}

export const CompendiumView: React.FC<CompendiumViewProps> = ({
  groups,
  franchises,
  state,
  filters,
  headingOverride,
  onUpdateFilters,
  onToggleOption,
  onTogglePower,
  onChangeRank,
  onChangeCustomInput,
  onUpdateOverride,
  onClearOverride,
  onAddCustomOption,
  onAddCustomGroup,
  onMoveCustomOptionsToGroup,
  onMoveCustomOptionsToPowers,
  onMoveCustomPowersToCompendium,
  onMoveCustomPowersToCategory,
  onNotice,
}) => {
  const [quickAdd, setQuickAdd] = useState<{
    groupId: string;
    groupTitle: string;
    index: number;
  } | null>(null);
  const [quickAddSection, setQuickAddSection] = useState<{
    index: number;
    defaultChapter: CyoaGroup['chapter'];
  } | null>(null);
  const [groupOrder] = usePersistedSectionOrder(SECTION_ORDER_KEYS.compendium);
  const [layout, setLayout] = useState<CompendiumLayout>(loadLayout);
  const [folderState, setFolderState] = useState<Record<string, boolean>>(loadFolderState);
  const catalogContainers = useCatalogContainers();

  useEffect(() => {
    writeRaw(StorageKeys.COMPENDIUM_LAYOUT, layout);
  }, [layout]);

  const toggleFolder = (key: string, defaultOpen = false) => {
    setFolderState((prev) => {
      const current = prev[key] ?? defaultOpen;
      const next = { ...prev, [key]: !current };
      saveFolderState(next);
      return next;
    });
  };

  const isFolderOpen = (key: string, defaultOpen: boolean) =>
    folderState[key] ?? defaultOpen;

  const combinedGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups]
  );

  const customOptionIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const group of state.customGroups) {
      for (const opt of group.options) {
        set.add(opt.id);
      }
    }
    return set;
  }, [state.customGroups]);

  const customPowerIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const entry of state.customSectionEntries) {
      if (entry.section === 'powers') set.add(entry.id);
    }
    return set;
  }, [state.customSectionEntries]);

  const oopClassCacheRef = React.useRef<Map<string, string>>(new Map());
  const homeTokenMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const group of combinedGroups) {
      for (const opt of group.options) {
        if (!customOptionIdSet.has(opt.id)) {
          map.set(opt.id, formatCompendiumToken(group.id));
        }
      }
    }
    const oopCache = oopClassCacheRef.current;
    for (const rawPower of applyTombstonesById(POWER_OPTIONS, state.deletedIds)) {
      if (rawPower.category === 'Objects of Power') {
        const overridden = applyPowerOverride(rawPower, state.entryOverrides);
        const cacheKey = `${overridden.title}\0${overridden.description}`;
        let oopSection = oopCache.get(cacheKey);
        if (!oopSection) {
          oopSection = classifyObjectOfPowerSection(overridden.title, overridden.description);
          oopCache.set(cacheKey, oopSection);
        }
        map.set(rawPower.id, formatOopToken(oopSection));
      } else {
        map.set(rawPower.id, formatPowerToken(rawPower.category));
      }
    }
    return map;
  }, [combinedGroups, customOptionIdSet, state.entryOverrides, state.deletedIds]);

  const validGroupIds = useMemo(
    () => new Set(combinedGroups.map((g) => g.id)),
    [combinedGroups]
  );

  const allGroups = useMemo(() => {
    const entries = Object.entries(catalogContainers);
    if (entries.length === 0) return combinedGroups;
    const movedOptions = new Map<string, CyoaOption[]>();
    const moveOut = new Set<string>();
    const moveTarget = new Map<string, string>();
    for (const [optId, targetToken] of entries) {
      if (customOptionIdSet.has(optId)) continue;
      const homeToken = homeTokenMap.get(optId);
      const homeParsed = parseCatalogToken(homeToken);
      if (homeParsed?.surface !== 'compendium') continue;
      const parsed = parseCatalogToken(targetToken);
      if (!parsed) continue;
      if (parsed.surface === 'powers' || parsed.surface === 'oop') {
        moveOut.add(optId);
      } else if (
        parsed.surface === 'compendium' &&
        validGroupIds.has(parsed.containerId) &&
        parsed.containerId !== homeParsed.containerId
      ) {
        moveOut.add(optId);
        moveTarget.set(optId, parsed.containerId);
      }
    }
    if (moveOut.size === 0) return combinedGroups;
    const stripped = combinedGroups.map((group) => {
      const remaining: CyoaOption[] = [];
      for (const opt of group.options) {
        if (moveOut.has(opt.id)) {
          const target = moveTarget.get(opt.id);
          if (target) {
            const list = movedOptions.get(target) ?? [];
            list.push(opt);
            movedOptions.set(target, list);
          }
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
  }, [combinedGroups, catalogContainers, customOptionIdSet, homeTokenMap, validGroupIds]);

  const selectionCtx = useCatalogSelectionContext(state, allGroups, franchises);
  const { optionIndex, activeOrigins: activeOrigin, entryIds } = selectionCtx;

  const movedPowersByGroupId = useMemo(() => {
    const map = new Map<string, PowerOption[]>();
    const q = filters.searchQuery.trim();
    for (const rawPower of applyTombstonesById(POWER_OPTIONS, state.deletedIds)) {
      const parsed = parseCatalogToken(catalogContainers[rawPower.id]);
      if (parsed?.surface !== 'compendium' || !validGroupIds.has(parsed.containerId)) continue;
      const power = applyPowerOverride(rawPower, state.entryOverrides);
      const isSelected = state.selectedPowerIds.includes(power.id);
      if (filters.selectionFilter === 'selected' && !isSelected) continue;
      if (filters.selectionFilter === 'locked' || filters.selectionFilter === 'unlocked') {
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
        if (filters.selectionFilter === 'locked' && reqCheck.met) continue;
        if (filters.selectionFilter === 'unlocked' && !reqCheck.met) continue;
      }
      if (
        q &&
        !matchesSearchFields(q, [
          power.title,
          power.universe,
          power.category,
          power.primaryTag,
          ...(power.requires ?? []),
          power.description,
        ])
      ) {
        continue;
      }
      const list = map.get(parsed.containerId) ?? [];
      list.push(power);
      map.set(parsed.containerId, list);
    }
    return map;
  }, [
    catalogContainers,
    validGroupIds,
    state.entryOverrides,
    state.selectedPowerIds,
    state.selectedOptionIds,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    optionIndex,
    activeOrigin,
    entryIds,
    filters.searchQuery,
    filters.selectionFilter,
  ]);

  const movedCount = useMemo(
    () => countCatalogMovesForSide(catalogContainers, 'compendium', homeTokenMap),
    [catalogContainers, homeTokenMap]
  );

  // Defer search text updates so typing stays responsive while filtering runs.
  const deferredSearchQuery = useDeferredValue(filters.searchQuery);
  const deferredFilters = useMemo(
    () =>
      deferredSearchQuery === filters.searchQuery
        ? filters
        : { ...filters, searchQuery: deferredSearchQuery },
    [filters, deferredSearchQuery]
  );

  // Filtering (including search matching) runs off the main thread when a
  // worker is available, keeping typing smooth as the catalog grows.
  const rawVisibleGroups = useWorkerFilterGroups(allGroups, state, franchises, deferredFilters);
  const visibleGroups = useMemo(() => {
    const seenIds = new Set(rawVisibleGroups.map((g) => g.id));
    const extras: CyoaGroup[] = [];
    for (const [groupId, movedPowers] of movedPowersByGroupId.entries()) {
      if (movedPowers.length === 0 || seenIds.has(groupId)) continue;
      const group = allGroups.find((g) => g.id === groupId);
      if (!group) continue;
      if (filters.chapterFilter !== 'All' && group.chapter !== filters.chapterFilter) continue;
      extras.push({ ...group, options: [] });
      seenIds.add(groupId);
    }
    const combinedVisible = extras.length > 0 ? [...rawVisibleGroups, ...extras] : rawVisibleGroups;
    return mergeCardOrder(combinedVisible, groupOrder);
  }, [rawVisibleGroups, movedPowersByGroupId, allGroups, filters.chapterFilter, groupOrder]);

  const filterResetKey = `${filters.polarityFilter}|${filters.chapterFilter}|${filters.selectedTag}|${filters.selectionFilter}|${filters.searchQuery}`;
  const groupWindow = useVirtualizedSlice({
    totalCount: visibleGroups.length,
    initialSize: 12,
    batchSize: 12,
    disabled: layout === 'folders',
    resetKey: filterResetKey,
  });
  const windowedGroups = useMemo(
    () => visibleGroups.slice(0, groupWindow.visibleCount),
    [visibleGroups, groupWindow.visibleCount]
  );

  const getGroupDisplay = (group: CyoaGroup) => {
    const chKey = chapterOverrideKey(group.chapter);
    const chResolved = resolveSectionHeader(state.entryOverrides, chKey, {
      eyebrow: '',
      title: group.chapter,
      subtitle: '',
    });
    const grpKey = groupOverrideKey(group.id);
    const grpResolved = resolveSectionHeader(state.entryOverrides, grpKey, {
      eyebrow: `Chapter ${group.number} · ${chResolved.title}`,
      title: group.title,
      subtitle: group.subtitle,
    });
    return { grpKey, grpResolved, chResolved };
  };

  const getChapterDisplay = (chapter: CyoaGroup['chapter'] | 'All') => {
    if (chapter === 'All') return 'All';
    return resolveSectionHeader(state.entryOverrides, chapterOverrideKey(chapter), {
      eyebrow: '',
      title: chapter,
      subtitle: '',
    }).title;
  };

  const handleCrossGridDrop = ({
    sourceOrderKey,
    movingIds,
    targetOrderKey,
    insertAt,
  }: CrossGridDropPayload) => {
    const targetParsed = parseCatalogToken(targetOrderKey);
    if (!targetParsed) return;
    const sourceParsed = parseCatalogToken(sourceOrderKey);

    if (targetParsed.surface === 'compendium') {
      const targetGroup = allGroups.find((g) => g.id === targetParsed.containerId);
      if (!targetGroup) return;
      const movedPowerIds = (movedPowersByGroupId.get(targetParsed.containerId) ?? []).map(
        (p) => p.id
      );

      removeCardIdsFromOrder(sourceOrderKey, movingIds);
      insertCardIdsAt(
        targetOrderKey,
        [...targetGroup.options.map((o) => o.id), ...movedPowerIds],
        movingIds,
        insertAt
      );

      const customOptIds = movingIds.filter((id) => customOptionIdSet.has(id));
      const customPwrIds = movingIds.filter((id) => customPowerIdSet.has(id));
      const builtInIds = movingIds.filter(
        (id) => !customOptionIdSet.has(id) && !customPowerIdSet.has(id)
      );

      if (builtInIds.length > 0) {
        setCatalogCardTargets(builtInIds, targetOrderKey, homeTokenMap);
        if (sourceParsed && sourceParsed.surface !== 'compendium') {
          onNotice?.(
            `Moved ${builtInIds.length} ${builtInIds.length === 1 ? 'power' : 'powers'} into Compendium → ${targetGroup.title}. Selection, CP, edits, prerequisites, and image preserved.`
          );
        }
      }
      if (customOptIds.length > 0) {
        onMoveCustomOptionsToGroup?.(customOptIds, targetParsed.containerId);
      }
      if (customPwrIds.length > 0) {
        onMoveCustomPowersToCompendium?.(customPwrIds, targetParsed.containerId);
      }
      return;
    }

    // Fallback when a drop lands targeting a Powers/OOP key.
    removeCardIdsFromOrder(sourceOrderKey, movingIds);
    insertCardIdsAt(targetOrderKey, [], movingIds, insertAt);
    const customOptIds = movingIds.filter((id) => customOptionIdSet.has(id));
    const customPwrIds = movingIds.filter((id) => customPowerIdSet.has(id));
    const builtInIds = movingIds.filter(
      (id) => !customOptionIdSet.has(id) && !customPowerIdSet.has(id)
    );
    if (builtInIds.length > 0) {
      setCatalogCardTargets(builtInIds, targetOrderKey, homeTokenMap);
      onNotice?.(
        `Moved ${builtInIds.length} ${builtInIds.length === 1 ? 'choice' : 'choices'} into Powers → ${targetParsed.containerId}. Selection, CP, edits, prerequisites, and image preserved.`
      );
    }
    if (customOptIds.length > 0) {
      onMoveCustomOptionsToPowers?.(customOptIds, targetParsed.containerId);
    }
    if (customPwrIds.length > 0) {
      onMoveCustomPowersToCategory?.(customPwrIds, targetParsed.containerId);
    }
  };

  const handleResetMovedCards = () => {
    clearCatalogMovesForSide('compendium', homeTokenMap);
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
    const validTag =
      draft.categoryLabel &&
      (CYOA_TAG_VALUES as readonly string[]).includes(draft.categoryLabel)
        ? (draft.categoryLabel as CyoaTag)
        : null;
    const option: CyoaOption = {
      id,
      title: draft.title,
      universe: draft.universe,
      tags: validTag ? [validTag] : [],
      cpDelta: draft.cpDelta,
      description: draft.description,
      isCustom: true,
    };
    if (draft.requires.length > 0) option.requires = draft.requires;
    if (draft.grantsTags && draft.grantsTags.length > 0) option.grantsTags = draft.grantsTags;
    if (draft.customInputLabel) option.customInputLabel = draft.customInputLabel;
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

  const handleQuickAddSectionCreate = (draft: QuickAddSectionDraft) => {
    if (!quickAddSection || !onAddCustomGroup) return;
    const id = makeCustomSectionId('custom-group');
    const nextNumber = String(allGroups.length + 1).padStart(2, '0');
    const newGroup: CyoaGroup = {
      id,
      number: nextNumber,
      title: draft.title,
      subtitle: draft.subtitle || 'Custom chapter section.',
      chapter: draft.chapter ?? quickAddSection.defaultChapter,
      options: [],
      isCustom: true,
    };
    onAddCustomGroup(newGroup);
    insertCardIdAt(
      SECTION_ORDER_KEYS.compendium,
      allGroups.map((g) => g.id),
      id,
      quickAddSection.index
    );
    setQuickAddSection(null);
  };

  const openInsertSectionBefore = (groupId: string, fallbackChapter: CyoaGroup['chapter']) => {
    const orderedAll = mergeCardOrder(allGroups, groupOrder);
    const idx = orderedAll.findIndex((g) => g.id === groupId);
    setQuickAddSection({
      index: idx === -1 ? orderedAll.length : idx,
      defaultChapter: fallbackChapter,
    });
  };

  const openInsertSectionAfter = (groupId: string, fallbackChapter: CyoaGroup['chapter']) => {
    const orderedAll = mergeCardOrder(allGroups, groupOrder);
    const idx = orderedAll.findIndex((g) => g.id === groupId);
    setQuickAddSection({
      index: idx === -1 ? orderedAll.length : idx + 1,
      defaultChapter: fallbackChapter,
    });
  };

  const renderGroupBody = (group: CyoaGroup, hideHeader = false) => {
    const { grpKey, grpResolved } = getGroupDisplay(group);
    const movedPowers = movedPowersByGroupId.get(group.id) ?? [];
    const totalCount = group.options.length + movedPowers.length;
    const chapterToggleKey = `list-chapter:${group.id}`;
    const isChapterOpen = hideHeader ? true : isFolderOpen(chapterToggleKey, true);
    const bodyContent = (
      <ReorderableCardGrid
        orderKey={formatCompendiumToken(group.id)}
        dragScope={CATALOG_DRAG_SCOPE}
        onCrossGridDrop={handleCrossGridDrop}
        emptyDropLabel="Drop traits or powers here to move them into this chapter"
        items={[
          ...group.options.map((option) => {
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
                  forbiddenRequirements={reqCheck.forbidden}
                  requirementSummary={reqCheck.summary}
                  hasOverride={Boolean(state.entryOverrides?.[option.id])}
                  onToggle={onToggleOption}
                  onChangeRank={onChangeRank}
                  onChangeCustomInput={onChangeCustomInput}
                  onUpdateOverride={onUpdateOverride}
                  onClearOverride={onClearOverride}
                />
              ),
            };
          }),
          ...movedPowers.map((power) => {
            const isSelected = state.selectedPowerIds.includes(power.id);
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
                <PowerOptionCard
                  power={power}
                  isSelected={isSelected}
                  requirementsMet={reqCheck.met}
                  missingRequirements={reqCheck.missing}
                  forbiddenRequirements={reqCheck.forbidden}
                  requirementSummary={reqCheck.summary}
                  hasOverride={Boolean(state.entryOverrides?.[power.id])}
                  onToggle={onTogglePower ?? (() => {})}
                  onUpdateOverride={onUpdateOverride}
                  onClearOverride={onClearOverride}
                />
              ),
            };
          }),
        ]}
        onQuickAdd={
          onAddCustomOption
            ? (index) => setQuickAdd({ groupId: group.id, groupTitle: grpResolved.title, index })
            : undefined
        }
      />
    );

    return (
      <>
        {!hideHeader && (
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#856414]/60 pb-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                <InlineEditField
                  testId={`edit-group-eyebrow-${group.id}`}
                  editScope="chapter"
                  value={grpResolved.eyebrow}
                  fieldLabel="Chapter Label"
                  mode="text"
                  allowEmpty
                  onCommit={(nextVal) => onUpdateOverride(grpKey, { universe: nextVal })}
                />
              </p>
              <h2
                id={`heading-${group.id}`}
                className="font-display mt-1 text-3xl font-semibold text-[#FACC15]"
              >
                <span className="mr-1.5">{group.number}.</span>
                <InlineEditField
                  testId={`edit-group-title-${group.id}`}
                  editScope="chapter"
                  value={grpResolved.title}
                  fieldLabel="Chapter Title"
                  mode="text"
                  inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                  onCommit={(nextVal) => onUpdateOverride(grpKey, { title: nextVal })}
                />
              </h2>
              <div className="mt-1 text-sm text-[#CBD5E1]">
                <InlineEditField
                  testId={`edit-group-subtitle-${group.id}`}
                  editScope="chapter"
                  value={grpResolved.subtitle}
                  fieldLabel="Chapter Subtitle"
                  mode="textarea"
                  allowEmpty
                  block
                  onCommit={(nextVal) => onUpdateOverride(grpKey, { description: nextVal })}
                />
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3 self-center">
              <span className="font-mono text-xs text-[#CA8A04]">
                {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
              </span>
              <button
                type="button"
                data-testid={`toggle-chapter-${group.id}`}
                aria-expanded={isChapterOpen}
                aria-controls={`chapter-body-${group.id}`}
                aria-label={`${isChapterOpen ? 'Collapse' : 'Expand'} chapter ${group.number}. ${grpResolved.title}`}
                onClick={() => toggleFolder(chapterToggleKey, true)}
                className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-2.5 py-1 text-xs font-medium text-[#EAB308] transition-colors hover:border-[#FACC15] hover:bg-[#1B2B5C] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
              >
                {isChapterOpen ? (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {hideHeader ? (
          bodyContent
        ) : isChapterOpen ? (
          <div id={`chapter-body-${group.id}`}>
            <LazyMount>{bodyContent}</LazyMount>
          </div>
        ) : null}
      </>
    );
  };

  const resolvedHeading = headingOverride
    ? resolveSectionHeader(
        state.entryOverrides,
        sectionOverrideKey(headingOverride.sectionId ?? filters.polarityFilter),
        {
          eyebrow: headingOverride.eyebrow,
          title: headingOverride.title,
          subtitle: headingOverride.subtitle,
        }
      )
    : null;

  return (
    <div className="space-y-6">
      {headingOverride && resolvedHeading && (
        <div className="rounded-md border border-[#CA8A04] bg-[#060910] p-5">
          <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
            <InlineEditField
              testId={`edit-section-eyebrow-${headingOverride.sectionId ?? filters.polarityFilter}`}
              editScope="section"
              value={resolvedHeading.eyebrow}
              fieldLabel="Section Eyebrow"
              mode="text"
              allowEmpty
              onCommit={(nextVal) =>
                onUpdateOverride(sectionOverrideKey(headingOverride.sectionId ?? filters.polarityFilter), {
                  universe: nextVal,
                })
              }
            />
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
            <InlineEditField
              testId={`edit-panel-title-${headingOverride.sectionId ?? filters.polarityFilter}`}
              editScope="section"
              value={resolvedHeading.title}
              fieldLabel="Section Title"
              mode="text"
              inputClassName="font-display text-xl font-semibold text-[#FACC15]"
              onCommit={(nextVal) =>
                onUpdateOverride(sectionOverrideKey(headingOverride.sectionId ?? filters.polarityFilter), {
                  title: nextVal,
                })
              }
            />
          </h2>
          <div className="mt-1 text-sm text-[#CBD5E1]">
            <InlineEditField
              testId={`edit-panel-subtitle-${headingOverride.sectionId ?? filters.polarityFilter}`}
              editScope="section"
              value={resolvedHeading.subtitle}
              fieldLabel="Section Subtitle"
              mode="textarea"
              allowEmpty
              block
              onCommit={(nextVal) =>
                onUpdateOverride(sectionOverrideKey(headingOverride.sectionId ?? filters.polarityFilter), {
                  description: nextVal,
                })
              }
            />
          </div>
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
          const modKey = compendiumModuleOverrideKey(mod.id);
          const resolvedMod = resolveSectionHeader(state.entryOverrides, modKey, {
            eyebrow: '',
            title: mod.title,
            subtitle: mod.subtitle,
          });
          return (
            <div
              key={mod.id}
              role="button"
              tabIndex={0}
              onClick={(e) => {
                if (isInteractiveChild(e.target)) return;
                onUpdateFilters({
                  polarityFilter: mod.id,
                  chapterFilter: mod.id === 'drawbacks-meta' ? 'Drawbacks Meta' : 'All',
                });
              }}
              onKeyDown={(e) => {
                if (isInteractiveChild(e.target)) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onUpdateFilters({
                    polarityFilter: mod.id,
                    chapterFilter: mod.id === 'drawbacks-meta' ? 'Drawbacks Meta' : 'All',
                  });
                }
              }}
              aria-pressed={isActive}
              className={`flex cursor-pointer flex-col justify-between rounded-md border p-4 text-left transition-colors ${
                isActive
                  ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                  : 'border-[#856414] bg-black text-[#EAB308] hover:border-[#FACC15]'
              }`}
            >
              <span className="font-display text-xl font-semibold">
                <InlineEditField
                  testId={`edit-comp-mod-title-${mod.id}`}
                  editScope="section"
                  value={resolvedMod.title}
                  fieldLabel="Module Title"
                  mode="text"
                  inputClassName="font-display text-base font-semibold text-[#FACC15]"
                  onCommit={(nextVal) => onUpdateOverride(modKey, { title: nextVal })}
                />
              </span>
              <span className="mt-1 text-xs leading-snug text-[#E5E7EB]">
                <InlineEditField
                  testId={`edit-comp-mod-subtitle-${mod.id}`}
                  editScope="section"
                  value={resolvedMod.subtitle}
                  fieldLabel="Module Subtitle"
                  mode="textarea"
                  allowEmpty
                  inputClassName="text-xs"
                  onCommit={(nextVal) => onUpdateOverride(modKey, { description: nextVal })}
                />
              </span>
            </div>
          );
        })}
      </section>

      {/* Filter & Chapter Toolbar */}
      <CompendiumFilterBar
        filters={filters}
        tags={ALL_TAGS}
        chapters={CHAPTERS}
        visibleGroups={visibleGroups}
        layout={layout}
        movedCount={movedCount}
        getChapterDisplay={getChapterDisplay}
        getGroupJumpLabel={(g) => `${g.number}. ${getGroupDisplay(g).grpResolved.title}`}
        onUpdateFilters={onUpdateFilters}
        onChangeLayout={setLayout}
        onResetFilters={resetFilters}
        onResetMovedCards={handleResetMovedCards}
      />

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
        <CompendiumFolderLayout
          groups={visibleGroups}
          entryOverrides={state.entryOverrides}
          isFolderOpen={isFolderOpen}
          onToggleFolder={toggleFolder}
          onUpdateOverride={onUpdateOverride}
          onInsertSection={
            onAddCustomGroup
              ? (chapter, afterGroupId) => {
                  if (afterGroupId) {
                    openInsertSectionAfter(afterGroupId, chapter);
                  } else {
                    setQuickAddSection({ index: allGroups.length, defaultChapter: chapter });
                  }
                }
              : undefined
          }
          renderGroupBody={(group) => renderGroupBody(group, true)}
        />
      ) : (
        <div className="space-y-4">
          {onAddCustomGroup && (
            <InsertSectionStrip
              ariaLabel="Insert a section before the first chapter"
              label="Insert section here"
              onInsert={() =>
                openInsertSectionBefore(visibleGroups[0].id, visibleGroups[0].chapter)
              }
            />
          )}
          {windowedGroups.map((group) => {
            const { grpResolved } = getGroupDisplay(group);
            return (
              <React.Fragment key={group.id}>
                <section
                  id={group.id}
                  aria-labelledby={`heading-${group.id}`}
                  className="space-y-5"
                >
                  {renderGroupBody(group)}
                </section>
                {onAddCustomGroup && (
                  <InsertSectionStrip
                    ariaLabel={`Insert a section after ${grpResolved.title}`}
                    label="Insert section here"
                    onInsert={() => openInsertSectionAfter(group.id, group.chapter)}
                  />
                )}
              </React.Fragment>
            );
          })}
          {groupWindow.hasMore && (
            <div
              ref={groupWindow.sentinelRef}
              className="flex flex-wrap items-center justify-center gap-3 rounded-md border border-[#856414]/60 bg-[#060910] px-4 py-3 text-xs text-[#CBD5E1]"
            >
              <span>
                Showing {groupWindow.visibleCount} of {visibleGroups.length} chapters
              </span>
              <button
                type="button"
                onClick={groupWindow.showMore}
                className="rounded border border-[#CA8A04] px-3 py-1 font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C]"
              >
                Show {Math.min(12, groupWindow.remainingCount)} more
              </button>
              <button
                type="button"
                onClick={groupWindow.showAll}
                className="rounded border border-[#856414] px-3 py-1 font-medium text-[#E5E7EB] hover:border-[#FACC15] hover:text-[#FACC15]"
              >
                Show all ({visibleGroups.length})
              </button>
            </div>
          )}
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

      <QuickAddSectionModal
        isOpen={quickAddSection !== null}
        modalTitle="Insert Chapter Section"
        heading={
          quickAddSection
            ? `Insert a custom chapter section at position ${quickAddSection.index + 1}.`
            : ''
        }
        showChapterSelect
        defaultChapter={quickAddSection?.defaultChapter ?? 'Fate & Systems'}
        titlePlaceholder="e.g., Elemental Gifts"
        subtitlePlaceholder="What kind of perks or drawbacks belong in this chapter?"
        onClose={() => setQuickAddSection(null)}
        onCreate={handleQuickAddSectionCreate}
      />
    </div>
  );
};

