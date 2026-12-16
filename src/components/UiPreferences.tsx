import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const UI_PREFS_STORAGE_KEY = 'multiverse_codex_ui_prefs_v1';

export interface UiPreferences {
  textScale: number;
  showEditor: boolean;
  showPrerequisites: boolean;
  showLedger: boolean;
  setTextScale: (scale: number) => void;
  setShowEditor: (show: boolean) => void;
  setShowPrerequisites: (show: boolean) => void;
  setShowLedger: (show: boolean) => void;
}

const DEFAULT_PREFS = {
  textScale: 1,
  showEditor: true,
  showPrerequisites: true,
  showLedger: true,
};

const UiPreferencesContext = createContext<UiPreferences>({
  ...DEFAULT_PREFS,
  setTextScale: () => {},
  setShowEditor: () => {},
  setShowPrerequisites: () => {},
  setShowLedger: () => {},
});

function loadStoredPrefs(): typeof DEFAULT_PREFS {
  try {
    const raw = localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<typeof DEFAULT_PREFS>;
    return {
      textScale:
        typeof parsed.textScale === 'number'
          ? Math.min(1.5, Math.max(0.75, parsed.textScale))
          : DEFAULT_PREFS.textScale,
      showEditor: typeof parsed.showEditor === 'boolean' ? parsed.showEditor : true,
      showPrerequisites:
        typeof parsed.showPrerequisites === 'boolean' ? parsed.showPrerequisites : true,
      showLedger: typeof parsed.showLedger === 'boolean' ? parsed.showLedger : true,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export const UiPreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState(loadStoredPrefs);

  useEffect(() => {
    try {
      localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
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
    }),
    [prefs]
  );

  return <UiPreferencesContext.Provider value={value}>{children}</UiPreferencesContext.Provider>;
};

export function useUiPreferences(): UiPreferences {
  return useContext(UiPreferencesContext);
}
