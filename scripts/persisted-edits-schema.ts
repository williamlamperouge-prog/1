/**
 * Sanitizers for the Custom Forge persisted-edits write-back (the PERSISTED_EDITS
 * block inside src/data/cyoaGroups.ts). Split out of vite.config.ts so the config
 * stays readable and the shape rules live in one place.
 *
 * Node-only code: imported by vite.config.ts, never by app code.
 */
import fs from 'fs';
import path from 'path';
import { CYOA_CHAPTER_VALUES, CYOA_TAG_VALUES, ENTRY_SECTIONS } from '../src/data/constants.ts';

export const CYOA_GROUPS_SOURCE = path.resolve(import.meta.dirname, '..', 'src/data/cyoaGroups.ts');

const EDITS_BLOCK_START = '/* PERSISTED_EDITS_START';
const EDITS_BLOCK_END = '/* PERSISTED_EDITS_END */';
export const MAX_SAVE_BODY_BYTES = 8 * 1024 * 1024;

// Tag/chapter/section values come from the single source of truth.
const ENTRY_SECTION_VALUES: readonly string[] = ENTRY_SECTIONS;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sanitizeEntryOverrides(value: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(value)) return {};
  const overrides: Record<string, Record<string, unknown>> = {};
  for (const [entryId, rawOverride] of Object.entries(value)) {
    if (!isRecord(rawOverride)) continue;
    const override: Record<string, unknown> = {};
    if (typeof rawOverride.id === 'string') override.id = rawOverride.id;
    if (typeof rawOverride.title === 'string') override.title = rawOverride.title;
    if (typeof rawOverride.universe === 'string') override.universe = rawOverride.universe;
    if (typeof rawOverride.primaryTag === 'string') override.primaryTag = rawOverride.primaryTag;
    if (Array.isArray(rawOverride.requires) && rawOverride.requires.every((r) => typeof r === 'string')) {
      override.requires = rawOverride.requires;
    }
    if (typeof rawOverride.description === 'string') override.description = rawOverride.description;
    if (typeof rawOverride.cpDelta === 'number' && Number.isFinite(rawOverride.cpDelta)) {
      override.cpDelta = Math.round(rawOverride.cpDelta);
    }
    overrides[entryId] = override;
  }
  return overrides;
}

function sanitizeCyoaOption(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.universe !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.cpDelta !== 'number' ||
    !Number.isFinite(value.cpDelta)
  ) {
    return null;
  }
  const option: Record<string, unknown> = {
    id: value.id,
    title: value.title,
    universe: value.universe,
    tags: Array.isArray(value.tags)
      ? value.tags.filter(
          (tag): tag is string => typeof tag === 'string' && (CYOA_TAG_VALUES as readonly string[]).includes(tag)
        )
      : [],
    cpDelta: Math.round(value.cpDelta),
    description: value.description,
  };
  if (typeof value.originalTitle === 'string') option.originalTitle = value.originalTitle;
  if (Array.isArray(value.requires) && value.requires.every((r) => typeof r === 'string')) {
    option.requires = value.requires;
  }
  if (Array.isArray(value.grantsTags) && value.grantsTags.every((r) => typeof r === 'string')) {
    option.grantsTags = value.grantsTags;
  }
  if (typeof value.maxRank === 'number' && Number.isFinite(value.maxRank)) {
    option.maxRank = Math.round(value.maxRank);
  }
  if (Array.isArray(value.rankLabels) && value.rankLabels.every((r) => typeof r === 'string')) {
    option.rankLabels = value.rankLabels;
  }
  if (typeof value.customInputLabel === 'string') option.customInputLabel = value.customInputLabel;
  if (typeof value.customInputPlaceholder === 'string') {
    option.customInputPlaceholder = value.customInputPlaceholder;
  }
  if (value.isCustom === true) option.isCustom = true;
  return option;
}

export function sanitizeCyoaGroup(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.number !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.subtitle !== 'string' ||
    typeof value.chapter !== 'string' ||
    !(CYOA_CHAPTER_VALUES as readonly string[]).includes(value.chapter) ||
    !Array.isArray(value.options)
  ) {
    return null;
  }
  const group: Record<string, unknown> = {
    id: value.id,
    number: value.number,
    title: value.title,
    subtitle: value.subtitle,
    chapter: value.chapter,
    options: value.options.map(sanitizeCyoaOption).filter(Boolean),
  };
  if (value.polarity === 'perk' || value.polarity === 'drawback' || value.polarity === 'mixed') {
    group.polarity = value.polarity;
  }
  if (value.isCustom === true) group.isCustom = true;
  return group;
}

export function sanitizeSectionEntry(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.section !== 'string' ||
    !ENTRY_SECTION_VALUES.includes(value.section) ||
    typeof value.categoryLabel !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.cpDelta !== 'number' ||
    !Number.isFinite(value.cpDelta)
  ) {
    return null;
  }
  const entry: Record<string, unknown> = {
    id: value.id,
    section: value.section,
    title: value.title,
    categoryLabel: value.categoryLabel,
    cpDelta: Math.round(value.cpDelta),
    description: value.description,
  };
  if (typeof value.originalTitle === 'string') entry.originalTitle = value.originalTitle;
  if (typeof value.universe === 'string') entry.universe = value.universe;
  if (typeof value.category === 'string') entry.category = value.category;
  if (Array.isArray(value.requires) && value.requires.every((r) => typeof r === 'string')) {
    entry.requires = value.requires;
  }
  if (Array.isArray(value.grantsTags) && value.grantsTags.every((r) => typeof r === 'string')) {
    entry.grantsTags = value.grantsTags;
  }
  if (typeof value.customInputLabel === 'string') entry.customInputLabel = value.customInputLabel;
  if (typeof value.customInputPlaceholder === 'string') {
    entry.customInputPlaceholder = value.customInputPlaceholder;
  }
  if (value.isCustom === true) entry.isCustom = true;
  return entry;
}

function buildEditsBlock(edits: Record<string, unknown>): string {
  return [
    `${EDITS_BLOCK_START} -- Auto-written by the dev server when in-app edits change. Do not edit manually. */`,
    `export const PERSISTED_EDITS: PersistedEdits = ${JSON.stringify(edits, null, 2)};`,
    EDITS_BLOCK_END,
  ].join('\n');
}

export function writePersistedEdits(edits: Record<string, unknown>): boolean {
  if (!fs.existsSync(CYOA_GROUPS_SOURCE)) return false;
  const source = fs.readFileSync(CYOA_GROUPS_SOURCE, 'utf-8');
  const block = buildEditsBlock(edits);
  const startIdx = source.indexOf(EDITS_BLOCK_START);
  const endIdx = source.indexOf(EDITS_BLOCK_END);
  let next: string;
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    next = source.slice(0, startIdx) + block + source.slice(endIdx + EDITS_BLOCK_END.length);
  } else {
    next = `${source.replace(/\s*$/, '')}\n\n${block}\n`;
  }
  if (next === source) return false;
  fs.writeFileSync(CYOA_GROUPS_SOURCE, next, 'utf-8');
  return true;
}
