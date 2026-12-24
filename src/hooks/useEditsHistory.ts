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
  for (const group of slice.customGroups) {
    for (const opt of group.options) {
      into.add(opt.id);
    }
  }
  for (const entry of slice.customSectionEntries) {
    into.add(entry.id);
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
  const editsSlice = useMemo(() => extractEditsSlice(buildState), [buildState]);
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
    const flushOnUnload = () => {
      flushPendingImageDeletes(extractEditsSlice(buildStateRef.current), historyRef.current, true);
    };
    window.addEventListener('pagehide', flushOnUnload);
    window.addEventListener('beforeunload', flushOnUnload);
    return () => {
      window.removeEventListener('pagehide', flushOnUnload);
      window.removeEventListener('beforeunload', flushOnUnload);
    };
  }, [buildStateRef, flushPendingImageDeletes]);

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
    setBuildState((prev) => applyEditsSlice(prev, result.slice as EditsSlice));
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
    setBuildState((prev) => applyEditsSlice(prev, result.slice as EditsSlice));
    flushPendingImageDeletes(result.slice, result.history);
    setTransientNotice('Redid edit.');
  }, [buildStateRef, setBuildState, setTransientNotice, flushPendingImageDeletes]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
      } else if ((key === 'z' && event.shiftKey) || key === 'y') {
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
