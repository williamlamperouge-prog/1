import React, { useDeferredValue, useMemo, useState } from 'react';
import { Plus, RotateCcw, Search } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  EntryOverride,
  FranchiseEntry,
  PowerCategory,
  PowerOption,
  SectionEntryOption,
} from '../types/cyoa';
import {
  classifyObjectOfPowerSection,
  OBJECTS_OF_POWER_SECTIONS,
  POWER_CATEGORIES,
  POWER_OPTIONS,
} from '../data/powersAndSetting';
import {
  applyPowerOverride,
  areRequirementsMet,
  combineGroups,
  evaluateRequirementsWithTokens,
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
import {
  addCustomSection,
  loadCustomSections,
  makeCustomSectionId,
  oopSectionOverrideKey,
  powerCategoryOverrideKey,
  reconcileCustomSections,
  removeCustomSection,
  resolveSectionHeader,
  SECTION_ORDER_KEYS,
  sectionOverrideKey,
  type CustomSectionRecord,
} from '../utils/sectionLayout';
import { matchesSearchFields, selectFilteredPowers } from '../utils/filterSelectors';
import { useCatalogSelectionContext } from '../hooks/useCatalogSelectors';
import { usePersistedSectionOrder } from '../hooks/usePersistedSectionOrder';
import { CatalogSectionHeader } from './catalog/CatalogSectionHeader';
import { CategoryMatrixHeader } from './catalog/CategoryMatrixHeader';
import { PowerOptionCard } from './catalog/PowerOptionCard';
import { CustomSectionEntryCard } from './CustomSectionEntryCard';
import { OptionCard } from './OptionCard';
import { InlineEditField } from './InlineEditField';
import { InsertSectionStrip } from './InsertSectionStrip';
import { ReorderableCardGrid, type CrossGridDropPayload } from './ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { QuickAddSectionModal, type QuickAddSectionDraft } from './QuickAddSectionModal';
import { useUiPreferences } from './UiPreferences';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from './LockStateFilterBar';

function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}

interface PowersViewProps {
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  state: BuildState;
  onTogglePower: (powerId: string) => void;
  onToggleOption?: (optionId: string) => void;
  onChangeRank?: (optionId: string, rank: number) => void;
  onChangeCustomInput?: (optionId: string, value: string) => void;
  onToggleCustomEntry: (entryId: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onMoveCustomPowersToCategory?: (entryIds: string[], targetCategory: string) => void;
  onMoveCustomOptionsToPowers?: (optionIds: string[], targetCategory: string) => void;
  onMoveCustomPowersToCompendium?: (entryIds: string[], targetGroupId: string) => void;
  onMoveCustomOptionsToGroup?: (optionIds: string[], targetGroupId: string) => void;
  onNotice?: (message: string) => void;
}

interface UnifiedCategoryMeta {
  id: string;
  description: string;
  defaultTitle?: string;
  isCustom?: boolean;
}

export const PowersView: React.FC<PowersViewProps> = ({
  groups,
  franchises,
  state,
  onTogglePower,
  onToggleOption,
  onChangeRank,
  onChangeCustomInput,
  onToggleCustomEntry,
  onDeleteCustomEntry,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onUpdateCustomSectionEntry,
  onMoveCustomPowersToCategory,
  onMoveCustomOptionsToPowers,
  onMoveCustomPowersToCompendium,
  onMoveCustomOptionsToGroup,
  onNotice,
}) => {
  const { showQuickAdd } = useUiPreferences();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedOopSection, setSelectedOopSection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [lockFilter, setLockFilter] = useState<LockStateFilter>('all');
  const [quickAdd, setQuickAdd] = useState<{
    categoryId: string;
    label: string;
    orderKey: string;
    index: number;
  } | null>(null);
  const [quickAddSection, setQuickAddSection] = useState<{
    scope: 'powers' | 'oop';
    index: number;
  } | null>(null);

  const [customPowerCats, setCustomPowerCats] = useState<CustomSectionRecord[]>(() =>
    loadCustomSections('powers')
  );
  const [customOopSecs, setCustomOopSecs] = useState<CustomSectionRecord[]>(() =>
    loadCustomSections('oop')
  );
  const [powerCatOrder] = usePersistedSectionOrder(SECTION_ORDER_KEYS.powers);
  const [oopSecOrder] = usePersistedSectionOrder(SECTION_ORDER_KEYS.oop);

  const catalogContainers = useCatalogContainers();

  const selectionCtx = useCatalogSelectionContext(state, groups, franchises);
  const { optionIndex, activeOrigins: activeOrigin, entryIds } = selectionCtx;

  const combinedGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups]
  );

  const customOptionIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const g of state.customGroups) {
      for (const opt of g.options) {
        set.add(opt.id);
      }
    }
    return set;
  }, [state.customGroups]);

  const reconciledPowerCats = useMemo<CustomSectionRecord[]>(
    () =>
      reconcileCustomSections({
        scope: 'powers',
        localSections: customPowerCats,
        entryOverrides: state.entryOverrides,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
        builtInIds: POWER_CATEGORIES.map((c) => c.id),
      }),
    [customPowerCats, state.entryOverrides, state.customSectionEntries, state.deletedIds]
  );

  const reconciledOopSecs = useMemo<CustomSectionRecord[]>(
    () =>
      reconcileCustomSections({
        scope: 'oop',
        localSections: customOopSecs,
        entryOverrides: state.entryOverrides,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
        builtInIds: OBJECTS_OF_POWER_SECTIONS.map((s) => s.id),
      }),
    [customOopSecs, state.entryOverrides, state.customSectionEntries, state.deletedIds]
  );

  const allPowerCategories = useMemo<UnifiedCategoryMeta[]>(() => {
    const merged: UnifiedCategoryMeta[] = [
      ...POWER_CATEGORIES.map((c) => ({ id: c.id as string, description: c.description })),
      ...reconciledPowerCats.map((c) => ({
        id: c.id,
        description: c.description,
        defaultTitle: c.title,
        isCustom: true,
      })),
    ];
    return mergeCardOrder(merged, powerCatOrder);
  }, [reconciledPowerCats, powerCatOrder]);

  const allOopSections = useMemo<UnifiedCategoryMeta[]>(() => {
    const merged: UnifiedCategoryMeta[] = [
      ...OBJECTS_OF_POWER_SECTIONS.map((s) => ({ id: s.id as string, description: s.description })),
      ...reconciledOopSecs.map((s) => ({
        id: s.id,
        description: s.description,
        defaultTitle: s.title,
        isCustom: true,
      })),
    ];
    return mergeCardOrder(merged, oopSecOrder);
  }, [reconciledOopSecs, oopSecOrder]);

  const validCategoryIds = useMemo(
    () => new Set<string>(allPowerCategories.map((c) => c.id)),
    [allPowerCategories]
  );

  const validOopSectionIds = useMemo(
    () => new Set<string>(allOopSections.map((s) => s.id)),
    [allOopSections]
  );

  const livePowerOptions = useMemo(
    () => applyTombstonesById(POWER_OPTIONS, state.deletedIds),
    [state.deletedIds]
  );

  const homeTokenMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of livePowerOptions) {
      const overridden = applyPowerOverride(p, state.entryOverrides);
      if (p.category === 'Objects of Power') {
        map.set(
          p.id,
          formatOopToken(classifyObjectOfPowerSection(overridden.title, overridden.description))
        );
      } else {
        map.set(p.id, formatPowerToken(p.category));
      }
    }
    for (const g of combinedGroups) {
      for (const opt of g.options) {
        if (!customOptionIdSet.has(opt.id)) {
          map.set(opt.id, formatCompendiumToken(g.id));
        }
      }
    }
    return map;
  }, [livePowerOptions, combinedGroups, customOptionIdSet, state.entryOverrides]);

  const customPowerEntries = useMemo(
    () => state.customSectionEntries.filter((e) => e.section === 'powers'),
    [state.customSectionEntries]
  );

  const customPowerIdSet = useMemo(
    () => new Set(customPowerEntries.map((e) => e.id)),
    [customPowerEntries]
  );

  const effectivePowers = useMemo(() => {
    const result: PowerOption[] = [];
    for (const p of livePowerOptions) {
      const overridden = applyPowerOverride(p, state.entryOverrides);
      const parsed = parseCatalogToken(catalogContainers[p.id]);
      if (parsed?.surface === 'compendium') {
        // Moved out into Compendium; omit from PowersView.
        continue;
      }
      if (parsed?.surface === 'oop' && validOopSectionIds.has(parsed.containerId)) {
        result.push({ ...overridden, category: 'Objects of Power' });
        continue;
      }
      if (
        parsed?.surface === 'powers' &&
        validCategoryIds.has(parsed.containerId) &&
        parsed.containerId !== p.category
      ) {
        result.push({ ...overridden, category: parsed.containerId as PowerCategory });
        continue;
      }
      result.push(overridden);
    }
    return result;
  }, [livePowerOptions, state.entryOverrides, catalogContainers, validCategoryIds, validOopSectionIds]);

  const movedOptionsByToken = useMemo(() => {
    const map = new Map<string, CyoaOption[]>();
    const q = searchQuery.trim();
    for (const g of combinedGroups) {
      for (const rawOpt of g.options) {
        if (customOptionIdSet.has(rawOpt.id)) continue;
        const parsed = parseCatalogToken(catalogContainers[rawOpt.id]);
        if (!parsed) continue;
        let token: string | null = null;
        if (
          parsed.surface === 'powers' &&
          parsed.containerId !== 'Objects of Power' &&
          validCategoryIds.has(parsed.containerId)
        ) {
          token = formatPowerToken(parsed.containerId);
        } else if (parsed.surface === 'oop' && validOopSectionIds.has(parsed.containerId)) {
          token = formatOopToken(parsed.containerId);
        }
        if (!token) continue;
        const opt = optionIndex.get(rawOpt.id) ?? rawOpt;
        if (lockFilter !== 'all') {
          const isSelected = state.selectedOptionIds.includes(opt.id);
          const reqCheck = areRequirementsMet(
            opt,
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
          if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) continue;
        }
        if (
          q &&
          !matchesSearchFields(q, [
            opt.title,
            opt.universe,
            ...opt.tags,
            ...(opt.requires ?? []),
            opt.description,
          ])
        ) {
          continue;
        }
        const list = map.get(token) ?? [];
        list.push(opt);
        map.set(token, list);
      }
    }
    return map;
  }, [
    combinedGroups,
    customOptionIdSet,
    catalogContainers,
    validCategoryIds,
    validOopSectionIds,
    optionIndex,
    searchQuery,
    lockFilter,
    state,
    activeOrigin,
    entryIds,
  ]);

  const rawMovedOptionCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    let oopTotal = 0;
    for (const g of combinedGroups) {
      for (const rawOpt of g.options) {
        if (customOptionIdSet.has(rawOpt.id)) continue;
        const parsed = parseCatalogToken(catalogContainers[rawOpt.id]);
        if (!parsed) continue;
        if (
          parsed.surface === 'powers' &&
          parsed.containerId !== 'Objects of Power' &&
          validCategoryIds.has(parsed.containerId)
        ) {
          counts.set(parsed.containerId, (counts.get(parsed.containerId) ?? 0) + 1);
        } else if (parsed.surface === 'oop' && validOopSectionIds.has(parsed.containerId)) {
          oopTotal += 1;
        }
      }
    }
    counts.set('Objects of Power', oopTotal);
    return counts;
  }, [combinedGroups, customOptionIdSet, catalogContainers, validCategoryIds, validOopSectionIds]);

  const getOopSectionForItem = (
    id: string,
    title: string,
    description: string,
    explicitCategory?: string
  ): string => {
    const parsed = parseCatalogToken(catalogContainers[id]);
    if (parsed?.surface === 'oop' && validOopSectionIds.has(parsed.containerId)) {
      return parsed.containerId;
    }
    if (explicitCategory && validOopSectionIds.has(explicitCategory)) return explicitCategory;
    return classifyObjectOfPowerSection(title, description);
  };

  const isOopPowerEntry = (entry: SectionEntryOption): boolean =>
    entry.category === 'Objects of Power' ||
    (entry.category !== undefined && validOopSectionIds.has(entry.category));

  const movedCount = useMemo(
    () => countCatalogMovesForSide(catalogContainers, 'powers', homeTokenMap),
    [catalogContainers, homeTokenMap]
  );

  const getPowerCatMeta = (cat: UnifiedCategoryMeta) => {
    const defaultTitle = cat.defaultTitle ?? cat.id;
    const key = powerCategoryOverrideKey(cat.id);
    return {
      key,
      resolved: resolveSectionHeader(state.entryOverrides, key, {
        eyebrow: '',
        title: defaultTitle,
        subtitle: cat.description,
      }),
    };
  };

  const getOopSecMeta = (sec: UnifiedCategoryMeta) => {
    const defaultTitle = sec.defaultTitle ?? sec.id;
    const key = oopSectionOverrideKey(sec.id);
    return {
      key,
      resolved: resolveSectionHeader(state.entryOverrides, key, {
        eyebrow: '',
        title: defaultTitle,
        subtitle: sec.description,
      }),
    };
  };

  const selectedCountInPowerCategory = (catId: string): number => {
    if (catId === 'Objects of Power') {
      let movedOptSelected = 0;
      for (const sec of allOopSections) {
        const movedOpts = movedOptionsByToken.get(formatOopToken(sec.id)) ?? [];
        movedOptSelected += movedOpts.filter((o) => state.selectedOptionIds.includes(o.id)).length;
      }
      return (
        effectivePowers.filter(
          (p) => p.category === 'Objects of Power' && state.selectedPowerIds.includes(p.id)
        ).length +
        customPowerEntries.filter(
          (e) => isOopPowerEntry(e) && state.selectedPowerIds.includes(e.id)
        ).length +
        movedOptSelected
      );
    }
    const movedOpts = movedOptionsByToken.get(formatPowerToken(catId)) ?? [];
    return (
      effectivePowers.filter(
        (p) => p.category === catId && state.selectedPowerIds.includes(p.id)
      ).length +
      customPowerEntries.filter(
        (e) => (e.category ?? '') === catId && state.selectedPowerIds.includes(e.id)
      ).length +
      movedOpts.filter((o) => state.selectedOptionIds.includes(o.id)).length
    );
  };

  const groupedPowers = useMemo(() => {
    const q = deferredSearchQuery.trim();
    const filteredPowers = selectFilteredPowers(
      effectivePowers,
      q,
      lockFilter,
      state,
      selectionCtx
    );
    const selectedPowerIdSet = lockFilter !== 'all' ? new Set(state.selectedPowerIds) : null;
    const grantedTokens = selectionCtx.grantedTokens;
    return allPowerCategories
      .filter((cat) => selectedCategory === 'ALL' || cat.id === selectedCategory)
      .map((cat) => {
        const items = filteredPowers.filter((p) => p.category === cat.id);
        const customMatches = customPowerEntries.filter((e) => {
          const matchesCat =
            cat.id === 'Objects of Power' ? isOopPowerEntry(e) : (e.category ?? '') === cat.id;
          if (!matchesCat) return false;
          if (lockFilter !== 'all') {
            const isSelected = selectedPowerIdSet!.has(e.id);
            const reqCheck = grantedTokens
              ? evaluateRequirementsWithTokens(e, grantedTokens)
              : areRequirementsMet(
                  e,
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
              return false;
            }
          }
          return matchesSearchFields(q, [
            e.title,
            e.universe,
            e.categoryLabel,
            ...(e.requires ?? []),
            e.description,
          ]);
        });
        const movedOptions =
          cat.id === 'Objects of Power'
            ? allOopSections.flatMap((sec) => movedOptionsByToken.get(formatOopToken(sec.id)) ?? [])
            : movedOptionsByToken.get(formatPowerToken(cat.id)) ?? [];
        return { category: cat, items, customMatches, movedOptions };
      })
      .filter(
        (entry) =>
          (!q && lockFilter === 'all') ||
          entry.items.length > 0 ||
          entry.customMatches.length > 0 ||
          entry.movedOptions.length > 0
      );
  }, [
    selectedCategory,
    deferredSearchQuery,
    lockFilter,
    effectivePowers,
    customPowerEntries,
    allPowerCategories,
    allOopSections,
    movedOptionsByToken,
    validOopSectionIds,
    state,
    selectionCtx,
    optionIndex,
    activeOrigin,
    entryIds,
  ]);

  const handleCatalogCrossGridDrop = ({
    sourceOrderKey,
    movingIds,
    targetOrderKey,
    insertAt,
  }: CrossGridDropPayload) => {
    const targetParsed = parseCatalogToken(targetOrderKey);
    if (!targetParsed) return;
    const sourceParsed = parseCatalogToken(sourceOrderKey);

    let currentTargetIds: string[] = [];
    if (targetParsed.surface === 'powers') {
      if (!validCategoryIds.has(targetParsed.containerId)) return;
      currentTargetIds = [
        ...effectivePowers.filter((p) => p.category === targetParsed.containerId).map((p) => p.id),
        ...customPowerEntries
          .filter((e) => (e.category ?? '') === targetParsed.containerId)
          .map((e) => e.id),
        ...(movedOptionsByToken.get(targetOrderKey) ?? []).map((o) => o.id),
      ];
    } else if (targetParsed.surface === 'oop') {
      if (!validOopSectionIds.has(targetParsed.containerId)) return;
      currentTargetIds = [
        ...effectivePowers
          .filter(
            (p) =>
              p.category === 'Objects of Power' &&
              getOopSectionForItem(p.id, p.title, p.description) === targetParsed.containerId
          )
          .map((p) => p.id),
        ...customPowerEntries
          .filter(
            (e) =>
              isOopPowerEntry(e) &&
              getOopSectionForItem(e.id, e.title, e.description, e.category) ===
                targetParsed.containerId
          )
          .map((e) => e.id),
        ...(movedOptionsByToken.get(targetOrderKey) ?? []).map((o) => o.id),
      ];
    }

    removeCardIdsFromOrder(sourceOrderKey, movingIds);
    insertCardIdsAt(targetOrderKey, currentTargetIds, movingIds, insertAt);

    const customOptIds = movingIds.filter((id) => customOptionIdSet.has(id));
    const customPwrIds = movingIds.filter((id) => customPowerIdSet.has(id));
    const builtInIds = movingIds.filter(
      (id) => !customOptionIdSet.has(id) && !customPowerIdSet.has(id)
    );

    if (builtInIds.length > 0) {
      setCatalogCardTargets(builtInIds, targetOrderKey, homeTokenMap);
      if (targetParsed.surface === 'compendium' && sourceParsed?.surface !== 'compendium') {
        const targetGroup = combinedGroups.find((g) => g.id === targetParsed.containerId);
        onNotice?.(
          `Moved ${builtInIds.length} ${builtInIds.length === 1 ? 'power' : 'powers'} into Compendium → ${targetGroup?.title ?? targetParsed.containerId}. Selection, CP, edits, prerequisites, and image preserved.`
        );
      } else if (
        (targetParsed.surface === 'powers' || targetParsed.surface === 'oop') &&
        sourceParsed?.surface === 'compendium'
      ) {
        onNotice?.(
          `Moved ${builtInIds.length} ${builtInIds.length === 1 ? 'choice' : 'choices'} into Powers → ${targetParsed.containerId}. Selection, CP, edits, prerequisites, and image preserved.`
        );
      }
    }

    if (customOptIds.length > 0) {
      if (targetParsed.surface === 'compendium') {
        onMoveCustomOptionsToGroup?.(customOptIds, targetParsed.containerId);
      } else {
        onMoveCustomOptionsToPowers?.(customOptIds, targetParsed.containerId);
      }
    }
    if (customPwrIds.length > 0) {
      if (targetParsed.surface === 'compendium') {
        onMoveCustomPowersToCompendium?.(customPwrIds, targetParsed.containerId);
      } else {
        onMoveCustomPowersToCategory?.(customPwrIds, targetParsed.containerId);
      }
    }
  };

  const handleResetMovedPowers = () => {
    clearCatalogMovesForSide('powers', homeTokenMap);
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
      categoryLabel: draft.categoryLabel ?? 'Custom',
      cpDelta: draft.cpDelta,
      description: draft.description,
      isCustom: true,
    };
    if (draft.requires.length > 0) entry.requires = draft.requires;
    if (draft.grantsTags && draft.grantsTags.length > 0) entry.grantsTags = draft.grantsTags;
    if (draft.customInputLabel) entry.customInputLabel = draft.customInputLabel;
    onAddCustomSectionEntry?.(entry);

    const isOop = quickAdd.orderKey.startsWith('oop:');
    const currentIds = isOop
      ? [
          ...effectivePowers
            .filter(
              (p) =>
                p.category === 'Objects of Power' &&
                getOopSectionForItem(p.id, p.title, p.description) === quickAdd.categoryId
            )
            .map((p) => p.id),
          ...customPowerEntries
            .filter(
              (e) =>
                isOopPowerEntry(e) &&
                getOopSectionForItem(e.id, e.title, e.description, e.category) === quickAdd.categoryId
            )
            .map((e) => e.id),
        ]
      : [
          ...livePowerOptions.filter((p) => p.category === quickAdd.categoryId).map((p) => p.id),
          ...state.customSectionEntries
            .filter((e) => e.section === 'powers' && (e.category ?? '') === quickAdd.categoryId)
            .map((e) => e.id),
        ];

    insertCardIdAt(quickAdd.orderKey, currentIds, id, quickAdd.index);
    setQuickAdd(null);
  };

  const handleQuickAddSectionCreate = (draft: QuickAddSectionDraft) => {
    if (!quickAddSection) return;
    if (quickAddSection.scope === 'oop') {
      const id = makeCustomSectionId('custom-oop-sec');
      const description = draft.subtitle || 'Custom Objects of Power section.';
      const nextList = addCustomSection('oop', {
        id,
        title: draft.title,
        description,
        isCustom: true,
      });
      setCustomOopSecs(nextList);
      onUpdateOverride(oopSectionOverrideKey(id), { title: draft.title, description });
      insertCardIdAt(
        SECTION_ORDER_KEYS.oop,
        allOopSections.map((s) => s.id),
        id,
        quickAddSection.index
      );
      setSelectedOopSection(id);
    } else {
      const id = makeCustomSectionId('custom-pwr-cat');
      const description = draft.subtitle || 'Custom power domain section.';
      const nextList = addCustomSection('powers', {
        id,
        title: draft.title,
        description,
        isCustom: true,
      });
      setCustomPowerCats(nextList);
      onUpdateOverride(powerCategoryOverrideKey(id), { title: draft.title, description });
      insertCardIdAt(
        SECTION_ORDER_KEYS.powers,
        allPowerCategories.map((c) => c.id),
        id,
        quickAddSection.index
      );
      setSelectedCategory(id);
    }
    setQuickAddSection(null);
  };

  const handleDeleteCustomSection = (scope: 'powers' | 'oop', id: string) => {
    const nextList = removeCustomSection(scope, id);
    if (scope === 'oop') {
      setCustomOopSecs(nextList);
      onClearOverride(oopSectionOverrideKey(id));
      removeCardIdsFromOrder(SECTION_ORDER_KEYS.oop, [id]);
      if (selectedOopSection === id) setSelectedOopSection('ALL');
    } else {
      setCustomPowerCats(nextList);
      onClearOverride(powerCategoryOverrideKey(id));
      removeCardIdsFromOrder(SECTION_ORDER_KEYS.powers, [id]);
      if (selectedCategory === id) setSelectedCategory('ALL');
    }
  };

  const renderBuiltInPowerCard = (power: PowerOption) => {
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
          onToggle={onTogglePower}
          onUpdateOverride={onUpdateOverride}
          onClearOverride={onClearOverride}
        />
      ),
    };
  };

  const renderMovedOptionCard = (option: CyoaOption) => {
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
          onToggle={onToggleOption ?? (() => {})}
          onChangeRank={onChangeRank ?? (() => {})}
          onChangeCustomInput={onChangeCustomInput ?? (() => {})}
          onUpdateOverride={onUpdateOverride}
          onClearOverride={onClearOverride}
        />
      ),
    };
  };

  const renderCustomPowerCard = (entry: SectionEntryOption) => {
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
          forbiddenRequirements={reqCheck.forbidden}
          requirementSummary={reqCheck.summary}
          hasOverride={Boolean(state.entryOverrides?.[entry.id])}
          onUpdate={onUpdateCustomSectionEntry}
          onToggle={onToggleCustomEntry}
          onDelete={onDeleteCustomEntry}
          onClearOverride={onClearOverride}
        />
      ),
    };
  };

  const powersHeaderKey = sectionOverrideKey('powers');
  const powersHeader = resolveSectionHeader(state.entryOverrides, powersHeaderKey, {
    eyebrow: `Powers Architecture · ${allPowerCategories.length} Domains`,
    title: 'Powers',
    subtitle:
      'Choose your powers across specialized domains, from Lesser utility gifts and Foundation cores to Objects of Power and Fusions & Upgrades.',
  });

  const oopHeaderKey = oopSectionOverrideKey('__header__');
  const oopHeader = resolveSectionHeader(state.entryOverrides, oopHeaderKey, {
    eyebrow: 'Open All',
    title: 'Objects of Power Sections',
    subtitle: '',
  });

  return (
    <div className="space-y-8">
      {/* Powers Sub-Navigation Matrix matching gold-on-obsidian reference */}
      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <CatalogSectionHeader
          headerKey={powersHeaderKey}
          eyebrowTestId="edit-section-eyebrow-powers"
          titleTestId="edit-panel-title-powers"
          subtitleTestId="edit-panel-subtitle-powers"
          eyebrow={powersHeader.eyebrow}
          title={powersHeader.title}
          subtitle={powersHeader.subtitle}
          onUpdateOverride={onUpdateOverride}
          actions={
            <>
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
            </>
          }
        />

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="powers-search" className="sr-only">
              Search powers
            </label>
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
          <LockStateFilterBar
            value={lockFilter}
            onChange={setLockFilter}
            ariaLabel="Filter powers by lock state"
          />
        </div>

        <CategoryMatrixHeader
          allLabel={`ALL (${effectivePowers.length + customPowerEntries.length + Array.from(rawMovedOptionCountByCategory.values()).reduce((sum, n) => sum + n, 0)})`}
          selectedCategoryId={selectedCategory}
          items={allPowerCategories.map((cat) => {
            const { key: catKey, resolved } = getPowerCatMeta(cat);
            const movedOptCount = rawMovedOptionCountByCategory.get(cat.id) ?? 0;
            const totalInCat =
              cat.id === 'Objects of Power'
                ? effectivePowers.filter((p) => p.category === 'Objects of Power').length +
                  customPowerEntries.filter((e) => isOopPowerEntry(e)).length +
                  movedOptCount
                : effectivePowers.filter((p) => p.category === cat.id).length +
                  customPowerEntries.filter((e) => (e.category ?? '') === cat.id).length +
                  movedOptCount;
            return {
              id: cat.id,
              overrideKey: catKey,
              title: resolved.title,
              selectedCount: selectedCountInPowerCategory(cat.id),
              totalCount: totalInCat,
            };
          })}
          editFieldLabel="Power Domain Title"
          editTestIdPrefix="edit-power-cat-btn"
          onSelectCategory={setSelectedCategory}
          onUpdateOverride={onUpdateOverride}
          showQuickAdd={showQuickAdd}
          quickAddLabel="Insert power section here"
          onQuickAdd={() =>
            setQuickAddSection({ scope: 'powers', index: allPowerCategories.length })
          }
        />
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
        <div className="space-y-4">
          <InsertSectionStrip
            ariaLabel="Insert a power section before the first domain"
            label="Insert section here"
            onInsert={() => setQuickAddSection({ scope: 'powers', index: 0 })}
          />

          {groupedPowers.map(({ category, items, customMatches, movedOptions }) => {
            const { key: catKey, resolved: catResolved } = getPowerCatMeta(category);
            const fullCatIdx = allPowerCategories.findIndex((c) => c.id === category.id);
            const isOopDomain = category.id === 'Objects of Power';

            if (isOopDomain) {
              const oopItems = items;
              const oopCustomItems = customMatches;
              const visibleOopSections = allOopSections.filter(
                (sec) => selectedOopSection === 'ALL' || sec.id === selectedOopSection
              );
              const oopDomainTotal = oopItems.length + oopCustomItems.length + movedOptions.length;

              return (
                <React.Fragment key={category.id}>
                  <section className="space-y-6">
                    {/* Objects of Power Domain Header */}
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#856414]/60 pb-2.5">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                          <InlineEditField
                            testId={`edit-power-cat-title-${category.id}`}
                            editScope="section"
                            value={catResolved.title}
                            fieldLabel="Power Domain Title"
                            mode="text"
                            inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                            onCommit={(nextVal) => onUpdateOverride(catKey, { title: nextVal })}
                          />
                        </h3>
                        <div className="mt-0.5 text-sm text-[#CBD5E1]">
                          <InlineEditField
                            testId={`edit-power-cat-desc-${category.id}`}
                            editScope="section"
                            value={catResolved.subtitle}
                            fieldLabel="Power Domain Description"
                            mode="textarea"
                            allowEmpty
                            block
                            onCommit={(nextVal) =>
                              onUpdateOverride(catKey, { description: nextVal })
                            }
                          />
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#CA8A04]">
                        {oopDomainTotal} {oopDomainTotal === 1 ? 'object' : 'objects'}
                      </span>
                    </div>

                    {/* Screenshot-matched Objects of Power Sections Matrix */}
                    <div
                      data-testid="oop-sections-panel"
                      className="space-y-3 rounded-md border border-[#CA8A04]/80 bg-black p-4"
                    >
                      <h4 className="font-display text-center text-2xl font-semibold text-[#EAB308]">
                        <InlineEditField
                          testId="edit-oop-sections-heading"
                          editScope="section"
                          value={oopHeader.title}
                          fieldLabel="Objects of Power Sections Heading"
                          mode="text"
                          inputClassName="font-display text-center text-lg font-semibold text-[#FACC15]"
                          onCommit={(nextVal) =>
                            onUpdateOverride(oopHeaderKey, { title: nextVal })
                          }
                        />
                      </h4>

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (isInteractiveChild(e.target)) return;
                          setSelectedOopSection('ALL');
                        }}
                        onKeyDown={(e) => {
                          if (isInteractiveChild(e.target)) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedOopSection('ALL');
                          }
                        }}
                        aria-pressed={selectedOopSection === 'ALL'}
                        data-testid="oop-open-all"
                        className={`w-full cursor-pointer rounded-md border px-4 py-2.5 text-center font-display text-xl font-semibold tracking-wide transition-colors ${
                          selectedOopSection === 'ALL'
                            ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                            : 'border-[#CA8A04] bg-[#0B0F14] text-[#EAB308] hover:border-[#FACC15] hover:bg-[#111827]'
                        }`}
                      >
                        <InlineEditField
                          testId="edit-oop-open-all"
                          editScope="section"
                          value={oopHeader.eyebrow}
                          fieldLabel="Open All Button Label"
                          mode="text"
                          inputClassName="font-display text-center text-base font-semibold text-[#FACC15]"
                          onCommit={(nextVal) =>
                            onUpdateOverride(oopHeaderKey, { universe: nextVal })
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {allOopSections.map((sec, idx) => {
                          const { key: secKey, resolved: secResolved } = getOopSecMeta(sec);
                          const isSelected = selectedOopSection === sec.id;
                          const secCount =
                            oopItems.filter(
                              (p) => getOopSectionForItem(p.id, p.title, p.description) === sec.id
                            ).length +
                            oopCustomItems.filter(
                              (e) =>
                                getOopSectionForItem(e.id, e.title, e.description, e.category) ===
                                sec.id
                            ).length +
                            (movedOptionsByToken.get(formatOopToken(sec.id))?.length ?? 0);

                          return (
                            <div key={sec.id} className="group/oop relative flex">
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  if (isInteractiveChild(e.target)) return;
                                  setSelectedOopSection(sec.id);
                                }}
                                onKeyDown={(e) => {
                                  if (isInteractiveChild(e.target)) return;
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setSelectedOopSection(sec.id);
                                  }
                                }}
                                aria-pressed={isSelected}
                                data-testid={`oop-section-btn-${sec.id}`}
                                className={`flex min-h-[60px] w-full cursor-pointer flex-col items-center justify-center rounded-md border px-3 py-2.5 text-center transition-colors ${
                                  isSelected
                                    ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                                    : 'border-[#CA8A04] bg-[#111317] text-[#EAB308] hover:border-[#FACC15] hover:bg-[#1A1F28]'
                                }`}
                              >
                                <span className="font-display text-lg font-medium leading-snug">
                                  <InlineEditField
                                    testId={`edit-oop-btn-${sec.id}`}
                                    editScope="section"
                                    value={secResolved.title}
                                    fieldLabel="Objects of Power Section Title"
                                    mode="text"
                                    inputClassName="font-display text-center text-sm font-semibold text-[#FACC15]"
                                    onCommit={(nextVal) =>
                                      onUpdateOverride(secKey, { title: nextVal })
                                    }
                                  />
                                </span>
                                {secCount > 0 && (
                                  <span className="font-mono mt-0.5 text-[10px] text-[#CA8A04]">
                                    ({secCount})
                                  </span>
                                )}
                              </div>

                              {showQuickAdd && (
                                <div className="absolute inset-y-0 -right-2.5 z-20 flex w-5 items-center justify-end opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                                  <button
                                    type="button"
                                    aria-label={`Insert an Objects of Power section after ${secResolved.title}`}
                                    title="Insert section here"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setQuickAddSection({ scope: 'oop', index: idx + 1 });
                                    }}
                                    className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {showQuickAdd && (
                        <div className="flex justify-center pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setQuickAddSection({ scope: 'oop', index: allOopSections.length })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#856414] px-3 py-1 text-[11px] font-medium text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Insert section here</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Rendered Objects of Power Sub-Sections */}
                    <div className="space-y-4">
                      <InsertSectionStrip
                        ariaLabel="Insert an Objects of Power section at the start"
                        label="Insert section here"
                        onInsert={() => setQuickAddSection({ scope: 'oop', index: 0 })}
                      />
                      {visibleOopSections.map((sec) => {
                        const { key: secKey, resolved: secResolved } = getOopSecMeta(sec);
                        const fullSecIdx = allOopSections.findIndex((s) => s.id === sec.id);
                        const secBuiltIn = oopItems.filter(
                          (p) => getOopSectionForItem(p.id, p.title, p.description) === sec.id
                        );
                        const secCustom = oopCustomItems.filter(
                          (e) =>
                            getOopSectionForItem(e.id, e.title, e.description, e.category) ===
                            sec.id
                        );
                        const secMovedOptions = movedOptionsByToken.get(formatOopToken(sec.id)) ?? [];
                        const secTotal = secBuiltIn.length + secCustom.length + secMovedOptions.length;

                        return (
                          <React.Fragment key={sec.id}>
                            <div
                              data-testid={`oop-section-panel-${sec.id}`}
                              className="space-y-3 rounded-md border border-[#856414]/60 bg-[#060910] p-4"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#856414]/40 pb-2">
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-display text-xl font-semibold text-[#FACC15]">
                                    <InlineEditField
                                      testId={`edit-oop-title-${sec.id}`}
                                      editScope="section"
                                      value={secResolved.title}
                                      fieldLabel="Objects of Power Section Title"
                                      mode="text"
                                      inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                                      onCommit={(nextVal) =>
                                        onUpdateOverride(secKey, { title: nextVal })
                                      }
                                    />
                                  </h4>
                                  <div className="mt-0.5 text-xs text-[#CBD5E1]">
                                    <InlineEditField
                                      testId={`edit-oop-desc-${sec.id}`}
                                      editScope="section"
                                      value={secResolved.subtitle}
                                      fieldLabel="Objects of Power Section Description"
                                      mode="textarea"
                                      allowEmpty
                                      block
                                      onCommit={(nextVal) =>
                                        onUpdateOverride(secKey, { description: nextVal })
                                      }
                                    />
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-[#CA8A04]">
                                    {secTotal} {secTotal === 1 ? 'item' : 'items'}
                                  </span>
                                  {sec.isCustom && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteCustomSection('oop', sec.id)}
                                      className="rounded border border-[#856414] px-2 py-0.5 text-[10px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
                                    >
                                      Remove Section
                                    </button>
                                  )}
                                </div>
                              </div>

                              <ReorderableCardGrid
                                orderKey={formatOopToken(sec.id)}
                                dragScope={CATALOG_DRAG_SCOPE}
                                onCrossGridDrop={handleCatalogCrossGridDrop}
                                emptyDropLabel={`Drop powers or traits here to move them into ${secResolved.title}`}
                                items={[
                                  ...secBuiltIn.map(renderBuiltInPowerCard),
                                  ...secCustom.map(renderCustomPowerCard),
                                  ...secMovedOptions.map(renderMovedOptionCard),
                                ]}
                                onQuickAdd={
                                  onAddCustomSectionEntry
                                    ? (index) =>
                                        setQuickAdd({
                                          categoryId: sec.id,
                                          label: secResolved.title,
                                          orderKey: `oop:${sec.id}`,
                                          index,
                                        })
                                    : undefined
                                }
                              />
                            </div>

                            <InsertSectionStrip
                              ariaLabel={`Insert an Objects of Power section after ${secResolved.title}`}
                              label="Insert section here"
                              onInsert={() =>
                                setQuickAddSection({ scope: 'oop', index: fullSecIdx + 1 })
                              }
                            />
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </section>

                  <InsertSectionStrip
                    ariaLabel={`Insert a power section after ${catResolved.title}`}
                    label="Insert section here"
                    onInsert={() =>
                      setQuickAddSection({ scope: 'powers', index: fullCatIdx + 1 })
                    }
                  />
                </React.Fragment>
              );
            }

            return (
              <React.Fragment key={category.id}>
                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#856414]/60 pb-2.5">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                        <InlineEditField
                          testId={`edit-power-cat-title-${category.id}`}
                          editScope="section"
                          value={catResolved.title}
                          fieldLabel="Power Domain Title"
                          mode="text"
                          inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                          onCommit={(nextVal) => onUpdateOverride(catKey, { title: nextVal })}
                        />
                      </h3>
                      <div className="mt-0.5 text-sm text-[#CBD5E1]">
                        <InlineEditField
                          testId={`edit-power-cat-desc-${category.id}`}
                          editScope="section"
                          value={catResolved.subtitle}
                          fieldLabel="Power Domain Description"
                          mode="textarea"
                          allowEmpty
                          block
                          onCommit={(nextVal) =>
                            onUpdateOverride(catKey, { description: nextVal })
                          }
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#CA8A04]">
                        {items.length + customMatches.length + movedOptions.length}{' '}
                        {items.length + customMatches.length + movedOptions.length === 1
                          ? 'power'
                          : 'powers'}
                      </span>
                      {category.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomSection('powers', category.id)}
                          className="rounded border border-[#856414] px-2 py-0.5 text-[10px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
                        >
                          Remove Section
                        </button>
                      )}
                    </div>
                  </div>

                  <ReorderableCardGrid
                    orderKey={formatPowerToken(category.id)}
                    dragScope={CATALOG_DRAG_SCOPE}
                    onCrossGridDrop={handleCatalogCrossGridDrop}
                    emptyDropLabel="Drop powers or traits here to move them into this domain"
                    items={[
                      ...items.map(renderBuiltInPowerCard),
                      ...customMatches.map(renderCustomPowerCard),
                      ...movedOptions.map(renderMovedOptionCard),
                    ]}
                    onQuickAdd={
                      onAddCustomSectionEntry
                        ? (index) =>
                            setQuickAdd({
                              categoryId: category.id,
                              label: catResolved.title,
                              orderKey: `powers:${category.id}`,
                              index,
                            })
                        : undefined
                    }
                  />
                </section>

                <InsertSectionStrip
                  ariaLabel={`Insert a power section after ${catResolved.title}`}
                  label="Insert section here"
                  onInsert={() =>
                    setQuickAddSection({ scope: 'powers', index: fullCatIdx + 1 })
                  }
                />
              </React.Fragment>
            );
          })}
        </div>
      )}

      <QuickAddChoiceModal
        isOpen={quickAdd !== null}
        heading={
          quickAdd
            ? `Insert a custom power into ${quickAdd.label} at position ${quickAdd.index + 1}.`
            : ''
        }
        onClose={() => setQuickAdd(null)}
        onCreate={handleQuickAddCreate}
      />

      <QuickAddSectionModal
        isOpen={quickAddSection !== null}
        modalTitle={
          quickAddSection?.scope === 'oop'
            ? 'Insert Objects of Power Section'
            : 'Insert Power Section'
        }
        heading={
          quickAddSection
            ? quickAddSection.scope === 'oop'
              ? `Insert a custom Objects of Power section at position ${quickAddSection.index + 1}.`
              : `Insert a custom power domain section at position ${quickAddSection.index + 1}.`
            : ''
        }
        titlePlaceholder={
          quickAddSection?.scope === 'oop'
            ? 'e.g., Relic Weapons'
            : 'e.g., Elemental Powers'
        }
        subtitlePlaceholder="Describe what belongs in this section..."
        onClose={() => setQuickAddSection(null)}
        onCreate={handleQuickAddSectionCreate}
      />
    </div>
  );
};
