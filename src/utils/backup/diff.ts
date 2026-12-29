import type { BuildState, EditsSlice, EntryOverride } from '../../types/cyoa';
import type { BuildBackupPayload } from '../persistedEditsSchema';
import { CYOA_GROUPS } from '../../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../../data/franchiseOrigins';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../../data/sectionsCatalog';
import { canonicalStringify } from '../serialization';
import { countBuildSelections, extractBuildPayload, isMetaOverrideKey } from './envelope';
import type { ParsedBackupResult } from './parse';

export interface FieldDiffItem {
  id: string;
  label: string;
  status: 'added' | 'modified' | 'conflict';
  local?: unknown;
  incoming?: unknown;
}

export interface BucketDiff {
  added: number;
  modified: number;
  unchanged: number;
  conflicts: number;
  items: FieldDiffItem[];
}

export interface BackupDiffReport {
  entryOverrides: BucketDiff;
  metaOverrides: BucketDiff;
  customGroups: BucketDiff;
  customSectionEntries: BucketDiff;
  deletedIds: {
    added: string[];
    unchanged: number;
  };
  build: {
    changed: boolean;
    changedFields: string[];
    localSummary: { characterName: string; budget: number; selections: number; inputs: number };
    incomingSummary: { characterName: string; budget: number; selections: number; inputs: number } | null;
  };
  tombstoneWarnings: string[];
  orphanWarnings: string[];
}

function knownCatalogIdSet(local: BuildState, incomingEdits?: EditsSlice): Set<string> {
  const ids = new Set<string>();
  for (const g of CYOA_GROUPS) {
    ids.add(g.id);
    for (const opt of g.options) ids.add(opt.id);
  }
  for (const f of FRANCHISE_ORIGINS) {
    for (const o of f.origins) ids.add(o.id);
  }
  for (const p of POWER_OPTIONS) ids.add(p.id);
  for (const s of SCENARIO_OPTIONS) ids.add(s.id);
  for (const m of SETTING_MODIFIER_OPTIONS) ids.add(m.id);
  for (const d of DIFFICULTY_OPTIONS) ids.add(d.id);
  for (const e of SECTION_ENTRIES) ids.add(e.id);
  for (const g of local.customGroups) {
    ids.add(g.id);
    for (const opt of g.options) ids.add(opt.id);
  }
  for (const e of local.customSectionEntries) ids.add(e.id);
  for (const g of incomingEdits?.customGroups ?? []) {
    ids.add(g.id);
    for (const opt of g.options) ids.add(opt.id);
  }
  for (const e of incomingEdits?.customSectionEntries ?? []) ids.add(e.id);
  return ids;
}

function diffOverridesBucket(
  localMap: Record<string, EntryOverride>,
  incomingMap: Record<string, EntryOverride>,
  predicate: (key: string) => boolean
): BucketDiff {
  let added = 0;
  const modified = 0;
  let unchanged = 0;
  let conflicts = 0;
  const items: FieldDiffItem[] = [];

  for (const [id, incoming] of Object.entries(incomingMap)) {
    if (!predicate(id)) continue;
    const local = localMap[id];
    if (!local) {
      added += 1;
      items.push({ id, label: incoming.title ?? id, status: 'added', incoming });
      continue;
    }
    if (canonicalStringify(local) === canonicalStringify(incoming)) {
      unchanged += 1;
      continue;
    }
    conflicts += 1;
    items.push({
      id,
      label: incoming.title ?? local.title ?? id,
      status: 'conflict',
      local,
      incoming,
    });
  }

  return { added, modified, unchanged, conflicts, items };
}

function diffEntityList<T extends { id: string; title: string }>(
  localList: T[],
  incomingList: T[]
): BucketDiff {
  const localById = new Map(localList.map((item) => [item.id, item]));
  let added = 0;
  const modified = 0;
  let unchanged = 0;
  let conflicts = 0;
  const items: FieldDiffItem[] = [];

  for (const incoming of incomingList) {
    const local = localById.get(incoming.id);
    if (!local) {
      added += 1;
      items.push({ id: incoming.id, label: incoming.title, status: 'added', incoming });
      continue;
    }
    if (canonicalStringify(local) === canonicalStringify(incoming)) {
      unchanged += 1;
      continue;
    }
    conflicts += 1;
    items.push({
      id: incoming.id,
      label: incoming.title,
      status: 'conflict',
      local,
      incoming,
    });
  }

  return { added, modified, unchanged, conflicts, items };
}

export function computeBackupDiff(
  local: BuildState,
  parsed: ParsedBackupResult
): BackupDiffReport {
  const localOverrides = local.entryOverrides ?? {};
  const incomingOverrides = parsed.edits?.entryOverrides ?? {};

  const entryOverrides = diffOverridesBucket(
    localOverrides,
    incomingOverrides,
    (key) => !isMetaOverrideKey(key)
  );
  const metaOverrides = diffOverridesBucket(
    localOverrides,
    incomingOverrides,
    (key) => isMetaOverrideKey(key)
  );
  const customGroups = diffEntityList(
    local.customGroups,
    parsed.edits?.customGroups ?? []
  );
  const customSectionEntries = diffEntityList(
    local.customSectionEntries,
    parsed.edits?.customSectionEntries ?? []
  );

  const localDead = new Set(local.deletedIds ?? []);
  const incomingDead = parsed.edits?.deletedIds ?? [];
  const addedDead = incomingDead.filter((id) => !localDead.has(id));
  const unchangedDead = incomingDead.length - addedDead.length;

  const tombstoneWarnings: string[] = [];
  for (const deadId of incomingDead) {
    if (deadId in localOverrides) {
      tombstoneWarnings.push(`Incoming tombstone "${deadId}" deletes an entry with local edits.`);
    }
  }
  for (const g of parsed.edits?.customGroups ?? []) {
    if (localDead.has(g.id)) {
      tombstoneWarnings.push(
        `Incoming chapter "${g.title}" (${g.id}) is currently tombstoned locally.`
      );
    }
  }
  for (const e of parsed.edits?.customSectionEntries ?? []) {
    if (localDead.has(e.id)) {
      tombstoneWarnings.push(
        `Incoming entry "${e.title}" (${e.id}) is currently tombstoned locally.`
      );
    }
  }

  const localBuild = extractBuildPayload(local);
  const incomingBuild = parsed.build ?? null;
  const changedFields: string[] = [];
  if (incomingBuild) {
    const keys = Object.keys(localBuild) as (keyof BuildBackupPayload)[];
    for (const key of keys) {
      if (canonicalStringify(localBuild[key]) !== canonicalStringify(incomingBuild[key])) {
        changedFields.push(key);
      }
    }
  }

  const orphanWarnings: string[] = [];
  const knownIds = knownCatalogIdSet(local, parsed.edits);
  const effectiveDead = new Set([
    ...(local.deletedIds ?? []),
    ...(parsed.edits?.deletedIds ?? []),
  ]);
  if (incomingBuild) {
    const allSelected = [
      ...incomingBuild.selectedOptionIds,
      ...incomingBuild.selectedPowerIds,
      ...incomingBuild.selectedSkillIds,
      ...incomingBuild.selectedItemIds,
      ...incomingBuild.selectedCompanionIds,
      ...incomingBuild.selectedMissionIds,
      ...incomingBuild.selectedSettingModifierIds,
      ...incomingBuild.selectedCharacterIds,
      ...incomingBuild.selectedMetaIds,
      ...(incomingBuild.selectedOriginId ? [incomingBuild.selectedOriginId] : []),
      ...incomingBuild.selectedExtraOriginIds,
      ...(incomingBuild.selectedPowersOriginId ? [incomingBuild.selectedPowersOriginId] : []),
      ...(incomingBuild.selectedScenarioId ? [incomingBuild.selectedScenarioId] : []),
      ...(incomingBuild.selectedDifficultyId ? [incomingBuild.selectedDifficultyId] : []),
    ];
    const allRefIds = [
      ...allSelected,
      ...Object.keys(incomingBuild.optionRanks ?? {}),
      ...Object.keys(incomingBuild.customInputs ?? {}),
    ];
    const missing = Array.from(new Set(allRefIds.filter((id) => !knownIds.has(id))));
    if (missing.length > 0) {
      orphanWarnings.push(
        `${missing.length} selected/referenced ID(s) not found in current catalog (will be pruned on apply): ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? '...' : ''}`
      );
    }
    const tombstoned = Array.from(new Set(allSelected.filter((id) => effectiveDead.has(id))));
    if (tombstoned.length > 0) {
      orphanWarnings.push(
        `${tombstoned.length} selected ID(s) are tombstoned and will be ignored: ${tombstoned.slice(0, 6).join(', ')}${tombstoned.length > 6 ? '...' : ''}`
      );
    }
  }

  return {
    entryOverrides,
    metaOverrides,
    customGroups,
    customSectionEntries,
    deletedIds: { added: addedDead, unchanged: unchangedDead },
    build: {
      changed: changedFields.length > 0,
      changedFields,
      localSummary: {
        characterName: localBuild.characterName,
        budget: localBuild.startingBudget,
        selections: countBuildSelections(localBuild),
        inputs: Object.keys(localBuild.customInputs).length,
      },
      incomingSummary: incomingBuild
        ? {
            characterName: incomingBuild.characterName,
            budget: incomingBuild.startingBudget,
            selections: countBuildSelections(incomingBuild),
            inputs: Object.keys(incomingBuild.customInputs).length,
          }
        : null,
    },
    tombstoneWarnings: tombstoneWarnings.slice(0, 12),
    orphanWarnings,
  };
}
