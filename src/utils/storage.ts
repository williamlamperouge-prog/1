/**
 * Single small wrapper around localStorage used by every feature that persists
 * browser-side state (build + persisted edits, UI preferences, card order,
 * compendium layout and folder state, save flags).
 *
 * Centralizing access gives us one place that:
 * - guards against storage being unavailable (private mode, file:// quirks);
 * - reports quota/unavailable errors to subscribed UI code instead of every
 *   call site silently swallowing them;
 * - keeps the canonical storage key names in one place.
 */

export const StorageKeys = {
  BUILD_STATE: 'multiverse_codex_build_v1',
  UNSAVED_CHANGES: 'multiverse_codex_unsaved_v1',
  SIDECAR_MIGRATED: 'multiverse_codex_sidecar_migrated_v1',
  UI_PREFS: 'multiverse_codex_ui_prefs_v1',
  CARD_ORDER: 'multiverse_codex_card_order_v1',
  CARD_CONTAINERS: 'multiverse_codex_card_containers_v1',
  COMPENDIUM_LAYOUT: 'multiverse_codex_compendium_layout_v1',
  FOLDER_STATE: 'multiverse_codex_folder_state_v1',
  CUSTOM_SECTIONS: 'multiverse_codex_custom_sections_v1',
  OPEN_SECTIONS: 'multiverse_codex_open_sections_v1',
  LAST_BACKUP_META: 'multiverse_codex_last_backup_v1',
  RECOVERY_INDEX: 'multiverse_codex_recovery_index_v1',
  PENDING_IMAGE_DELETES: 'multiverse_codex_pending_image_deletes_v1',
} as const;

export type StorageErrorListener = (key: string, error: unknown) => void;

const listeners = new Set<StorageErrorListener>();

/**
 * Subscribes to storage failures (quota exceeded, storage unavailable).
 * Returns an unsubscribe function.
 */
export function onStorageError(listener: StorageErrorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(key: string, error: unknown): void {
  for (const listener of listeners) {
    try {
      listener(key, error);
    } catch {
      // A failing listener must never break saving.
    }
  }
}

export function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readJson(key: string): unknown {
  const raw = readRaw(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/** Returns true when the write succeeded; false (plus listener notification) otherwise. */
export function writeRaw(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    notify(key, error);
    return false;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  let serialized: string;
  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    // JSON.stringify can throw on cyclic structures; treat it like a quota error.
    notify(key, error);
    return false;
  }
  return writeRaw(key, serialized);
}

export function removeKey(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
