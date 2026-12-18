import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readJson, StorageKeys, writeJson } from '../utils/storage';

export interface UiPreferences {
  textScale: number;
  showEditor: boolean;
  showPrerequisites: boolean;
  showLedger: boolean;
  showQuickAdd: boolean;
  showCardReorder: boolean;
  setTextScale: (scale: number) => void;
  setShowEditor: (show: boolean) => void;
  setShowPrerequisites: (show: boolean) => void;
  setShowLedger: (show: boolean) => void;
  setShowQuickAdd: (show: boolean) => void;
  setShowCardReorder: (show: boolean) => void;
}

const DEFAULT_PREFS = {
  textScale: 1,
  showEditor: true,
  showPrerequisites: true,
  showLedger: true,
  showQuickAdd: true,
  showCardReorder: true,
};

const UiPreferencesContext = createContext<UiPreferences>({
  ...DEFAULT_PREFS,
  setTextScale: () => {},
  setShowEditor: () => {},
  setShowPrerequisites: () => {},
  setShowLedger: () => {},
  setShowQuickAdd: () => {},
  setShowCardReorder: () => {},
});

function loadStoredPrefs(): typeof DEFAULT_PREFS {
  {
    const parsed = readJson(StorageKeys.UI_PREFS) as Partial<typeof DEFAULT_PREFS> | null;
    if (!parsed) return DEFAULT_PREFS;
    return {
      textScale:
        typeof parsed.textScale === 'number'
          ? Math.min(1.5, Math.max(0.75, parsed.textScale))
          : DEFAULT_PREFS.textScale,
      showEditor: typeof parsed.showEditor === 'boolean' ? parsed.showEditor : true,
      showPrerequisites:
        typeof parsed.showPrerequisites === 'boolean' ? parsed.showPrerequisites : true,
      showLedger: typeof parsed.showLedger === 'boolean' ? parsed.showLedger : true,
      showQuickAdd: typeof parsed.showQuickAdd === 'boolean' ? parsed.showQuickAdd : true,
      showCardReorder:
        typeof parsed.showCardReorder === 'boolean' ? parsed.showCardReorder : true,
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
      setShowLedger: (show) => setPrefs((prev) => ({ ...prev, showLedger: show })),
      setShowQuickAdd: (show) => setPrefs((prev) => ({ ...prev, showQuickAdd: show })),
      setShowCardReorder: (show) =>
        setPrefs((prev) => ({ ...prev, showCardReorder: show })),
    }),
    [prefs]
  );

  return <UiPreferencesContext.Provider value={value}>{children}</UiPreferencesContext.Provider>;
};

export function useUiPreferences(): UiPreferences {
  return useContext(UiPreferencesContext);
}
