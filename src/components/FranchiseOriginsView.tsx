import React, { useMemo, useState } from 'react';
import { Check, Lock, RotateCcw, Search } from 'lucide-react';
import type {
  BuildState,
  ContentRating,
  CyoaGroup,
  EntryOverride,
  FranchiseEntry,
  FranchiseOrigin,
} from '../types/cyoa';
import {
  applyOriginOverride,
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  formatCpDelta,
  parseCpInput,
  parsePrerequisitesInput,
  combineGroups,
} from '../utils/cyoaEngine';
import { InlineEditField } from './InlineEditField';
import { LoreText } from './LoreText';

const ORIGIN_TAG_OPTIONS: string[] = [
  'SFW Origin',
  'Mature Origin',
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
}

export const FranchiseOriginsView: React.FC<FranchiseOriginsViewProps> = ({
  franchises,
  state,
  groups,
  onSelectOrigin,
  onUpdateOverride,
  onClearOverride,
}) => {
  const [search, setSearch] = useState('');
  const [ratingView, setRatingView] = useState<'all' | ContentRating>('all');
  const [listedOnly, setListedOnly] = useState(false);

  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const entryIds = collectAllSelectedEntryIds(state);

  const filteredFranchises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return franchises.filter((f) => {
      const allOrigins = [...f.sfwOrigins, ...f.matureOrigins].map((o) =>
        applyOriginOverride(o, state.entryOverrides)
      );
      if (listedOnly && !allOrigins.some((o) => o.isListedArchetype)) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        f.name,
        f.genre,
        ...allOrigins.map(
          (o) =>
            `${o.title} ${o.universe ?? ''} ${o.primaryTag ?? ''} ${(o.requires ?? []).join(' ')} ${o.summary}`
        ),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [franchises, search, listedOnly, state.entryOverrides]);

  const renderOriginItem = (
    rawOrigin: FranchiseOrigin,
    franchiseName: string
  ) => {
    const origin = applyOriginOverride(rawOrigin, state.entryOverrides);
    const isSelected = state.selectedOriginId === origin.id;
    const hasOverride = Boolean(state.entryOverrides?.[origin.id]);
    const universeLabel = origin.universe ?? franchiseName;
    const defaultTag = origin.rating === 'sfw' ? 'SFW Origin' : 'Mature Origin';
    const primaryTag = origin.primaryTag ?? defaultTag;
    const requiresValue = (origin.requires ?? []).join(', ');
    const reqCheck = areRequirementsMet(
      origin,
      state.selectedOptionIds,
      optionIndex,
      null,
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
                    {!reqCheck.met
                      ? ` (Locked — missing ${reqCheck.missing.join(', ')})`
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

          <div className="mt-1.5 text-sm leading-relaxed text-[#E5E7EB]">
            <InlineEditField
              testId={`edit-description-${origin.id}`}
              value={origin.summary}
              fieldLabel="Description"
              mode="textarea"
              block
              renderDisplay={() => (
                <p>
                  <LoreText text={origin.summary} />
                </p>
              )}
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
          <div>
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
              aria-label={`${origin.title} locked, requires ${reqCheck.missing.join(', ')}`}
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

  return (
    <div className="space-y-8">
      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              Franchise Directory · 3 SFW & 3 NSFW / Mature per Setting
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
              Franchise Origins Atlas
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#CBD5E1]">
              Each franchise provides three SFW origins and three mature-toned origins.
              Selecting an origin grants its world archetype and automatically unlocks
              matching codex prerequisites such as Kajira or Demigod.
            </p>
          </div>
          <span className="font-mono text-xs text-[#CA8A04]">
            {filteredFranchises.length} of {franchises.length} franchise folios
          </span>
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

          <div className="md:col-span-4">
            <span className="block text-xs font-medium text-[#CBD5E1]">
              Origin Track View
            </span>
            <div className="mt-1.5 flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
              {(
                [
                  { id: 'all', label: 'All (3 + 3)' },
                  { id: 'sfw', label: 'SFW (3)' },
                  { id: 'mature', label: 'NSFW / Mature (3)' },
                ] as { id: 'all' | ContentRating; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRatingView(tab.id)}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    ratingView === tab.id
                      ? 'border border-[#FACC15]/70 bg-[#1B2B5C] text-[#FACC15]'
                      : 'text-[#CBD5E1] hover:text-[#FACC15]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="button"
              onClick={() => setListedOnly((prev) => !prev)}
              aria-pressed={listedOnly}
              className={`w-full rounded border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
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
            Clear your search term to browse all {franchises.length} universes.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {filteredFranchises.map((franchise) => {
            const sfwList = franchise.sfwOrigins.filter(
              (o) => !listedOnly || o.isListedArchetype
            );
            const matureList = franchise.matureOrigins.filter(
              (o) => !listedOnly || o.isListedArchetype
            );

            return (
              <section
                key={franchise.id}
                aria-labelledby={`franchise-${franchise.id}`}
                className="space-y-4 border-b border-[#856414]/50 pb-10 last:border-b-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                      {franchise.genre}
                    </p>
                    <h3
                      id={`franchise-${franchise.id}`}
                      className="font-display mt-0.5 text-2xl font-semibold text-[#FACC15]"
                    >
                      {franchise.name}
                    </h3>
                  </div>
                  <span className="text-xs text-[#CA8A04]">
                    3 SFW · 3 NSFW / Mature
                  </span>
                </div>

                {(ratingView === 'all' || ratingView === 'sfw') &&
                  sfwList.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                        SFW Origins
                      </h4>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {sfwList.map((origin) =>
                          renderOriginItem(origin, franchise.name)
                        )}
                      </div>
                    </div>
                  )}

                {(ratingView === 'all' || ratingView === 'mature') &&
                  matureList.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FB923C]">
                        NSFW / Mature Origins
                      </h4>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {matureList.map((origin) =>
                          renderOriginItem(origin, franchise.name)
                        )}
                      </div>
                    </div>
                  )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

