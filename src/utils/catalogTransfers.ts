import { useEffect, useState } from 'react';
import {
  deleteCardContainerKeys,
  loadCardContainers,
  setCardContainers,
  subscribeCardContainers,
} from './cardOrder';

/**
 * Shared drag-and-drop scope and persisted placement namespace unifying
 * Compendium chapters, Powers domains, and Objects of Power sub-sections.
 */
export const CATALOG_DRAG_SCOPE = 'catalog';
export const CATALOG_CONTAINER_SCOPE = 'catalog';

export type CatalogSurface = 'compendium' | 'powers' | 'oop';

export interface ParsedCatalogToken {
  surface: CatalogSurface;
  containerId: string;
}

export function formatCompendiumToken(groupId: string): string {
  return `compendium:${groupId}`;
}

export function formatPowerToken(categoryId: string): string {
  return `powers:${categoryId}`;
}

export function formatOopToken(sectionId: string): string {
  return `oop:${sectionId}`;
}

export function parseCatalogToken(token: string | undefined): ParsedCatalogToken | null {
  if (!token) return null;
  if (token.startsWith('compendium:')) {
    const containerId = token.slice('compendium:'.length);
    return containerId ? { surface: 'compendium', containerId } : null;
  }
  if (token.startsWith('powers:')) {
    const containerId = token.slice('powers:'.length);
    return containerId ? { surface: 'powers', containerId } : null;
  }
  if (token.startsWith('oop:')) {
    const containerId = token.slice('oop:'.length);
    return containerId ? { surface: 'oop', containerId } : null;
  }
  return null;
}

/**
 * Loads the unified catalog container map (`entryId -> "compendium:id" | "powers:id" | "oop:id"`),
 * transparently merging any legacy per-view container entries so existing user
 * moves continue to work seamlessly.
 */
export function loadCatalogContainers(): Record<string, string> {
  const merged: Record<string, string> = {};

  const legacyComp = loadCardContainers('compendium');
  for (const [id, val] of Object.entries(legacyComp)) {
    merged[id] = val.includes(':') ? val : formatCompendiumToken(val);
  }
  const legacyPowers = loadCardContainers('powers');
  for (const [id, val] of Object.entries(legacyPowers)) {
    merged[id] = val.includes(':') ? val : formatPowerToken(val);
  }
  const legacyOop = loadCardContainers('oop');
  for (const [id, val] of Object.entries(legacyOop)) {
    merged[id] = val.includes(':') ? val : formatOopToken(val);
  }

  const unified = loadCardContainers(CATALOG_CONTAINER_SCOPE);
  for (const [id, val] of Object.entries(unified)) {
    if (parseCatalogToken(val)) {
      merged[id] = val;
    }
  }
  return merged;
}

/**
 * React hook subscribed to live cross-catalog card placements so dragging a
 * card between Compendium and Powers updates both views immediately.
 */
export function useCatalogContainers(): Record<string, string> {
  const [map, setMap] = useState<Record<string, string>>(() => loadCatalogContainers());

  useEffect(() => {
    setMap(loadCatalogContainers());
    return subscribeCardContainers((scope) => {
      if (
        scope === CATALOG_CONTAINER_SCOPE ||
        scope === 'compendium' ||
        scope === 'powers' ||
        scope === 'oop'
      ) {
        setMap(loadCatalogContainers());
      }
    });
  }, []);

  return map;
}

/**
 * Moves built-in catalog cards to `targetToken`. Clears the override when a
 * card is dropped back into its original home token.
 */
export function setCatalogCardTargets(
  cardIds: string[],
  targetToken: string,
  homeTokens: ReadonlyMap<string, string>
): Record<string, string> {
  if (cardIds.length === 0 || !parseCatalogToken(targetToken)) {
    return loadCatalogContainers();
  }
  // Remove any stale legacy entries for these IDs so unified map stays authoritative.
  deleteCardContainerKeys('compendium', cardIds);
  deleteCardContainerKeys('powers', cardIds);
  deleteCardContainerKeys('oop', cardIds);

  setCardContainers(CATALOG_CONTAINER_SCOPE, cardIds, targetToken, homeTokens);
  return loadCatalogContainers();
}

/**
 * Clears moved built-in placements belonging to either the Compendium side or
 * the Powers/OOP side (including cross-catalog moves touching that side).
 */
export function clearCatalogMovesForSide(
  side: 'compendium' | 'powers',
  homeTokens: ReadonlyMap<string, string>
): Record<string, string> {
  const current = loadCatalogContainers();
  const keysToDelete: string[] = [];

  for (const [id, targetToken] of Object.entries(current)) {
    const target = parseCatalogToken(targetToken);
    const home = parseCatalogToken(homeTokens.get(id));
    if (side === 'compendium') {
      if (target?.surface === 'compendium' || home?.surface === 'compendium') {
        keysToDelete.push(id);
      }
    } else if (
      target?.surface === 'powers' ||
      target?.surface === 'oop' ||
      home?.surface === 'powers' ||
      home?.surface === 'oop'
    ) {
      keysToDelete.push(id);
    }
  }

  if (side === 'compendium') {
    deleteCardContainerKeys('compendium', keysToDelete);
  } else {
    deleteCardContainerKeys('powers', keysToDelete);
    deleteCardContainerKeys('oop', keysToDelete);
  }
  deleteCardContainerKeys(CATALOG_CONTAINER_SCOPE, keysToDelete);
  return loadCatalogContainers();
}

/** Counts moved built-in cards whose home or current placement is on `side`. */
export function countCatalogMovesForSide(
  containers: Record<string, string>,
  side: 'compendium' | 'powers',
  homeTokens: ReadonlyMap<string, string>
): number {
  let count = 0;
  for (const [id, targetToken] of Object.entries(containers)) {
    const homeToken = homeTokens.get(id);
    if (!homeToken || homeToken === targetToken) continue;
    const target = parseCatalogToken(targetToken);
    const home = parseCatalogToken(homeToken);
    if (side === 'compendium') {
      if (target?.surface === 'compendium' || home?.surface === 'compendium') count += 1;
    } else if (
      target?.surface === 'powers' ||
      target?.surface === 'oop' ||
      home?.surface === 'powers' ||
      home?.surface === 'oop'
    ) {
      count += 1;
    }
  }
  return count;
}
