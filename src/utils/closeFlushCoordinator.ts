/**
 * Shared coordinator for page-close / hide flushes so independent hooks
 * (build persistence, edit history image deletes) execute in deterministic
 * priority order without attaching competing window listeners.
 */

export type CloseFlushHandler = () => void;

interface RegisteredTask {
  id: number;
  priority: number;
  handler: CloseFlushHandler;
}

let nextId = 1;
const tasks: RegisteredTask[] = [];
let listenersAttached = false;
let flushedInCycle = false;

function runAllTasks(): void {
  if (flushedInCycle) return;
  flushedInCycle = true;
  const ordered = [...tasks].sort((a, b) => a.priority - b.priority || a.id - b.id);
  for (const task of ordered) {
    try {
      task.handler();
    } catch {
      // Best effort on page unload; a failing task must not block others.
    }
  }
}

export function resetCloseFlushCycle(): void {
  flushedInCycle = false;
}

function onVisibilityChange(): void {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    flushedInCycle = false;
  }
}

function ensureListeners(): void {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;
  window.addEventListener('pagehide', runAllTasks);
  window.addEventListener('beforeunload', runAllTasks);
  window.addEventListener('pageshow', resetCloseFlushCycle);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
}

function maybeDetachListeners(): void {
  if (!listenersAttached || tasks.length > 0 || typeof window === 'undefined') return;
  listenersAttached = false;
  flushedInCycle = false;
  window.removeEventListener('pagehide', runAllTasks);
  window.removeEventListener('beforeunload', runAllTasks);
  window.removeEventListener('pageshow', resetCloseFlushCycle);
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange);
  }
}

/**
 * Registers a close-flush callback. Lower priority runs first
 * (e.g., 10 = pending image delete markers, 20 = build state & dev save flush).
 */
export function registerCloseFlush(handler: CloseFlushHandler, priority = 50): () => void {
  ensureListeners();
  const id = nextId++;
  tasks.push({ id, priority, handler });
  return () => {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx >= 0) tasks.splice(idx, 1);
    maybeDetachListeners();
  };
}
