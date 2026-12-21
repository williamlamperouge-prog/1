import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lock, Plus, RotateCcw, Search } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  CyoaTag,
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
  loadCardOrder,
  mergeCardOrder,
  removeCardIdsFromOrder,
  setCardContainers,
  subscribeCardOrder,
} from '../utils/cardOrder';
import {
  addCustomSection,
  loadCustomSections,
  makeCustomSectionId,
  oopSectionOverrideKey,
  powerCategoryOverrideKey,
  removeCustomSection,
  resolveSectionHeader,
  SECTION_ORDER_KEYS,
  sectionOverrideKey,
  type CustomSectionRecord,
} from '../utils/sectionLayout';
import { CustomSectionEntryCard } from './CustomSectionEntryCard';
import { InlineEditField } from './InlineEditField';
import { InsertSectionStrip } from './InsertSectionStrip';
import { CardDescription } from './CardDescription';
import { ReorderableCardGrid, type CrossGridDropPayload } from './ReorderableCardGrid';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { QuickAddSectionModal, type QuickAddSectionDraft } from './QuickAddSectionModal';
import { useUiPreferences } from './UiPreferences';
import { CardImageSlot } from './CardImageSlot';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from './LockStateFilterBar';
import { formatRequirementFailure } from '../utils/prereqLogic';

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

function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}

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

interface UnifiedCategoryMeta {
  id: string;
  description: string;
  isCustom?: boolean;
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
  const { showEditor, showQuickAdd, lockCardEditing } = useUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedOopSection, setSelectedOopSection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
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
  const [powerCatOrder, setPowerCatOrder] = useState<string[]>(() =>
    loadCardOrder(SECTION_ORDER_KEYS.powers)
  );
  const [oopSecOrder, setOopSecOrder] = useState<string[]>(() =>
    loadCardOrder(SECTION_ORDER_KEYS.oop)
  );

  const [cardContainers, setCardContainersState] = useState<Record<string, string>>(() =>
    loadCardContainers('powers')
  );
  const [oopContainers, setOopContainersState] = useState<Record<string, string>>(() =>
    loadCardContainers('oop')
  );

  useEffect(() => {
    setPowerCatOrder(loadCardOrder(SECTION_ORDER_KEYS.powers));
    setOopSecOrder(loadCardOrder(SECTION_ORDER_KEYS.oop));
    return subscribeCardOrder((key) => {
      if (key === SECTION_ORDER_KEYS.powers) {
        setPowerCatOrder(loadCardOrder(SECTION_ORDER_KEYS.powers));
      } else if (key === SECTION_ORDER_KEYS.oop) {
        setOopSecOrder(loadCardOrder(SECTION_ORDER_KEYS.oop));
      }
    });
  }, []);

  const allGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups]
  );
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  const allPowerCategories = useMemo<UnifiedCategoryMeta[]>(() => {
    const merged: UnifiedCategoryMeta[] = [
      ...POWER_CATEGORIES.map((c) => ({ id: c.id as string, description: c.description })),
      ...customPowerCats.map((c) => ({ id: c.id, description: c.description, isCustom: true })),
    ];
    return mergeCardOrder(merged, powerCatOrder);
  }, [customPowerCats, powerCatOrder]);

  const allOopSections = useMemo<UnifiedCategoryMeta[]>(() => {
    const merged: UnifiedCategoryMeta[] = [
      ...OBJECTS_OF_POWER_SECTIONS.map((s) => ({ id: s.id as string, description: s.description })),
      ...customOopSecs.map((s) => ({ id: s.id, description: s.description, isCustom: true })),
    ];
    return mergeCardOrder(merged, oopSecOrder);
  }, [customOopSecs, oopSecOrder]);

  const validCategoryIds = useMemo(
    () => new Set<string>(allPowerCategories.map((c) => c.id)),
    [allPowerCategories]
  );

  const validOopSectionIds = useMemo(
    () => new Set<string>(allOopSections.map((s) => s.id)),
    [allOopSections]
  );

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

  const homeOopByEntryId = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of effectivePowers) {
      if (p.category === 'Objects of Power') {
        map.set(p.id, classifyObjectOfPowerSection(p.title, p.description));
      }
    }
    for (const e of customPowerEntries) {
      if (e.category === 'Objects of Power') {
        map.set(e.id, classifyObjectOfPowerSection(e.title, e.description));
      } else if (e.category && validOopSectionIds.has(e.category)) {
        map.set(e.id, e.category);
      }
    }
    return map;
  }, [effectivePowers, customPowerEntries, validOopSectionIds]);

  const getOopSectionForItem = (id: string, title: string, description: string, explicitCategory?: string): string => {
    const moved = oopContainers[id];
    if (moved && validOopSectionIds.has(moved)) return moved;
    if (explicitCategory && validOopSectionIds.has(explicitCategory)) return explicitCategory;
    return classifyObjectOfPowerSection(title, description);
  };

  const isOopPowerEntry = (entry: SectionEntryOption): boolean =>
    entry.category === 'Objects of Power' ||
    (entry.category !== undefined && validOopSectionIds.has(entry.category));

  const movedCount = useMemo(
    () =>
      Object.entries(cardContainers).filter(([powerId, targetCat]) => {
        const homeCat = homeCategoryByPowerId.get(powerId);
        return homeCat && homeCat !== targetCat;
      }).length,
    [cardContainers, homeCategoryByPowerId]
  );

  const getPowerCatMeta = (cat: UnifiedCategoryMeta) => {
    const customRec = customPowerCats.find((c) => c.id === cat.id);
    const defaultTitle = customRec ? customRec.title : cat.id;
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
    const customRec = customOopSecs.find((c) => c.id === sec.id);
    const defaultTitle = customRec ? customRec.title : sec.id;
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
      return (
        effectivePowers.filter(
          (p) => p.category === 'Objects of Power' && state.selectedPowerIds.includes(p.id)
        ).length +
        customPowerEntries.filter(
          (e) => isOopPowerEntry(e) && state.selectedPowerIds.includes(e.id)
        ).length
      );
    }
    return (
      effectivePowers.filter(
        (p) => p.category === catId && state.selectedPowerIds.includes(p.id)
      ).length +
      customPowerEntries.filter(
        (e) => (e.category ?? '') === catId && state.selectedPowerIds.includes(e.id)
      ).length
    );
  };

  const groupedPowers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPowerCategories
      .filter((cat) => selectedCategory === 'ALL' || cat.id === selectedCategory)
      .map((cat) => {
        const items = effectivePowers
          .filter((p) => p.category === cat.id)
          .filter((p) => {
            if (lockFilter !== 'all') {
              const isSelected = state.selectedPowerIds.includes(p.id);
              const reqCheck = areRequirementsMet(
                p,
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
            if (!q) return true;
            return `${p.title} ${p.universe} ${p.primaryTag ?? ''} ${p.category} ${p.description}`
              .toLowerCase()
              .includes(q);
          });
        const customMatches = customPowerEntries.filter((e) => {
          const matchesCat =
            cat.id === 'Objects of Power' ? isOopPowerEntry(e) : (e.category ?? '') === cat.id;
          if (!matchesCat) return false;
          if (lockFilter !== 'all') {
            const isSelected = state.selectedPowerIds.includes(e.id);
            const reqCheck = areRequirementsMet(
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
          if (!q) return true;
          return `${e.title} ${e.universe ?? ''} ${e.categoryLabel} ${e.description}`
            .toLowerCase()
            .includes(q);
        });
        return { category: cat, items, customMatches };
      })
      .filter(
        (entry) =>
          (!q && lockFilter === 'all') ||
          entry.items.length > 0 ||
          entry.customMatches.length > 0
      );
  }, [
    selectedCategory,
    searchQuery,
    lockFilter,
    effectivePowers,
    customPowerEntries,
    allPowerCategories,
    validOopSectionIds,
    state.selectedPowerIds,
    state.selectedOptionIds,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.selectedOriginId,
    state.selectedExtraOriginIds,
    state.entryOverrides,
    state.customSectionEntries,
  ]);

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

  const handleOopCrossGridDrop = ({
    sourceOrderKey,
    movingIds,
    targetOrderKey,
    insertAt,
  }: CrossGridDropPayload) => {
    const prefix = 'oop:';
    if (!targetOrderKey.startsWith(prefix)) return;
    const targetOopId = targetOrderKey.slice(prefix.length);
    if (!validOopSectionIds.has(targetOopId)) return;

    const builtInInTarget = effectivePowers
      .filter(
        (p) =>
          p.category === 'Objects of Power' &&
          getOopSectionForItem(p.id, p.title, p.description) === targetOopId
      )
      .map((p) => p.id);
    const customInTarget = customPowerEntries
      .filter(
        (e) =>
          isOopPowerEntry(e) &&
          getOopSectionForItem(e.id, e.title, e.description, e.category) === targetOopId
      )
      .map((e) => e.id);

    removeCardIdsFromOrder(sourceOrderKey, movingIds);
    insertCardIdsAt(targetOrderKey, [...builtInInTarget, ...customInTarget], movingIds, insertAt);

    const nextOopMap = setCardContainers('oop', movingIds, targetOopId, homeOopByEntryId);
    setOopContainersState(nextOopMap);

    const customMovingIds = movingIds.filter((id) => customPowerIdSet.has(id));
    if (customMovingIds.length > 0 && onMoveCustomPowersToCategory) {
      onMoveCustomPowersToCategory(customMovingIds, targetOopId);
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
          ...POWER_OPTIONS.filter((p) => p.category === quickAdd.categoryId).map((p) => p.id),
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
      const nextList = addCustomSection('oop', {
        id,
        title: draft.title,
        description: draft.subtitle || 'Custom Objects of Power section.',
        isCustom: true,
      });
      setCustomOopSecs(nextList);
      insertCardIdAt(
        SECTION_ORDER_KEYS.oop,
        allOopSections.map((s) => s.id),
        id,
        quickAddSection.index
      );
      setSelectedOopSection(id);
    } else {
      const id = makeCustomSectionId('custom-pwr-cat');
      const nextList = addCustomSection('powers', {
        id,
        title: draft.title,
        description: draft.subtitle || 'Custom power domain section.',
        isCustom: true,
      });
      setCustomPowerCats(nextList);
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
      removeCardIdsFromOrder(SECTION_ORDER_KEYS.oop, [id]);
      if (selectedOopSection === id) setSelectedOopSection('ALL');
    } else {
      setCustomPowerCats(nextList);
      removeCardIdsFromOrder(SECTION_ORDER_KEYS.powers, [id]);
      if (selectedCategory === id) setSelectedCategory('ALL');
    }
  };

  const renderBuiltInPowerCard = (power: PowerOption) => {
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
    const failureReason = formatRequirementFailure(reqCheck);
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
            <CardImageSlot
              entryId={power.id}
              title={power.title}
              isSelected={isSelected}
              isLocked={!reqCheck.met}
            />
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
                  requiresValue ? 'font-medium text-[#FB923C]' : 'text-[#94A3B8]'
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
                    <CardDescription text={power.description} />
                  ) : canEditCard ? (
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
                aria-label={`${power.title} locked, ${failureReason || 'requirements not met'}`}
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
          onUpdate={onUpdateCustomSectionEntry}
          onToggle={onToggleCustomEntry}
          onDelete={onDeleteCustomEntry}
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
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#856414]/50 pb-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              <InlineEditField
                testId="edit-section-eyebrow-powers"
                editScope="section"
                value={powersHeader.eyebrow}
                fieldLabel="Section Eyebrow"
                mode="text"
                allowEmpty
                onCommit={(nextVal) =>
                  onUpdateOverride(powersHeaderKey, { universe: nextVal })
                }
              />
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
              <InlineEditField
                testId="edit-panel-title-powers"
                editScope="section"
                value={powersHeader.title}
                fieldLabel="Section Title"
                mode="text"
                inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                onCommit={(nextVal) =>
                  onUpdateOverride(powersHeaderKey, { title: nextVal })
                }
              />
            </h2>
            <div className="mt-1 text-sm text-[#CBD5E1]">
              <InlineEditField
                testId="edit-panel-subtitle-powers"
                editScope="section"
                value={powersHeader.subtitle}
                fieldLabel="Section Subtitle"
                mode="textarea"
                allowEmpty
                block
                onCommit={(nextVal) =>
                  onUpdateOverride(powersHeaderKey, { description: nextVal })
                }
              />
            </div>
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
            ALL ({POWER_OPTIONS.length + customPowerEntries.length})
          </button>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {allPowerCategories.map((cat) => {
              const { key: catKey, resolved } = getPowerCatMeta(cat);
              const isSelected = selectedCategory === cat.id;
              const selectedInCat = selectedCountInPowerCategory(cat.id);
              return (
                <div
                  key={cat.id}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    if (isInteractiveChild(e.target)) return;
                    setSelectedCategory(cat.id);
                  }}
                  onKeyDown={(e) => {
                    if (isInteractiveChild(e.target)) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCategory(cat.id);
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
                      testId={`edit-power-cat-btn-${cat.id}`}
                      editScope="section"
                      value={resolved.title}
                      fieldLabel="Power Domain Title"
                      mode="text"
                      onCommit={(nextVal) => onUpdateOverride(catKey, { title: nextVal })}
                    />
                  </span>
                  {selectedInCat > 0 && (
                    <span className="font-mono shrink-0 text-[11px] text-[#FDE047]">
                      ({selectedInCat})
                    </span>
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
                  setQuickAddSection({ scope: 'powers', index: allPowerCategories.length })
                }
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#856414] px-3 py-1 text-[11px] font-medium text-[#CA8A04] hover:border-[#FACC15] hover:text-[#FACC15]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Insert power section here</span>
              </button>
            </div>
          )}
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
        <div className="space-y-4">
          <InsertSectionStrip
            ariaLabel="Insert a power section before the first domain"
            label="Insert section here"
            onInsert={() => setQuickAddSection({ scope: 'powers', index: 0 })}
          />

          {groupedPowers.map(({ category, items, customMatches }) => {
            const { key: catKey, resolved: catResolved } = getPowerCatMeta(category);
            const fullCatIdx = allPowerCategories.findIndex((c) => c.id === category.id);
            const isOopDomain = category.id === 'Objects of Power';

            if (isOopDomain) {
              const oopItems = items;
              const oopCustomItems = customMatches;
              const visibleOopSections = allOopSections.filter(
                (sec) => selectedOopSection === 'ALL' || sec.id === selectedOopSection
              );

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
                        {oopItems.length + oopCustomItems.length}{' '}
                        {oopItems.length + oopCustomItems.length === 1 ? 'object' : 'objects'}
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
                            ).length;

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
                        const secTotal = secBuiltIn.length + secCustom.length;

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
                                orderKey={`oop:${sec.id}`}
                                dragScope="oop"
                                onCrossGridDrop={handleOopCrossGridDrop}
                                emptyDropLabel={`Drop Objects of Power here to move them into ${secResolved.title}`}
                                items={[
                                  ...secBuiltIn.map(renderBuiltInPowerCard),
                                  ...secCustom.map(renderCustomPowerCard),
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
                        {items.length + customMatches.length}{' '}
                        {items.length + customMatches.length === 1 ? 'power' : 'powers'}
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
                    orderKey={`powers:${category.id}`}
                    dragScope="powers"
                    onCrossGridDrop={handleCrossGridDrop}
                    emptyDropLabel="Drop powers here to move them into this domain"
                    items={[
                      ...items.map(renderBuiltInPowerCard),
                      ...customMatches.map(renderCustomPowerCard),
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
