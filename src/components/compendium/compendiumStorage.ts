import type { CyoaGroup, CyoaTag } from '../../types/cyoa';
import { readJson, readRaw, StorageKeys, writeJson } from '../../utils/storage';
import type { CompendiumLayout } from '../catalog/CompendiumFilterBar';

export const COMPENDIUM_ALL_TAGS: (CyoaTag | 'All')[] = [
  'All',
  'Mental',
  'Physical',
  'Wardrobe',
  'Enemy',
  'Movement',
  'Social',
  'Behaviour',
  'Species',
  'Power',
  'Device',
  'System',
  'Meta Perk',
];

export const COMPENDIUM_CHAPTERS: (CyoaGroup['chapter'] | 'All')[] = [
  'All',
  'Mind & Psyche',
  'Form & Species',
  'Wardrobe & Restraint',
  'Fate & Systems',
  'Drawbacks Meta',
];

export const COMPENDIUM_MODULES = [
  {
    id: 'all',
    title: 'ALL Compendium',
    subtitle: 'Browse every chapter and trait in the codex.',
  },
  {
    id: 'perks',
    title: 'Perks',
    subtitle: 'Things that help you and cost points.',
  },
  {
    id: 'drawbacks',
    title: 'Drawbacks',
    subtitle: 'Things that harm you but give you points.',
  },
  {
    id: 'drawbacks-meta',
    title: 'Drawbacks Meta',
    subtitle: 'Countdown waivers, timers, and acclimation rules.',
  },
] as const;

export function loadCompendiumLayout(): CompendiumLayout {
  return readRaw(StorageKeys.COMPENDIUM_LAYOUT) === 'folders' ? 'folders' : 'list';
}

export function loadFolderState(): Record<string, boolean> {
  const parsed = readJson(StorageKeys.FOLDER_STATE);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
  const state: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof value === 'boolean') state[key] = value;
  }
  return state;
}

export function saveFolderState(state: Record<string, boolean>): void {
  // Storage failures are reported centrally by the storage module.
  writeJson(StorageKeys.FOLDER_STATE, state);
}

export function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}
