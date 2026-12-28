import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readJson, StorageKeys, writeJson } from '../utils/storage';

export type GridColumnsPreference = 'auto' | 2 | 3 | 4 | 5;

const VALID_GRID_COLUMNS: readonly GridColumnsPreference[] = ['auto', 2, 3, 4, 5];

export function resolveGridClassName(
  gridColumns: GridColumnsPreference,
  fallbackClassName: string
): string {
  switch (gridColumns) {
    case 2:
      return 'grid grid-cols-1 gap-4 md:grid-cols-2';
    case 3:
      return 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3';
    case 4:
      return 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4';
    case 5:
      return 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';
    default:
      return fallbackClassName;
  }
}

export interface UiPreferences {
  textScale: number;
  showEditor: boolean;
  showPrerequisites: boolean;
  showCardImages: boolean;
  showDescriptionOverflow: boolean;
  showLedger: boolean;
  showQuickAdd: boolean;
  showCardReorder: boolean;
  gridColumns: GridColumnsPreference;
  hideHeroBanner: boolean;
  lockCardEditing: boolean;
  lockChapterEditing: boolean;
  lockSectionEditing: boolean;
  setTextScale: (scale: number) => void;
  setShowEditor: (show: boolean) => void;
  setShowPrerequisites: (show: boolean) => void;
  setShowCardImages: (show: boolean) => void;
  setShowDescriptionOverflow: (show: boolean) => void;
  setShowLedger: (show: boolean) => void;
  setShowQuickAdd: (show: boolean) => void;
  setShowCardReorder: (show: boolean) => void;
  setGridColumns: (cols: GridColumnsPreference) => void;
  setHideHeroBanner: (hide: boolean) => void;
  setLockCardEditing: (lock: boolean) => void;
  setLockChapterEditing: (lock: boolean) => void;
  setLockSectionEditing: (lock: boolean) => void;
}

export interface CardUiPreferences {
  showEditor: boolean;
  showPrerequisites: boolean;
  showCardImages: boolean;
  showDescriptionOverflow: boolean;
  lockCardEditing: boolean;
}

const DEFAULT_PREFS = {
  textScale: 1,
  showEditor: true,
  showPrerequisites: true,
  showCardImages: true,
  showDescriptionOverflow: false,
  showLedger: true,
  showQuickAdd: true,
  showCardReorder: true,
  gridColumns: 'auto' as GridColumnsPreference,
  hideHeroBanner: false,
  lockCardEditing: false,
  lockChapterEditing: false,
  lockSectionEditing: false,
};

const UiPreferencesContext = createContext<UiPreferences>({
  ...DEFAULT_PREFS,
  setTextScale: () => {},
  setShowEditor: () => {},
  setShowPrerequisites: () => {},
  setShowCardImages: () => {},
  setShowDescriptionOverflow: () => {},
  setShowLedger: () => {},
  setShowQuickAdd: () => {},
  setShowCardReorder: () => {},
  setGridColumns: () => {},
  setHideHeroBanner: () => {},
  setLockCardEditing: () => {},
  setLockChapterEditing: () => {},
  setLockSectionEditing: () => {},
});

const CardUiPreferencesContext = createContext<CardUiPreferences>({
  showEditor: DEFAULT_PREFS.showEditor,
  showPrerequisites: DEFAULT_PREFS.showPrerequisites,
  showCardImages: DEFAULT_PREFS.showCardImages,
  showDescriptionOverflow: DEFAULT_PREFS.showDescriptionOverflow,
  lockCardEditing: DEFAULT_PREFS.lockCardEditing,
});

function loadStoredPrefs(): typeof DEFAULT_PREFS {
  {
    const parsed = readJson(StorageKeys.UI_PREFS) as Partial<typeof DEFAULT_PREFS> | null;
    if (!parsed) return DEFAULT_PREFS;
    const rawCols = parsed.gridColumns;
    const gridColumns: GridColumnsPreference =
      rawCols !== undefined && VALID_GRID_COLUMNS.includes(rawCols)
        ? rawCols
        : DEFAULT_PREFS.gridColumns;
    return {
      textScale:
        typeof parsed.textScale === 'number'
          ? Math.min(1.5, Math.max(0.75, parsed.textScale))
          : DEFAULT_PREFS.textScale,
      showEditor: typeof parsed.showEditor === 'boolean' ? parsed.showEditor : true,
      showPrerequisites:
        typeof parsed.showPrerequisites === 'boolean' ? parsed.showPrerequisites : true,
      showCardImages:
        typeof parsed.showCardImages === 'boolean' ? parsed.showCardImages : true,
      showDescriptionOverflow:
        typeof parsed.showDescriptionOverflow === 'boolean'
          ? parsed.showDescriptionOverflow
          : false,
      showLedger: typeof parsed.showLedger === 'boolean' ? parsed.showLedger : true,
      showQuickAdd: typeof parsed.showQuickAdd === 'boolean' ? parsed.showQuickAdd : true,
      showCardReorder:
        typeof parsed.showCardReorder === 'boolean' ? parsed.showCardReorder : true,
      gridColumns,
      hideHeroBanner:
        typeof parsed.hideHeroBanner === 'boolean' ? parsed.hideHeroBanner : false,
      lockCardEditing:
        typeof parsed.lockCardEditing === 'boolean' ? parsed.lockCardEditing : false,
      lockChapterEditing:
        typeof parsed.lockChapterEditing === 'boolean' ? parsed.lockChapterEditing : false,
      lockSectionEditing:
        typeof parsed.lockSectionEditing === 'boolean' ? parsed.lockSectionEditing : false,
    };
  }
}

export const UiPreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState(loadStoredPrefs);

  useEffect(() => {
    // Storage failures are reported centrally by the storage module.
    writeJson(StorageKeys.UI_PREFS, prefs);
    document.documentElement.style.fontSize = `${Math.round(16 * prefs.textScale)}px`;
  }, [prefs]);

  const value = useMemo<UiPreferences>(
    () => ({
      ...prefs,
      setTextScale: (scale) =>
        setPrefs((prev) => ({
          ...prev,
          textScale: Math.min(1.5, Math.max(0.75, scale)),
        })),
      setShowEditor: (show) => setPrefs((prev) => ({ ...prev, showEditor: show })),
      setShowPrerequisites: (show) =>
        setPrefs((prev) => ({ ...prev, showPrerequisites: show })),
      setShowCardImages: (show) =>
        setPrefs((prev) => ({ ...prev, showCardImages: show })),
      setShowDescriptionOverflow: (show) =>
        setPrefs((prev) => ({ ...prev, showDescriptionOverflow: show })),
      setShowLedger: (show) => setPrefs((prev) => ({ ...prev, showLedger: show })),
      setShowQuickAdd: (show) => setPrefs((prev) => ({ ...prev, showQuickAdd: show })),
      setShowCardReorder: (show) =>
        setPrefs((prev) => ({ ...prev, showCardReorder: show })),
      setGridColumns: (gridColumns) => setPrefs((prev) => ({ ...prev, gridColumns })),
      setHideHeroBanner: (hideHeroBanner) =>
        setPrefs((prev) => ({ ...prev, hideHeroBanner })),
      setLockCardEditing: (lockCardEditing) =>
        setPrefs((prev) => ({ ...prev, lockCardEditing })),
      setLockChapterEditing: (lockChapterEditing) =>
        setPrefs((prev) => ({ ...prev, lockChapterEditing })),
      setLockSectionEditing: (lockSectionEditing) =>
        setPrefs((prev) => ({ ...prev, lockSectionEditing })),
    }),
    [prefs]
  );

  const cardValue = useMemo<CardUiPreferences>(
    () => ({
      showEditor: prefs.showEditor,
      showPrerequisites: prefs.showPrerequisites,
      showCardImages: prefs.showCardImages,
      showDescriptionOverflow: prefs.showDescriptionOverflow,
      lockCardEditing: prefs.lockCardEditing,
    }),
    [
      prefs.showEditor,
      prefs.showPrerequisites,
      prefs.showCardImages,
      prefs.showDescriptionOverflow,
      prefs.lockCardEditing,
    ]
  );

  return (
    <UiPreferencesContext.Provider value={value}>
      <CardUiPreferencesContext.Provider value={cardValue}>
        {children}
      </CardUiPreferencesContext.Provider>
    </UiPreferencesContext.Provider>
  );
};

export function useUiPreferences(): UiPreferences {
  return useContext(UiPreferencesContext);
}

/**
 * Lightweight subscription for card components: avoids re-rendering every
 * mounted card when unrelated layout settings (banner, ledger, columns, scale) change.
 */
export function useCardUiPreferences(): CardUiPreferences {
  return useContext(CardUiPreferencesContext);
}
