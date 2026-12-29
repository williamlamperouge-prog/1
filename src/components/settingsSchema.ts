export type GridColumnsPreference = 'auto' | 2 | 3 | 4 | 5;

export const VALID_GRID_COLUMNS: readonly GridColumnsPreference[] = ['auto', 2, 3, 4, 5];

export interface UiPrefValues {
  textScale: number;
  gridColumns: GridColumnsPreference;
  showHeroBanner: boolean;
  showLedger: boolean;
  showCardImages: boolean;
  showDescriptionOverflow: boolean;
  showPrerequisites: boolean;
  showUnlockedBadge: boolean;
  showQuickAdd: boolean;
  showCardReorder: boolean;
  showQuickAddCategory: boolean;
  showQuickAddNoteLabel: boolean;
  showQuickAddGrantsTags: boolean;
  showEditor: boolean;
  lockCardEditing: boolean;
  lockChapterEditing: boolean;
  lockSectionEditing: boolean;
}

export type BooleanPrefKey = {
  [K in keyof UiPrefValues]: UiPrefValues[K] extends boolean ? K : never;
}[keyof UiPrefValues];

export const DEFAULT_UI_PREFS: UiPrefValues = {
  textScale: 1,
  gridColumns: 'auto',
  showHeroBanner: true,
  showLedger: true,
  showCardImages: true,
  showDescriptionOverflow: false,
  showPrerequisites: true,
  showUnlockedBadge: true,
  showQuickAdd: true,
  showCardReorder: true,
  showQuickAddCategory: true,
  showQuickAddNoteLabel: true,
  showQuickAddGrantsTags: true,
  showEditor: true,
  lockCardEditing: false,
  lockChapterEditing: false,
  lockSectionEditing: false,
};

export type SettingsGroupId =
  | 'display'
  | 'cards'
  | 'quickAdd'
  | 'editing'
  | 'locks';

export interface BooleanSettingSchema {
  kind: 'boolean';
  key: BooleanPrefKey;
  label: string;
  description?: string;
  group: SettingsGroupId;
  dependsOnEditor?: boolean;
}

export interface SettingsGroupDefinition {
  id: SettingsGroupId;
  title: string;
  description?: string;
}

export const SETTINGS_GROUPS: readonly SettingsGroupDefinition[] = [
  { id: 'display', title: 'Display & Layout' },
  { id: 'cards', title: 'Cards & Prerequisites' },
  { id: 'quickAdd', title: 'Quick-Add Choice' },
  { id: 'editing', title: 'Editing & Interaction' },
  { id: 'locks', title: 'Inline Editing Locks' },
];

export const SETTINGS_SCHEMA: readonly BooleanSettingSchema[] = [
  {
    kind: 'boolean',
    key: 'showHeroBanner',
    label: 'Show Hero Banner',
    description: 'Display the top banner with traveler name and starting budget.',
    group: 'display',
  },
  {
    kind: 'boolean',
    key: 'showLedger',
    label: 'Show Build Ledger',
    description: 'Keep the live summary sidebar visible beside sections.',
    group: 'display',
  },
  {
    kind: 'boolean',
    key: 'showCardImages',
    label: 'Show Card Images',
    description: 'Render cover artwork slots at the top of cards.',
    group: 'cards',
  },
  {
    kind: 'boolean',
    key: 'showDescriptionOverflow',
    label: 'Show Overflow',
    description: 'Always expand long descriptions instead of clamping to 4 lines.',
    group: 'cards',
  },
  {
    kind: 'boolean',
    key: 'showPrerequisites',
    label: 'Show Prerequisites',
    description: 'Display requirement lines on read-only cards.',
    group: 'cards',
  },
  {
    kind: 'boolean',
    key: 'showUnlockedBadge',
    label: 'Show Unlocked Prerequisite Badge',
    description: 'Append "(Unlocked)" when a card’s prerequisites are satisfied.',
    group: 'cards',
  },
  {
    kind: 'boolean',
    key: 'showQuickAdd',
    label: 'Quick-Add Ghost Cards',
    description: 'Show insert-a-choice placeholders between cards and sections.',
    group: 'quickAdd',
  },
  {
    kind: 'boolean',
    key: 'showQuickAddCategory',
    label: 'Tag / Category',
    description: 'Show the Tag / Category field in Quick-Add Choice.',
    group: 'quickAdd',
  },
  {
    kind: 'boolean',
    key: 'showQuickAddNoteLabel',
    label: 'Player Note Label',
    description: 'Show the optional player note prompt field in Quick-Add Choice.',
    group: 'quickAdd',
  },
  {
    kind: 'boolean',
    key: 'showQuickAddGrantsTags',
    label: 'Grants Tags',
    description: 'Show the prerequisite tags granted field in Quick-Add Choice.',
    group: 'quickAdd',
  },
  {
    kind: 'boolean',
    key: 'showCardReorder',
    label: 'Drag-and-Drop Card Reordering',
    description: 'Allow dragging and multi-moving cards across grids.',
    group: 'editing',
  },
  {
    kind: 'boolean',
    key: 'showEditor',
    label: 'Show Editor',
    description: 'Enable double-click inline editing across the codex.',
    group: 'editing',
  },
  {
    kind: 'boolean',
    key: 'lockCardEditing',
    label: 'Lock Card Editing',
    group: 'locks',
    dependsOnEditor: true,
  },
  {
    kind: 'boolean',
    key: 'lockChapterEditing',
    label: 'Lock Chapter Editing',
    group: 'locks',
    dependsOnEditor: true,
  },
  {
    kind: 'boolean',
    key: 'lockSectionEditing',
    label: 'Lock Section Editing',
    group: 'locks',
    dependsOnEditor: true,
  },
];

export const BOOLEAN_PREF_KEYS: readonly BooleanPrefKey[] = SETTINGS_SCHEMA.map((s) => s.key);

export function clampTextScale(scale: number): number {
  if (!Number.isFinite(scale)) return DEFAULT_UI_PREFS.textScale;
  return Math.min(1.5, Math.max(0.75, scale));
}

export function sanitizeUiPrefs(raw: unknown): UiPrefValues {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_UI_PREFS };
  }
  const parsed = raw as Record<string, unknown>;
  const rawCols = parsed.gridColumns;
  const gridColumns: GridColumnsPreference =
    typeof rawCols === 'number' || rawCols === 'auto'
      ? VALID_GRID_COLUMNS.includes(rawCols as GridColumnsPreference)
        ? (rawCols as GridColumnsPreference)
        : DEFAULT_UI_PREFS.gridColumns
      : DEFAULT_UI_PREFS.gridColumns;

  const textScale =
    typeof parsed.textScale === 'number' && Number.isFinite(parsed.textScale)
      ? clampTextScale(parsed.textScale)
      : DEFAULT_UI_PREFS.textScale;

  // Backward compatibility: respect legacy `hideHeroBanner` when `showHeroBanner` is absent.
  const showHeroBanner =
    typeof parsed.showHeroBanner === 'boolean'
      ? parsed.showHeroBanner
      : typeof parsed.hideHeroBanner === 'boolean'
      ? !parsed.hideHeroBanner
      : DEFAULT_UI_PREFS.showHeroBanner;

  const next: UiPrefValues = {
    ...DEFAULT_UI_PREFS,
    textScale,
    gridColumns,
    showHeroBanner,
  };

  for (const key of BOOLEAN_PREF_KEYS) {
    if (key === 'showHeroBanner') continue;
    const candidate = parsed[key];
    if (typeof candidate === 'boolean') {
      next[key] = candidate;
    }
  }
  return next;
}

export function countModifiedUiPrefs(prefs: UiPrefValues): number {
  let count = 0;
  for (const key of Object.keys(DEFAULT_UI_PREFS) as (keyof UiPrefValues)[]) {
    if (prefs[key] !== DEFAULT_UI_PREFS[key]) {
      count += 1;
    }
  }
  return count;
}
