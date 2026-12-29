import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { readJson, StorageKeys, writeJson } from '../utils/storage';
import {
  clampTextScale,
  DEFAULT_UI_PREFS,
  sanitizeUiPrefs,
  type GridColumnsPreference,
  type UiPrefValues,
} from './settingsSchema';

export type { GridColumnsPreference, UiPrefValues };

/**
 * Resolves card grid classes using CSS container queries (`@container`) so
 * 4- and 5-column preferences adapt to the actual available pane width when
 * the Build Ledger sidebar is open instead of squeezing cards on narrow panes.
 */
export function resolveGridClassName(
  gridColumns: GridColumnsPreference,
  fallbackClassName: string
): string {
  switch (gridColumns) {
    case 2:
      return 'grid grid-cols-1 gap-4 md:grid-cols-2 @[640px]:grid-cols-2';
    case 3:
      return 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 @[560px]:grid-cols-2 @[880px]:grid-cols-3';
    case 4:
      return 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 @[560px]:grid-cols-2 @[860px]:grid-cols-3 @[1120px]:grid-cols-4';
    case 5:
      return 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 @[560px]:grid-cols-2 @[860px]:grid-cols-3 @[1120px]:grid-cols-4 @[1360px]:grid-cols-5';
    default:
      return fallbackClassName;
  }
}

export interface LayoutPreferences {
  textScale: number;
  gridColumns: GridColumnsPreference;
  showHeroBanner: boolean;
  hideHeroBanner: boolean;
  showLedger: boolean;
  showQuickAdd: boolean;
  showCardReorder: boolean;
}

export interface CardDisplayPreferences {
  showCardImages: boolean;
  showDescriptionOverflow: boolean;
  showPrerequisites: boolean;
  showUnlockedBadge: boolean;
  textScale: number;
}

export interface EditingLockPreferences {
  showEditor: boolean;
  lockCardEditing: boolean;
  lockChapterEditing: boolean;
  lockSectionEditing: boolean;
}

export interface QuickAddFieldPreferences {
  showQuickAddCategory: boolean;
  showQuickAddNoteLabel: boolean;
  showQuickAddGrantsTags: boolean;
}

export interface CardUiPreferences extends CardDisplayPreferences, EditingLockPreferences {}

export interface UiPreferences extends UiPrefValues {
  hideHeroBanner: boolean;
  updatePref: <K extends keyof UiPrefValues>(key: K, value: UiPrefValues[K]) => void;
  resetPrefs: () => void;
  setTextScale: (scale: number) => void;
  setShowEditor: (show: boolean) => void;
  setShowPrerequisites: (show: boolean) => void;
  setShowUnlockedBadge: (show: boolean) => void;
  setShowCardImages: (show: boolean) => void;
  setShowDescriptionOverflow: (show: boolean) => void;
  setShowLedger: (show: boolean) => void;
  setShowQuickAdd: (show: boolean) => void;
  setShowQuickAddCategory: (show: boolean) => void;
  setShowQuickAddNoteLabel: (show: boolean) => void;
  setShowQuickAddGrantsTags: (show: boolean) => void;
  setShowCardReorder: (show: boolean) => void;
  setGridColumns: (cols: GridColumnsPreference) => void;
  setShowHeroBanner: (show: boolean) => void;
  setHideHeroBanner: (hide: boolean) => void;
  setLockCardEditing: (lock: boolean) => void;
  setLockChapterEditing: (lock: boolean) => void;
  setLockSectionEditing: (lock: boolean) => void;
}

const noop = () => {};

const LayoutPreferencesContext = createContext<LayoutPreferences>({
  textScale: DEFAULT_UI_PREFS.textScale,
  gridColumns: DEFAULT_UI_PREFS.gridColumns,
  showHeroBanner: DEFAULT_UI_PREFS.showHeroBanner,
  hideHeroBanner: !DEFAULT_UI_PREFS.showHeroBanner,
  showLedger: DEFAULT_UI_PREFS.showLedger,
  showQuickAdd: DEFAULT_UI_PREFS.showQuickAdd,
  showCardReorder: DEFAULT_UI_PREFS.showCardReorder,
});

const CardDisplayPreferencesContext = createContext<CardDisplayPreferences>({
  showCardImages: DEFAULT_UI_PREFS.showCardImages,
  showDescriptionOverflow: DEFAULT_UI_PREFS.showDescriptionOverflow,
  showPrerequisites: DEFAULT_UI_PREFS.showPrerequisites,
  showUnlockedBadge: DEFAULT_UI_PREFS.showUnlockedBadge,
  textScale: DEFAULT_UI_PREFS.textScale,
});

const EditingLockPreferencesContext = createContext<EditingLockPreferences>({
  showEditor: DEFAULT_UI_PREFS.showEditor,
  lockCardEditing: DEFAULT_UI_PREFS.lockCardEditing,
  lockChapterEditing: DEFAULT_UI_PREFS.lockChapterEditing,
  lockSectionEditing: DEFAULT_UI_PREFS.lockSectionEditing,
});

const QuickAddFieldPreferencesContext = createContext<QuickAddFieldPreferences>({
  showQuickAddCategory: DEFAULT_UI_PREFS.showQuickAddCategory,
  showQuickAddNoteLabel: DEFAULT_UI_PREFS.showQuickAddNoteLabel,
  showQuickAddGrantsTags: DEFAULT_UI_PREFS.showQuickAddGrantsTags,
});

const CardUiPreferencesContext = createContext<CardUiPreferences>({
  showCardImages: DEFAULT_UI_PREFS.showCardImages,
  showDescriptionOverflow: DEFAULT_UI_PREFS.showDescriptionOverflow,
  showPrerequisites: DEFAULT_UI_PREFS.showPrerequisites,
  showUnlockedBadge: DEFAULT_UI_PREFS.showUnlockedBadge,
  textScale: DEFAULT_UI_PREFS.textScale,
  showEditor: DEFAULT_UI_PREFS.showEditor,
  lockCardEditing: DEFAULT_UI_PREFS.lockCardEditing,
  lockChapterEditing: DEFAULT_UI_PREFS.lockChapterEditing,
  lockSectionEditing: DEFAULT_UI_PREFS.lockSectionEditing,
});

const UiPreferencesContext = createContext<UiPreferences>({
  ...DEFAULT_UI_PREFS,
  hideHeroBanner: !DEFAULT_UI_PREFS.showHeroBanner,
  updatePref: noop,
  resetPrefs: noop,
  setTextScale: noop,
  setShowEditor: noop,
  setShowPrerequisites: noop,
  setShowUnlockedBadge: noop,
  setShowCardImages: noop,
  setShowDescriptionOverflow: noop,
  setShowLedger: noop,
  setShowQuickAdd: noop,
  setShowQuickAddCategory: noop,
  setShowQuickAddNoteLabel: noop,
  setShowQuickAddGrantsTags: noop,
  setShowCardReorder: noop,
  setGridColumns: noop,
  setShowHeroBanner: noop,
  setHideHeroBanner: noop,
  setLockCardEditing: noop,
  setLockChapterEditing: noop,
  setLockSectionEditing: noop,
});

function loadStoredPrefs(): UiPrefValues {
  return sanitizeUiPrefs(readJson(StorageKeys.UI_PREFS));
}

export const UiPreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<UiPrefValues>(loadStoredPrefs);

  // Apply root font size before paint to avoid visual jump on reload.
  useLayoutEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.fontSize = `${Math.round(16 * prefs.textScale)}px`;
    }
  }, [prefs.textScale]);

  useEffect(() => {
    writeJson(StorageKeys.UI_PREFS, prefs);
  }, [prefs]);

  // Sync UI preferences across open browser tabs.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== StorageKeys.UI_PREFS) return;
      if (event.newValue === null) {
        setPrefs({ ...DEFAULT_UI_PREFS });
        return;
      }
      try {
        setPrefs(sanitizeUiPrefs(JSON.parse(event.newValue)));
      } catch {
        // Ignore malformed external storage payloads.
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updatePref = useCallback(
    <K extends keyof UiPrefValues>(key: K, value: UiPrefValues[K]) => {
      setPrefs((prev) => {
        const nextVal = key === 'textScale' ? clampTextScale(value as number) : value;
        if (prev[key] === nextVal) return prev;
        return { ...prev, [key]: nextVal };
      });
    },
    []
  );

  const resetPrefs = useCallback(() => {
    setPrefs({ ...DEFAULT_UI_PREFS });
  }, []);

  const layoutValue = useMemo<LayoutPreferences>(
    () => ({
      textScale: prefs.textScale,
      gridColumns: prefs.gridColumns,
      showHeroBanner: prefs.showHeroBanner,
      hideHeroBanner: !prefs.showHeroBanner,
      showLedger: prefs.showLedger,
      showQuickAdd: prefs.showQuickAdd,
      showCardReorder: prefs.showCardReorder,
    }),
    [
      prefs.textScale,
      prefs.gridColumns,
      prefs.showHeroBanner,
      prefs.showLedger,
      prefs.showQuickAdd,
      prefs.showCardReorder,
    ]
  );

  const cardDisplayValue = useMemo<CardDisplayPreferences>(
    () => ({
      showCardImages: prefs.showCardImages,
      showDescriptionOverflow: prefs.showDescriptionOverflow,
      showPrerequisites: prefs.showPrerequisites,
      showUnlockedBadge: prefs.showUnlockedBadge,
      textScale: prefs.textScale,
    }),
    [
      prefs.showCardImages,
      prefs.showDescriptionOverflow,
      prefs.showPrerequisites,
      prefs.showUnlockedBadge,
      prefs.textScale,
    ]
  );

  const editingLockValue = useMemo<EditingLockPreferences>(
    () => ({
      showEditor: prefs.showEditor,
      lockCardEditing: prefs.lockCardEditing,
      lockChapterEditing: prefs.lockChapterEditing,
      lockSectionEditing: prefs.lockSectionEditing,
    }),
    [
      prefs.showEditor,
      prefs.lockCardEditing,
      prefs.lockChapterEditing,
      prefs.lockSectionEditing,
    ]
  );

  const quickAddFieldValue = useMemo<QuickAddFieldPreferences>(
    () => ({
      showQuickAddCategory: prefs.showQuickAddCategory,
      showQuickAddNoteLabel: prefs.showQuickAddNoteLabel,
      showQuickAddGrantsTags: prefs.showQuickAddGrantsTags,
    }),
    [
      prefs.showQuickAddCategory,
      prefs.showQuickAddNoteLabel,
      prefs.showQuickAddGrantsTags,
    ]
  );

  const cardValue = useMemo<CardUiPreferences>(
    () => ({
      ...cardDisplayValue,
      ...editingLockValue,
    }),
    [cardDisplayValue, editingLockValue]
  );

  const value = useMemo<UiPreferences>(
    () => ({
      ...prefs,
      hideHeroBanner: !prefs.showHeroBanner,
      updatePref,
      resetPrefs,
      setTextScale: (scale) => updatePref('textScale', scale),
      setShowEditor: (show) => updatePref('showEditor', show),
      setShowPrerequisites: (show) => updatePref('showPrerequisites', show),
      setShowUnlockedBadge: (show) => updatePref('showUnlockedBadge', show),
      setShowCardImages: (show) => updatePref('showCardImages', show),
      setShowDescriptionOverflow: (show) => updatePref('showDescriptionOverflow', show),
      setShowLedger: (show) => updatePref('showLedger', show),
      setShowQuickAdd: (show) => updatePref('showQuickAdd', show),
      setShowQuickAddCategory: (show) => updatePref('showQuickAddCategory', show),
      setShowQuickAddNoteLabel: (show) => updatePref('showQuickAddNoteLabel', show),
      setShowQuickAddGrantsTags: (show) => updatePref('showQuickAddGrantsTags', show),
      setShowCardReorder: (show) => updatePref('showCardReorder', show),
      setGridColumns: (cols) => updatePref('gridColumns', cols),
      setShowHeroBanner: (show) => updatePref('showHeroBanner', show),
      setHideHeroBanner: (hide) => updatePref('showHeroBanner', !hide),
      setLockCardEditing: (lock) => updatePref('lockCardEditing', lock),
      setLockChapterEditing: (lock) => updatePref('lockChapterEditing', lock),
      setLockSectionEditing: (lock) => updatePref('lockSectionEditing', lock),
    }),
    [prefs, updatePref, resetPrefs]
  );

  return (
    <LayoutPreferencesContext.Provider value={layoutValue}>
      <CardDisplayPreferencesContext.Provider value={cardDisplayValue}>
        <EditingLockPreferencesContext.Provider value={editingLockValue}>
          <QuickAddFieldPreferencesContext.Provider value={quickAddFieldValue}>
            <CardUiPreferencesContext.Provider value={cardValue}>
              <UiPreferencesContext.Provider value={value}>
                {children}
              </UiPreferencesContext.Provider>
            </CardUiPreferencesContext.Provider>
          </QuickAddFieldPreferencesContext.Provider>
        </EditingLockPreferencesContext.Provider>
      </CardDisplayPreferencesContext.Provider>
    </LayoutPreferencesContext.Provider>
  );
};

export function useUiPreferences(): UiPreferences {
  return useContext(UiPreferencesContext);
}

export function useLayoutPreferences(): LayoutPreferences {
  return useContext(LayoutPreferencesContext);
}

export function useCardDisplayPreferences(): CardDisplayPreferences {
  return useContext(CardDisplayPreferencesContext);
}

export function useEditingLockPreferences(): EditingLockPreferences {
  return useContext(EditingLockPreferencesContext);
}

export function useQuickAddFieldPreferences(): QuickAddFieldPreferences {
  return useContext(QuickAddFieldPreferencesContext);
}

export function useCardUiPreferences(): CardUiPreferences {
  return useContext(CardUiPreferencesContext);
}

export function useCanEdit(editScope: 'card' | 'chapter' | 'section' = 'card'): boolean {
  const { showEditor, lockCardEditing, lockChapterEditing, lockSectionEditing } =
    useEditingLockPreferences();
  const isLocked =
    (editScope === 'card' && lockCardEditing) ||
    (editScope === 'chapter' && lockChapterEditing) ||
    (editScope === 'section' && lockSectionEditing);
  return showEditor && !isLocked;
}
