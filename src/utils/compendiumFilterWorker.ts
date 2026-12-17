/// <reference lib="webworker" />
/**
 * Web worker that runs the compendium filtering (including search matching)
 * off the main thread so typing stays smooth as the catalog grows.
 */
import { filterGroups } from './cyoaEngine';
import type { CompendiumFilters } from './cyoaEngine';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';

interface RequestMessage {
  id: number;
  groups: CyoaGroup[];
  state: BuildState;
  franchises: FranchiseEntry[];
  filters: CompendiumFilters;
}

interface ResponseMessage {
  id: number;
  groups: CyoaGroup[] | null;
}

self.onmessage = (event: MessageEvent<RequestMessage>) => {
  const request = event.data;
  let groups: CyoaGroup[] | null = null;
  try {
    groups = filterGroups(request.groups, request.state, request.franchises, request.filters);
  } catch {
    groups = null; // the caller falls back to synchronous filtering
  }
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({
    id: request.id,
    groups,
  } satisfies ResponseMessage);
};
