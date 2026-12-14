import { createContext, useContext } from 'react';

export interface UiPrefs {
  textScale: number;
  editorVisible: boolean;
  prereqsVisible: boolean;
}

export const UiPrefsContext = createContext<UiPrefs>({
  textScale: 100,
  editorVisible: true,
  prereqsVisible: true,
});

export function useUiPrefs(): UiPrefs {
  return useContext(UiPrefsContext);
}

export const UiPrefsProvider = UiPrefsContext.Provider;
