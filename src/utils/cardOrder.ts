const CARD_ORDER_STORAGE_KEY = "multiverse_codex_card_order_v1";

type CardOrderMap = Record<string, string[]>;

function loadOrderMap(): CardOrderMap {
  try {
    const raw = localStorage.getItem(CARD_ORDER_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }
    const map: CardOrderMap = {};
    for (const [key, value] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      if (!Array.isArray(value)) continue;
      map[key] = value.filter((id): id is string => typeof id === "string");
    }
    return map;
  } catch {
    return {};
  }
}

function saveOrderMap(map: CardOrderMap): void {
  try {
    localStorage.setItem(CARD_ORDER_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors; ordering falls back to the default.
  }
}

export function loadCardOrder(orderKey: string): string[] {
  return loadOrderMap()[orderKey] ?? [];
}

export function saveCardOrder(orderKey: string, ids: string[]): void {
  const map = loadOrderMap();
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
