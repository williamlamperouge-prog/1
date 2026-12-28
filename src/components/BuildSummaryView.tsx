import React from 'react';
import { X } from 'lucide-react';
import type {
  BuildMetrics,
  BuildState,
  CyoaGroup,
  FranchiseEntry,
  SectionId,
} from '../types/cyoa';
import { POWER_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../data/powersAndSetting';
import { SECTION_ENTRIES } from '../data/sectionsCatalog';
import {
  applyOverridesToGroups,
  applySectionEntryOverride,
  buildOptionIndex,
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  findDifficultyById,
  findScenarioById,
  findSectionEntryById,
  formatCpDelta,
  getActiveOriginHits,
  getMaxOriginSlots,
  combineGroups,
} from '../utils/cyoaEngine';
import { applyTombstonesById } from '../utils/tombstones';
import { LoreText } from './LoreText';

interface BuildSummaryViewProps {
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
  onOpenExport: () => void;
  onNavigateSection: (section: SectionId) => void;
}

export const BuildSummaryView: React.FC<BuildSummaryViewProps> = ({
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
  onOpenExport,
  onNavigateSection,
}) => {
  const allGroups = applyOverridesToGroups(
    combineGroups(groups, state.customGroups),
    state.entryOverrides
  );
  const deadSet = new Set(state.deletedIds ?? []);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const powerIndex = buildPowerIndex(
    applyTombstonesById(POWER_OPTIONS, state.deletedIds),
    state.entryOverrides
  );
  const settingIndex = buildSettingIndex(
    applyTombstonesById(SETTING_MODIFIER_OPTIONS, state.deletedIds),
    state.entryOverrides
  );
  const entryIndex = buildSectionEntryIndex(
    [...applyTombstonesById(SECTION_ENTRIES, state.deletedIds), ...state.customSectionEntries],
    state.entryOverrides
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
  const builtInScenario =
    state.selectedScenarioId && !deadSet.has(state.selectedScenarioId)
      ? findScenarioById(state.selectedScenarioId, state.entryOverrides)
      : null;
  const customScenario = builtInScenario
    ? null
    : findCustomEntry(state.selectedScenarioId, 'scenario');
  const scenario = builtInScenario
    ? { title: builtInScenario.title, summary: builtInScenario.summary }
    : customScenario
    ? { title: customScenario.title, summary: customScenario.description }
    : null;
  const powersOrigin =
    (state.selectedPowersOriginId && !deadSet.has(state.selectedPowersOriginId)
      ? findSectionEntryById(state.selectedPowersOriginId, state.entryOverrides)
      : null) ?? findCustomEntry(state.selectedPowersOriginId, 'powers-origin');

  const selectedGroups = allGroups
    .map((group) => ({
      group,
      options: group.options.filter((o) => state.selectedOptionIds.includes(o.id)),
    }))
    .filter((entry) => entry.options.length > 0);

  const scalePositive = (raw: number, mult: number) =>
    raw > 0 ? Math.round(raw * mult) : raw;

  const rawEntrySections: {
    section: Exclude<SectionId, 'all'>;
    title: string;
    ids: string[];
  }[] = [
    { section: 'meta', title: 'Meta Rules', ids: state.selectedMetaIds },
    { section: 'character', title: 'Character Traits', ids: state.selectedCharacterIds },
    { section: 'skills', title: 'Uploaded Skills', ids: state.selectedSkillIds },
    { section: 'items', title: 'Costume & Items', ids: state.selectedItemIds },
    { section: 'companions', title: 'Companions', ids: state.selectedCompanionIds },
    { section: 'missions', title: 'Missions', ids: state.selectedMissionIds },
  ];
  const entrySections = rawEntrySections.filter((sec) => sec.ids.length > 0);

  return (
    <div className="space-y-8">
      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#856414]/50 pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
              Character Dossier · {difficulty ? difficulty.title : customDifficulty ? customDifficulty.title : 'Custom Pool'} (
              {metrics.drawbackMultiplier}× Drawbacks / {metrics.scenarioMultiplier}×
              Scenarios)
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
              {state.characterName.trim() || 'Unnamed Traveler'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateSection('difficulty')}
              className="rounded border border-[#856414] bg-black px-3.5 py-2 text-xs font-medium text-[#FACC15] hover:border-[#FACC15]"
            >
              Change Difficulty
            </button>
            <button
              type="button"
              onClick={onOpenExport}
              className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
            >
              Export Markdown / JSON
            </button>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded border border-[#856414]/70 bg-black p-4">
            <dt className="text-xs text-[#CBD5E1]">Starting Budget</dt>
            <dd className="font-mono mt-1 text-2xl font-semibold text-[#F3F4F6]">
              {metrics.startingBudget} CP
            </dd>
          </div>
          <div className="rounded border border-[#856414]/70 bg-black p-4">
            <dt className="text-xs text-[#CBD5E1]">Gained</dt>
            <dd className="font-mono mt-1 text-2xl font-semibold text-[#FBBF24]">
              +{metrics.gainedCP} CP
            </dd>
          </div>
          <div className="rounded border border-[#856414]/70 bg-black p-4">
            <dt className="text-xs text-[#CBD5E1]">Spent</dt>
            <dd className="font-mono mt-1 text-2xl font-semibold text-[#93C5FD]">
              -{metrics.spentCP} CP
            </dd>
          </div>
          <div className="rounded border border-[#856414]/70 bg-black p-4">
            <dt className="text-xs text-[#CBD5E1]">Remaining Balance</dt>
            <dd
              className={`font-mono mt-1 text-2xl font-semibold ${
                metrics.remainingCP < 0 ? 'text-[#FB923C]' : 'text-[#FACC15]'
              }`}
            >
              {metrics.remainingCP} CP
            </dd>
          </div>
        </dl>
      </section>

      {/* Scenario, Character Origin, Powers Origin */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-5">
          <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
            <h3 className="font-display text-xl font-semibold text-[#FACC15]">
              Scenario Timing
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('scenario')}
              className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
            >
              Change
            </button>
          </div>
          {scenario ? (
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#FBBF24]">
                  {formatCpDelta(metrics.scenarioDelta)}
                </p>
                <h4 className="font-display mt-1 text-xl font-semibold text-[#F3F4F6]">
                  {scenario.title}
                </h4>
                <div className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                  <LoreText text={scenario.summary} />
                </div>
              </div>
              <button
                type="button"
                onClick={onClearScenario}
                aria-label={`Remove scenario ${scenario.title}`}
                className="rounded border border-[#856414] p-1.5 text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#94A3B8]">
              Default Canon Start (0 CP).
            </p>
          )}
        </section>

        <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-5">
          <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
            <h3 className="font-display text-xl font-semibold text-[#FACC15]">
              {originHits.length > 1 || maxOriginSlots > 1
                ? `Character Origins (${originHits.length}/${maxOriginSlots})`
                : 'Character Origin'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('character')}
              className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
            >
              Browse {franchises.length} {franchises.length === 1 ? 'Franchise' : 'Franchises'}
            </button>
          </div>
          {originHits.length > 0 ? (
            <div className="mt-4 space-y-4">
              {originHits.map((hit) => (
                <div
                  key={hit.origin.id}
                  className="flex items-start justify-between gap-3 border-b border-[#856414]/30 pb-3 last:border-b-0 last:pb-0"
                >
                  <div>
                    <p className="text-xs text-[#CBD5E1]">
                      {hit.franchise.name} ·{' '}
                      <span className="font-mono">
                        {formatCpDelta(hit.origin.cpDelta)}
                      </span>
                    </p>
                    <h4 className="font-display mt-1 text-xl font-semibold text-[#F3F4F6]">
                      {hit.origin.title}
                    </h4>
                    <div className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                      <LoreText text={hit.origin.summary} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onClearOrigin(hit.origin.id)}
                    aria-label={`Remove origin ${hit.origin.title}`}
                    className="rounded border border-[#856414] p-1.5 text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#94A3B8]">
              No franchise origin selected yet.
            </p>
          )}
        </section>

        <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-5">
          <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
            <h3 className="font-display text-xl font-semibold text-[#FACC15]">
              Powers Origin
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('powers-origin')}
              className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
            >
              Change
            </button>
          </div>
          {powersOrigin ? (
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#93C5FD]">
                  {formatCpDelta(powersOrigin.cpDelta)}
                </p>
                <h4 className="font-display mt-1 text-xl font-semibold text-[#F3F4F6]">
                  {powersOrigin.title}
                </h4>
                <div className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                  <LoreText text={powersOrigin.description} />
                </div>
              </div>
              <button
                type="button"
                onClick={onClearPowersOrigin}
                aria-label={`Remove powers origin ${powersOrigin.title}`}
                className="rounded border border-[#856414] p-1.5 text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#94A3B8]">No powers source chosen yet.</p>
          )}
        </section>
      </div>

      {/* Section Entries: Meta, Character, Skills, Items, Companions, Missions */}
      {entrySections.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {entrySections.map((sec) => (
            <section
              key={sec.section}
              className="rounded-md border border-[#CA8A04] bg-[#060910] p-5"
            >
              <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
                <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                  {sec.title} ({sec.ids.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateSection(sec.section)}
                  className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
                >
                  Edit {sec.title}
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#856414]/40 rounded border border-[#856414]/60 bg-black">
                {sec.ids.map((id) => {
                  const item = entryIndex.get(id);
                  if (!item) return null;
                  const effective = scalePositive(item.cpDelta, metrics.drawbackMultiplier);
                  const customNote = state.customInputs[id]?.trim();
                  return (
                    <div key={id} className="flex items-start justify-between gap-3 p-3.5">
                      <div>
                        <p className="font-display text-lg font-semibold text-[#F3F4F6]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#CBD5E1]">
                          {item.categoryLabel} ·{' '}
                          <span className="font-mono">{formatCpDelta(effective)}</span>
                        </p>
                        {customNote && (
                          <p className="mt-1 text-xs font-medium text-[#FDE047]">
                            {item.customInputLabel}: "{customNote}"
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSectionEntry(id)}
                        aria-label={`Remove ${item.title}`}
                        className="rounded p-1 text-[#CBD5E1] hover:text-[#FB923C]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Selected Powers & Setting Modifiers */}
      {(state.selectedPowerIds.length > 0 || state.selectedSettingModifierIds.length > 0) && (
        <div
          className={`grid grid-cols-1 gap-6 ${
            state.selectedPowerIds.length > 0 && state.selectedSettingModifierIds.length > 0
              ? 'md:grid-cols-2'
              : ''
          }`}
        >
          {state.selectedPowerIds.length > 0 && (
            <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
              <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
                <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                  Powers ({state.selectedPowerIds.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateSection('powers')}
                  className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
                >
                  Browse Powers
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#856414]/40 rounded border border-[#856414]/60 bg-black">
                {state.selectedPowerIds.map((id) => {
                  const builtIn = powerIndex.get(id);
                  const custom = builtIn ? null : findCustomEntry(id, 'powers');
                  const pwr = builtIn
                    ? { title: builtIn.title, category: builtIn.category, cpDelta: builtIn.cpDelta }
                    : custom
                    ? {
                        title: custom.title,
                        category: custom.categoryLabel || 'Custom Power',
                        cpDelta: custom.cpDelta,
                      }
                    : null;
                  if (!pwr) return null;
                  const effective = scalePositive(pwr.cpDelta, metrics.drawbackMultiplier);
                  return (
                    <div key={id} className="flex items-start justify-between gap-3 p-3.5">
                      <div>
                        <p className="font-display text-lg font-semibold text-[#F3F4F6]">
                          {pwr.title}
                        </p>
                        <p className="text-xs text-[#CBD5E1]">
                          {pwr.category} ·{' '}
                          <span className="font-mono">{formatCpDelta(effective)}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemovePower(id)}
                        aria-label={`Remove power ${pwr.title}`}
                        className="rounded p-1 text-[#CBD5E1] hover:text-[#FB923C]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {state.selectedSettingModifierIds.length > 0 && (
            <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
              <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
                <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
                  Setting &amp; Franchise Universes ({state.selectedSettingModifierIds.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateSection('setting')}
                  className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
                >
                  Browse Setting
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#856414]/40 rounded border border-[#856414]/60 bg-black">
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
                  const effective = scalePositive(mod.cpDelta, metrics.drawbackMultiplier);
                  return (
                    <div key={id} className="flex items-start justify-between gap-3 p-3.5">
                      <div>
                        <p className="font-display text-lg font-semibold text-[#F3F4F6]">
                          {mod.title}
                        </p>
                        <p className="text-xs text-[#CBD5E1]">
                          {mod.category}
                          {mod.primaryTag ? ` · ${mod.primaryTag}` : ''} ·{' '}
                          <span className="font-mono">{formatCpDelta(effective)}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSettingModifier(id)}
                        aria-label={`Remove modifier ${mod.title}`}
                        className="rounded p-1 text-[#CBD5E1] hover:text-[#FB923C]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <div className="flex items-center justify-between border-b border-[#856414]/50 pb-3">
          <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
            Selected Perks, Drawbacks & Meta ({state.selectedOptionIds.length})
          </h3>
          <button
            type="button"
            onClick={() => onNavigateSection('perks')}
            className="text-xs font-medium text-[#93C5FD] hover:text-[#FACC15] hover:underline"
          >
            Browse Perks & Drawbacks
          </button>
        </div>

        {selectedGroups.length === 0 ? (
          <div className="mt-6 py-6 text-center">
            <p className="text-sm text-[#CBD5E1]">
              Your sheet has no selected compendium traits yet.
            </p>
            <button
              type="button"
              onClick={() => onNavigateSection('drawbacks')}
              className="mt-3 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
            >
              Browse Drawbacks & Perks
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            {selectedGroups.map(({ group, options }) => (
              <div key={group.id} className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#CA8A04]">
                  {group.number}. {group.title}
                </h4>
                <div className="divide-y divide-[#856414]/40 rounded border border-[#856414]/60 bg-black">
                  {options.map((opt) => {
                    const rank =
                      opt.maxRank && opt.maxRank > 1
                        ? state.optionRanks[opt.id] ?? 1
                        : 1;
                    const effectiveDelta = scalePositive(
                      opt.cpDelta * rank,
                      metrics.drawbackMultiplier
                    );
                    const customNote = state.customInputs[opt.id]?.trim();
                    const fetched = optionIndex.get(opt.id) ?? opt;

                    return (
                      <div
                        key={opt.id}
                        className="flex items-start justify-between gap-4 p-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-xl font-semibold text-[#FACC15]">
                              {fetched.title}
                              {fetched.maxRank && fetched.maxRank > 1
                                ? ` (Rank ${rank}${
                                    fetched.rankLabels?.[rank - 1]
                                      ? ` · ${fetched.rankLabels[rank - 1]}`
                                      : ''
                                  })`
                                : ''}
                            </span>
                            <span className="text-xs text-[#CBD5E1]">
                              {fetched.universe}
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#93C5FD]">
                              {formatCpDelta(effectiveDelta)}
                            </span>
                          </div>
                          <div className="mt-1 text-sm text-[#E5E7EB]">
                            <LoreText text={fetched.description} />
                          </div>
                          {customNote && (
                            <p className="mt-1.5 text-xs font-medium text-[#FDE047]">
                              {fetched.customInputLabel}: "{customNote}"
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveOption(opt.id)}
                          aria-label={`Remove ${fetched.title} from summary`}
                          className="shrink-0 rounded p-1.5 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FB923C]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
