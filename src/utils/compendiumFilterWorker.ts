/// <reference lib="webworker" />
/**
 * Web worker that runs the compendium filtering (including search matching)
 * off the main thread so typing stays smooth as the catalog grows.
 * Static catalogs are synced once via `sync-catalog` so keystrokes only
 * send lightweight selection and filter payloads.
 */
import { applyOverridesToGroups, filterGroups } from './cyoaEngine';
import type { CompendiumFilters } from './cyoaEngine';
import { applyTombstonesToGroups } from './tombstones';
import type {
  BuildState,
  CyoaGroup,
  EntryOverride,
  FranchiseEntry,
  SectionEntryOption,
} from '../types/cyoa';

export interface WorkerCatalogPayload {
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  customGroups: CyoaGroup[];
  customSectionEntries: SectionEntryOption[];
  entryOverrides: Record<string, EntryOverride>;
  deletedIds?: string[];
}

export interface WorkerSelectionPayload {
  selectedOptionIds: string[];
  selectedPowerIds: string[];
  selectedSettingModifierIds: string[];
  selectedScenarioId: string | null;
  selectedOriginId: string | null;
  selectedExtraOriginIds: string[];
  selectedMetaIds: string[];
  selectedCharacterIds: string[];
  selectedSkillIds: string[];
  selectedItemIds: string[];
  selectedCompanionIds: string[];
  selectedMissionIds: string[];
  selectedPowersOriginId: string | null;
  selectedDifficultyId: string | null;
}

type RequestMessage =
  | { type: 'sync-catalog'; catalog: WorkerCatalogPayload }
  | {
      type: 'filter';
      id: number;
      selection: WorkerSelectionPayload;
      filters: CompendiumFilters;
    };

interface ResponseMessage {
  id: number;
  groups: CyoaGroup[] | null;
}

let cachedCatalog: WorkerCatalogPayload | null = null;
let cachedEffectiveGroups: CyoaGroup[] | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

self.onmessage = (event: MessageEvent<unknown>) => {
  const request = event.data;
  if (!isRecord(request) || typeof request.type !== 'string') return;
  if (request.type === 'sync-catalog') {
    const catalog = request.catalog;
    if (!isRecord(catalog) || !Array.isArray(catalog.groups) || !Array.isArray(catalog.franchises)) {
      return;
    }
    const typedCatalog = catalog as unknown as WorkerCatalogPayload;
    cachedCatalog = typedCatalog;
    cachedEffectiveGroups = applyOverridesToGroups(
      applyTombstonesToGroups(typedCatalog.groups, typedCatalog.deletedIds),
      typedCatalog.entryOverrides
    );
    return;
  }
  if (request.type !== 'filter' || typeof request.id !== 'number' || !isRecord(request.selection) || !isRecord(request.filters)) {
    return;
  }
  const typedRequest = request as unknown as Extract<RequestMessage, { type: 'filter' }>;
  let groups: CyoaGroup[] | null = null;
  try {
    if (!cachedCatalog) {
      groups = null;
    } else {
      const state: BuildState = {
        characterName: '',
        startingBudget: 0,
        optionRanks: {},
        customInputs: {},
        ...typedRequest.selection,
        customGroups: cachedCatalog.customGroups,
        customSectionEntries: cachedCatalog.customSectionEntries,
        entryOverrides: cachedCatalog.entryOverrides,
        deletedIds: cachedCatalog.deletedIds,
      };
      groups = filterGroups(
        cachedEffectiveGroups ?? cachedCatalog.groups,
        state,
        cachedCatalog.franchises,
        typedRequest.filters
      );
    }
  } catch {
    groups = null; // the caller falls back to synchronous filtering
  }
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({
    id: typedRequest.id,
    groups,
  } satisfies ResponseMessage);
};
