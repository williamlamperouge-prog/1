import type { BuildState, EntryOverride } from '../../types/cyoa';
import { shapeDeletedIds, type BuildBackupPayload } from '../persistedEditsSchema';
import { applyStateTombstones, tombstoneSet } from '../tombstones';
import { stripMetaOverridePrefix } from '../editsBlock';
import {
  extractBuildPayload,
  isMetaOverrideKey,
  type BackupImportMode,
  type BackupScopeSelection,
} from './envelope';
import type { ParsedBackupResult } from './parse';

export interface AppliedBackupResult {
  nextState: BuildState;
  summaryText: string;
}

export function applyBackupImport(
  local: BuildState,
  parsed: ParsedBackupResult,
  mode: BackupImportMode,
  scopes: BackupScopeSelection
): AppliedBackupResult {
  const incomingEdits = parsed.edits;
  const incomingBuild = parsed.build;

  const localOverrides = { ...(local.entryOverrides ?? {}) };
  const nextOverrides: Record<string, EntryOverride> = { ...localOverrides };

  const applyOverrideScope = (predicate: (key: string) => boolean) => {
    if (!incomingEdits) return;
    const filteredIncoming: Record<string, EntryOverride> = {};
    for (const [key, val] of Object.entries(incomingEdits.entryOverrides ?? {})) {
      if (predicate(key)) filteredIncoming[key] = val;
    }
    if (mode === 'replace') {
      for (const key of Object.keys(nextOverrides)) {
        if (predicate(key)) delete nextOverrides[key];
      }
      for (const [key, val] of Object.entries(filteredIncoming)) {
        nextOverrides[key] = val;
      }
    } else if (mode === 'merge-prefer-incoming') {
      for (const [key, val] of Object.entries(filteredIncoming)) {
        const prev = nextOverrides[key];
        nextOverrides[key] =
          prev?.createdAt && !val.createdAt ? { ...val, createdAt: prev.createdAt } : val;
      }
    } else {
      for (const [key, val] of Object.entries(filteredIncoming)) {
        if (!(key in nextOverrides)) {
          nextOverrides[key] = val;
        }
      }
    }
  };

  if (scopes.entryOverrides && incomingEdits) {
    applyOverrideScope((k) => !isMetaOverrideKey(k));
  }
  if (scopes.metaOverrides && incomingEdits) {
    applyOverrideScope((k) => isMetaOverrideKey(k));
  }

  let nextGroups = [...local.customGroups];
  if (scopes.customGroups && incomingEdits) {
    if (mode === 'replace') {
      nextGroups = [...incomingEdits.customGroups];
    } else {
      const byId = new Map(nextGroups.map((g) => [g.id, g]));
      for (const incomingGroup of incomingEdits.customGroups) {
        const existing = byId.get(incomingGroup.id);
        if (!existing) {
          byId.set(incomingGroup.id, incomingGroup);
          continue;
        }
        if (mode === 'merge-prefer-incoming') {
          byId.set(incomingGroup.id, incomingGroup);
        } else {
          const localOptionIds = new Set(existing.options.map((o) => o.id));
          byId.set(incomingGroup.id, {
            ...existing,
            options: [
              ...existing.options,
              ...incomingGroup.options.filter((o) => !localOptionIds.has(o.id)),
            ],
          });
        }
      }
      nextGroups = Array.from(byId.values());
    }
  }

  let nextEntries = [...local.customSectionEntries];
  if (scopes.customSectionEntries && incomingEdits) {
    if (mode === 'replace') {
      nextEntries = [...incomingEdits.customSectionEntries];
    } else {
      const byId = new Map(nextEntries.map((e) => [e.id, e]));
      for (const incomingEntry of incomingEdits.customSectionEntries) {
        if (!byId.has(incomingEntry.id) || mode === 'merge-prefer-incoming') {
          byId.set(incomingEntry.id, incomingEntry);
        }
      }
      nextEntries = Array.from(byId.values());
    }
  }

  let nextDeletedIds = shapeDeletedIds(local.deletedIds);
  if (scopes.deletedIds && incomingEdits) {
    if (mode === 'replace') {
      nextDeletedIds = shapeDeletedIds(incomingEdits.deletedIds);
    } else {
      nextDeletedIds = shapeDeletedIds([...nextDeletedIds, ...(incomingEdits.deletedIds ?? [])]);
    }
  }

  let buildFields: BuildBackupPayload = extractBuildPayload(local);
  if (scopes.build && incomingBuild) {
    if (mode === 'replace') {
      buildFields = {
        ...incomingBuild,
        customInputs: { ...incomingBuild.customInputs },
        optionRanks: { ...incomingBuild.optionRanks },
      };
    } else {
      const preferIncoming = mode === 'merge-prefer-incoming';
      const base = preferIncoming ? incomingBuild : buildFields;
      const other = preferIncoming ? buildFields : incomingBuild;
      const union = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));
      const primaryOrigin = base.selectedOriginId ?? other.selectedOriginId;
      buildFields = {
        ...base,
        selectedOriginId: primaryOrigin,
        selectedExtraOriginIds: union(
          buildFields.selectedExtraOriginIds,
          incomingBuild.selectedExtraOriginIds
        ).filter((id) => id !== primaryOrigin),
        selectedPowersOriginId: base.selectedPowersOriginId ?? other.selectedPowersOriginId,
        selectedScenarioId: base.selectedScenarioId ?? other.selectedScenarioId,
        selectedDifficultyId: base.selectedDifficultyId ?? other.selectedDifficultyId,
        selectedMetaIds: union(buildFields.selectedMetaIds, incomingBuild.selectedMetaIds),
        selectedCharacterIds: union(
          buildFields.selectedCharacterIds,
          incomingBuild.selectedCharacterIds
        ),
        selectedPowerIds: union(buildFields.selectedPowerIds, incomingBuild.selectedPowerIds),
        selectedSkillIds: union(buildFields.selectedSkillIds, incomingBuild.selectedSkillIds),
        selectedItemIds: union(buildFields.selectedItemIds, incomingBuild.selectedItemIds),
        selectedCompanionIds: union(
          buildFields.selectedCompanionIds,
          incomingBuild.selectedCompanionIds
        ),
        selectedMissionIds: union(buildFields.selectedMissionIds, incomingBuild.selectedMissionIds),
        selectedSettingModifierIds: union(
          buildFields.selectedSettingModifierIds,
          incomingBuild.selectedSettingModifierIds
        ),
        selectedOptionIds: union(buildFields.selectedOptionIds, incomingBuild.selectedOptionIds),
        optionRanks: { ...other.optionRanks, ...base.optionRanks },
        customInputs: { ...other.customInputs, ...base.customInputs },
      };
    }
  }

  const rawNextState: BuildState = {
    ...buildFields,
    entryOverrides: nextOverrides,
    customGroups: nextGroups,
    customSectionEntries: nextEntries,
    deletedIds: nextDeletedIds,
  };
  const includesEditsOrBuild =
    scopes.entryOverrides ||
    scopes.metaOverrides ||
    scopes.customGroups ||
    scopes.customSectionEntries ||
    scopes.deletedIds ||
    scopes.build;
  const nextState = includesEditsOrBuild
    ? (() => {
        const tombstoned = applyStateTombstones(rawNextState);
        const dead = tombstoneSet(tombstoned.deletedIds);
        if (dead.size === 0) return tombstoned;
        const keep = (ids: string[]) => ids.filter((id) => !dead.has(id));
        const nextOv: Record<string, EntryOverride> = {};
        for (const [key, val] of Object.entries(tombstoned.entryOverrides ?? {})) {
          const rawId = stripMetaOverridePrefix(key);
          if (!dead.has(key) && !dead.has(rawId)) nextOv[key] = val;
        }
        const nextRanks: Record<string, number> = {};
        for (const [key, val] of Object.entries(tombstoned.optionRanks)) {
          if (!dead.has(key)) nextRanks[key] = val;
        }
        const nextInputs: Record<string, string> = {};
        for (const [key, val] of Object.entries(tombstoned.customInputs)) {
          if (!dead.has(key)) nextInputs[key] = val;
        }
        return {
          ...tombstoned,
          selectedDifficultyId:
            tombstoned.selectedDifficultyId && dead.has(tombstoned.selectedDifficultyId)
              ? null
              : tombstoned.selectedDifficultyId,
          selectedOriginId:
            tombstoned.selectedOriginId && dead.has(tombstoned.selectedOriginId)
              ? null
              : tombstoned.selectedOriginId,
          selectedExtraOriginIds: keep(tombstoned.selectedExtraOriginIds ?? []),
          selectedPowersOriginId:
            tombstoned.selectedPowersOriginId && dead.has(tombstoned.selectedPowersOriginId)
              ? null
              : tombstoned.selectedPowersOriginId,
          selectedScenarioId:
            tombstoned.selectedScenarioId && dead.has(tombstoned.selectedScenarioId)
              ? null
              : tombstoned.selectedScenarioId,
          selectedMetaIds: keep(tombstoned.selectedMetaIds),
          selectedCharacterIds: keep(tombstoned.selectedCharacterIds),
          selectedPowerIds: keep(tombstoned.selectedPowerIds),
          selectedSkillIds: keep(tombstoned.selectedSkillIds),
          selectedItemIds: keep(tombstoned.selectedItemIds),
          selectedCompanionIds: keep(tombstoned.selectedCompanionIds),
          selectedMissionIds: keep(tombstoned.selectedMissionIds),
          selectedSettingModifierIds: keep(tombstoned.selectedSettingModifierIds),
          selectedOptionIds: keep(tombstoned.selectedOptionIds),
          optionRanks: nextRanks,
          customInputs: nextInputs,
          entryOverrides: nextOv,
        };
      })()
    : rawNextState;

  const parts: string[] = [];
  if (incomingEdits && scopes.entryOverrides) parts.push('overrides');
  if (incomingEdits && scopes.metaOverrides) parts.push('headers');
  if (incomingEdits && scopes.customGroups) parts.push('chapters');
  if (incomingEdits && scopes.customSectionEntries) parts.push('entries');
  if (incomingEdits && scopes.deletedIds) parts.push('tombstones');
  if (incomingBuild && scopes.build) parts.push('build');
  const modeLabel =
    mode === 'replace'
      ? 'Replaced'
      : mode === 'merge-prefer-incoming'
      ? 'Merged (incoming priority)'
      : 'Merged (kept local on conflict)';

  return {
    nextState,
    summaryText: `${modeLabel}: ${parts.length > 0 ? parts.join(', ') : 'no scopes selected'}. Safety snapshot saved.`,
  };
}
