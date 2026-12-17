/**
 * Runs the compendium filtering (including search matching) off the main
 * thread so typing stays smooth as the catalog grows. Falls back to a
 * synchronous computation when workers are unavailable (jsdom tests, some
 * file:// hosts) or when the worker errors out (e.g. blocked blob workers).
 */
import { useEffect, useRef, useState } from 'react';
import CompendiumFilterWorker from './compendiumFilterWorker?worker&inline';
import { filterGroups, type CompendiumFilters } from './cyoaEngine';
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
        setVisible(filterGroups(groups, state, franchises, filters));
      };
    }
    const worker = workerRef.current;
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
    const request: RequestMessage = { id, groups, state, franchises, filters };
    worker.postMessage(request);
    return () => {
      worker.removeEventListener('message', onMessage);
    };
  }, [groups, state, franchises, filters]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  return visible;
}
