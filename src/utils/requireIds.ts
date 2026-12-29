/**
 * Prerequisite tokens are migrating from title strings to stable entry ids.
 * Title-based requires needed the originalTitle workaround to survive renames;
 * id-based requires do not. This module builds a title -> id index over every
 * cataloged entity and rewrites persisted requires lists so newly saved data
 * uses ids while unknown (free-text) tokens are preserved as-is.
 */
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../data/sectionsCatalog';
import { normalizeToken } from './cyoaEngine';
import { rewritePrerequisiteExpression } from './prereqLogic';

export interface RequiresIdIndex {
  /** Normalized token -> canonical entry id (ids themselves and title aliases). */
  tokenToId: Map<string, string>;
  /** Every known entry id, so id-shaped tokens are kept untouched. */
  ids: Set<string>;
}

let cachedRequiresIdIndex: RequiresIdIndex | null = null;

export function buildRequiresIdIndex(): RequiresIdIndex {
  if (cachedRequiresIdIndex) return cachedRequiresIdIndex;
  const tokenToId = new Map<string, string>();
  const ids = new Set<string>();
  const add = (id: string, titles: ReadonlyArray<string | undefined>) => {
    ids.add(id);
    const candidates = [id, ...titles];
    for (const candidate of candidates) {
      if (!candidate) continue;
      const token = normalizeToken(candidate);
      if (token && !tokenToId.has(token)) tokenToId.set(token, id);
    }
  };
  for (const group of CYOA_GROUPS) {
    for (const option of group.options) add(option.id, [option.title, option.originalTitle]);
  }
  for (const power of POWER_OPTIONS) add(power.id, [power.title, power.originalTitle]);
  for (const modifier of SETTING_MODIFIER_OPTIONS) add(modifier.id, [modifier.title, modifier.originalTitle]);
  for (const scenario of SCENARIO_OPTIONS) add(scenario.id, [scenario.title, scenario.originalTitle]);
  for (const entry of SECTION_ENTRIES) add(entry.id, [entry.title, entry.originalTitle]);
  for (const difficulty of DIFFICULTY_OPTIONS) add(difficulty.id, [difficulty.title, difficulty.originalTitle]);
  for (const franchise of FRANCHISE_ORIGINS) {
    for (const origin of franchise.origins) add(origin.id, [origin.title, origin.originalTitle]);
  }
  cachedRequiresIdIndex = { tokenToId, ids };
  return cachedRequiresIdIndex;
}

/**
 * Rewrites a persisted requires list to stable ids. Tokens that are already
 * known ids stay; known titles become their ids; unknown tokens (free text,
 * custom-input names) are preserved unchanged.
 */
export function normalizeRequiresToIds(
  requires: string[] | undefined,
  index: RequiresIdIndex
): string[] | undefined {
  if (!requires) return requires;
  const mapSingle = (token: string): string => {
    const trimmed = token.trim();
    if (!trimmed) return token;
    if (index.ids.has(trimmed)) return trimmed;
    return index.tokenToId.get(normalizeToken(trimmed)) ?? trimmed;
  };
  return requires.map((entry) => rewritePrerequisiteExpression(entry, mapSingle));
}
