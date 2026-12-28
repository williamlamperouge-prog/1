/**
 * Single source of truth for the constant value lists used across the app.
 *
 * Types in src/types/cyoa.ts derive their unions from these arrays, so a new
 * value only needs to be added here (and in the data files), never in several places.
 */

import type { PersistedEdits } from '../types/cyoa';

export const CYOA_TAG_VALUES = [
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
] as const;

export const CYOA_CHAPTER_VALUES = [
  'Mind & Psyche',
  'Form & Species',
  'Wardrobe & Restraint',
  'Fate & Systems',
  'Drawbacks Meta',
] as const;

export const ENTRY_SECTIONS = [
  'meta',
  'character',
  'origin',
  'powers-origin',
  'skills',
  'items',
  'companions',
  'missions',
  'difficulty',
  'scenario',
  'powers',
  'setting',
] as const;

/* PERSISTED_EDITS_START -- Auto-written by the MultiverseCodex exe when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {},
  "customGroups": [],
  "customSectionEntries": [],
  "deletedIds": []
};
/* PERSISTED_EDITS_END */
