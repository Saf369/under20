import { useEffect, useState } from 'react';
import type { Language } from '../types/problem';

export type ThemeMode = 'dark' | 'light' | 'high-contrast';
export type FontScale = 'sm' | 'md' | 'lg' | 'xl';

export interface UserPreferences {
  theme: ThemeMode;
  fontScale: FontScale;
  language: Language;
  tabMovesFocus: boolean;
  timerMinutes: number; // 10, 15, or 20
  githubAutoSave: boolean;
  githubRepo: string;
  githubBranch: string;
  githubToken: string;
}

const STORAGE_KEY = 'under20_preferences_v1';

const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  fontScale: 'md',
  language: 'javascript',
  tabMovesFocus: false,
  timerMinutes: 20,
  githubAutoSave: true,
  githubRepo: '',
  githubBranch: 'main',
  githubToken: '',
};

export function usePreferences() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PREFS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.fontScale = prefs.fontScale;
  }, [prefs]);

  const updatePref = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  return { prefs, updatePref };
}
