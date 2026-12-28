/// <reference lib="webworker" />
/**
 * Web worker that runs the compendium filtering (including search matching)
 * off the main thread so typing stays smooth as the catalog grows.
 * Static catalogs are synced once via `sync-catalog` so keystrokes only
 * send lightweight selection and filter payloads.
 */
import { filterGroups } from './cyoaEngine';
import type { CompendiumFilters } from './cyoaEngine';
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

self.onmessage = (event: MessageEvent<RequestMessage>) => {
  const request = event.data;
  if (request.type === 'sync-catalog') {
    cachedCatalog = request.catalog;
    return;
  }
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
        ...request.selection,
        customGroups: cachedCatalog.customGroups,
        customSectionEntries: cachedCatalog.customSectionEntries,
        entryOverrides: cachedCatalog.entryOverrides,
        deletedIds: cachedCatalog.deletedIds,
      };
      groups = filterGroups(
        cachedCatalog.groups,
        state,
        cachedCatalog.franchises,
        request.filters
      );
    }
  } catch {
    groups = null; // the caller falls back to synchronous filtering
  }
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({
    id: request.id,
    groups,
  } satisfies ResponseMessage);
};
