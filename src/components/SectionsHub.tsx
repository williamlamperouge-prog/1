import React, { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { BuildState, CyoaGroup, EntryOverride, SectionId } from '../types/cyoa';
import { CYOA_SECTIONS } from '../data/sectionsCatalog';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { buildOptionIndex, combineGroups, getAllSelectedOriginIds } from '../utils/cyoaEngine';
import { applyTombstonesToGroups } from '../utils/tombstones';
import {
  insertCardIdAt,
  loadCardOrder,
  mergeCardOrder,
  subscribeCardOrder,
} from '../utils/cardOrder';
import {
  groupOverrideKey,
  makeCustomSectionId,
  resolveSectionHeader,
  SECTION_ORDER_KEYS,
  sectionOverrideKey,
} from '../utils/sectionLayout';
import { InlineEditField } from './InlineEditField';
import { QuickAddSectionModal, type QuickAddSectionDraft } from './QuickAddSectionModal';
import { useUiPreferences } from './UiPreferences';

interface SectionsHubProps {
  openSections: Exclude<SectionId, 'all'>[];
  openCustomSectionIds?: string[];
  state: BuildState;
  onToggleSection: (section: Exclude<SectionId, 'all'>) => void;
  onToggleAllSections: () => void;
  onToggleCustomSection?: (groupId: string) => void;
  onUpdateOverride?: (entryId: string, patch: Partial<EntryOverride>) => void;
  onAddCustomGroup?: (group: CyoaGroup) => void;
}

export const SectionsHub: React.FC<SectionsHubProps> = ({
  openSections,
  openCustomSectionIds = [],
  state,
  onToggleSection,
  onToggleAllSections,
  onToggleCustomSection,
  onUpdateOverride,
  onAddCustomGroup,
}) => {
  const { showQuickAdd } = useUiPreferences();
  const [quickAddIndex, setQuickAddIndex] = useState<number | null>(null);
  const [hubOrder, setHubOrder] = useState<string[]>(() => loadCardOrder(SECTION_ORDER_KEYS.hub));

  useEffect(() => {
    setHubOrder(loadCardOrder(SECTION_ORDER_KEYS.hub));
    return subscribeCardOrder((key) => {
      if (key === SECTION_ORDER_KEYS.hub) {
        setHubOrder(loadCardOrder(SECTION_ORDER_KEYS.hub));
      }
    });
  }, []);

  const optionIndex = useMemo(
    () =>
      buildOptionIndex(
        applyTombstonesToGroups(combineGroups(CYOA_GROUPS, state.customGroups), state.deletedIds),
        state.entryOverrides
      ),
    [state.customGroups, state.deletedIds, state.entryOverrides]
  );
  const perkCount = useMemo(
    () =>
      state.selectedOptionIds.filter((id) => (optionIndex.get(id)?.cpDelta ?? 0) < 0)
        .length,
    [state.selectedOptionIds, optionIndex]
  );
  const drawbackCount = useMemo(
    () =>
      state.selectedOptionIds.filter((id) => (optionIndex.get(id)?.cpDelta ?? 0) > 0)
        .length,
    [state.selectedOptionIds, optionIndex]
  );

  const customHubGroups = useMemo(
    () =>
      state.customGroups.filter(
        (g) => g.isCustom && g.id.startsWith('custom-hub-')
      ),
    [state.customGroups]
  );

  const getCountForSection = (id: Exclude<SectionId, 'all'>): number => {
    switch (id) {
      case 'meta':
        return state.selectedMetaIds.length;
      case 'difficulty':
        return state.selectedDifficultyId ? 1 : 0;
      case 'scenario':
        return state.selectedScenarioId ? 1 : 0;
      case 'character':
        return state.selectedCharacterIds.length + getAllSelectedOriginIds(state).length;
      case 'perks':
        return perkCount;
      case 'drawbacks':
        return drawbackCount;
      case 'powers-origin':
        return state.selectedPowersOriginId ? 1 : 0;
      case 'powers':
        return state.selectedPowerIds.length;
      case 'skills':
        return state.selectedSkillIds.length;
      case 'items':
        return state.selectedItemIds.length;
      case 'companions':
        return state.selectedCompanionIds.length;
      case 'missions':
        return state.selectedMissionIds.length;
      case 'setting':
        return state.selectedSettingModifierIds.length;
    }
  };

  type HubTile =
    | { id: string; kind: 'builtin'; section: (typeof CYOA_SECTIONS)[number] }
    | { id: string; kind: 'custom'; group: CyoaGroup };

  const orderedTiles = useMemo<HubTile[]>(() => {
    const items: HubTile[] = [
      ...CYOA_SECTIONS.map((section) => ({
        id: section.id,
        kind: 'builtin' as const,
        section,
      })),
      ...customHubGroups.map((group) => ({
        id: group.id,
        kind: 'custom' as const,
        group,
      })),
    ];
    return mergeCardOrder(items, hubOrder);
  }, [customHubGroups, hubOrder]);

  const handleQuickAddCreate = (draft: QuickAddSectionDraft) => {
    if (quickAddIndex === null || !onAddCustomGroup) return;
    const id = makeCustomSectionId('custom-hub');
    const nextNumber = String(CYOA_GROUPS.length + state.customGroups.length + 1).padStart(2, '0');
    const newGroup: CyoaGroup = {
      id,
      number: nextNumber,
      title: draft.title,
      subtitle: draft.subtitle || 'Custom section added from Sections Hub.',
      chapter: draft.chapter ?? 'Fate & Systems',
      options: [],
      isCustom: true,
    };
    onAddCustomGroup(newGroup);
    insertCardIdAt(
      SECTION_ORDER_KEYS.hub,
      orderedTiles.map((t) => t.id),
      id,
      quickAddIndex
    );
    setQuickAddIndex(null);
    onToggleCustomSection?.(id);
  };

  const hubHeader = resolveSectionHeader(
    state.entryOverrides,
    sectionOverrideKey('__hub__'),
    { eyebrow: '', title: 'Sections', subtitle: 'ALL' }
  );

  const openSectionSet = new Set(openSections);
  const openCustomSet = new Set(openCustomSectionIds);
  const isAllActive = CYOA_SECTIONS.every((s) => openSectionSet.has(s.id));

  const isInteractiveChild = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest('input, textarea, select, button'));
  };

  return (
    <section
      aria-labelledby="master-sections-heading"
      className="space-y-3"
    >
      <h2
        id="master-sections-heading"
        className="font-display text-center text-3xl font-semibold text-[#EAB308]"
      >
        {onUpdateOverride ? (
          <InlineEditField
            testId="edit-section-hub-heading"
            editScope="section"
            value={hubHeader.title}
            fieldLabel="Sections Heading"
            mode="text"
            inputClassName="font-display text-center text-xl font-semibold text-[#FACC15]"
            onCommit={(nextVal) =>
              onUpdateOverride(sectionOverrideKey('__hub__'), { title: nextVal })
            }
          />
        ) : (
          hubHeader.title
        )}
      </h2>

      {/* Full-width ALL selector matching reference */}
      <div
        role="button"
        tabIndex={0}
        onClick={(e) => {
          if (isInteractiveChild(e.target)) return;
          onToggleAllSections();
        }}
        onKeyDown={(e) => {
          if (isInteractiveChild(e.target)) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleAllSections();
          }
        }}
        aria-pressed={isAllActive}
        data-testid="section-tile-all"
        className={`w-full cursor-pointer rounded-md border px-4 py-2.5 text-center font-display text-2xl font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
          isAllActive
            ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
            : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15] hover:bg-[#0B101B]'
        }`}
      >
        {onUpdateOverride ? (
          <InlineEditField
            testId="edit-section-hub-all"
            editScope="section"
            value={hubHeader.subtitle}
            fieldLabel="All Sections Label"
            mode="text"
            inputClassName="font-display text-center text-lg font-semibold text-[#FACC15]"
            onCommit={(nextVal) =>
              onUpdateOverride(sectionOverrideKey('__hub__'), { description: nextVal })
            }
          />
        ) : (
          hubHeader.subtitle
        )}
      </div>

      {/* 13 Sections Matrix + any custom-inserted sections */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {orderedTiles.map((tile, index) => {
          if (tile.kind === 'builtin') {
            const sec = tile.section;
            const resolved = resolveSectionHeader(
              state.entryOverrides,
              sectionOverrideKey(sec.id),
              { eyebrow: '', title: sec.title, subtitle: sec.subtitle }
            );
            const isSelected = openSectionSet.has(sec.id);
            const count = getCountForSection(sec.id);
            const spanClass =
              sec.id === 'setting' ? 'sm:col-span-2 lg:col-span-3' : '';

            return (
              <div key={sec.id} className={`group/tile relative flex ${spanClass}`}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    if (isInteractiveChild(e.target)) return;
                    onToggleSection(sec.id);
                  }}
                  onKeyDown={(e) => {
                    if (isInteractiveChild(e.target)) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onToggleSection(sec.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  data-testid={`section-tile-${sec.id}`}
                  className={`flex min-h-[104px] w-full cursor-pointer flex-col items-center justify-between rounded-md border px-4 py-3.5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
                    isSelected
                      ? 'border-[#FACC15] bg-[#1B2B5C] text-[#F3F4F6]'
                      : 'border-[#CA8A04] bg-black text-[#F3F4F6] hover:border-[#FACC15] hover:bg-[#0A0F1A]'
                  }`}
                >
                  <span className="font-display text-2xl font-semibold leading-tight text-[#EAB308]">
                    {onUpdateOverride ? (
                      <InlineEditField
                        testId={`edit-section-title-${sec.id}`}
                        editScope="section"
                        value={resolved.title}
                        fieldLabel="Section Title"
                        mode="text"
                        inputClassName="font-display text-center text-lg font-semibold text-[#FACC15]"
                        onCommit={(nextVal) =>
                          onUpdateOverride(sectionOverrideKey(sec.id), { title: nextVal })
                        }
                      />
                    ) : (
                      resolved.title
                    )}
                    {count > 0 ? (
                      <span className="font-mono ml-2 text-xs font-normal text-[#FDE047]">
                        ({count})
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-2 text-xs leading-relaxed text-[#E5E7EB]">
                    {onUpdateOverride ? (
                      <InlineEditField
                        testId={`edit-section-subtitle-${sec.id}`}
                        editScope="section"
                        value={resolved.subtitle}
                        fieldLabel="Section Subtitle"
                        mode="textarea"
                        allowEmpty
                        inputClassName="text-center text-xs"
                        onCommit={(nextVal) =>
                          onUpdateOverride(sectionOverrideKey(sec.id), { description: nextVal })
                        }
                      />
                    ) : (
                      resolved.subtitle
                    )}
                  </span>
                </div>

                {showQuickAdd && onAddCustomGroup && (
                  <>
                    <div className="absolute inset-y-0 -left-2.5 z-20 flex w-5 items-center justify-start opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        aria-label={`Insert a section before ${resolved.title} (position ${index + 1})`}
                        title="Insert section here"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickAddIndex(index);
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="absolute inset-y-0 -right-2.5 z-20 flex w-5 items-center justify-end opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        aria-label={`Insert a section after ${resolved.title} (position ${index + 2})`}
                        title="Insert section here"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickAddIndex(index + 1);
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FACC15] bg-[#060910] text-[#FACC15] shadow-lg hover:bg-[#1B2B5C]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          }

          const group = tile.group;
          const resolved = resolveSectionHeader(
            state.entryOverrides,
            groupOverrideKey(group.id),
            { eyebrow: group.chapter, title: group.title, subtitle: group.subtitle }
          );
          const isSelected = openCustomSet.has(group.id);
          const count = group.options.filter((o) => state.selectedOptionIds.includes(o.id)).length;

          return (
            <div key={group.id} className="group/tile relative flex">
              <div
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  if (isInteractiveChild(e.target)) return;
                  onToggleCustomSection?.(group.id);
                }}
                onKeyDown={(e) => {
                  if (isInteractiveChild(e.target)) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleCustomSection?.(group.id);
                  }
                }}
                aria-pressed={isSelected}
                data-testid={`section-tile-${group.id}`}
                className={`flex min-h-[104px] w-full cursor-pointer flex-col items-center justify-between rounded-md border border-dashed px-4 py-3.5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
                  isSelected
                    ? 'border-[#FACC15] bg-[#1B2B5C] text-[#F3F4F6]'
                    : 'border-[#CA8A04] bg-black text-[#F3F4F6] hover:border-[#FACC15] hover:bg-[#0A0F1A]'
                }`}
              >
                <span className="font-display text-2xl font-semibold leading-tight text-[#EAB308]">
                  {onUpdateOverride ? (
                    <InlineEditField
                      testId={`edit-section-title-${group.id}`}
                      editScope="section"
                      value={resolved.title}
                      fieldLabel="Section Title"
                      mode="text"
                      inputClassName="font-display text-center text-lg font-semibold text-[#FACC15]"
                      onCommit={(nextVal) =>
                        onUpdateOverride(groupOverrideKey(group.id), { title: nextVal })
                      }
                    />
                  ) : (
                    resolved.title
                  )}
                  {count > 0 ? (
                    <span className="font-mono ml-2 text-xs font-normal text-[#FDE047]">
                      ({count})
                    </span>
                  ) : null}
                </span>
                <span className="mt-2 text-xs leading-relaxed text-[#E5E7EB]">
                  {onUpdateOverride ? (
                    <InlineEditField
                      testId={`edit-section-subtitle-${group.id}`}
                      editScope="section"
                      value={resolved.subtitle}
                      fieldLabel="Section Subtitle"
                      mode="textarea"
                      allowEmpty
                      inputClassName="text-center text-xs"
                      onCommit={(nextVal) =>
                        onUpdateOverride(groupOverrideKey(group.id), { description: nextVal })
                      }
                    />
                  ) : (
                    resolved.subtitle
                  )}
                </span>
              </div>

              {showQuickAdd && onAddCustomGroup && (
                <div className="absolute inset-y-0 -right-2.5 z-20 flex w-5 items-center justify-end opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    aria-label={`Insert a section after ${resolved.title} (position ${index + 2})`}
                    title="Insert section here"
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuickAddIndex(index + 1);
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

      {showQuickAdd && onAddCustomGroup && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setQuickAddIndex(orderedTiles.length)}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#856414] px-3 py-1 text-xs font-medium text-[#CA8A04] transition-colors hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Insert section here</span>
          </button>
        </div>
      )}

      <QuickAddSectionModal
        isOpen={quickAddIndex !== null}
        modalTitle="Insert Section"
        heading={
          quickAddIndex !== null
            ? `Insert a custom section into Sections at position ${quickAddIndex + 1}.`
            : ''
        }
        showChapterSelect
        onClose={() => setQuickAddIndex(null)}
        onCreate={handleQuickAddCreate}
      />
    </section>
  );
};
