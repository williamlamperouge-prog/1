import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import type { BuildState, EditsSlice } from '../types/cyoa';
import {
  applyEditsSlice,
  emptyEditsHistory,
  extractEditsSlice,
  recordEditsChange,
  redoEdits,
  undoEdits,
  type EditsHistoryState,
} from '../utils/editsHistory';
import { readJson, removeKey, StorageKeys, writeJson } from '../utils/storage';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import {
  buildOptionIndex,
  collectAllSelectedEntryIds,
  combineGroups,
  getActiveOrigins,
  pruneInvalidSelections,
  pruneOrphanedStateKeys,
} from '../utils/cyoaEngine';
import { applyStateTombstones, applyTombstonesToGroups } from '../utils/tombstones';

function reconcileStateAfterHistory(state: BuildState): BuildState {
  const tombstoned = applyStateTombstones(state);
  const liveBaseGroups = applyTombstonesToGroups(CYOA_GROUPS, tombstoned.deletedIds);
  const allGroups = combineGroups(liveBaseGroups, tombstoned.customGroups);
  const optionIndex = buildOptionIndex(allGroups, tombstoned.entryOverrides);
  const activeOrigins = getActiveOrigins(tombstoned, FRANCHISE_ORIGINS);
  const pruned = pruneInvalidSelections(
    tombstoned.selectedOptionIds,
    tombstoned.optionRanks,
    optionIndex,
    activeOrigins,
    tombstoned.selectedPowerIds,
    collectAllSelectedEntryIds(tombstoned),
    tombstoned.entryOverrides,
    tombstoned.selectedSettingModifierIds,
    tombstoned.selectedScenarioId,
    tombstoned.customSectionEntries,
    tombstoned.deletedIds
  );
  const kept = new Set(pruned.selectedEntryIds);
  return pruneOrphanedStateKeys(
    {
      ...tombstoned,
      selectedMetaIds: tombstoned.selectedMetaIds.filter((id) => kept.has(id)),
      selectedCharacterIds: tombstoned.selectedCharacterIds.filter((id) => kept.has(id)),
      selectedSkillIds: tombstoned.selectedSkillIds.filter((id) => kept.has(id)),
      selectedItemIds: tombstoned.selectedItemIds.filter((id) => kept.has(id)),
      selectedCompanionIds: tombstoned.selectedCompanionIds.filter((id) => kept.has(id)),
      selectedMissionIds: tombstoned.selectedMissionIds.filter((id) => kept.has(id)),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    allGroups
  );
}

interface UseEditsHistoryOptions {
  buildState: BuildState;
  buildStateRef: MutableRefObject<BuildState>;
  setBuildState: Dispatch<SetStateAction<BuildState>>;
  setTransientNotice: (message: string) => void;
  onDeleteImage?: (entryId: string) => void | Promise<void>;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
    closest?: (selector: string) => Element | null;
  };
  if (el.isContentEditable) return true;
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (typeof el.closest === 'function') {
    if (el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) {
      return true;
    }
  }
  return false;
}

function collectSliceEntryIds(slice: EditsSlice, into: Set<string>): void {
  const dead = new Set(slice.deletedIds ?? []);
  for (const group of slice.customGroups) {
    for (const opt of group.options) {
      if (!dead.has(opt.id)) into.add(opt.id);
    }
  }
  for (const entry of slice.customSectionEntries) {
    if (!dead.has(entry.id)) into.add(entry.id);
  }
  for (const key of Object.keys(slice.entryOverrides ?? {})) {
    if (!dead.has(key)) into.add(key);
  }
}

/**
 * Tracks undo/redo history over the persisted-edits slice (entry overrides,
 * custom groups/entries, tombstones), defers image deletion until entries can
 * no longer be restored via undo/redo, and binds Ctrl/Cmd+Z / Shift+Z / Y.
 */
export function useEditsHistory({
  buildState,
  buildStateRef,
  setBuildState,
  setTransientNotice,
  onDeleteImage,
}: UseEditsHistoryOptions) {
  const [editsHistory, setEditsHistory] = useState<EditsHistoryState>(emptyEditsHistory);
  const { entryOverrides, customGroups, customSectionEntries, deletedIds } = buildState;
  const editsSlice = useMemo<EditsSlice>(
    () => ({
      entryOverrides: entryOverrides ?? {},
      customGroups,
      customSectionEntries,
      deletedIds: deletedIds ?? [],
    }),
    [entryOverrides, customGroups, customSectionEntries, deletedIds]
  );
  const prevEditsSliceRef = useRef<EditsSlice>(editsSlice);
  const historyRef = useRef<EditsHistoryState>(editsHistory);
  const pendingImageDeletesRef = useRef<Set<string>>(new Set());
  const onDeleteImageRef = useRef(onDeleteImage);

  useEffect(() => {
    onDeleteImageRef.current = onDeleteImage;
  }, [onDeleteImage]);

  const flushPendingImageDeletes = useCallback(
    (currentSlice: EditsSlice, history: EditsHistoryState, flushAllDeleted = false) => {
      const pending = pendingImageDeletesRef.current;
      if (pending.size === 0) return;

      const currentIds = new Set<string>();
      collectSliceEntryIds(currentSlice, currentIds);

      const retainedIds = new Set<string>(currentIds);
      if (!flushAllDeleted) {
        for (const pastSlice of history.past) collectSliceEntryIds(pastSlice, retainedIds);
        for (const futureSlice of history.future) collectSliceEntryIds(futureSlice, retainedIds);
      }

      for (const id of Array.from(pending)) {
        if (currentIds.has(id)) {
          pending.delete(id);
        } else if (flushAllDeleted || !retainedIds.has(id)) {
          pending.delete(id);
          void onDeleteImageRef.current?.(id);
        }
      }
    },
    []
  );

  const deferDeleteImage = useCallback((entryId: string) => {
    if (!entryId) return;
    pendingImageDeletesRef.current.add(entryId);
  }, []);

  useEffect(() => {
    historyRef.current = editsHistory;
    flushPendingImageDeletes(extractEditsSlice(buildStateRef.current), editsHistory);
  }, [editsHistory, buildStateRef, flushPendingImageDeletes]);

  useEffect(() => {
    if (prevEditsSliceRef.current === editsSlice) return;
    const prevSlice = prevEditsSliceRef.current;
    prevEditsSliceRef.current = editsSlice;
    setEditsHistory((history) => recordEditsChange(history, prevSlice, editsSlice));
  }, [editsSlice]);

  useEffect(() => {
    const persistPendingOnUnload = () => {
      const pending = pendingImageDeletesRef.current;
      if (pending.size === 0) return;
      const currentIds = new Set<string>();
      collectSliceEntryIds(extractEditsSlice(buildStateRef.current), currentIds);
      const toDelete = Array.from(pending).filter((id) => !currentIds.has(id));
      if (toDelete.length === 0) {
        removeKey(StorageKeys.PENDING_IMAGE_DELETES);
        return;
      }
      const existingRaw = readJson(StorageKeys.PENDING_IMAGE_DELETES);
      const existing = Array.isArray(existingRaw)
        ? existingRaw.filter((item): item is string => typeof item === 'string' && item.length > 0)
        : [];
      const merged = Array.from(new Set([...existing, ...toDelete]));
      writeJson(StorageKeys.PENDING_IMAGE_DELETES, merged);
    };
    window.addEventListener('pagehide', persistPendingOnUnload);
    window.addEventListener('beforeunload', persistPendingOnUnload);
    return () => {
      window.removeEventListener('pagehide', persistPendingOnUnload);
      window.removeEventListener('beforeunload', persistPendingOnUnload);
    };
  }, [buildStateRef]);

  const canUndo = editsHistory.past.length > 0;
  const canRedo = editsHistory.future.length > 0;

  const handleUndo = useCallback(() => {
    const result = undoEdits(
      historyRef.current,
      extractEditsSlice(buildStateRef.current)
    );
    if (!result.slice) return;
    historyRef.current = result.history;
    setEditsHistory(result.history);
    prevEditsSliceRef.current = result.slice;
    setBuildState((prev) =>
      reconcileStateAfterHistory(applyEditsSlice(prev, result.slice as EditsSlice))
    );
    flushPendingImageDeletes(result.slice, result.history);
    setTransientNotice('Undid last edit.');
  }, [buildStateRef, setBuildState, setTransientNotice, flushPendingImageDeletes]);

  const handleRedo = useCallback(() => {
    const result = redoEdits(
      historyRef.current,
      extractEditsSlice(buildStateRef.current)
    );
    if (!result.slice) return;
    historyRef.current = result.history;
    setEditsHistory(result.history);
    prevEditsSliceRef.current = result.slice;
    setBuildState((prev) =>
      reconcileStateAfterHistory(applyEditsSlice(prev, result.slice as EditsSlice))
    );
    flushPendingImageDeletes(result.slice, result.history);
    setTransientNotice('Redid edit.');
  }, [buildStateRef, setBuildState, setTransientNotice, flushPendingImageDeletes]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      if (typeof document !== 'undefined' && document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      const key = event.key.toLowerCase();
      const isZ = event.code === 'KeyZ' || key === 'z';
      const isY = event.code === 'KeyY' || key === 'y';
      if (isZ && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
      } else if ((isZ && event.shiftKey) || isY) {
        event.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  return {
    editsSlice,
    canUndo,
    canRedo,
    handleUndo,
    handleRedo,
    deferDeleteImage,
  };
}
