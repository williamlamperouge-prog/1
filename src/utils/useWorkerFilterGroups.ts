/**
 * Runs the compendium filtering (including search matching) off the main
 * thread so typing stays smooth as the catalog grows. Falls back to a
 * synchronous computation when workers are unavailable (jsdom tests, some
 * file:// hosts) or when the worker errors out (e.g. blocked blob workers).
 */
import { useEffect, useRef, useState } from 'react';
import CompendiumFilterWorker from './compendiumFilterWorker?worker&inline';
import type {
  WorkerCatalogPayload,
  WorkerSelectionPayload,
} from './compendiumFilterWorker';
import { filterGroups, type CompendiumFilters } from './cyoaEngine';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';

interface ResponseMessage {
  id: number;
  groups: CyoaGroup[] | null;
}

function buildSelectionPayload(state: BuildState): WorkerSelectionPayload {
  return {
    selectedOptionIds: state.selectedOptionIds,
    selectedPowerIds: state.selectedPowerIds,
    selectedSettingModifierIds: state.selectedSettingModifierIds,
    selectedScenarioId: state.selectedScenarioId,
    selectedOriginId: state.selectedOriginId,
    selectedExtraOriginIds: state.selectedExtraOriginIds ?? [],
    selectedMetaIds: state.selectedMetaIds,
    selectedCharacterIds: state.selectedCharacterIds,
    selectedSkillIds: state.selectedSkillIds,
    selectedItemIds: state.selectedItemIds,
    selectedCompanionIds: state.selectedCompanionIds,
    selectedMissionIds: state.selectedMissionIds,
    selectedPowersOriginId: state.selectedPowersOriginId,
    selectedDifficultyId: state.selectedDifficultyId,
  };
}

export function useWorkerFilterGroups(
  groups: CyoaGroup[],
  state: BuildState,
  franchises: FranchiseEntry[],
  filters: CompendiumFilters
): CyoaGroup[] {
  const [visible, setVisible] = useState<CyoaGroup[]>(() =>
    filterGroups(groups, state, franchises, filters)
  );
  const workerRef = useRef<Worker | null>(null);
  const workerBrokenRef = useRef(false);
  const latestRequestRef = useRef(0);
  const lastCatalogRef = useRef<WorkerCatalogPayload | null>(null);

  useEffect(() => {
    if (workerBrokenRef.current || typeof Worker === 'undefined') {
      // Synchronous fallback (also the test-environment path).
      const timer = setTimeout(() => {
        setVisible(filterGroups(groups, state, franchises, filters));
      }, 0);
      return () => clearTimeout(timer);
    }
    if (!workerRef.current) {
      try {
        workerRef.current = new CompendiumFilterWorker();
        lastCatalogRef.current = null;
      } catch {
        workerBrokenRef.current = true;
        setVisible(filterGroups(groups, state, franchises, filters));
        return;
      }
      workerRef.current.onerror = () => {
        workerBrokenRef.current = true;
        try {
          workerRef.current?.terminate();
        } catch {
          // Already dead.
        }
        workerRef.current = null;
        lastCatalogRef.current = null;
        setVisible(filterGroups(groups, state, franchises, filters));
      };
    }
    const worker = workerRef.current;
    const prevCatalog = lastCatalogRef.current;
    if (
      !prevCatalog ||
      prevCatalog.groups !== groups ||
      prevCatalog.franchises !== franchises ||
      prevCatalog.customGroups !== state.customGroups ||
      prevCatalog.customSectionEntries !== state.customSectionEntries ||
      prevCatalog.entryOverrides !== (state.entryOverrides ?? {}) ||
      prevCatalog.deletedIds !== state.deletedIds
    ) {
      const catalog: WorkerCatalogPayload = {
        groups,
        franchises,
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        entryOverrides: state.entryOverrides ?? {},
        deletedIds: state.deletedIds,
      };
      lastCatalogRef.current = catalog;
      worker.postMessage({ type: 'sync-catalog', catalog });
    }

    const id = ++latestRequestRef.current;
    const onMessage = (event: MessageEvent<ResponseMessage>) => {
      if (event.data.id !== latestRequestRef.current) return; // stale response
      if (event.data.groups === null) {
        setVisible(filterGroups(groups, state, franchises, filters));
        return;
      }
      setVisible(event.data.groups);
    };
    worker.addEventListener('message', onMessage);
    worker.postMessage({
      type: 'filter',
      id,
      selection: buildSelectionPayload(state),
      filters,
    });
    return () => {
      worker.removeEventListener('message', onMessage);
    };
  }, [groups, state, franchises, filters]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
      lastCatalogRef.current = null;
    };
  }, []);

  return visible;
}
