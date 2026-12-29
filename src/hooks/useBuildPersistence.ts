import { useCallback, useEffect, useRef, useState } from 'react';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import type { BuildState } from '../types/cyoa';
import { registerCloseFlush } from '../utils/closeFlushCoordinator';
import {
  pruneOrphanedStateKeys,
  pruneOrphanedStateKeysWithReport,
} from '../utils/cyoaEngine';
import { extractEditsSlice } from '../utils/editsHistory';
import { canonicalStringify } from '../utils/serialization';
import {
  onStorageError,
  readRaw,
  removeKey,
  StorageKeys,
  writeJson,
  writeRaw,
} from '../utils/storage';
import { applyStateTombstones, applyTombstonesToGroups } from '../utils/tombstones';
import { getCodexWriteToken, withCodexWriteTokenHeader } from '../utils/writeToken';
import {
  detectFileEditsConflict,
  mergeEditsByTimestamp,
  mergeLegacySidecarEdits,
  type SidecarMergeReport,
} from './persistence/conflictMerge';
import {
  DEFAULT_BUILD_STATE,
  loadInitialState,
  parseBuildStateJson,
  PERSISTED_SCHEMA_VERSION,
  STORAGE_KEY,
  type PendingSyncConflict,
} from './persistence/persistenceState';

export {
  DEFAULT_BUILD_STATE,
  detectFileEditsConflict,
  mergeEditsByTimestamp,
  mergeLegacySidecarEdits,
};
export type { PendingSyncConflict, SidecarMergeReport };

const MAX_BEACON_BYTES = 60_000;
const DEV_SAVE_MAX_RETRIES = 3;
const DEV_SAVE_BASE_BACKOFF_MS = 1000;

interface UseBuildPersistenceOptions {
  setTransientNotice: (message: string) => void;
  setStickyNotice: (message: string) => void;
}

/**
 * Owns BuildState initialization, debounced localStorage + /__codex-save writes,
 * coordinated close flush beacons, launcher heartbeat, storage error reporting,
 * and legacy sidecar migration.
 */
export function useBuildPersistence({
  setTransientNotice,
  setStickyNotice,
}: UseBuildPersistenceOptions) {
  const [initialLoad] = useState(() => {
    const loaded = loadInitialState();
    const tombstoned = applyStateTombstones(loaded.state);
    const pruned = pruneOrphanedStateKeysWithReport(
      tombstoned,
      applyTombstonesToGroups(CYOA_GROUPS, tombstoned.deletedIds)
    );
    const fileConflict = loaded.hadSavedState
      ? detectFileEditsConflict(pruned.nextState, DEFAULT_BUILD_STATE)
      : { hasConflict: false, changedCount: 0 };
    return {
      ...pruned,
      corrupt: loaded.corrupt,
      newerVersion: loaded.newerVersion,
      fileConflict,
    };
  });

  const [buildState, setBuildState] = useState<BuildState>(initialLoad.nextState);
  const [pendingConflict, setPendingConflict] = useState<PendingSyncConflict | null>(() => {
    if (!initialLoad.fileConflict.hasConflict) return null;
    const count = initialLoad.fileConflict.changedCount;
    return {
      source: 'files',
      incomingState: DEFAULT_BUILD_STATE,
      changedCount: count,
      message: `Data files contain ${count} newer or additional ${count === 1 ? 'edit' : 'edits'} not in your browser save. Choose whether to merge them in or keep your current browser state.`,
    };
  });

  const buildStateRef = useRef(buildState);
  const initialLoadRef = useRef(initialLoad);
  const transientNoticeRef = useRef(setTransientNotice);
  const stickyNoticeRef = useRef(setStickyNotice);
  useEffect(() => {
    transientNoticeRef.current = setTransientNotice;
    stickyNoticeRef.current = setStickyNotice;
  }, [setTransientNotice, setStickyNotice]);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const devRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const devRetryAttemptRef = useRef(0);
  const saveEndpointUnavailable = useRef(false);
  const staticHostConfirmedRef = useRef(false);
  const needsEndpointFlushRef = useRef(false);
  const saveSeqRef = useRef(0);
  const lastCompletedSaveSeqRef = useRef(0);
  const saveEditsToEndpointRef = useRef<((state: BuildState) => void) | null>(null);
  const lastSavedEditsRef = useRef<string>(
    JSON.stringify(extractEditsSlice(initialLoad.nextState))
  );
  const lastAttemptedEditsRef = useRef<string>(lastSavedEditsRef.current);
  const cachedEditsPayloadRef = useRef<string>(lastSavedEditsRef.current);
  const cachedEditsBytesRef = useRef<number>(
    typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(lastSavedEditsRef.current).length
      : lastSavedEditsRef.current.length
  );
  const cachedEditsSlicesRef = useRef({
    entryOverrides: initialLoad.nextState.entryOverrides,
    customGroups: initialLoad.nextState.customGroups,
    customSectionEntries: initialLoad.nextState.customSectionEntries,
    deletedIds: initialLoad.nextState.deletedIds,
  });
  const cachedFullStateRef = useRef<BuildState>(initialLoad.nextState);
  const editsDirtySinceSaveRef = useRef<boolean>(false);

  useEffect(() => {
    buildStateRef.current = buildState;
    const prev = cachedEditsSlicesRef.current;
    if (
      prev.entryOverrides !== buildState.entryOverrides ||
      prev.customGroups !== buildState.customGroups ||
      prev.customSectionEntries !== buildState.customSectionEntries ||
      prev.deletedIds !== buildState.deletedIds
    ) {
      editsDirtySinceSaveRef.current = true;
    }
  }, [buildState]);

  const resolveConflictMerge = useCallback(() => {
    setPendingConflict((conflict) => {
      if (!conflict) return null;
      setBuildState((prev) =>
        mergeEditsByTimestamp(prev, conflict.incomingState, conflict.source)
      );
      setTransientNotice(
        conflict.source === 'files'
          ? 'Merged newer data-file edits into your current build.'
          : 'Merged changes from the other browser tab.'
      );
      return null;
    });
  }, [setTransientNotice]);

  const resolveConflictKeep = useCallback(() => {
    setPendingConflict((conflict) => {
      if (!conflict) return null;
      setTransientNotice(
        conflict.source === 'files'
          ? 'Kept your current browser state.'
          : 'Kept this tab’s current state.'
      );
      return null;
    });
  }, [setTransientNotice]);

  useEffect(
    () =>
      onStorageError((key, error) => {
        const detail =
          typeof DOMException !== 'undefined' &&
          error instanceof DOMException &&
          error.name === 'QuotaExceededError'
            ? 'storage quota exceeded'
            : 'storage unavailable';
        setStickyNotice(
          'Could not save to ' + key + ' (' + detail + '); your latest changes may be lost on reload.'
        );
      }),
    [setStickyNotice]
  );

  useEffect(() => {
    const isSaveEndpointOrigin = () => {
      if (import.meta.env.DEV) return true;
      if (typeof window === 'undefined' || !window.location) return false;
      return window.location.protocol === 'http:' || window.location.protocol === 'https:';
    };

    const scheduleDevRetry = () => {
      if (!import.meta.env.DEV || staticHostConfirmedRef.current) return false;
      if (devRetryAttemptRef.current >= DEV_SAVE_MAX_RETRIES) return false;
      const delay = DEV_SAVE_BASE_BACKOFF_MS * 2 ** devRetryAttemptRef.current;
      devRetryAttemptRef.current += 1;
      if (devRetryTimerRef.current) clearTimeout(devRetryTimerRef.current);
      devRetryTimerRef.current = setTimeout(() => {
        devRetryTimerRef.current = null;
        if (staticHostConfirmedRef.current || saveEndpointUnavailable.current) return;
        saveEditsToEndpoint(buildStateRef.current);
      }, delay);
      return true;
    };

    const saveEditsToEndpoint = (state: BuildState) => {
      if (!isSaveEndpointOrigin()) return;
      if (saveEndpointUnavailable.current) {
        needsEndpointFlushRef.current = true;
        return;
      }
      const editsKey = editsDirtySinceSaveRef.current
        ? JSON.stringify(extractEditsSlice(state))
        : cachedEditsPayloadRef.current;
      const payload = editsKey;
      cachedEditsPayloadRef.current = payload;
      cachedEditsBytesRef.current =
        typeof TextEncoder !== 'undefined'
          ? new TextEncoder().encode(payload).length
          : payload.length;
      cachedEditsSlicesRef.current = {
        entryOverrides: state.entryOverrides,
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
      };
      editsDirtySinceSaveRef.current = false;
      const requestSeq = ++saveSeqRef.current;
      fetch('/__codex-save', {
        method: 'POST',
        headers: withCodexWriteTokenHeader({ 'Content-Type': 'application/json' }),
        body: payload,
      })
        .then(async (res) => {
          if (res.ok) {
            devRetryAttemptRef.current = 0;
            if (devRetryTimerRef.current) {
              clearTimeout(devRetryTimerRef.current);
              devRetryTimerRef.current = null;
            }
            if (requestSeq >= lastCompletedSaveSeqRef.current) {
              lastCompletedSaveSeqRef.current = requestSeq;
              lastSavedEditsRef.current = editsKey;
            }
            if (requestSeq === saveSeqRef.current) {
              needsEndpointFlushRef.current = false;
            }
            return;
          }
          if (res.status === 404 || res.status === 405) {
            staticHostConfirmedRef.current = true;
            saveEndpointUnavailable.current = true;
          }
          needsEndpointFlushRef.current = true;
          let detail = '';
          try {
            const data = await res.json();
            if (data && typeof data.error === 'string') detail = ' (' + data.error + ')';
          } catch {
            // Response body was not JSON; keep the generic notice.
          }
          if (import.meta.env.DEV && res.status >= 500 && scheduleDevRetry()) {
            return;
          }
          saveEndpointUnavailable.current = true;
          setStickyNotice(
            'Edits could not be saved to the data files; they remain in this browser only. Use "Edits Backup" to export them.' +
              detail
          );
        })
        .catch((err) => {
          needsEndpointFlushRef.current = true;
          const detail =
            err instanceof Error && err.message ? ' (' + err.message + ')' : ' (network error)';
          if (import.meta.env.DEV && scheduleDevRetry()) {
            return;
          }
          saveEndpointUnavailable.current = true;
          setStickyNotice(
            'Edits could not be saved to the data files' +
              detail +
              '; they remain in this browser only. Use "Edits Backup" to export them.'
          );
        });
    };
    saveEditsToEndpointRef.current = saveEditsToEndpoint;

    const runSave = () => {
      const state = buildStateRef.current;
      writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
      const saved = writeJson(STORAGE_KEY, {
        schemaVersion: PERSISTED_SCHEMA_VERSION,
        ...state,
      });
      if (saved) {
        removeKey(StorageKeys.UNSAVED_CHANGES);
        cachedFullStateRef.current = state;
      }
      const editsKey = editsDirtySinceSaveRef.current
        ? JSON.stringify(extractEditsSlice(state))
        : cachedEditsPayloadRef.current;
      cachedEditsPayloadRef.current = editsKey;
      cachedEditsBytesRef.current =
        typeof TextEncoder !== 'undefined'
          ? new TextEncoder().encode(editsKey).length
          : editsKey.length;
      cachedEditsSlicesRef.current = {
        entryOverrides: state.entryOverrides,
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
      };
      editsDirtySinceSaveRef.current = false;
      if (editsKey === lastAttemptedEditsRef.current) return;
      lastAttemptedEditsRef.current = editsKey;
      devRetryAttemptRef.current = 0;
      if (devRetryTimerRef.current) {
        clearTimeout(devRetryTimerRef.current);
        devRetryTimerRef.current = null;
      }
      saveEditsToEndpoint(state);
    };

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(runSave, 450);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [buildState, setStickyNotice]);

  useEffect(() => {
    return () => {
      if (devRetryTimerRef.current) {
        clearTimeout(devRetryTimerRef.current);
        devRetryTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const loaded = initialLoadRef.current;
    if (loaded.corrupt) {
      stickyNoticeRef.current(
        'Saved edits could not be read (corrupt data). A raw backup was kept and defaults were loaded; use Edits Backup to restore.'
      );
    } else if (loaded.newerVersion) {
      stickyNoticeRef.current(
        'Saved edits were written by a newer app version; the raw data was kept in a backup and defaults were loaded.'
      );
    } else if (loaded.prunedIds.length > 0) {
      transientNoticeRef.current('Removed stale edits for: ' + loaded.prunedIds.join(', '));
    }
    if (readRaw(StorageKeys.UNSAVED_CHANGES) === '1') {
      stickyNoticeRef.current(
        'The previous session closed before all changes finished saving; check your edits.'
      );
    }
    removeKey(StorageKeys.UNSAVED_CHANGES);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !staticHostConfirmedRef.current) {
        saveEndpointUnavailable.current = false;
        devRetryAttemptRef.current = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const unregisterClose = registerCloseFlush(() => {
      const state = buildStateRef.current;
      if (state !== cachedFullStateRef.current) {
        writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
        const saved = writeJson(STORAGE_KEY, {
          schemaVersion: PERSISTED_SCHEMA_VERSION,
          ...state,
        });
        if (saved) {
          removeKey(StorageKeys.UNSAVED_CHANGES);
          cachedFullStateRef.current = state;
        }
      }
      if (saveEndpointUnavailable.current || staticHostConfirmedRef.current) return;
      const hasPendingEdits =
        editsDirtySinceSaveRef.current ||
        cachedEditsPayloadRef.current !== lastSavedEditsRef.current ||
        needsEndpointFlushRef.current;
      if (!hasPendingEdits) {
        if (!import.meta.env.DEV && typeof navigator.sendBeacon === 'function') {
          navigator.sendBeacon('/__codex-shutdown');
        }
        return;
      }
      if (editsDirtySinceSaveRef.current) {
        const serialized = JSON.stringify(extractEditsSlice(state));
        cachedEditsPayloadRef.current = serialized;
        cachedEditsBytesRef.current =
          typeof TextEncoder !== 'undefined'
            ? new TextEncoder().encode(serialized).length
            : serialized.length;
        cachedEditsSlicesRef.current = {
          entryOverrides: state.entryOverrides,
          customGroups: state.customGroups,
          customSectionEntries: state.customSectionEntries,
          deletedIds: state.deletedIds,
        };
        editsDirtySinceSaveRef.current = false;
      }
      const payload = cachedEditsPayloadRef.current;
      const payloadBytes = cachedEditsBytesRef.current;
      try {
        const writeToken = getCodexWriteToken();
        const sentBeacon =
          !writeToken &&
          payloadBytes <= MAX_BEACON_BYTES &&
          typeof navigator.sendBeacon === 'function'
            ? navigator.sendBeacon('/__codex-save', new Blob([payload], { type: 'application/json' }))
            : false;
        if (!sentBeacon) {
          const headers = withCodexWriteTokenHeader({ 'Content-Type': 'application/json' });
          fetch('/__codex-save', {
            method: 'POST',
            headers,
            body: payload,
            keepalive: true,
          }).catch(() => {
            // Best effort only; localStorage already holds the edits.
          });
        }
        if (!import.meta.env.DEV) {
          if (typeof navigator.sendBeacon === 'function') {
            navigator.sendBeacon('/__codex-shutdown');
          } else {
            fetch('/__codex-shutdown', { method: 'POST', keepalive: true }).catch(() => {
              // Best effort only.
            });
          }
        }
      } catch {
        // Best effort only; localStorage already holds the edits.
      }
    }, 20);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      unregisterClose();
    };
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (typeof window !== 'undefined' && window.location) {
      const { protocol, hostname } = window.location;
      if (protocol !== 'http:' && protocol !== 'https:') return;
      const isLoopback =
        hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
      if (!isLoopback) return;
    }
    let stopped = false;
    const timer = setInterval(() => {
      if (stopped) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      fetch('/__codex-ping')
        .then((res) => {
          if (res.ok) {
            staticHostConfirmedRef.current = false;
            saveEndpointUnavailable.current = false;
            if (needsEndpointFlushRef.current) {
              needsEndpointFlushRef.current = false;
              saveEditsToEndpointRef.current?.(buildStateRef.current);
            }
          } else if (res.status === 404 || res.status === 405) {
            staticHostConfirmedRef.current = true;
            saveEndpointUnavailable.current = true;
            stopped = true;
            clearInterval(timer);
          }
        })
        .catch(() => {
          // Server not running or temporarily unreachable.
        });
    }, 2000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (readRaw(StorageKeys.SIDECAR_MIGRATED) === 'done') return;
    let cancelled = false;
    fetch('./codex-edits.json')
      .then((res) => {
        if (res.status === 404 || res.status === 405) return { done: true, data: null };
        if (!res.ok) return { done: false, data: null };
        return res.json().then((data) => ({ done: true, data }));
      })
      .then((result) => {
        if (cancelled) return;
        if (result.done) writeRaw(StorageKeys.SIDECAR_MIGRATED, 'done');
        const data = result.data;
        if (!data) return;
        setBuildState((prev) => {
          const report = mergeLegacySidecarEdits(prev, data);
          if (report.conflicts.length > 0) {
            transientNoticeRef.current(
              'Legacy sidecar edits merged; kept local versions for: ' +
                report.conflicts.join(', ')
            );
          }
          const baseGroups = applyTombstonesToGroups(CYOA_GROUPS, report.state.deletedIds);
          return pruneOrphanedStateKeys(applyStateTombstones(report.state), baseGroups);
        });
      })
      .catch(() => {
        // Leave migration flag unset on transient network failures so it can retry later.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      const incoming = parseBuildStateJson(event.newValue);
      if (incoming === 'corrupt' || incoming === 'future') return;
      const current = buildStateRef.current;
      const quickMismatch =
        incoming.characterName !== current.characterName ||
        incoming.startingBudget !== current.startingBudget ||
        incoming.selectedOriginId !== current.selectedOriginId ||
        incoming.selectedPowersOriginId !== current.selectedPowersOriginId ||
        incoming.selectedScenarioId !== current.selectedScenarioId ||
        incoming.selectedDifficultyId !== current.selectedDifficultyId ||
        (incoming.deletedIds?.length ?? 0) !== (current.deletedIds?.length ?? 0) ||
        incoming.customGroups.length !== current.customGroups.length ||
        incoming.customSectionEntries.length !== current.customSectionEntries.length ||
        incoming.selectedOptionIds.length !== current.selectedOptionIds.length ||
        incoming.selectedPowerIds.length !== current.selectedPowerIds.length ||
        incoming.selectedSettingModifierIds.length !== current.selectedSettingModifierIds.length;
      if (!quickMismatch && canonicalStringify(incoming) === canonicalStringify(current)) return;
      const diff = detectFileEditsConflict(current, incoming);
      setPendingConflict({
        source: 'tab',
        incomingState: incoming,
        changedCount: diff.changedCount,
        message:
          'Another browser tab saved changes to your build. Choose whether to merge them into this tab or keep your current state.',
      });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return {
    buildState,
    setBuildState,
    buildStateRef,
    pendingConflict,
    resolveConflictMerge,
    resolveConflictKeep,
  };
}
