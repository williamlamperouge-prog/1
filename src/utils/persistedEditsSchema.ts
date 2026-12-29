/**
 * Single source of truth for validating and canonicalizing persisted-edit and
 * build-selection payloads, shared by BOTH the app (localStorage loads,
 * sidecar merges, backup imports, build sheet imports) and the node-side
 * write-back sanitizers (scripts/persisted-edits-schema.ts).
 *
 * Validation uses zod. Prototype-pollution keys are always stripped, malformed
 * overrides are dropped instead of turning into empty objects, duplicate custom
 * IDs are deduplicated, strings/arrays are bounded, timestamps are validated,
 * and numbers are canonicalized to safe finite ranges.
 */
import { z } from 'zod';
import { CYOA_CHAPTER_VALUES, CYOA_TAG_VALUES, ENTRY_SECTIONS } from '../data/constants';
import type { CyoaGroup, CyoaOption, CyoaTag, EntryOverride, SectionEntryOption } from '../types/cyoa';

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;

export const MAX_ID_LENGTH = 200;
export const MAX_TITLE_LENGTH = 300;
export const MAX_SHORT_LABEL_LENGTH = 160;
export const MAX_DESCRIPTION_LENGTH = 50_000;
export const MAX_TOKEN_LENGTH = 500;
export const MAX_ARRAY_ITEMS = 500;
export const MAX_RANK_VALUE = 100;
export const MAX_CP_ABS = 1_000_000;
export const MAX_MULTIPLIER_VALUE = 1_000;

export function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function isSafeRecordKey(key: string): boolean {
  const trimmed = key.trim();
  return (
    trimmed.length > 0 &&
    key.length <= MAX_ID_LENGTH &&
    !UNSAFE_KEYS.has(trimmed) &&
    !CONTROL_CHAR_RE.test(key)
  );
}

function isValidIsoTimestamp(value: string): boolean {
  if (!value || value.length > 64) return false;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) return false;
  return Number.isFinite(Date.parse(value));
}

function clampCp(val: number): number {
  return Math.max(-MAX_CP_ABS, Math.min(MAX_CP_ABS, Math.round(val)));
}

function clampRank(val: number): number {
  return Math.max(1, Math.min(MAX_RANK_VALUE, Math.round(val)));
}

function clampMultiplier(val: number): number {
  return Math.max(0, Math.min(MAX_MULTIPLIER_VALUE, val));
}

const stringArray = z.array(z.string().max(MAX_TOKEN_LENGTH)).max(MAX_ARRAY_ITEMS);
const optionalTimestamp = z.string().max(64).optional();

const entryOverrideSchema = z.object({
  title: z.string().max(MAX_TITLE_LENGTH).optional(),
  universe: z.string().max(MAX_SHORT_LABEL_LENGTH).optional(),
  primaryTag: z.string().max(MAX_SHORT_LABEL_LENGTH).optional(),
  requires: stringArray.optional(),
  description: z.string().max(MAX_DESCRIPTION_LENGTH).optional(),
  cpDelta: z.number().finite().optional(),
  maxRank: z.number().finite().optional(),
  rankLabels: stringArray.optional(),
  drawbackMultiplier: z.number().finite().min(0).max(MAX_MULTIPLIER_VALUE).optional(),
  scenarioMultiplier: z.number().finite().min(0).max(MAX_MULTIPLIER_VALUE).optional(),
  grantsTags: stringArray.optional(),
  createdAt: optionalTimestamp,
  updatedAt: optionalTimestamp,
});

type ParsedEntryOverride = z.infer<typeof entryOverrideSchema>;

function buildEntryOverrideFromParsed(raw: ParsedEntryOverride): EntryOverride {
  const out: EntryOverride = {};
  if (raw.title !== undefined) out.title = raw.title;
  if (raw.universe !== undefined) out.universe = raw.universe;
  if (raw.primaryTag !== undefined) out.primaryTag = raw.primaryTag;
  if (raw.requires !== undefined) out.requires = raw.requires;
  if (raw.description !== undefined) out.description = raw.description;
  if (raw.cpDelta !== undefined) out.cpDelta = clampCp(raw.cpDelta);
  if (raw.maxRank !== undefined) out.maxRank = clampRank(raw.maxRank);
  if (raw.rankLabels !== undefined) out.rankLabels = raw.rankLabels;
  if (raw.drawbackMultiplier !== undefined && Number.isFinite(raw.drawbackMultiplier) && raw.drawbackMultiplier >= 0) {
    out.drawbackMultiplier = clampMultiplier(raw.drawbackMultiplier);
  }
  if (raw.scenarioMultiplier !== undefined && Number.isFinite(raw.scenarioMultiplier) && raw.scenarioMultiplier >= 0) {
    out.scenarioMultiplier = clampMultiplier(raw.scenarioMultiplier);
  }
  if (raw.grantsTags !== undefined) out.grantsTags = raw.grantsTags;
  if (raw.createdAt !== undefined && isValidIsoTimestamp(raw.createdAt)) out.createdAt = raw.createdAt;
  if (raw.updatedAt !== undefined && isValidIsoTimestamp(raw.updatedAt)) out.updatedAt = raw.updatedAt;
  return out;
}

export function shapeEntryOverride(val: unknown): EntryOverride {
  const parsed = entryOverrideSchema.safeParse(val);
  if (!parsed.success) return {};
  return buildEntryOverrideFromParsed(parsed.data);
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
    const shaped = buildEntryOverrideFromParsed(parsed.data);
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
  id: z.string().max(MAX_ID_LENGTH),
  title: z.string().max(MAX_TITLE_LENGTH),
  universe: z.string().max(MAX_SHORT_LABEL_LENGTH),
  description: z.string().max(MAX_DESCRIPTION_LENGTH),
  cpDelta: z.number().finite(),
  tags: z.array(z.string().max(MAX_SHORT_LABEL_LENGTH)).max(MAX_ARRAY_ITEMS).optional(),
  originalTitle: z.string().max(MAX_TITLE_LENGTH).optional(),
  requires: stringArray.optional(),
  grantsTags: stringArray.optional(),
  maxRank: z.number().finite().optional(),
  rankLabels: stringArray.optional(),
  customInputLabel: z.string().max(MAX_SHORT_LABEL_LENGTH).optional(),
  customInputPlaceholder: z.string().max(MAX_TITLE_LENGTH).optional(),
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
    cpDelta: clampCp(raw.cpDelta),
    description: raw.description,
  };
  if (raw.originalTitle !== undefined) option.originalTitle = raw.originalTitle;
  if (raw.requires !== undefined) option.requires = raw.requires;
  if (raw.grantsTags !== undefined) option.grantsTags = raw.grantsTags;
  if (raw.maxRank !== undefined) option.maxRank = clampRank(raw.maxRank);
  if (raw.rankLabels !== undefined) option.rankLabels = raw.rankLabels;
  if (raw.customInputLabel !== undefined) option.customInputLabel = raw.customInputLabel;
  if (raw.customInputPlaceholder !== undefined) option.customInputPlaceholder = raw.customInputPlaceholder;
  if (raw.isCustom) option.isCustom = true;
  return option;
}

const cyoaGroupSchema = z.object({
  id: z.string().max(MAX_ID_LENGTH),
  number: z.string().max(32),
  title: z.string().max(MAX_TITLE_LENGTH),
  subtitle: z.string().max(MAX_TITLE_LENGTH),
  chapter: z.string().max(MAX_SHORT_LABEL_LENGTH),
  polarity: z.enum(['perk', 'drawback', 'mixed']).optional(),
  isCustom: z.literal(true).optional(),
  options: z.array(z.unknown()).max(2_000),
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
  id: z.string().max(MAX_ID_LENGTH),
  title: z.string().max(MAX_TITLE_LENGTH),
  section: z.string().max(64),
  categoryLabel: z.string().max(MAX_SHORT_LABEL_LENGTH),
  description: z.string().max(MAX_DESCRIPTION_LENGTH),
  cpDelta: z.number().finite(),
  originalTitle: z.string().max(MAX_TITLE_LENGTH).optional(),
  universe: z.string().max(MAX_SHORT_LABEL_LENGTH).optional(),
  category: z.string().max(MAX_SHORT_LABEL_LENGTH).optional(),
  requires: stringArray.optional(),
  grantsTags: stringArray.optional(),
  customInputLabel: z.string().max(MAX_SHORT_LABEL_LENGTH).optional(),
  customInputPlaceholder: z.string().max(MAX_TITLE_LENGTH).optional(),
  drawbackMultiplier: z.number().finite().min(0).max(MAX_MULTIPLIER_VALUE).optional(),
  scenarioMultiplier: z.number().finite().min(0).max(MAX_MULTIPLIER_VALUE).optional(),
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
    cpDelta: clampCp(raw.cpDelta),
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
    entry.drawbackMultiplier = clampMultiplier(raw.drawbackMultiplier);
  }
  if (raw.scenarioMultiplier !== undefined && Number.isFinite(raw.scenarioMultiplier) && raw.scenarioMultiplier >= 0) {
    entry.scenarioMultiplier = clampMultiplier(raw.scenarioMultiplier);
  }
  if (raw.maxRank !== undefined) entry.maxRank = clampRank(raw.maxRank);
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

/** Rank values must be finite numbers in [1, MAX_RANK_VALUE]; unsafe keys and invalid values are dropped. */
export function shapeRankMap(val: unknown): Record<string, number> {
  if (!isRecord(val)) return {};
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(val)) {
    if (!isSafeRecordKey(key)) continue;
    if (typeof value === 'number' && Number.isFinite(value)) {
      out[key] = clampRank(value);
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
    if (typeof value === 'string') {
      out[key] = value.length > MAX_DESCRIPTION_LENGTH ? value.slice(0, MAX_DESCRIPTION_LENGTH) : value;
    }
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
      ? Math.max(0, Math.min(MAX_CP_ABS, Math.round(rawBudget)))
      : fallback.startingBudget ?? 50;

  return {
    characterName:
      typeof rec.characterName === 'string'
        ? rec.characterName.slice(0, MAX_TITLE_LENGTH)
        : fallback.characterName ?? 'Aurelia Vance',
    startingBudget,
    selectedDifficultyId:
      typeof rec.selectedDifficultyId === 'string' && isSafeRecordKey(rec.selectedDifficultyId)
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
