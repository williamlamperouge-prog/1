/**
 * Undo/redo history over the persisted-edits slice (entry overrides, custom
 * groups and entries, tombstones). Inline card edits, forge actions, deletes
 * and reorders all flow through the build state, so snapshotting the
 * EditsSlice captures exactly those actions.
 */
import type { BuildState, EditsSlice } from '../types/cyoa';

export const EDITS_HISTORY_LIMIT = 50;

export interface EditsHistoryState {
  past: EditsSlice[];
  future: EditsSlice[];
}

export function emptyEditsHistory(): EditsHistoryState {
  return { past: [], future: [] };
}

export function extractEditsSlice(state: BuildState): EditsSlice {
  return {
    entryOverrides: state.entryOverrides ?? {},
    customGroups: state.customGroups,
    customSectionEntries: state.customSectionEntries,
    deletedIds: state.deletedIds ?? [],
  };
}

export function applyEditsSlice(state: BuildState, slice: EditsSlice): BuildState {
  return { ...state, ...slice };
}

export function sameEditsSlice(a: EditsSlice, b: EditsSlice): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Pushes the previous slice onto the undo stack (clearing redo) when the slice actually changed. */
export function recordEditsChange(
  history: EditsHistoryState,
  prevSlice: EditsSlice,
  nextSlice: EditsSlice
): EditsHistoryState {
  if (sameEditsSlice(prevSlice, nextSlice)) return history;
  const past = [...history.past, prevSlice];
  if (past.length > EDITS_HISTORY_LIMIT) past.splice(0, past.length - EDITS_HISTORY_LIMIT);
  return { past, future: [] };
}

export function undoEdits(
  history: EditsHistoryState,
  currentSlice: EditsSlice
): { history: EditsHistoryState; slice: EditsSlice | null } {
  const prev = history.past[history.past.length - 1];
  if (!prev) return { history, slice: null };
  return {
    history: {
      past: history.past.slice(0, -1),
      future: [currentSlice, ...history.future].slice(0, EDITS_HISTORY_LIMIT),
    },
    slice: prev,
  };
}

export function redoEdits(
  history: EditsHistoryState,
  currentSlice: EditsSlice
): { history: EditsHistoryState; slice: EditsSlice | null } {
  const next = history.future[0];
  if (!next) return { history, slice: null };
  return {
    history: {
      past: [...history.past, currentSlice].slice(-EDITS_HISTORY_LIMIT),
      future: history.future.slice(1),
    },
    slice: next,
  };
}
