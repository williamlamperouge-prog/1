import { PERSISTED_EDITS } from '../../data/cyoaGroups';
import { PERSISTED_EDITS as CONSTANTS_PERSISTED_EDITS } from '../../data/constants';
import { PERSISTED_EDITS as FRANCHISE_PERSISTED_EDITS } from '../../data/franchiseOrigins';
import { PERSISTED_EDITS as POWERS_PERSISTED_EDITS } from '../../data/powersAndSetting';
import { PERSISTED_EDITS as SECTIONS_PERSISTED_EDITS } from '../../data/sectionsCatalog';
import type { BuildState, EntryOverride } from '../../types/cyoa';
import {
  shapeCustomInputMap,
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeRankMap,
  shapeSectionEntryList,
  shapeStringArray,
} from '../../utils/persistedEditsSchema';
import { saveRecoveryPayload } from '../../utils/backupSnapshotStore';
import { buildRequiresIdIndex, normalizeRequiresToIds } from '../../utils/requireIds';
import { isRecord } from '../../utils/serialization';
import { readRaw, StorageKeys } from '../../utils/storage';

export const STORAGE_KEY = StorageKeys.BUILD_STATE;

/**
 * Bump when the persisted shape changes; newer payloads fall back to defaults
 * (with the raw payload preserved under a backup key).
 */
export const PERSISTED_SCHEMA_VERSION = 3;

export const DEFAULT_BUILD_STATE: BuildState = {
  characterName: 'Aurelia Vance',
  startingBudget: 50,
  selectedDifficultyId: 'diff-standard',
  selectedOriginId: null,
  selectedExtraOriginIds: [],
  selectedPowersOriginId: null,
  selectedScenarioId: null,
  selectedMetaIds: [],
  selectedCharacterIds: [],
  selectedPowerIds: [],
  selectedSkillIds: [],
  selectedItemIds: [],
  selectedCompanionIds: [],
  selectedMissionIds: [],
  selectedSettingModifierIds: [],
  selectedOptionIds: [],
  optionRanks: {},
  customInputs: {},
  customGroups: shapeGroupList(PERSISTED_EDITS.customGroups),
  customSectionEntries: shapeSectionEntryList(PERSISTED_EDITS.customSectionEntries),
  deletedIds: shapeDeletedIds(PERSISTED_EDITS.deletedIds),
  entryOverrides: shapeOverrideMap({
    ...CONSTANTS_PERSISTED_EDITS.entryOverrides,
    ...SECTIONS_PERSISTED_EDITS.entryOverrides,
    ...POWERS_PERSISTED_EDITS.entryOverrides,
    ...FRANCHISE_PERSISTED_EDITS.entryOverrides,
    ...PERSISTED_EDITS.entryOverrides,
  }),
};

export interface PendingSyncConflict {
  source: 'files' | 'tab';
  incomingState: BuildState;
  changedCount: number;
  message: string;
}

export interface InitialLoadResult {
  state: BuildState;
  hadSavedState: boolean;
  corrupt: boolean;
  newerVersion: boolean;
}

export function parseBuildStateJson(raw: string): BuildState | 'corrupt' | 'future' {
  let parsed: Partial<BuildState> & { schemaVersion?: number };
  try {
    parsed = JSON.parse(raw) as Partial<BuildState> & { schemaVersion?: number };
  } catch {
    return 'corrupt';
  }
  if (!isRecord(parsed)) return 'corrupt';
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > PERSISTED_SCHEMA_VERSION) {
    return 'future';
  }
  const requiresIndex = buildRequiresIdIndex();
  const withNormalizedRequires = (overrides: Record<string, EntryOverride>) => {
    const next: Record<string, EntryOverride> = {};
    for (const [key, override] of Object.entries(overrides)) {
      next[key] = { ...override, requires: normalizeRequiresToIds(override.requires, requiresIndex) };
    }
    return next;
  };
  const selectedOriginId =
    typeof parsed.selectedOriginId === 'string' ? parsed.selectedOriginId : null;
  const selectedExtraOriginIds = shapeStringArray(parsed.selectedExtraOriginIds).filter(
    (id) => id !== selectedOriginId
  );
  const state: BuildState = {
    characterName:
      typeof parsed.characterName === 'string'
        ? parsed.characterName
        : DEFAULT_BUILD_STATE.characterName,
    startingBudget:
      typeof parsed.startingBudget === 'number' && Number.isFinite(parsed.startingBudget)
        ? parsed.startingBudget
        : DEFAULT_BUILD_STATE.startingBudget,
    selectedDifficultyId:
      typeof parsed.selectedDifficultyId === 'string'
        ? parsed.selectedDifficultyId
        : DEFAULT_BUILD_STATE.selectedDifficultyId,
    selectedOriginId,
    selectedExtraOriginIds,
    selectedPowersOriginId:
      typeof parsed.selectedPowersOriginId === 'string'
        ? parsed.selectedPowersOriginId
        : null,
    selectedScenarioId:
      typeof parsed.selectedScenarioId === 'string'
        ? parsed.selectedScenarioId
        : null,
    selectedMetaIds: shapeStringArray(parsed.selectedMetaIds),
    selectedCharacterIds: shapeStringArray(parsed.selectedCharacterIds),
    selectedPowerIds: shapeStringArray(parsed.selectedPowerIds),
    selectedSkillIds: shapeStringArray(parsed.selectedSkillIds),
    selectedItemIds: shapeStringArray(parsed.selectedItemIds),
    selectedCompanionIds: shapeStringArray(parsed.selectedCompanionIds),
    selectedMissionIds: shapeStringArray(parsed.selectedMissionIds),
    selectedSettingModifierIds: shapeStringArray(parsed.selectedSettingModifierIds),
    selectedOptionIds: shapeStringArray(parsed.selectedOptionIds),
    optionRanks: shapeRankMap(parsed.optionRanks),
    customInputs: shapeCustomInputMap(parsed.customInputs),
    customGroups: shapeGroupList(parsed.customGroups),
    customSectionEntries: shapeSectionEntryList(parsed.customSectionEntries),
    entryOverrides:
      parsed.entryOverrides !== undefined && parsed.entryOverrides !== null
        ? withNormalizedRequires(shapeOverrideMap(parsed.entryOverrides))
        : DEFAULT_BUILD_STATE.entryOverrides,
    deletedIds: shapeDeletedIds(parsed.deletedIds),
  };
  state.customGroups = state.customGroups.map((group) => ({
    ...group,
    options: group.options.map((option) => ({
      ...option,
      requires: normalizeRequiresToIds(option.requires, requiresIndex),
    })),
  }));
  state.customSectionEntries = state.customSectionEntries.map((entry) => ({
    ...entry,
    requires: normalizeRequiresToIds(entry.requires, requiresIndex),
  }));
  return state;
}

export function loadInitialState(): InitialLoadResult {
  const raw = readRaw(STORAGE_KEY);
  if (!raw) {
    return { state: DEFAULT_BUILD_STATE, hadSavedState: false, corrupt: false, newerVersion: false };
  }
  const parsed = parseBuildStateJson(raw);
  if (parsed === 'corrupt') {
    saveRecoveryPayload('corrupt', raw);
    return { state: DEFAULT_BUILD_STATE, hadSavedState: false, corrupt: true, newerVersion: false };
  }
  if (parsed === 'future') {
    saveRecoveryPayload('future', raw);
    return { state: DEFAULT_BUILD_STATE, hadSavedState: false, corrupt: false, newerVersion: true };
  }
  const state = parsed;
  const deadIds = new Set(state.deletedIds ?? []);
  const referencedCategories = new Set(
    state.customSectionEntries
      .filter((entry) => !deadIds.has(entry.id) && typeof entry.category === 'string')
      .map((entry) => entry.category as string)
  );
  for (const [key, seedOverride] of Object.entries(POWERS_PERSISTED_EDITS.entryOverrides)) {
    if (!key.startsWith('meta-oop-sec:')) continue;
    const sectionId = key.slice('meta-oop-sec:'.length);
    if (
      referencedCategories.has(sectionId) &&
      !deadIds.has(sectionId) &&
      !(key in (state.entryOverrides ?? {}))
    ) {
      state.entryOverrides = {
        ...state.entryOverrides,
        [key]: { ...seedOverride },
      };
    }
  }
  return { state, hadSavedState: true, corrupt: false, newerVersion: false };
}
