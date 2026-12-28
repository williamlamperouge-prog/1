/**
 * Single source of truth for validating and canonicalizing persisted-edit and
 * build-selection payloads, shared by BOTH the app (localStorage loads,
 * sidecar merges, backup imports, build sheet imports) and the node-side
 * write-back sanitizers (scripts/persisted-edits-schema.ts).
 *
 * Validation uses zod. Prototype-pollution keys are always stripped, malformed
 * overrides are dropped instead of turning into empty objects, duplicate custom
 * IDs are deduplicated, and numbers are canonicalized to finite integers.
 */
import { z } from 'zod';
import { CYOA_CHAPTER_VALUES, CYOA_TAG_VALUES, ENTRY_SECTIONS } from '../data/constants';
import type { CyoaGroup, CyoaOption, CyoaTag, EntryOverride, SectionEntryOption } from '../types/cyoa';

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function isSafeRecordKey(key: string): boolean {
  return key.length > 0 && !UNSAFE_KEYS.has(key);
}

const stringArray = z.array(z.string());

const entryOverrideSchema = z.object({
  title: z.string().optional(),
  universe: z.string().optional(),
  primaryTag: z.string().optional(),
  requires: stringArray.optional(),
  description: z.string().optional(),
  cpDelta: z.number().finite().optional(),
  maxRank: z.number().finite().optional(),
  rankLabels: stringArray.optional(),
  drawbackMultiplier: z.number().finite().min(0).optional(),
  scenarioMultiplier: z.number().finite().min(0).optional(),
  grantsTags: stringArray.optional(),
  // Provenance timestamps (set by the engine on create/update).
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export function shapeEntryOverride(val: unknown): EntryOverride {
  const parsed = entryOverrideSchema.safeParse(val);
  if (!parsed.success) return {};
  const raw = parsed.data;
  const out: EntryOverride = {};
  if (raw.title !== undefined) out.title = raw.title;
  if (raw.universe !== undefined) out.universe = raw.universe;
  if (raw.primaryTag !== undefined) out.primaryTag = raw.primaryTag;
  if (raw.requires !== undefined) out.requires = raw.requires;
  if (raw.description !== undefined) out.description = raw.description;
  if (raw.cpDelta !== undefined) out.cpDelta = Math.round(raw.cpDelta);
  if (raw.maxRank !== undefined) out.maxRank = Math.max(1, Math.round(raw.maxRank));
  if (raw.rankLabels !== undefined) out.rankLabels = raw.rankLabels;
  if (raw.drawbackMultiplier !== undefined && Number.isFinite(raw.drawbackMultiplier) && raw.drawbackMultiplier >= 0) {
    out.drawbackMultiplier = raw.drawbackMultiplier;
  }
  if (raw.scenarioMultiplier !== undefined && Number.isFinite(raw.scenarioMultiplier) && raw.scenarioMultiplier >= 0) {
    out.scenarioMultiplier = raw.scenarioMultiplier;
  }
  if (raw.grantsTags !== undefined) out.grantsTags = raw.grantsTags;
  if (raw.createdAt !== undefined) out.createdAt = raw.createdAt;
  if (raw.updatedAt !== undefined) out.updatedAt = raw.updatedAt;
  return out;
}

export function shapeOverrideMapWithStats(val: unknown): {
  map: Record<string, EntryOverride>;
  skipped: number;
  blockedKeys: string[];
} {
  if (!isRecord(val)) return { map: {}, skipped: val === undefined ? 0 : 1, blockedKeys: [] };
  const map: Record<string, EntryOverride> = {};
  let skipped = 0;
  const blockedKeys: string[] = [];
  for (const [key, value] of Object.entries(val)) {
    if (!isSafeRecordKey(key)) {
      blockedKeys.push(key);
      skipped += 1;
      continue;
    }
    if (!isRecord(value)) {
      skipped += 1;
      continue;
    }
    const parsed = entryOverrideSchema.safeParse(value);
    if (!parsed.success) {
      skipped += 1;
      continue;
    }
    const shaped = shapeEntryOverride(parsed.data);
    if (Object.keys(shaped).length === 0) {
      skipped += 1;
      continue;
    }
    map[key] = shaped;
  }
  return { map, skipped, blockedKeys };
}

export function shapeOverrideMap(val: unknown): Record<string, EntryOverride> {
  return shapeOverrideMapWithStats(val).map;
}

const cyoaOptionSchema = z.object({
  id: z.string(),
  title: z.string(),
  universe: z.string(),
  description: z.string(),
  cpDelta: z.number().finite(),
  tags: z.array(z.string()).optional(),
  originalTitle: z.string().optional(),
  requires: stringArray.optional(),
  grantsTags: stringArray.optional(),
  maxRank: z.number().finite().optional(),
  rankLabels: stringArray.optional(),
  customInputLabel: z.string().optional(),
  customInputPlaceholder: z.string().optional(),
  isCustom: z.literal(true).optional(),
});

export function shapeCyoaOption(val: unknown): CyoaOption | null {
  const parsed = cyoaOptionSchema.safeParse(val);
  if (!parsed.success) return null;
  const raw = parsed.data;
  if (!isSafeRecordKey(raw.id)) return null;
  const option: CyoaOption = {
    id: raw.id,
    title: raw.title,
    universe: raw.universe,
    tags: (raw.tags ?? []).filter((tag): tag is CyoaTag =>
      (CYOA_TAG_VALUES as readonly string[]).includes(tag)
    ),
    cpDelta: Math.round(raw.cpDelta),
    description: raw.description,
  };
  if (raw.originalTitle !== undefined) option.originalTitle = raw.originalTitle;
  if (raw.requires !== undefined) option.requires = raw.requires;
  if (raw.grantsTags !== undefined) option.grantsTags = raw.grantsTags;
  if (raw.maxRank !== undefined) option.maxRank = Math.max(1, Math.round(raw.maxRank));
  if (raw.rankLabels !== undefined) option.rankLabels = raw.rankLabels;
  if (raw.customInputLabel !== undefined) option.customInputLabel = raw.customInputLabel;
  if (raw.customInputPlaceholder !== undefined) option.customInputPlaceholder = raw.customInputPlaceholder;
  if (raw.isCustom) option.isCustom = true;
  return option;
}

const cyoaGroupSchema = z.object({
  id: z.string(),
  number: z.string(),
  title: z.string(),
  subtitle: z.string(),
  chapter: z.string(),
  polarity: z.enum(['perk', 'drawback', 'mixed']).optional(),
  isCustom: z.literal(true).optional(),
  options: z.array(z.unknown()),
});

export function shapeCyoaGroup(val: unknown): CyoaGroup | null {
  const parsed = cyoaGroupSchema.safeParse(val);
  if (!parsed.success) return null;
  const raw = parsed.data;
  if (!isSafeRecordKey(raw.id)) return null;
  if (!(CYOA_CHAPTER_VALUES as readonly string[]).includes(raw.chapter)) return null;
  const seenOptionIds = new Set<string>();
  const options: CyoaOption[] = [];
  for (const option of raw.options) {
    const shaped = shapeCyoaOption(option);
    if (!shaped || seenOptionIds.has(shaped.id)) continue;
    seenOptionIds.add(shaped.id);
    options.push(shaped);
  }
  const group: CyoaGroup = {
    id: raw.id,
    number: raw.number,
    title: raw.title,
    subtitle: raw.subtitle,
    chapter: raw.chapter as CyoaGroup['chapter'],
    options,
  };
  if (raw.polarity) group.polarity = raw.polarity;
  if (raw.isCustom) group.isCustom = true;
  return group;
}

const sectionEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  section: z.string(),
  categoryLabel: z.string(),
  description: z.string(),
  cpDelta: z.number().finite(),
  originalTitle: z.string().optional(),
  universe: z.string().optional(),
  category: z.string().optional(),
  requires: stringArray.optional(),
  grantsTags: stringArray.optional(),
  customInputLabel: z.string().optional(),
  customInputPlaceholder: z.string().optional(),
  drawbackMultiplier: z.number().finite().min(0).optional(),
  scenarioMultiplier: z.number().finite().min(0).optional(),
  maxRank: z.number().finite().optional(),
  rankLabels: stringArray.optional(),
  isCustom: z.literal(true).optional(),
});

export function shapeSectionEntry(val: unknown): SectionEntryOption | null {
  const parsed = sectionEntrySchema.safeParse(val);
  if (!parsed.success) return null;
  const raw = parsed.data;
  if (!isSafeRecordKey(raw.id)) return null;
  if (!(ENTRY_SECTIONS as readonly string[]).includes(raw.section)) return null;
  const entry: SectionEntryOption = {
    id: raw.id,
    section: raw.section as SectionEntryOption['section'],
    title: raw.title,
    categoryLabel: raw.categoryLabel,
    cpDelta: Math.round(raw.cpDelta),
    description: raw.description,
  };
  if (raw.originalTitle !== undefined) entry.originalTitle = raw.originalTitle;
  if (raw.universe !== undefined) entry.universe = raw.universe;
  if (raw.category !== undefined) entry.category = raw.category;
  if (raw.requires !== undefined) entry.requires = raw.requires;
  if (raw.grantsTags !== undefined) entry.grantsTags = raw.grantsTags;
  if (raw.customInputLabel !== undefined) entry.customInputLabel = raw.customInputLabel;
  if (raw.customInputPlaceholder !== undefined) entry.customInputPlaceholder = raw.customInputPlaceholder;
  if (raw.drawbackMultiplier !== undefined && Number.isFinite(raw.drawbackMultiplier) && raw.drawbackMultiplier >= 0) {
    entry.drawbackMultiplier = raw.drawbackMultiplier;
  }
  if (raw.scenarioMultiplier !== undefined && Number.isFinite(raw.scenarioMultiplier) && raw.scenarioMultiplier >= 0) {
    entry.scenarioMultiplier = raw.scenarioMultiplier;
  }
  if (raw.maxRank !== undefined) entry.maxRank = Math.max(1, Math.round(raw.maxRank));
  if (raw.rankLabels !== undefined) entry.rankLabels = raw.rankLabels;
  if (raw.isCustom) entry.isCustom = true;
  return entry;
}

export function shapeGroupListWithStats(val: unknown): {
  groups: CyoaGroup[];
  skipped: number;
  deduped: number;
} {
  if (!Array.isArray(val)) return { groups: [], skipped: val === undefined ? 0 : 1, deduped: 0 };
  const groups: CyoaGroup[] = [];
  const seen = new Set<string>();
  let skipped = 0;
  let deduped = 0;
  for (const rawGroup of val) {
    const shaped = shapeCyoaGroup(rawGroup);
    if (!shaped) {
      skipped += 1;
      continue;
    }
    if (seen.has(shaped.id)) {
      deduped += 1;
      continue;
    }
    seen.add(shaped.id);
    groups.push(shaped);
  }
  return { groups, skipped, deduped };
}

export function shapeGroupList(val: unknown): CyoaGroup[] {
  return shapeGroupListWithStats(val).groups;
}

export function shapeSectionEntryListWithStats(val: unknown): {
  entries: SectionEntryOption[];
  skipped: number;
  deduped: number;
} {
  if (!Array.isArray(val)) return { entries: [], skipped: val === undefined ? 0 : 1, deduped: 0 };
  const entries: SectionEntryOption[] = [];
  const seen = new Set<string>();
  let skipped = 0;
  let deduped = 0;
  for (const rawEntry of val) {
    const shaped = shapeSectionEntry(rawEntry);
    if (!shaped) {
      skipped += 1;
      continue;
    }
    if (seen.has(shaped.id)) {
      deduped += 1;
      continue;
    }
    seen.add(shaped.id);
    entries.push(shaped);
  }
  return { entries, skipped, deduped };
}

export function shapeSectionEntryList(val: unknown): SectionEntryOption[] {
  return shapeSectionEntryListWithStats(val).entries;
}

/** Deduplicated tombstone list: non-empty unique safe string ids. */
export function shapeDeletedIds(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of val) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || !isSafeRecordKey(trimmed)) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

/** Deduplicated list of safe non-empty strings. */
export function shapeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of val) {
    if (typeof item !== 'string') continue;
    if (!item || !isSafeRecordKey(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

/** Rank values must be finite numbers >= 1; unsafe keys and invalid values are dropped. */
export function shapeRankMap(val: unknown): Record<string, number> {
  if (!isRecord(val)) return {};
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(val)) {
    if (!isSafeRecordKey(key)) continue;
    if (typeof value === 'number' && Number.isFinite(value)) {
      out[key] = Math.max(1, Math.round(value));
    }
  }
  return out;
}

/** Custom free-text input values must be strings; unsafe keys and invalid values are dropped. */
export function shapeCustomInputMap(val: unknown): Record<string, string> {
  if (!isRecord(val)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(val)) {
    if (!isSafeRecordKey(key)) continue;
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

export interface BuildBackupPayload {
  characterName: string;
  startingBudget: number;
  selectedDifficultyId: string | null;
  selectedOriginId: string | null;
  selectedExtraOriginIds: string[];
  selectedPowersOriginId: string | null;
  selectedScenarioId: string | null;
  selectedMetaIds: string[];
  selectedCharacterIds: string[];
  selectedPowerIds: string[];
  selectedSkillIds: string[];
  selectedItemIds: string[];
  selectedCompanionIds: string[];
  selectedMissionIds: string[];
  selectedSettingModifierIds: string[];
  selectedOptionIds: string[];
  optionRanks: Record<string, number>;
  customInputs: Record<string, string>;
}

/** Validates and normalizes the active build selections & custom inputs payload. */
export function shapeBuildPayload(
  val: unknown,
  fallback: Partial<BuildBackupPayload> = {}
): BuildBackupPayload {
  const rec = isRecord(val) ? val : {};
  const selectedOriginId =
    typeof rec.selectedOriginId === 'string' && isSafeRecordKey(rec.selectedOriginId)
      ? rec.selectedOriginId
      : rec.selectedOriginId === null
        ? null
        : fallback.selectedOriginId ?? null;
  const selectedExtraOriginIds = shapeStringArray(rec.selectedExtraOriginIds).filter(
    (id) => id !== selectedOriginId
  );
  const rawBudget = rec.startingBudget;
  const startingBudget =
    typeof rawBudget === 'number' && Number.isFinite(rawBudget)
      ? Math.round(rawBudget)
      : fallback.startingBudget ?? 50;

  return {
    characterName:
      typeof rec.characterName === 'string'
        ? rec.characterName
        : fallback.characterName ?? 'Aurelia Vance',
    startingBudget,
    selectedDifficultyId:
      typeof rec.selectedDifficultyId === 'string' && rec.selectedDifficultyId.trim()
        ? rec.selectedDifficultyId
        : rec.selectedDifficultyId === null
          ? null
          : fallback.selectedDifficultyId ?? 'diff-standard',
    selectedOriginId,
    selectedExtraOriginIds,
    selectedPowersOriginId:
      typeof rec.selectedPowersOriginId === 'string' && isSafeRecordKey(rec.selectedPowersOriginId)
        ? rec.selectedPowersOriginId
        : rec.selectedPowersOriginId === null
          ? null
          : fallback.selectedPowersOriginId ?? null,
    selectedScenarioId:
      typeof rec.selectedScenarioId === 'string' && isSafeRecordKey(rec.selectedScenarioId)
        ? rec.selectedScenarioId
        : rec.selectedScenarioId === null
          ? null
          : fallback.selectedScenarioId ?? null,
    selectedMetaIds: shapeStringArray(rec.selectedMetaIds),
    selectedCharacterIds: shapeStringArray(rec.selectedCharacterIds),
    selectedPowerIds: shapeStringArray(rec.selectedPowerIds),
    selectedSkillIds: shapeStringArray(rec.selectedSkillIds),
    selectedItemIds: shapeStringArray(rec.selectedItemIds),
    selectedCompanionIds: shapeStringArray(rec.selectedCompanionIds),
    selectedMissionIds: shapeStringArray(rec.selectedMissionIds),
    selectedSettingModifierIds: shapeStringArray(rec.selectedSettingModifierIds),
    selectedOptionIds: shapeStringArray(rec.selectedOptionIds),
    optionRanks: shapeRankMap(rec.optionRanks),
    customInputs: shapeCustomInputMap(rec.customInputs),
  };
}
