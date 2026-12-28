import { CYOA_CHAPTER_VALUES, CYOA_TAG_VALUES, ENTRY_SECTIONS } from '../data/constants';

export type SectionId =
  | 'all'
  | 'meta'
  | 'difficulty'
  | 'scenario'
  | 'character'
  | 'perks'
  | 'drawbacks'
  | 'powers-origin'
  | 'powers'
  | 'skills'
  | 'items'
  | 'companions'
  | 'missions'
  | 'setting';

export interface SectionMeta {
  id: Exclude<SectionId, 'all'>;
  title: string;
  subtitle: string;
}

/** Tag values live in CYOA_TAG_VALUES (src/data/constants.ts) - add new tags there. */
export type CyoaTag = (typeof CYOA_TAG_VALUES)[number];

export type PowerCategory =
  | 'Lesser Powers'
  | 'Physical Powers'
  | 'Species and Genetics Powers'
  | 'Martial Arts and Techniques Powers'
  | 'Mental and Psychic Powers'
  | 'Magic and Mystic Powers'
  | 'Spiritual and Divine Powers'
  | 'Technology and Artifice Powers'
  | 'Dimension and Territory Powers'
  | 'Utility and Support Powers'
  | 'Connections and Minions Powers'
  | 'Esoteric and Abstract Powers'
  | 'Foundation Powers'
  | 'Objects of Power'
  | 'Fusions & Upgrades';

export type ObjectsOfPowerSectionId =
  | 'Weapon Objects of Power'
  | 'Wearable Objects of Power'
  | 'Vehicle Objects of Power'
  | 'Property Objects of Power'
  | 'Book Objects of Power'
  | 'Magical Objects of Power'
  | 'Technological Objects of Power'
  | 'Consumable Objects of Power'
  | 'Crystal Objects of Power'
  | 'Ally Objects of Power'
  | 'Miscellaneous Objects of Power'
  | 'Objects of Power Upgrades';

export interface ObjectsOfPowerSectionMeta {
  id: ObjectsOfPowerSectionId;
  description: string;
}

export type SettingCategory =
  | 'Franchise Universe'
  | 'Location'
  | 'World & Reality Modifiers'
  | 'Biology & Species Modifiers'
  | 'Event & History Modifiers'
  | 'Powers Modifiers'
  | 'Character & Organization'
  | 'Social, Cultural & Political Modifiers'
  | 'Other Modifiers';

export type ScenarioTiming =
  | 'Canon Start'
  | 'Pre-Canon'
  | 'Mid-Crisis'
  | 'Post-Canon';

export interface DifficultyOption {
  id: string;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  universe?: string;
  primaryTag?: string;
  requires?: string[];
  startingCP: number;
  drawbackMultiplier: number;
  scenarioMultiplier: number;
  summary: string;
  notes: string;
}

/** Section values live in ENTRY_SECTIONS (src/data/constants.ts) - add new sections there. */
export type EntrySectionType = (typeof ENTRY_SECTIONS)[number];

export interface SectionEntryOption {
  id: string;
  section: EntrySectionType;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  universe?: string;
  categoryLabel: string;
  /** Domain label for forged Powers (PowerCategory) or Setting (SettingCategory) entries. */
  category?: string;
  cpDelta: number;
  requires?: string[];
  grantsTags?: string[];
  customInputLabel?: string;
  customInputPlaceholder?: string;
  drawbackMultiplier?: number;
  scenarioMultiplier?: number;
  maxRank?: number;
  rankLabels?: string[];
  description: string;
  isCustom?: boolean;
}

export interface ScenarioOption {
  id: string;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  universe?: string;
  primaryTag?: string;
  timing: ScenarioTiming;
  cpDelta: number;
  requires?: string[];
  summary: string;
  insertionNotes: string;
}

export interface PowerOption {
  id: string;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  category: PowerCategory;
  universe: string;
  primaryTag?: string;
  cpDelta: number;
  requires?: string[];
  description: string;
}

export interface SettingModifierOption {
  id: string;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  category: SettingCategory;
  universe?: string;
  primaryTag?: string;
  cpDelta: number;
  requires?: string[];
  grantsTags?: string[];
  description: string;
}

export interface EntryOverride {
  title?: string;
  universe?: string;
  primaryTag?: string;
  requires?: string[];
  description?: string;
  cpDelta?: number;
  maxRank?: number;
  rankLabels?: string[];
  drawbackMultiplier?: number;
  scenarioMultiplier?: number;
  grantsTags?: string[];
  /** ISO timestamp of override creation (set by the first edit). */
  createdAt?: string;
  /** ISO timestamp of the last edit to this override. */
  updatedAt?: string;
}

export interface PersistedEdits {
  entryOverrides: Record<string, EntryOverride>;
  customGroups: CyoaGroup[];
  customSectionEntries: SectionEntryOption[];
  /**
   * Durable deletions (tombstones): once an id is listed here it stays deleted
   * even if a stale data file or legacy sidecar re-offers it.
   */
  deletedIds?: string[];
}

export interface CyoaOption {
  id: string;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  universe: string;
  tags: CyoaTag[];
  /** Negative = spend CP (Perk); positive = gain CP (Drawback). */
  cpDelta: number;
  /** Prerequisites matched against selected option IDs/titles or active origin grantsTags/title. */
  requires?: string[];
  description: string;
  maxRank?: number;
  rankLabels?: string[];
  customInputLabel?: string;
  customInputPlaceholder?: string;
  grantsTags?: string[];
  isCustom?: boolean;
}

export interface CyoaGroup {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  /** Chapter values live in CYOA_CHAPTER_VALUES (src/data/constants.ts). */
  chapter: (typeof CYOA_CHAPTER_VALUES)[number];
  polarity?: 'perk' | 'drawback' | 'mixed';
  options: CyoaOption[];
  isCustom?: boolean;
}

export interface FranchiseOrigin {
  id: string;
  title: string;
  /** Original pre-override title, kept so title-based prerequisites survive renames. */
  originalTitle?: string;
  universe?: string;
  primaryTag?: string;
  requires?: string[];
  cpDelta: number;
  maxRank?: number;
  rankLabels?: string[];
  summary: string;
  isListedArchetype?: boolean;
  grantsTags?: string[];
}

export interface FranchiseEntry {
  id: string;
  name: string;
  genre: string;
  origins: FranchiseOrigin[];
}

export interface BuildState {
  characterName: string;
  startingBudget: number;
  selectedDifficultyId: string | null;
  selectedOriginId: string | null;
  selectedExtraOriginIds?: string[];
  selectedScenarioId: string | null;
  selectedPowersOriginId: string | null;
  selectedMetaIds: string[];
  selectedCharacterIds: string[];
  selectedPowerIds: string[];
  selectedSkillIds: string[];
  selectedItemIds: string[];
  selectedCompanionIds: string[];
  selectedMissionIds: string[];
  selectedSettingModifierIds: string[];
  selectedOptionIds: string[];
  optionRanks: Record<string, number>;
  customInputs: Record<string, string>;
  customGroups: CyoaGroup[];
  customSectionEntries: SectionEntryOption[];
  entryOverrides?: Record<string, EntryOverride>;
  /** Ids of entries the user deleted; tombstoned so stale sources cannot resurrect them. */
  deletedIds?: string[];
}

/**
 * The persisted-edits slice shared by PersistedEdits payloads (data files,
 * sidecar, backups) and BuildState. Both shapes derive from this type so they
 * cannot drift apart.
 */
export type EditsSlice = Pick<
  BuildState,
  'entryOverrides' | 'customGroups' | 'customSectionEntries' | 'deletedIds'
>;

export interface BuildMetrics {
  startingBudget: number;
  drawbackMultiplier: number;
  scenarioMultiplier: number;
  originDelta: number;
  scenarioDelta: number;
  spentCP: number;
  gainedCP: number;
  remainingCP: number;
  selectedCount: number;
  perkCount: number;
  drawbackCount: number;
}
