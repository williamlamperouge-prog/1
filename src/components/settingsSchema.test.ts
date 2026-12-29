// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { clampTextScale, DEFAULT_UI_PREFS, sanitizeUiPrefs } from './settingsSchema';
import { canonicalStringify, clampRank, isRecord } from '../utils/serialization';

describe('settingsSchema validation & migration', () => {
  it('guards NaN and non-finite textScale values', () => {
    expect(clampTextScale(Number.NaN)).toBe(DEFAULT_UI_PREFS.textScale);
    expect(clampTextScale(Number.POSITIVE_INFINITY)).toBe(DEFAULT_UI_PREFS.textScale);
    expect(clampTextScale(0.2)).toBe(0.75);
    expect(clampTextScale(2.5)).toBe(1.5);
  });

  it('migrates legacy hideHeroBanner to positive showHeroBanner', () => {
    expect(sanitizeUiPrefs({ hideHeroBanner: true }).showHeroBanner).toBe(false);
    expect(sanitizeUiPrefs({ hideHeroBanner: false }).showHeroBanner).toBe(true);
    expect(sanitizeUiPrefs({ showHeroBanner: true, hideHeroBanner: true }).showHeroBanner).toBe(true);
  });

  it('falls back to defaults on invalid or null storage payloads', () => {
    expect(sanitizeUiPrefs(null)).toEqual(DEFAULT_UI_PREFS);
    expect(sanitizeUiPrefs({ textScale: Number.NaN, gridColumns: 99 })).toEqual(DEFAULT_UI_PREFS);
  });
});

describe('shared serialization helpers', () => {
  it('detects plain records safely', () => {
    expect(isRecord({ a: 1 })).toBe(true);
    expect(isRecord(null)).toBe(false);
    expect(isRecord([])).toBe(false);
    expect(isRecord('text')).toBe(false);
  });

  it('canonicalizes key order, -0, and sparse arrays without crashing on cycles', () => {
    const a: Record<string, unknown> = { z: 1, a: -0 };
    expect(canonicalStringify(a)).toBe('{"a":0,"z":1}');
    const sparse: unknown[] = [1];
    sparse[2] = 3;
    expect(canonicalStringify(sparse)).toBe('[1,null,3]');
    const cyclic: Record<string, unknown> = { name: 'loop' };
    cyclic.self = cyclic;
    expect(canonicalStringify(cyclic)).toBe('{"name":"loop","self":"[Circular]"}');
  });

  it('clamps rank bounds cleanly', () => {
    expect(clampRank(0)).toBe(1);
    expect(clampRank(5)).toBe(5);
    expect(clampRank(999)).toBe(100);
    expect(clampRank(Number.NaN)).toBe(1);
  });
});
