# Settings Popover

## Purpose

Documents the top-left header **Settings** dialog (`SettingsMenu`), its
declarative schema (`SETTINGS_SCHEMA`), and the split `UiPreferences` context
architecture. For the CYOA world-building section, see
[Setting & World Modifiers](setting-section.md).

## Entry Points

- `src/components/SettingsMenu.tsx` — accessible `role="dialog"` popover
  (`aria-modal="false"`), search filter input (`aria-label="Filter settings"`),
  sticky footer (`Reset Defaults`, `Done`), and amber lock badge when any
  editing lock or global read-only mode is active.
- `src/components/settingsSchema.ts` — declarative `SETTINGS_GROUPS`,
  `SETTINGS_SCHEMA`, `DEFAULT_UI_PREFS`, `clampTextScale`, `sanitizeUiPrefs`,
  and `countModifiedUiPrefs`.
- `src/components/UiPreferences.tsx` — `UiPreferencesProvider` split contexts,
  `resolveGridClassName`, cross-tab `storage` event sync, and `useLayoutEffect`
  root font-size sync.
- `index.html` — tiny pre-paint inline `<script>` applying stored `textScale`
  from `multiverse_codex_ui_prefs_v1` to prevent font-size flash on reload.

## Settings Reference

### Controls & Registry Tools

- **Registry Tools** — opens `IdRegistryModal` in list mode (**Id / Name List**)
  or edit mode (**ID Editor**).
- **Text Scaling** — range slider (`75%`–`150%`, step `5%`) plus preset chips
  (`85%`, `100%`, `115%`, `125%`). Non-finite or `NaN` values fall back to `1`.
- **Grid Columns** — `Auto`, `2`, `3`, `4`, `5`, resolved via CSS `@container`
  queries in `resolveGridClassName`.

### Schema-Driven Toggle Groups (`SETTINGS_SCHEMA`)

| Group | Toggle Label | Pref Key | Default |
| --- | --- | --- | --- |
| Display & Layout | Show Hero Banner | `showHeroBanner` | `true` |
| Display & Layout | Show Build Ledger | `showLedger` | `true` |
| Cards & Prerequisites | Show Card Images | `showCardImages` | `true` |
| Cards & Prerequisites | Show Overflow | `showDescriptionOverflow` | `false` |
| Cards & Prerequisites | Show Prerequisites | `showPrerequisites` | `true` |
| Cards & Prerequisites | Show Unlocked Prerequisite Badge | `showUnlockedBadge` | `true` |
| Quick-Add Choice | Quick-Add Ghost Cards | `showQuickAdd` | `true` |
| Quick-Add Choice | Tag / Category | `showQuickAddCategory` | `true` |
| Quick-Add Choice | Player Note Label | `showQuickAddNoteLabel` | `true` |
| Quick-Add Choice | Grants Tags | `showQuickAddGrantsTags` | `true` |
| Editing & Interaction | Drag-and-Drop Card Reordering | `showCardReorder` | `true` |
| Editing & Interaction | Show Editor | `showEditor` | `true` |
| Inline Editing Locks | Lock Card Editing | `lockCardEditing` | `false` |
| Inline Editing Locks | Lock Chapter Editing | `lockChapterEditing` | `false` |
| Inline Editing Locks | Lock Section Editing | `lockSectionEditing` | `false` |

The **Inline Editing Locks** group includes a **Lock All / Unlock All** button
and is dimmed/disabled whenever **Show Editor** is turned off globally.

## Split Context Hooks

Consumers subscribe to the narrowest slice they need:

- `useLayoutPreferences()` — `textScale`, `gridColumns`, `showHeroBanner` /
  `hideHeroBanner`, `showLedger`, `showQuickAdd`, `showCardReorder`.
- `useCardDisplayPreferences()` — `showCardImages`, `showDescriptionOverflow`,
  `showPrerequisites`, `showUnlockedBadge`, `textScale`.
- `useEditingLockPreferences()` — `showEditor`, `lockCardEditing`,
  `lockChapterEditing`, `lockSectionEditing`.
- `useQuickAddFieldPreferences()` — `showQuickAddCategory`,
  `showQuickAddNoteLabel`, `showQuickAddGrantsTags`.
- `useCanEdit(editScope)` — returns `true` iff `showEditor` is on and the
  requested scope (`'card'`, `'chapter'`, or `'section'`) is unlocked.
- `useUiPreferences()` — full facade including `updatePref` and `resetPrefs`.

## Invariants

- **Positive copy & migration**: `showHeroBanner` defaults to `true`. If a
  stored payload omits `showHeroBanner` and includes legacy `hideHeroBanner`,
  `sanitizeUiPrefs` migrates it to `!hideHeroBanner`.
- **Accessible names**: helper descriptions sit outside `<label>` elements and
  attach via `aria-describedby`, keeping checkbox labels concise.
- **Cross-tab sync**: `storage` events on `multiverse_codex_ui_prefs_v1`
  update open tabs immediately.
- **Safe scaling**: `clampTextScale` rejects `NaN` and `Infinity` before
  clamping to `[0.75, 1.5]`.

## Tests & Verification

- `src/components/SettingsMenu.test.tsx` — tests dialog role, grouping,
  search filter, grid columns, `Show Hero Banner`, Quick-Add toggles, unlocked
  badge toggle, independent locks, and `Reset Defaults`.
- `src/components/settingsSchema.test.ts` — tests `clampTextScale(NaN)`, legacy
  `hideHeroBanner` migration, and invalid storage fallback.
- Run: `npm test`
