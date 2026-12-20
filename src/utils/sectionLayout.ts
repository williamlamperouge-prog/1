/**
 * Helpers for inline-editable section, chapter, group, power domain,
 * Objects of Power sub-section, setting category, and franchise headers, plus
 * persisted custom-inserted sections created via "Insert section here".
 *
 * Inline header edits store inside BuildState.entryOverrides using stable
 * `meta-*` keys so they automatically participate in undo/redo, Edits Backup,
 * localStorage persistence, and dev-server PERSISTED_EDITS write-back.
 */
import type { EntryOverride } from '../types/cyoa';
import { readJson, StorageKeys, writeJson } from './storage';

export const sectionOverrideKey = (sectionId: string) => `meta-section:${sectionId}`;
export const chapterOverrideKey = (chapterName: string) => `meta-chapter:${chapterName}`;
export const groupOverrideKey = (groupId: string) => `meta-group:${groupId}`;
export const powerCategoryOverrideKey = (categoryId: string) => `meta-power-cat:${categoryId}`;
export const oopSectionOverrideKey = (oopId: string) => `meta-oop-sec:${oopId}`;
export const settingCategoryOverrideKey = (categoryId: string) => `meta-setting-cat:${categoryId}`;
export const franchiseOverrideKey = (franchiseId: string) => `meta-franchise:${franchiseId}`;
export const compendiumModuleOverrideKey = (modId: string) => `meta-comp-mod:${modId}`;

export const SECTION_ORDER_KEYS = {
  hub: 'sections:hub',
  compendium: 'sections:compendium',
  powers: 'sections:powers',
  oop: 'sections:oop',
  setting: 'sections:setting',
  franchises: 'sections:franchises',
} as const;

export interface ResolvedSectionHeader {
  eyebrow: string;
  title: string;
  subtitle: string;
}

/**
 * Resolves a section/chapter/category header against `entryOverrides`.
 * Mapping:
 *   - `title` -> heading / label
 *   - `description` -> subtitle / description
 *   - `universe` -> eyebrow / genre / chapter label
 */
export function resolveSectionHeader(
  overrides: Record<string, EntryOverride> | undefined,
  key: string,
  defaults: ResolvedSectionHeader
): ResolvedSectionHeader {
  const ov = overrides?.[key];
  if (!ov) return defaults;
  return {
    eyebrow: ov.universe !== undefined ? ov.universe : defaults.eyebrow,
    title: ov.title !== undefined ? ov.title : defaults.title,
    subtitle: ov.description !== undefined ? ov.description : defaults.subtitle,
  };
}

export type CustomSectionScope = 'powers' | 'oop' | 'setting';

export interface CustomSectionRecord {
  id: string;
  title: string;
  description: string;
  isCustom: true;
}

type CustomSectionsMap = Partial<Record<CustomSectionScope, CustomSectionRecord[]>>;

function loadAllCustomSections(): CustomSectionsMap {
  const parsed = readJson(StorageKeys.CUSTOM_SECTIONS);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const out: CustomSectionsMap = {};
  for (const scope of ['powers', 'oop', 'setting'] as const) {
    const raw = (parsed as Record<string, unknown>)[scope];
    if (!Array.isArray(raw)) continue;
    out[scope] = raw
      .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .filter((item) => typeof item.id === 'string' && typeof item.title === 'string')
      .map((item) => ({
        id: item.id as string,
        title: item.title as string,
        description: typeof item.description === 'string' ? item.description : '',
        isCustom: true as const,
      }));
  }
  return out;
}

function saveAllCustomSections(map: CustomSectionsMap): void {
  writeJson(StorageKeys.CUSTOM_SECTIONS, map);
}

export function loadCustomSections(scope: CustomSectionScope): CustomSectionRecord[] {
  return loadAllCustomSections()[scope] ?? [];
}

export function addCustomSection(
  scope: CustomSectionScope,
  section: CustomSectionRecord
): CustomSectionRecord[] {
  const all = loadAllCustomSections();
  const next = [...(all[scope] ?? []), section];
  all[scope] = next;
  saveAllCustomSections(all);
  return next;
}

export function removeCustomSection(
  scope: CustomSectionScope,
  sectionId: string
): CustomSectionRecord[] {
  const all = loadAllCustomSections();
  const next = (all[scope] ?? []).filter((item) => item.id !== sectionId);
  all[scope] = next;
  saveAllCustomSections(all);
  return next;
}

export function makeCustomSectionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
