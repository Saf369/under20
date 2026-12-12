import { useCallback, useEffect, useState } from 'react';
import type { Language, SolveRecord } from '../types/problem';

const PROGRESS_KEY = 'under20_progress_v1';
const CODE_PREFIX = 'under20_code_v1_';

export function useProgress() {
  const [records, setRecords] = useState<Record<number, SolveRecord>>(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(records));
    } catch {
      // ignore
    }
  }, [records]);

  const recordAttempt = useCallback(
    (problemId: number, passed: boolean, elapsedSeconds: number, language: Language) => {
      setRecords((prev) => {
        const existing = prev[problemId];
        if (!passed) {
          if (!existing) {
            return {
              ...prev,
              [problemId]: {
                problemId,
                solvedAt: '',
                bestTimeSeconds: Infinity,
                under20: false,
                language,
                attempts: 1,
              },
            };
          }
          return {
            ...prev,
            [problemId]: { ...existing, attempts: existing.attempts + 1 },
          };
        }

        const under20 = elapsedSeconds <= 20 * 60;
        const prevBest = existing?.bestTimeSeconds ?? Infinity;
        const bestTimeSeconds = Math.min(prevBest, elapsedSeconds);
        return {
          ...prev,
          [problemId]: {
            problemId,
            solvedAt: existing?.solvedAt || new Date().toISOString(),
            bestTimeSeconds,
            under20: Boolean(existing?.under20 || under20),
            language,
            attempts: (existing?.attempts ?? 0) + 1,
          },
        };
      });
    },
    [],
  );

  const clearProgress = useCallback(() => {
    setRecords({});
  }, []);

  return { records, recordAttempt, clearProgress };
}

export function loadSavedCode(problemId: number, language: Language, fallback: string): string {
  try {
    const val = localStorage.getItem(`${CODE_PREFIX}${problemId}_${language}`);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function saveCode(problemId: number, language: Language, code: string): void {
  try {
    localStorage.setItem(`${CODE_PREFIX}${problemId}_${language}`, code);
  } catch {
    // ignore
  }
}
