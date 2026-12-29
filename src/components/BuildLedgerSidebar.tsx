import { POWER_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../data/powersAndSetting';
import { SECTION_ENTRIES } from '../data/sectionsCatalog';
import React, { useMemo } from 'react';
import { Trash2, X } from 'lucide-react';
import type { BuildMetrics, BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import {
  applySectionEntryOverride,
  buildOptionIndex,
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  collectAllSelectedEntryIds,
  findDifficultyById,
  findScenarioById,
  findSectionEntryById,
  formatCpDelta,
  getActiveOriginHits,
  getMaxOriginSlots,
  combineGroups,
} from '../utils/cyoaEngine';
import { applyTombstonesById } from '../utils/tombstones';

interface BuildLedgerSidebarProps {
  state: BuildState;
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  metrics: BuildMetrics;
  onRemoveOption: (optionId: string) => void;
  onRemovePower: (powerId: string) => void;
  onRemoveSettingModifier: (modifierId: string) => void;
  onRemoveSectionEntry: (entryId: string) => void;
  onClearPowersOrigin: () => void;
  onClearOrigin: (originId?: string) => void;
  onClearScenario: () => void;
  onResetBuild: () => void;
  onOpenExport: () => void;
  onOpenDifficulty: () => void;
  onOpenScenario: () => void;
  onOpenCharacter: () => void;
  onOpenPowersOrigin: () => void;
  onOpenSummary: () => void;
}

export const BuildLedgerSidebar: React.FC<BuildLedgerSidebarProps> = ({
  state,
  groups,
  franchises,
  metrics,
  onRemoveOption,
  onRemovePower,
  onRemoveSettingModifier,
  onRemoveSectionEntry,
  onClearPowersOrigin,
  onClearOrigin,
  onClearScenario,
  onResetBuild,
  onOpenExport,
  onOpenDifficulty,
  onOpenScenario,
  onOpenCharacter,
  onOpenPowersOrigin,
  onOpenSummary,
}) => {
  const allGroups = useMemo(
    () => combineGroups(groups, state.customGroups),
    [groups, state.customGroups],
  );
  const deadSet = useMemo(() => new Set(state.deletedIds ?? []), [state.deletedIds]);
  const optionIndex = useMemo(
    () => buildOptionIndex(allGroups, state.entryOverrides),
    [allGroups, state.entryOverrides]
  );
  const powerIndex = useMemo(
    () =>
      buildPowerIndex(
        applyTombstonesById(POWER_OPTIONS, state.deletedIds),
        state.entryOverrides
      ),
    [state.deletedIds, state.entryOverrides]
  );
  const settingIndex = useMemo(
    () =>
      buildSettingIndex(
        applyTombstonesById(SETTING_MODIFIER_OPTIONS, state.deletedIds),
        state.entryOverrides
      ),
    [state.deletedIds, state.entryOverrides]
  );
  const entryIndex = useMemo(
    () =>
      buildSectionEntryIndex(
        [...applyTombstonesById(SECTION_ENTRIES, state.deletedIds), ...state.customSectionEntries],
        state.entryOverrides
      ),
    [state.deletedIds, state.customSectionEntries, state.entryOverrides]
  );

  const findCustomEntry = (id: string | null, section: string) => {
    if (!id) return null;
    const raw = state.customSectionEntries.find((e) => e.id === id && e.section === section);
    return raw ? applySectionEntryOverride(raw, state.entryOverrides) : null;
  };

  const difficulty =
    state.selectedDifficultyId && !deadSet.has(state.selectedDifficultyId)
      ? findDifficultyById(state.selectedDifficultyId, state.entryOverrides)
      : null;
  const customDifficulty = difficulty
    ? null
    : findCustomEntry(state.selectedDifficultyId, 'difficulty');
  const originHits = getActiveOriginHits(state, franchises);
  const maxOriginSlots = getMaxOriginSlots(state);
  const scenario =
    (state.selectedScenarioId && !deadSet.has(state.selectedScenarioId)
      ? findScenarioById(state.selectedScenarioId, state.entryOverrides)
      : null) ?? findCustomEntry(state.selectedScenarioId, 'scenario');
  const powersOrigin =
    (state.selectedPowersOriginId && !deadSet.has(state.selectedPowersOriginId)
      ? findSectionEntryById(state.selectedPowersOriginId, state.entryOverrides)
      : null) ?? findCustomEntry(state.selectedPowersOriginId, 'powers-origin');

  const nonPowersOriginEntryIds = collectAllSelectedEntryIds(state).filter(
    (id) => id !== state.selectedPowersOriginId
  );

  const scalePositive = (rawDelta: number, mult: number) =>
    rawDelta > 0 ? Math.round(rawDelta * mult) : rawDelta;

  return (
    <aside
      aria-label="Character Build Ledger"
      className="rounded-md border border-[#CA8A04] bg-[#060910] p-5"
    >
      <div className="flex items-baseline justify-between border-b border-[#856414]/50 pb-3">
        <h2 className="font-display text-2xl font-semibold text-[#FACC15]">
          Build Ledger
        </h2>
        <span
          data-testid="ledger-remaining-cp"
          className={`font-mono text-lg font-semibold ${
            metrics.remainingCP < 0 ? 'text-[#FB923C]' : 'text-[#93C5FD]'
          }`}
        >
          {metrics.remainingCP} CP
        </span>
      </div>

      {metrics.remainingCP < 0 && (
        <p className="mt-3 rounded border border-[#FB923C]/50 bg-[#431407]/60 px-3 py-2 text-xs font-medium text-[#FDBA74]">
          Deficit of {Math.abs(metrics.remainingCP)} CP — select Drawbacks, Missions, or
          adjust Difficulty.
        </p>
      )}

      <dl className="mt-4 grid grid-cols-3 gap-2 border-b border-[#856414]/40 pb-4 text-xs">
        <div>
          <dt className="text-[#CBD5E1]">Budget</dt>
          <dd className="font-mono mt-0.5 font-medium text-[#F3F4F6]">
            {metrics.startingBudget} CP
          </dd>
        </div>
        <div>
          <dt className="text-[#CBD5E1]">Gained</dt>
          <dd className="font-mono mt-0.5 font-medium text-[#FBBF24]">
            +{metrics.gainedCP} CP
          </dd>
        </div>
        <div>
          <dt className="text-[#CBD5E1]">Spent</dt>
          <dd className="font-mono mt-0.5 font-medium text-[#93C5FD]">
            -{metrics.spentCP} CP
          </dd>
        </div>
      </dl>

      {/* Active Difficulty */}
      <div className="mt-4 border-b border-[#856414]/40 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#CA8A04]">
            Difficulty
          </span>
          <button
            type="button"
            onClick={onOpenDifficulty}
            className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
          >
            Change
          </button>
        </div>
        <p className="mt-1 text-sm font-medium text-[#F3F4F6]">
          {difficulty ? difficulty.title : customDifficulty ? customDifficulty.title : 'Custom Pool'}
        </p>
        <p className="font-mono text-xs text-[#CBD5E1]">
          {metrics.drawbackMultiplier}× Drawbacks · {metrics.scenarioMultiplier}× Scenarios
        </p>
      </div>

      {/* Active Scenario */}
      <div className="mt-3 border-b border-[#856414]/40 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#CA8A04]">
            Scenario Timing
          </span>
          <button
            type="button"
            onClick={onOpenScenario}
            className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
          >
            {scenario ? 'Change' : 'Select'}
          </button>
        </div>
        {scenario ? (
          <div className="mt-1.5 flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-[#F3F4F6]">{scenario.title}</p>
              <p className="font-mono text-xs text-[#CBD5E1]">
                {formatCpDelta(metrics.scenarioDelta)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearScenario}
              aria-label={`Clear scenario ${scenario.title}`}
              className="rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <p className="mt-1 text-xs text-[#94A3B8]">Default Canon Start</p>
        )}
      </div>

      {/* Active Character Origin(s) */}
      <div className="mt-3 border-b border-[#856414]/40 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#CA8A04]">
            {originHits.length > 1 || maxOriginSlots > 1
              ? `Character Origins (${originHits.length}/${maxOriginSlots})`
              : 'Character Origin'}
          </span>
          <button
            type="button"
            onClick={onOpenCharacter}
            className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
          >
            {originHits.length > 0 ? 'Change' : 'Select'}
          </button>
        </div>
        {originHits.length > 0 ? (
          <div className="mt-1.5 space-y-2">
            {originHits.map((hit) => (
              <div key={hit.origin.id} className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#F3F4F6]">
                    {hit.origin.title}
                  </p>
                  <p className="text-xs text-[#CBD5E1]">
                    {hit.franchise.name} ·{' '}
                    <span className="font-mono">
                      {formatCpDelta(hit.origin.cpDelta)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onClearOrigin(hit.origin.id)}
                  aria-label={`Clear origin ${hit.origin.title}`}
                  className="rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-xs text-[#94A3B8]">No origin selected yet.</p>
        )}
      </div>

      {/* Powers Origin */}
      <div className="mt-3 border-b border-[#856414]/40 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#CA8A04]">
            Powers Origin
          </span>
          <button
            type="button"
            onClick={onOpenPowersOrigin}
            className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
          >
            {powersOrigin ? 'Change' : 'Select'}
          </button>
        </div>
        {powersOrigin ? (
          <div className="mt-1.5 flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-[#F3F4F6]">{powersOrigin.title}</p>
              <p className="font-mono text-xs text-[#CBD5E1]">
                {formatCpDelta(powersOrigin.cpDelta)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearPowersOrigin}
              aria-label={`Clear powers origin ${powersOrigin.title}`}
              className="rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <p className="mt-1 text-xs text-[#94A3B8]">Unassigned source</p>
        )}
      </div>

      {/* Selections List */}
      <div className="mt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#CA8A04]">
            Selections ({metrics.selectedCount})
          </span>
          <button
            type="button"
            onClick={onOpenSummary}
            className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
          >
            Full Summary
          </button>
        </div>

        {metrics.selectedCount === 0 ? (
          <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
            Select traits from Meta, Perks, Drawbacks, Powers, Skills, Items, Companions,
            Missions, or Setting to populate your ledger.
          </p>
        ) : (
          <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
            {nonPowersOriginEntryIds.map((id) => {
              const entry = entryIndex.get(id);
              if (!entry) return null;
              const effectiveDelta = scalePositive(entry.cpDelta, metrics.drawbackMultiplier);
              return (
                <li
                  key={id}
                  className="flex items-start justify-between gap-2 border-b border-[#856414]/30 pb-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#F3F4F6]" title={entry.title}>
                      {entry.title}
                    </p>
                    <p className="text-[#CBD5E1]">
                      {entry.categoryLabel} ·{' '}
                      <span className="font-mono">{formatCpDelta(effectiveDelta)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveSectionEntry(id)}
                    aria-label={`Remove ${entry.title}`}
                    className="shrink-0 rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FB923C]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}

            {state.selectedSettingModifierIds.map((id) => {
              const builtIn = settingIndex.get(id);
              const custom = builtIn ? null : findCustomEntry(id, 'setting');
              const mod = builtIn
                ? {
                    title: builtIn.title,
                    category: builtIn.category as string,
                    primaryTag: builtIn.primaryTag,
                    cpDelta: builtIn.cpDelta,
                  }
                : custom
                ? {
                    title: custom.title,
                    category: custom.category ?? 'Custom',
                    primaryTag: custom.categoryLabel || 'Custom',
                    cpDelta: custom.cpDelta,
                  }
                : null;
              if (!mod) return null;
              const effectiveDelta = scalePositive(mod.cpDelta, metrics.drawbackMultiplier);
              return (
                <li
                  key={id}
                  className="flex items-start justify-between gap-2 border-b border-[#856414]/30 pb-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#F3F4F6]" title={mod.title}>
                      {mod.title}
                    </p>
                    <p className="text-[#CBD5E1]">
                      {mod.category === 'Franchise Universe'
                        ? mod.primaryTag ?? 'Franchise Universe'
                        : mod.category}{' '}
                      · <span className="font-mono">{formatCpDelta(effectiveDelta)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveSettingModifier(id)}
                    aria-label={`Remove ${mod.title}`}
                    className="shrink-0 rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FB923C]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}

            {state.selectedPowerIds.map((id) => {
              const builtIn = powerIndex.get(id);
              const custom = builtIn ? null : findCustomEntry(id, 'powers');
              const pwr = builtIn
                ? { title: builtIn.title, cpDelta: builtIn.cpDelta }
                : custom
                ? { title: custom.title, cpDelta: custom.cpDelta }
                : null;
              if (!pwr) return null;
              const effectiveDelta = scalePositive(pwr.cpDelta, metrics.drawbackMultiplier);
              return (
                <li
                  key={id}
                  className="flex items-start justify-between gap-2 border-b border-[#856414]/30 pb-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#F3F4F6]" title={pwr.title}>
                      {pwr.title}
                    </p>
                    <p className="text-[#CBD5E1]">
                      Power ·{' '}
                      <span className="font-mono">{formatCpDelta(effectiveDelta)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemovePower(id)}
                    aria-label={`Remove ${pwr.title}`}
                    className="shrink-0 rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FB923C]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}

            {state.selectedOptionIds.map((id) => {
              const opt = optionIndex.get(id);
              if (!opt) return null;
              const rank =
                opt.maxRank && opt.maxRank > 1 ? state.optionRanks[id] ?? 1 : 1;
              const effectiveDelta = scalePositive(
                opt.cpDelta * rank,
                metrics.drawbackMultiplier
              );
              return (
                <li
                  key={id}
                  className="flex items-start justify-between gap-2 border-b border-[#856414]/30 pb-2 text-xs last:border-b-0"
                >
                  <div className="min-w-0">
                    <p
                      className="truncate font-medium text-[#F3F4F6]"
                      title={`${opt.title}${opt.maxRank && opt.maxRank > 1 ? ` (Rank ${rank})` : ''}`}
                    >
                      {opt.title}
                      {opt.maxRank && opt.maxRank > 1 ? ` (Rank ${rank})` : ''}
                    </p>
                    <p className="text-[#CBD5E1]">
                      {opt.universe} ·{' '}
                      <span className="font-mono">{formatCpDelta(effectiveDelta)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveOption(id)}
                    aria-label={`Remove ${opt.title}`}
                    className="shrink-0 rounded p-1 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FB923C]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-[#856414]/50 pt-4">
        <button
          type="button"
          onClick={onOpenExport}
          className="flex-1 rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-2 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-[#1E3A8A] whitespace-nowrap"
        >
          Export Build
        </button>
        <button
          type="button"
          onClick={onResetBuild}
          aria-label="Reset current build"
          className="inline-flex items-center gap-1 rounded border border-[#856414] bg-black px-3 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#FB923C] hover:text-[#FB923C] whitespace-nowrap"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </aside>
  );
};
