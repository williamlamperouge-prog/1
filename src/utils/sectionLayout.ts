/**
 * Helpers for inline-editable section, chapter, group, power domain,
 * Objects of Power sub-section, setting category, and franchise headers, plus
 * persisted custom-inserted sections created via "Insert section here".
 *
 * Inline header edits store inside BuildState.entryOverrides using stable
 * `meta-*` keys so they automatically participate in undo/redo, Edits Backup,
 * localStorage persistence, and dev-server PERSISTED_EDITS write-back.
 */
import type { EntryOverride, SectionEntryOption } from '../types/cyoa';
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
  scenarios: 'sections:scenarios',
  difficulties: 'sections:difficulties',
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

export type CustomSectionScope =
  | 'powers'
  | 'oop'
  | 'setting'
  | 'franchises'
  | 'compendium'
  | 'scenario'
  | 'difficulty';

export interface CustomSectionRecord {
  id: string;
  title: string;
  description: string;
  isCustom: true;
}

export interface CustomSectionScopeConfig {
  overrideKeyPrefix: string;
  idPrefixes: readonly string[];
  entrySection: 'powers' | 'setting' | 'origin' | 'scenario' | 'difficulty' | 'meta';
  fallbackLabel: string;
  fallbackDescription: string;
}

export const CUSTOM_SECTION_SCOPE_CONFIG: Record<CustomSectionScope, CustomSectionScopeConfig> = {
  powers: {
    overrideKeyPrefix: 'meta-power-cat:',
    idPrefixes: ['custom-pwr-cat-'],
    entrySection: 'powers',
    fallbackLabel: 'Custom Power Domain',
    fallbackDescription: 'Custom power domain section.',
  },
  oop: {
    overrideKeyPrefix: 'meta-oop-sec:',
    idPrefixes: ['custom-oop-sec-'],
    entrySection: 'powers',
    fallbackLabel: 'Custom Objects Section',
    fallbackDescription: 'Custom Objects of Power section.',
  },
  setting: {
    overrideKeyPrefix: 'meta-setting-cat:',
    idPrefixes: ['custom-set-cat-', 'custom-setting-cat-'],
    entrySection: 'setting',
    fallbackLabel: 'Custom Setting Section',
    fallbackDescription: 'Custom setting modifier section.',
  },
  franchises: {
    overrideKeyPrefix: 'meta-franchise:',
    idPrefixes: ['custom-fran-'],
    entrySection: 'origin',
    fallbackLabel: 'Custom Franchise',
    fallbackDescription: 'Custom franchise origin folio.',
  },
  compendium: {
    overrideKeyPrefix: 'meta-group:',
    idPrefixes: ['custom-hub-', 'custom-grp-'],
    entrySection: 'meta',
    fallbackLabel: 'Custom Chapter',
    fallbackDescription: 'Custom compendium chapter.',
  },
  scenario: {
    overrideKeyPrefix: 'meta-section:scenario:',
    idPrefixes: ['custom-scen-sec-'],
    entrySection: 'scenario',
    fallbackLabel: 'Custom Scenario Group',
    fallbackDescription: 'Custom scenario timing section.',
  },
  difficulty: {
    overrideKeyPrefix: 'meta-section:difficulty:',
    idPrefixes: ['custom-diff-sec-'],
    entrySection: 'difficulty',
    fallbackLabel: 'Custom Difficulty Group',
    fallbackDescription: 'Custom difficulty tier section.',
  },
};

export interface ReconcileCustomSectionsInput {
  scope: CustomSectionScope;
  localSections: readonly CustomSectionRecord[];
  entryOverrides?: Record<string, EntryOverride>;
  customSectionEntries?: readonly SectionEntryOption[];
  deletedIds?: readonly string[];
  builtInIds?: readonly string[];
}

function matchesCustomSectionPrefix(id: string, idPrefixes: readonly string[]): boolean {
  return idPrefixes.some((prefix) => id.startsWith(prefix));
}

export function fallbackCustomSectionTitle(id: string, fallbackLabel: string): string {
  const trimmed = id.trim();
  const suffix = trimmed.split('-').pop() ?? '';
  if (suffix && suffix.length <= 6 && suffix !== trimmed) {
    return `${fallbackLabel} (${suffix})`;
  }
  return fallbackLabel;
}

/**
 * Reconciles custom sections from localStorage records, persisted `meta-*`
 * entry overrides, and orphaned `customSectionEntries` referencing custom IDs.
 * Excludes any tombstoned or built-in IDs so sections never duplicate or
 * resurrect after explicit deletion.
 */
export function reconcileCustomSections({
  scope,
  localSections,
  entryOverrides,
  customSectionEntries,
  deletedIds,
  builtInIds,
}: ReconcileCustomSectionsInput): CustomSectionRecord[] {
  const config = CUSTOM_SECTION_SCOPE_CONFIG[scope];
  const dead = new Set(deletedIds ?? []);
  const builtIn = new Set(builtInIds ?? []);
  const byId = new Map<string, CustomSectionRecord>();

  const register = (id: string, baseTitle?: string, baseDescription?: string) => {
    if (!id || dead.has(id) || builtIn.has(id) || byId.has(id)) return;
    const ov = entryOverrides?.[config.overrideKeyPrefix + id];
    const overrideTitle = ov?.title?.trim();
    const title =
      overrideTitle ||
      baseTitle?.trim() ||
      fallbackCustomSectionTitle(id, config.fallbackLabel);
    const description =
      ov?.description !== undefined
        ? ov.description
        : baseDescription !== undefined
        ? baseDescription
        : config.fallbackDescription;
    byId.set(id, { id, title, description, isCustom: true });
  };

  for (const section of localSections) {
    register(section.id, section.title, section.description);
  }

  if (entryOverrides) {
    for (const [key, ov] of Object.entries(entryOverrides)) {
      if (!key.startsWith(config.overrideKeyPrefix)) continue;
      const id = key.slice(config.overrideKeyPrefix.length);
      if (!matchesCustomSectionPrefix(id, config.idPrefixes)) continue;
      register(id, ov.title, ov.description);
    }
  }

  if (customSectionEntries) {
    for (const entry of customSectionEntries) {
      if (entry.section !== config.entrySection) continue;
      if (dead.has(entry.id)) continue;
      const categoryId = entry.category?.trim();
      if (!categoryId || !matchesCustomSectionPrefix(categoryId, config.idPrefixes)) continue;
      register(categoryId);
    }
  }

  return Array.from(byId.values());
}

type CustomSectionsMap = Partial<Record<CustomSectionScope, CustomSectionRecord[]>>;

function loadAllCustomSections(): CustomSectionsMap {
  const parsed = readJson(StorageKeys.CUSTOM_SECTIONS);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const out: CustomSectionsMap = {};
  for (const scope of [
    'powers',
    'oop',
    'setting',
    'franchises',
    'compendium',
    'scenario',
    'difficulty',
  ] as const) {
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
