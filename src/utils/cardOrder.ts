import { readJson, readRaw, StorageKeys, writeJson } from "./storage";

type CardOrderMap = Record<string, string[]>;

let cardOrderCache: { raw: string | null; map: CardOrderMap } | null = null;
let storageListenerAttached = false;

function ensureStorageListener(): void {
  if (storageListenerAttached || typeof window === "undefined") return;
  storageListenerAttached = true;
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === StorageKeys.CARD_ORDER) {
      cardOrderCache = null;
    }
  });
}

function loadOrderMap(): CardOrderMap {
  ensureStorageListener();
  const raw = readRaw(StorageKeys.CARD_ORDER);
  if (cardOrderCache !== null && cardOrderCache.raw === raw) {
    return cardOrderCache.map;
  }
  if (!raw) {
    const empty: CardOrderMap = {};
    cardOrderCache = { raw, map: empty };
    return empty;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const empty: CardOrderMap = {};
    cardOrderCache = { raw, map: empty };
    return empty;
  }
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    const empty: CardOrderMap = {};
    cardOrderCache = { raw, map: empty };
    return empty;
  }
  const map: CardOrderMap = {};
  for (const [key, value] of Object.entries(
    parsed as Record<string, unknown>,
  )) {
    if (!Array.isArray(value)) continue;
    map[key] = value.filter((id): id is string => typeof id === "string");
  }
  cardOrderCache = { raw, map };
  return map;
}

function saveOrderMap(map: CardOrderMap): void {
  // Storage failures are reported centrally by the storage module.
  const ok = writeJson(StorageKeys.CARD_ORDER, map);
  cardOrderCache = ok ? { raw: JSON.stringify(map), map } : null;
}

export function loadCardOrder(orderKey: string): string[] {
  return loadOrderMap()[orderKey] ?? [];
}

export function saveCardOrder(orderKey: string, ids: string[]): void {
  const map = { ...loadOrderMap() };
  if (ids.length === 0) {
    delete map[orderKey];
  } else {
    map[orderKey] = ids;
  }
  saveOrderMap(map);
}

/**
 * Merges a stored visual order with the live card list: stored ids come first
 * in their saved order (skipping ids that no longer exist), then any new ids
 * append in their original order.
 */
export function mergeCardOrder<T extends { id: string }>(
  items: T[],
  storedOrder: string[],
): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const ordered: T[] = [];
  const seen = new Set<string>();
  for (const id of storedOrder) {
    const item = byId.get(id);
    if (item && !seen.has(id)) {
      ordered.push(item);
      seen.add(id);
    }
  }
  for (const item of items) {
    if (!seen.has(item.id)) {
      ordered.push(item);
      seen.add(item.id);
    }
  }
  return ordered;
}

/**
 * Records a newly created card so it renders at `index` of the currently
 * effective order. Call after the entry itself has been persisted.
 */
export function insertCardIdAt(
  orderKey: string,
  currentIds: string[],
  newId: string,
  index: number,
): void {
  const stored = loadCardOrder(orderKey);
  const merged = mergeCardOrder(
    currentIds.map((id) => ({ id })),
    stored,
  ).map((item) => item.id);
  const clamped = Math.max(0, Math.min(index, merged.length));
  merged.splice(clamped, 0, newId);
  saveCardOrder(orderKey, merged);
}

/**
 * Moves a block of ids (kept in their current relative order) so it starts at
 * `targetIndex` of the list after the block itself is removed. Returns the new
 * order; the input list is not modified.
 */
export function moveIdBlock(
  ids: string[],
  blockIds: string[],
  targetIndex: number,
): string[] {
  const blockSet = new Set(blockIds);
  const block = ids.filter((id) => blockSet.has(id));
  if (block.length === 0) return ids;
  const rest = ids.filter((id) => !blockSet.has(id));
  const clamped = Math.max(0, Math.min(targetIndex, rest.length));
  return [...rest.slice(0, clamped), ...block, ...rest.slice(clamped)];
}

/**
 * Shifts a block of ids one slot left (-1) or right (+1) within `ids`,
 * preserving their relative order. Returns null when the block cannot move
 * (empty, not present, or already at the edge).
 */
export function shiftIdBlock(
  ids: string[],
  blockIds: string[],
  offset: -1 | 1,
): string[] | null {
  const blockSet = new Set(blockIds);
  const firstIdx = ids.findIndex((id) => blockSet.has(id));
  if (firstIdx === -1) return null;
  const lastIdx = ids.reduce(
    (last, id, idx) => (blockSet.has(id) ? idx : last),
    -1,
  );
  if (offset === -1 && firstIdx === 0) return null;
  if (offset === 1 && lastIdx === ids.length - 1) return null;
  const blockCount = lastIdx - firstIdx + 1;
  const targetIndex = offset === -1 ? firstIdx - 1 : lastIdx + 2 - blockCount;
  return moveIdBlock(ids, blockIds, targetIndex);
}

type OrderListener = (orderKey: string) => void;
const orderListeners = new Set<OrderListener>();

/** Subscribe to updates for any card order key (used to sync cross-grid drops). */
export function subscribeCardOrder(listener: OrderListener): () => void {
  orderListeners.add(listener);
  return () => {
    orderListeners.delete(listener);
  };
}

function notifyOrderChange(orderKey: string): void {
  for (const listener of orderListeners) {
    try {
      listener(orderKey);
    } catch {
      // A failing listener must never break drag reordering.
    }
  }
}

/** Removes the given card IDs from a grid's saved order and notifies subscribers. */
export function removeCardIdsFromOrder(
  orderKey: string,
  removeIds: string[],
): void {
  if (removeIds.length === 0) return;
  const stored = loadCardOrder(orderKey);
  if (stored.length === 0) return;
  const dropSet = new Set(removeIds);
  const next = stored.filter((id) => !dropSet.has(id));
  saveCardOrder(orderKey, next);
  notifyOrderChange(orderKey);
}

/** Inserts one or more card IDs into a grid's effective order at `index` and notifies subscribers. */
export function insertCardIdsAt(
  orderKey: string,
  currentIds: string[],
  newIds: string[],
  index: number,
): void {
  if (newIds.length === 0) return;
  const newSet = new Set(newIds);
  const stored = loadCardOrder(orderKey);
  const merged = mergeCardOrder(
    currentIds.filter((id) => !newSet.has(id)).map((id) => ({ id })),
    stored,
  ).map((item) => item.id);
  const clamped = Math.max(0, Math.min(index, merged.length));
  merged.splice(clamped, 0, ...newIds);
  saveCardOrder(orderKey, merged);
  notifyOrderChange(orderKey);
}

type ScopedContainerMap = Record<string, Record<string, string>>;

function loadAllContainers(): ScopedContainerMap {
  const parsed = readJson(StorageKeys.CARD_CONTAINERS);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const out: ScopedContainerMap = {};
  for (const [scope, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) continue;
    const inner: Record<string, string> = {};
    for (const [cardId, containerId] of Object.entries(value as Record<string, unknown>)) {
      if (typeof containerId === "string" && containerId) {
        inner[cardId] = containerId;
      }
    }
    out[scope] = inner;
  }
  return out;
}

function saveAllContainers(map: ScopedContainerMap): void {
  writeJson(StorageKeys.CARD_CONTAINERS, map);
}

type ContainerListener = (scope: string) => void;
const containerListeners = new Set<ContainerListener>();

/** Subscribe to updates for any card container scope (syncs cross-catalog drops live). */
export function subscribeCardContainers(listener: ContainerListener): () => void {
  containerListeners.add(listener);
  return () => {
    containerListeners.delete(listener);
  };
}

function notifyContainersChange(scope: string): void {
  for (const listener of containerListeners) {
    try {
      listener(scope);
    } catch {
      // A failing listener must never break drag reordering.
    }
  }
}

/** Loads the persisted cross-grid placement map (cardId -> containerId) for a scope. */
export function loadCardContainers(scope: string): Record<string, string> {
  return loadAllContainers()[scope] ?? {};
}

/**
 * Moves `cardIds` to `targetContainerId` within `scope`. Pass `homeContainers`
 * so cards returned to their original home container clear their override cleanly.
 */
export function setCardContainers(
  scope: string,
  cardIds: string[],
  targetContainerId: string,
  homeContainers?: ReadonlyMap<string, string>,
): Record<string, string> {
  const all = loadAllContainers();
  const nextScope: Record<string, string> = { ...(all[scope] ?? {}) };
  for (const id of cardIds) {
    if (homeContainers?.get(id) === targetContainerId) {
      delete nextScope[id];
    } else {
      nextScope[id] = targetContainerId;
    }
  }
  if (Object.keys(nextScope).length === 0) {
    delete all[scope];
  } else {
    all[scope] = nextScope;
  }
  saveAllContainers(all);
  notifyContainersChange(scope);
  return nextScope;
}

/** Deletes specific `cardIds` from a scope's persisted placement map and notifies listeners. */
export function deleteCardContainerKeys(
  scope: string,
  cardIds: string[],
): Record<string, string> {
  const all = loadAllContainers();
  const current = all[scope];
  if (!current || cardIds.length === 0) return current ?? {};
  const nextScope: Record<string, string> = { ...current };
  let changed = false;
  for (const id of cardIds) {
    if (id in nextScope) {
      delete nextScope[id];
      changed = true;
    }
  }
  if (!changed) return nextScope;
  if (Object.keys(nextScope).length === 0) {
    delete all[scope];
  } else {
    all[scope] = nextScope;
  }
  saveAllContainers(all);
  notifyContainersChange(scope);
  return nextScope;
}

/** Clears all persisted cross-grid placements for `scope`. */
export function clearCardContainers(scope: string): void {
  const all = loadAllContainers();
  if (!(scope in all)) return;
  delete all[scope];
  saveAllContainers(all);
  notifyContainersChange(scope);
}

