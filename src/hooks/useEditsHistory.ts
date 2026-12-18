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
}

/**
 * Tracks undo/redo history over the persisted-edits slice (entry overrides,
 * custom groups/entries, tombstones) and binds Ctrl/Cmd+Z / Ctrl/Cmd+Shift+Z / Y.
 */
export function useEditsHistory({
  buildState,
  buildStateRef,
  setBuildState,
  setTransientNotice,
}: UseEditsHistoryOptions) {
  const [editsHistory, setEditsHistory] = useState<EditsHistoryState>(emptyEditsHistory);
  const editsSlice = useMemo(() => extractEditsSlice(buildState), [buildState]);
  const prevEditsSliceRef = useRef<EditsSlice>(editsSlice);
  const historyRef = useRef<EditsHistoryState>(editsHistory);

  useEffect(() => {
    historyRef.current = editsHistory;
  }, [editsHistory]);

  useEffect(() => {
    if (prevEditsSliceRef.current === editsSlice) return;
    const prevSlice = prevEditsSliceRef.current;
    prevEditsSliceRef.current = editsSlice;
    setEditsHistory((history) => recordEditsChange(history, prevSlice, editsSlice));
  }, [editsSlice]);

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
    setTransientNotice('Undid last edit.');
  }, [buildStateRef, setBuildState, setTransientNotice]);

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
    setTransientNotice('Redid edit.');
  }, [buildStateRef, setBuildState, setTransientNotice]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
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
  };
}
