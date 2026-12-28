import type {
  EntryOverride,
  FranchiseEntry,
  FranchiseOrigin,
  SectionEntryOption,
} from '../types/cyoa';
import { SETTING_MODIFIER_OPTIONS } from '../data/powersAndSetting';
import {
  applySectionEntryOverride,
  applySettingOverride,
} from './engine/overrides';
import { resolveSectionHeader, sectionOverrideKey, franchiseOverrideKey } from './sectionLayout';
import { normalizeToken } from './engine/formatting';

export const FRANCHISE_UNIVERSE_CATEGORY = 'Franchise Universe';
export const CROSSOVER_RULES_TAG = 'Crossover Rules';

function sectionEntryToFranchiseOrigin(
  rawEntry: SectionEntryOption,
  overrides?: Record<string, EntryOverride>
): FranchiseOrigin {
  const entry = applySectionEntryOverride(rawEntry, overrides);
  return {
    id: entry.id,
    title: entry.title,
    ...(entry.originalTitle ? { originalTitle: entry.originalTitle } : {}),
    ...(entry.universe ? { universe: entry.universe } : {}),
    primaryTag: entry.categoryLabel || 'Custom',
    ...(entry.requires && entry.requires.length > 0 ? { requires: entry.requires } : {}),
    cpDelta: entry.cpDelta,
    summary: entry.description,
    ...(entry.grantsTags && entry.grantsTags.length > 0 ? { grantsTags: entry.grantsTags } : {}),
  };
}

/**
 * Returns a live franchise list that automatically merges:
 * 1. All built-in franchise folios
 * 2. All built-in Setting Franchise Universes (excluding Crossover Rules)
 * 3. All custom Setting Franchise Universe entries
 * 4. All custom origin entries (`section === 'origin'`) attached to their parent folio
 *
 * Empty synced folios remain present so users can immediately populate them via quick-add.
 */
export function buildLiveFranchises(
  baseFranchises: readonly FranchiseEntry[],
  customSectionEntries: readonly SectionEntryOption[] = [],
  entryOverrides?: Record<string, EntryOverride>,
  deletedIds?: readonly string[]
): FranchiseEntry[] {
  const dead = new Set(deletedIds ?? []);
  const result: FranchiseEntry[] = [];
  const byId = new Map<string, FranchiseEntry>();
  const byNormName = new Map<string, FranchiseEntry>();

  const registerFranchise = (entry: FranchiseEntry, extraAliases: string[] = []) => {
    result.push(entry);
    byId.set(entry.id, entry);
    const resolved = resolveSectionHeader(entryOverrides, franchiseOverrideKey(entry.id), {
      eyebrow: entry.genre,
      title: entry.name,
      subtitle: '',
    });
    const keys = [entry.name, resolved.title, ...extraAliases];
    for (const key of keys) {
      const norm = normalizeToken(key);
      if (norm && !byNormName.has(norm)) {
        byNormName.set(norm, entry);
      }
    }
  };

  const findExisting = (candidateId: string, candidateNames: (string | undefined)[]) => {
    if (byId.has(candidateId)) return byId.get(candidateId);
    if (candidateId.startsWith('set-univ-')) {
      const slug = candidateId.slice('set-univ-'.length);
      if (byId.has(slug)) return byId.get(slug);
    }
    for (const name of candidateNames) {
      if (!name) continue;
      const norm = normalizeToken(name);
      if (norm && byNormName.has(norm)) {
        return byNormName.get(norm);
      }
    }
    return undefined;
  };

  // 1. Seed all built-in franchise folios.
  for (const base of baseFranchises) {
    if (dead.has(base.id)) continue;
    registerFranchise({
      id: base.id,
      name: base.name,
      genre: base.genre,
      origins: [...base.origins],
    });
  }

  // 2. Auto-sync built-in Setting Franchise Universes (excluding Crossover Rules).
  for (const rawMod of SETTING_MODIFIER_OPTIONS) {
    if (rawMod.category !== FRANCHISE_UNIVERSE_CATEGORY) continue;
    if (dead.has(rawMod.id)) continue;
    if (rawMod.primaryTag === CROSSOVER_RULES_TAG) continue;
    const mod = applySettingOverride(rawMod, entryOverrides);
    if (mod.primaryTag === CROSSOVER_RULES_TAG) continue;

    const existing = findExisting(rawMod.id, [rawMod.title, mod.title, rawMod.universe, mod.universe]);
    if (existing) {
      // Ensure Setting modifier title/originalTitle also resolves back to this folio.
      for (const alias of [rawMod.title, mod.title]) {
        const norm = normalizeToken(alias);
        if (norm && !byNormName.has(norm)) byNormName.set(norm, existing);
      }
      continue;
    }

    registerFranchise(
      {
        id: mod.id,
        name: mod.title,
        genre: mod.primaryTag || FRANCHISE_UNIVERSE_CATEGORY,
        origins: [],
      },
      [rawMod.title]
    );
  }

  // 3. Auto-sync custom Setting Franchise Universe entries.
  for (const rawEntry of customSectionEntries) {
    if (rawEntry.section !== 'setting') continue;
    if (dead.has(rawEntry.id)) continue;
    if ((rawEntry.category ?? '').trim() !== FRANCHISE_UNIVERSE_CATEGORY) continue;
    const entry = applySectionEntryOverride(rawEntry, entryOverrides);
    if (entry.categoryLabel === CROSSOVER_RULES_TAG) continue;

    const existing = findExisting(rawEntry.id, [
      rawEntry.title,
      rawEntry.originalTitle,
      entry.title,
    ]);
    if (existing) continue;

    registerFranchise(
      {
        id: entry.id,
        name: entry.title,
        genre: entry.categoryLabel && entry.categoryLabel !== 'Custom'
          ? entry.categoryLabel
          : FRANCHISE_UNIVERSE_CATEGORY,
        origins: [],
      },
      [rawEntry.title, rawEntry.originalTitle ?? ''].filter(Boolean)
    );
  }

  // 4. Attach custom origin entries to their parent franchise folio.
  const customOrigins = customSectionEntries.filter(
    (entry) => entry.section === 'origin' && !dead.has(entry.id)
  );
  for (const rawOriginEntry of customOrigins) {
    const origin = sectionEntryToFranchiseOrigin(rawOriginEntry, entryOverrides);
    const parentId = rawOriginEntry.category?.trim() ?? '';
    let target = parentId ? byId.get(parentId) : undefined;
    if (!target && origin.universe) {
      target = byNormName.get(normalizeToken(origin.universe));
    }
    if (!target) {
      const fallbackId = parentId || 'custom-origins';
      const fallbackName = origin.universe || 'Custom Origins';
      const existingFallback = byId.get(fallbackId);
      if (existingFallback) {
        target = existingFallback;
      } else {
        const fallbackHeader = resolveSectionHeader(
          entryOverrides,
          sectionOverrideKey(fallbackId),
          { eyebrow: 'Custom Universe', title: fallbackName, subtitle: '' }
        );
        target = {
          id: fallbackId,
          name: fallbackHeader.title,
          genre: fallbackHeader.eyebrow || 'Custom Universe',
          origins: [],
        };
        registerFranchise(target);
      }
    }
    target.origins.push(origin);
  }

  return result;
}
