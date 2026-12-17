/**
 * Single source of truth for validating and canonicalizing persisted-edit
 * payloads, shared by BOTH the app (localStorage loads, sidecar merges, backup
 * imports) and the node-side write-back sanitizers
 * (scripts/persisted-edits-schema.ts). The rules therefore cannot drift.
 *
 * Validation uses zod. Unknown keys are stripped - this is how legacy fields
 * such as the redundant "id" inside entry overrides are dropped - and numbers
 * are canonicalized to rounded integers.
 */
import { z } from 'zod';
import { CYOA_CHAPTER_VALUES, CYOA_TAG_VALUES, ENTRY_SECTIONS } from '../data/constants';
import type { CyoaGroup, CyoaOption, CyoaTag, EntryOverride, SectionEntryOption } from '../types/cyoa';

export function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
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
  if (raw.createdAt !== undefined) out.createdAt = raw.createdAt;
  if (raw.updatedAt !== undefined) out.updatedAt = raw.updatedAt;
  return out;
}

export function shapeOverrideMap(val: unknown): Record<string, EntryOverride> {
  if (!isRecord(val)) return {};
  const map: Record<string, EntryOverride> = {};
  for (const [key, value] of Object.entries(val)) {
    map[key] = shapeEntryOverride(value);
  }
  return map;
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
  if (!(CYOA_CHAPTER_VALUES as readonly string[]).includes(raw.chapter)) return null;
  const group: CyoaGroup = {
    id: raw.id,
    number: raw.number,
    title: raw.title,
    subtitle: raw.subtitle,
    chapter: raw.chapter as CyoaGroup['chapter'],
    options: raw.options
      .map((option) => shapeCyoaOption(option))
      .filter((option): option is CyoaOption => option !== null),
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
  isCustom: z.literal(true).optional(),
});

export function shapeSectionEntry(val: unknown): SectionEntryOption | null {
  const parsed = sectionEntrySchema.safeParse(val);
  if (!parsed.success) return null;
  const raw = parsed.data;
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
  if (raw.isCustom) entry.isCustom = true;
  return entry;
}

export function shapeGroupList(val: unknown): CyoaGroup[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((group) => shapeCyoaGroup(group))
    .filter((group): group is CyoaGroup => group !== null);
}

export function shapeSectionEntryList(val: unknown): SectionEntryOption[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((entry) => shapeSectionEntry(entry))
    .filter((entry): entry is SectionEntryOption => entry !== null);
}

/** Deduplicated tombstone list: non-empty unique string ids. */
export function shapeDeletedIds(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of val) {
    if (typeof item !== 'string' || !item.trim()) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}
