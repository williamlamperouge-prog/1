import React, { useDeferredValue, useMemo, useState } from 'react';
import { Check, Lock, RotateCcw, Search, Trash2 } from 'lucide-react';
import type {
  BuildState,
  CyoaGroup,
  EntryOverride,
  FranchiseEntry,
  FranchiseOrigin,
  SectionEntryOption,
} from '../types/cyoa';
import {
  applyOriginOverride,
  areRequirementsMet,
  combineGroups,
  evaluateRequirementsWithTokens,
  formatCpDelta,
  formatRankEditValue,
  getMaxOriginSlots,
  getMultiOriginPerkId,
  MULTI_ORIGIN_PERK_ID,
  parseCpInput,
  parsePrerequisitesInput,
  parseRankEditValue,
} from '../utils/cyoaEngine';
import { useCatalogSelectionContext } from '../hooks/useCatalogSelectors';
import { selectFilteredFranchises } from '../utils/filterSelectors';
import {
  franchiseOverrideKey,
  groupOverrideKey,
  resolveSectionHeader,
  sectionOverrideKey,
} from '../utils/sectionLayout';
import { insertCardIdAt } from '../utils/cardOrder';
import { InlineEditField } from './InlineEditField';
import { CardDescription } from './CardDescription';
import { ReorderableCardGrid } from './ReorderableCardGrid';
import { CardImageSlot } from './CardImageSlot';
import { QuickAddChoiceModal, type QuickAddDraft } from './QuickAddChoiceModal';
import { useUiPreferences } from './UiPreferences';
import {
  LockStateFilterBar,
  matchesLockStateFilter,
  type LockStateFilter,
} from './LockStateFilterBar';
import { formatRequirementFailure } from '../utils/prereqLogic';

const ORIGIN_TAG_OPTIONS: string[] = [
  'Listed Archetype',
  'Species',
  'Social',
  'Mental',
  'Physical',
  'Power',
  'System',
  'Meta Perk',
];

interface FranchiseOriginsViewProps {
  franchises: FranchiseEntry[];
  state: BuildState;
  groups: CyoaGroup[];
  onSelectOrigin: (originId: string) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onClearOverride: (entryId: string) => void;
  onAddCustomSectionEntry?: (entry: SectionEntryOption) => void;
  onDeleteCustomEntry?: (entryId: string) => void;
}

export const FranchiseOriginsView: React.FC<FranchiseOriginsViewProps> = ({
  franchises,
  state,
  groups,
  onSelectOrigin,
  onUpdateOverride,
  onClearOverride,
  onAddCustomSectionEntry,
  onDeleteCustomEntry,
}) => {
  const { showEditor, showPrerequisites, lockCardEditing } = useUiPreferences();
  const canEditCard = showEditor && !lockCardEditing;
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [listedOnly, setListedOnly] = useState(false);
  const [lockFilter, setLockFilter] = useState<LockStateFilter>('all');
  const [quickAdd, setQuickAdd] = useState<{
    franchiseId: string;
    franchiseName: string;
    index: number;
  } | null>(null);

  const customOriginIds = useMemo(
    () =>
      new Set(
        state.customSectionEntries
          .filter((e) => e.section === 'origin')
          .map((e) => e.id)
      ),
    [state.customSectionEntries]
  );

  const ctx = useCatalogSelectionContext(state, groups, franchises);
  const { optionIndex, entryIds, activeOriginIds, activeOrigins } = ctx;
  const maxOriginSlots = getMaxOriginSlots(state);

  const multiOriginChapterTitle = useMemo(() => {
    const perkId = getMultiOriginPerkId(state.entryOverrides);
    const allGroups = combineGroups(groups, state.customGroups);
    const containing = allGroups.find((g) =>
      g.options.some((o) => o.id === perkId || o.id === MULTI_ORIGIN_PERK_ID)
    );
    if (!containing) return 'Drawbacks Meta';
    const resolved = resolveSectionHeader(state.entryOverrides, groupOverrideKey(containing.id), {
      eyebrow: containing.chapter,
      title: containing.title,
      subtitle: containing.subtitle,
    });
    return resolved.title;
  }, [groups, state.customGroups, state.entryOverrides]);

  const activeOriginIdSet = useMemo(() => new Set(activeOriginIds), [activeOriginIds]);

  const isOriginVisible = (rawOrigin: FranchiseOrigin): boolean => {
    const origin = applyOriginOverride(rawOrigin, state.entryOverrides);
    if (listedOnly && !origin.isListedArchetype) return false;
    if (lockFilter === 'all') return true;
    const isSelected = activeOriginIdSet.has(origin.id);
    const reqCheck =
      !isSelected && ctx.grantedTokens
        ? evaluateRequirementsWithTokens(origin, ctx.grantedTokens)
        : areRequirementsMet(
            origin,
            state.selectedOptionIds,
            optionIndex,
            activeOrigins.filter((o) => o.id !== origin.id),
            state.selectedPowerIds,
            entryIds,
            state.entryOverrides,
            state.selectedSettingModifierIds,
            state.selectedScenarioId,
            state.customSectionEntries
          );
    return matchesLockStateFilter(lockFilter, isSelected, reqCheck.met);
  };

  const filteredFranchises = useMemo(
    () =>
      selectFilteredFranchises(franchises, {
        search: deferredSearch,
        listedOnly,
        lockFilter,
        state,
        ctx,
      }),
    [franchises, deferredSearch, listedOnly, lockFilter, state, ctx],
  );

  const handleQuickAddCreate = (draft: QuickAddDraft) => {
    if (!quickAdd) return;
    const id = `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: SectionEntryOption = {
      id,
      section: 'origin',
      category: quickAdd.franchiseId,
      title: draft.title,
      universe: draft.universe,
      categoryLabel: draft.categoryLabel ?? 'Origin',
      cpDelta: draft.cpDelta,
      description: draft.description,
      isCustom: true,
    };
    if (draft.requires.length > 0) entry.requires = draft.requires;
    if (draft.grantsTags && draft.grantsTags.length > 0) entry.grantsTags = draft.grantsTags;
    if (draft.customInputLabel) entry.customInputLabel = draft.customInputLabel;
    const targetFranchise = franchises.find((f) => f.id === quickAdd.franchiseId);
    onAddCustomSectionEntry?.(entry);
    insertCardIdAt(
      `origins:${quickAdd.franchiseId}`,
      (targetFranchise?.origins ?? []).map((o) => o.id),
      id,
      quickAdd.index
    );
    setQuickAdd(null);
  };

  const renderOriginItem = (
    rawOrigin: FranchiseOrigin,
    franchiseName: string
  ) => {
    const origin = applyOriginOverride(rawOrigin, state.entryOverrides);
    const isSelected = activeOriginIds.includes(origin.id);
    const isCustomOrigin = customOriginIds.has(origin.id);
    const hasOverride = Boolean(state.entryOverrides?.[origin.id]);
    const universeLabel = origin.universe ?? franchiseName;
    const primaryTag = origin.primaryTag ?? 'Origin';
    const requiresValue = (origin.requires ?? []).join(', ');
    const reqCheck = areRequirementsMet(
      origin,
      state.selectedOptionIds,
      optionIndex,
      activeOrigins.filter((o) => o.id !== origin.id),
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
    );

    const cpTone =
      origin.cpDelta < 0
        ? 'text-[#93C5FD]'
        : origin.cpDelta > 0
        ? 'text-[#FBBF24]'
        : 'text-[#CBD5E1]';

    const failureReason = formatRequirementFailure(reqCheck);
    const tagOptions = Array.from(new Set([primaryTag, ...ORIGIN_TAG_OPTIONS]));

    return (
      <div
        key={origin.id}
        data-testid={`origin-card-${origin.id}`}
        className={`flex flex-col justify-between rounded-md border p-4 transition-colors duration-150 ${
          isSelected
            ? 'border-[#FACC15] bg-[#1B2B5C]'
            : !reqCheck.met
            ? 'border-[#3F3518] bg-[#040507] opacity-75'
            : 'border-[#856414] bg-black hover:border-[#FACC15]'
        }`}
      >
        <div>
          <CardImageSlot
            entryId={origin.id}
            title={origin.title}
            isSelected={isSelected}
            isLocked={!reqCheck.met}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
            <div className="flex flex-wrap items-center gap-1.5">
              <InlineEditField
                testId={`edit-universe-${origin.id}`}
                value={universeLabel}
                fieldLabel="Universe / Setting"
                mode="text"
                placeholder="e.g., Dune"
                onCommit={(nextVal) =>
                  onUpdateOverride(origin.id, { universe: nextVal })
                }
              />
              <span aria-hidden="true">·</span>
              <InlineEditField
                testId={`edit-tag-${origin.id}`}
                value={primaryTag}
                fieldLabel="Primary Tag"
                mode="tag-select"
                selectOptions={tagOptions}
                onCommit={(nextVal) =>
                  onUpdateOverride(origin.id, { primaryTag: nextVal })
                }
              />
              {origin.isListedArchetype && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Listed</span>
                </>
              )}
            </div>
            <span className={`font-mono font-semibold whitespace-nowrap shrink-0 ${cpTone}`}>
              <InlineEditField
                testId={`edit-cp-${origin.id}`}
                value={String(origin.cpDelta)}
                fieldLabel="Choice Points"
                mode="text"
                placeholder="-10 cost or 10 gain"
                inputClassName="w-24 font-mono text-xs text-[#FACC15]"
                renderDisplay={() => formatCpDelta(origin.cpDelta)}
                onCommit={(nextVal) => {
                  const parsed = parseCpInput(nextVal);
                  if (parsed !== null) {
                    onUpdateOverride(origin.id, { cpDelta: parsed });
                  }
                }}
              />
            </span>
          </div>

          <h4 className="font-display mt-1.5 text-xl font-semibold text-[#FACC15]">
            <InlineEditField
              testId={`edit-title-${origin.id}`}
              value={origin.title}
              fieldLabel="Title"
              mode="text"
              displayClassName="block"
              inputClassName="font-display text-lg font-semibold text-[#FACC15]"
              onCommit={(nextVal) => onUpdateOverride(origin.id, { title: nextVal })}
            />
          </h4>

          {origin.originalTitle && origin.originalTitle !== origin.title && (
            <p className="mt-0.5 text-[11px] italic text-[#94A3B8]">
              Also satisfies prerequisites for: {origin.originalTitle}
            </p>
          )}

          {showPrerequisites && (
            <div className="mt-1 text-xs">
              <InlineEditField
                testId={`edit-prereq-${origin.id}`}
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
                  onUpdateOverride(origin.id, {
                    requires: parsePrerequisitesInput(nextVal),
                  })
                }
              />
            </div>
          )}

          {((origin.maxRank ?? 1) > 1 || canEditCard) && (
            <div className="mt-1 text-xs">
              <InlineEditField
                testId={`edit-ranks-${origin.id}`}
                value={formatRankEditValue(origin.maxRank, origin.rankLabels)}
                fieldLabel="Ranks"
                mode="text"
                allowEmpty
                placeholder="e.g., 3; Novice; Adept; Master"
                displayClassName={
                  (origin.maxRank ?? 1) > 1
                    ? 'font-medium text-[#CA8A04]'
                    : 'text-[#94A3B8]'
                }
                renderDisplay={() => {
                  const maxRank = origin.maxRank ?? 1;
                  const labels = origin.rankLabels ?? [];
                  if (maxRank > 1) {
                    return (
                      <span>
                        Ranks: {maxRank}
                        {labels.length > 0 ? ` · ${labels.join(' / ')}` : ''}
                      </span>
                    );
                  }
                  return canEditCard ? (
                    <span className="italic">Ranks: 1 — double-click to add ranks</span>
                  ) : null;
                }}
                onCommit={(nextVal) => {
                  const parsed = parseRankEditValue(nextVal);
                  if (parsed) {
                    onUpdateOverride(origin.id, parsed);
                  }
                }}
              />
            </div>
          )}

          <div className="mt-1.5 text-sm leading-relaxed text-[#E5E7EB]">
            <InlineEditField
              testId={`edit-description-${origin.id}`}
              value={origin.summary}
              fieldLabel="Description"
              mode="textarea"
              block
              renderDisplay={() =>
                origin.summary ? (
                  <CardDescription text={origin.summary} />
                ) : canEditCard ? (
                  <p className="italic text-[#64748B]">Double-click to add a description</p>
                ) : null
              }
              onCommit={(nextVal) =>
                onUpdateOverride(origin.id, { description: nextVal })
              }
            />
          </div>

          {origin.grantsTags && origin.grantsTags.length > 0 && (
            <p className="mt-2 text-xs font-medium text-[#FDE047]">
              Unlocks prerequisites for: {origin.grantsTags.join(', ')}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
          <div className="flex items-center gap-2">
            {isCustomOrigin && onDeleteCustomEntry && canEditCard && (
              <button
                type="button"
                onClick={() => onDeleteCustomEntry(origin.id)}
                aria-label={`Delete custom origin ${origin.title}`}
                className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Delete</span>
              </button>
            )}
            {hasOverride && (
              <button
                type="button"
                onClick={() => onClearOverride(origin.id)}
                aria-label={`Reset edits for ${origin.title}`}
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
              aria-label={`${origin.title} locked, ${failureReason || 'requirements not met'}`}
              className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Locked</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectOrigin(origin.id)}
              aria-pressed={isSelected}
              aria-label={
                isSelected
                  ? `Deselect ${origin.title} from ${franchiseName}`
                  : `Select ${origin.title} from ${franchiseName}`
              }
              className={`inline-flex items-center gap-1.5 rounded border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isSelected
                  ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                  : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
              }`}
            >
              {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{isSelected ? 'Active Origin' : 'Choose Origin'}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const atlasHeaderKey = sectionOverrideKey('franchise-atlas');
  const atlasHeader = resolveSectionHeader(state.entryOverrides, atlasHeaderKey, {
    eyebrow: 'Franchise Directory · World Origins',
    title: 'Franchise Origins Atlas',
    subtitle:
      'Every Setting Franchise Universe automatically appears here as a folio. Selecting an origin grants its world archetype and unlocks matching codex prerequisites such as Kajira or Demigod.',
  });

  return (
    <div className="space-y-8">
      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              <InlineEditField
                testId="edit-section-eyebrow-franchise-atlas"
                editScope="section"
                value={atlasHeader.eyebrow}
                fieldLabel="Section Eyebrow"
                mode="text"
                allowEmpty
                onCommit={(nextVal) =>
                  onUpdateOverride(atlasHeaderKey, { universe: nextVal })
                }
              />
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
              <InlineEditField
                testId="edit-panel-title-franchise-atlas"
                editScope="section"
                value={atlasHeader.title}
                fieldLabel="Section Title"
                mode="text"
                inputClassName="font-display text-xl font-semibold text-[#FACC15]"
                onCommit={(nextVal) =>
                  onUpdateOverride(atlasHeaderKey, { title: nextVal })
                }
              />
            </h2>
            <div className="mt-1 max-w-2xl text-sm text-[#CBD5E1]">
              <InlineEditField
                testId="edit-panel-subtitle-franchise-atlas"
                editScope="section"
                value={atlasHeader.subtitle}
                fieldLabel="Section Subtitle"
                mode="textarea"
                allowEmpty
                block
                onCommit={(nextVal) =>
                  onUpdateOverride(atlasHeaderKey, { description: nextVal })
                }
              />
              <span className="mt-1 block text-xs text-[#94A3B8]">
                {maxOriginSlots === 1
                  ? `Take the Multiple Origins Meta Perk in ${multiOriginChapterTitle} to unlock extra slots.`
                  : `You have ${maxOriginSlots} origin slots unlocked.`}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              data-testid="origin-slot-counter"
              className={`font-mono text-xs font-semibold ${
                activeOriginIds.length >= maxOriginSlots && maxOriginSlots > 1
                  ? 'text-[#FACC15]'
                  : 'text-[#93C5FD]'
              }`}
            >
              {activeOriginIds.length} / {maxOriginSlots} origin{' '}
              {maxOriginSlots === 1 ? 'slot' : 'slots'}
            </span>
            <span className="font-mono text-xs text-[#CA8A04]">
              {filteredFranchises.length} of {franchises.length} franchise folios
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#856414]/40 pt-5 md:grid-cols-12">
          <div className="md:col-span-6">
            <label
              htmlFor="franchise-search"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Filter by franchise or archetype (e.g., Kajira, Exalted, Dune, Witcher)
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CA8A04]"
                aria-hidden="true"
              />
              <input
                id="franchise-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search franchise or origin title..."
                className="w-full rounded border border-[#856414] bg-[#0B0F19] py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2 md:col-span-6">
            <LockStateFilterBar
              value={lockFilter}
              onChange={setLockFilter}
              ariaLabel="Filter origins by lock state"
              allLabel="All"
            />
            <button
              type="button"
              onClick={() => setListedOnly((prev) => !prev)}
              aria-pressed={listedOnly}
              className={`rounded border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                listedOnly
                  ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                  : 'border-[#856414] bg-[#0B0F19] text-[#E5E7EB] hover:border-[#FACC15]'
              }`}
            >
              Prompt Archetypes
            </button>
          </div>
        </div>
      </section>

      {filteredFranchises.length === 0 ? (
        <div className="rounded-md border border-[#856414] bg-[#060910] p-10 text-center">
          <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
            No matching franchises
          </h3>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            Clear your search or lock-state filter to browse all {franchises.length} universes.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {filteredFranchises.map((franchise) => {
            const originList = franchise.origins.filter(isOriginVisible);

            const franchiseOvKey = franchiseOverrideKey(franchise.id);
            const franchiseResolved = resolveSectionHeader(state.entryOverrides, franchiseOvKey, {
              eyebrow: franchise.genre,
              title: franchise.name,
              subtitle: '',
            });

            return (
              <section
                key={franchise.id}
                aria-labelledby={`franchise-${franchise.id}`}
                className="space-y-4 border-b border-[#856414]/50 pb-10 last:border-b-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                      <InlineEditField
                        testId={`edit-franchise-genre-${franchise.id}`}
                        editScope="chapter"
                        value={franchiseResolved.eyebrow}
                        fieldLabel="Franchise Genre"
                        mode="text"
                        allowEmpty
                        onCommit={(nextVal) =>
                          onUpdateOverride(franchiseOvKey, { universe: nextVal })
                        }
                      />
                    </p>
                    <h3
                      id={`franchise-${franchise.id}`}
                      className="font-display mt-0.5 text-2xl font-semibold text-[#FACC15]"
                    >
                      <InlineEditField
                        testId={`edit-franchise-name-${franchise.id}`}
                        editScope="chapter"
                        value={franchiseResolved.title}
                        fieldLabel="Franchise Name"
                        mode="text"
                        inputClassName="font-display text-lg font-semibold text-[#FACC15]"
                        onCommit={(nextVal) =>
                          onUpdateOverride(franchiseOvKey, { title: nextVal })
                        }
                      />
                    </h3>
                  </div>
                  <span className="text-xs text-[#CA8A04]">
                    {originList.length} {originList.length === 1 ? 'origin' : 'origins'}
                  </span>
                </div>

                {(originList.length > 0 || onAddCustomSectionEntry) && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                      Origins
                    </h4>
                    <ReorderableCardGrid
                      orderKey={`origins:${franchise.id}`}
                      gridClassName="grid grid-cols-1 gap-4 md:grid-cols-3"
                      items={originList.map((origin) => ({
                        id: origin.id,
                        node: renderOriginItem(origin, franchiseResolved.title),
                      }))}
                      onQuickAdd={
                        onAddCustomSectionEntry
                          ? (index) =>
                              setQuickAdd({
                                franchiseId: franchise.id,
                                franchiseName: franchiseResolved.title,
                                index,
                              })
                          : undefined
                      }
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <QuickAddChoiceModal
        isOpen={quickAdd !== null}
        defaultUniverse={quickAdd?.franchiseName ?? 'Universal'}
        heading={
          quickAdd
            ? `Insert a custom origin into ${quickAdd.franchiseName} at position ${quickAdd.index + 1}.`
            : ''
        }
        onClose={() => setQuickAdd(null)}
        onCreate={handleQuickAddCreate}
      />
    </div>
  );
};

