/**
 * Shared low-level runtime guards, canonical JSON serialization, and rank bounds
 * reused across schemas, backup engine, persistence, workers, and formatting.
 */

export const MAX_RANK_VALUE = 100;

export function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function clampRank(val: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.max(1, Math.min(MAX_RANK_VALUE, Math.round(val)));
}

/**
 * Deterministic JSON serializer with sorted object keys, `-0` normalization,
 * sparse/undefined array holes emitted as `null`, and `WeakSet` cycle protection.
 */
export function canonicalStringify(value: unknown, seen = new WeakSet<object>()): string {
  if (typeof value === 'number') {
    return Object.is(value, -0) ? '0' : JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) return '"[Circular]"';
    seen.add(value);
    const items: string[] = [];
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      items.push(
        item === undefined || typeof item === 'function' || typeof item === 'symbol'
          ? 'null'
          : canonicalStringify(item, seen)
      );
    }
    seen.delete(value);
    return '[' + items.join(',') + ']';
  }
  if (isRecord(value)) {
    if (seen.has(value)) return '"[Circular]"';
    seen.add(value);
    const keys = Object.keys(value).sort();
    const body = keys
      .map((k) => JSON.stringify(k) + ':' + canonicalStringify(value[k], seen))
      .join(',');
    seen.delete(value);
    return '{' + body + '}';
  }
  return JSON.stringify(value);
}
