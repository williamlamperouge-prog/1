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
