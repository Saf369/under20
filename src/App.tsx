import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Shuffle,
  HelpCircle,
  Trophy,
  Sun,
  Moon,
  Contrast,
  Type,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { NEET_150_PROBLEMS, PROBLEM_BY_ID } from './data/neet150';
import type { Language, RunSummary, TestCase } from './types/problem';
import { usePreferences, type FontScale, type ThemeMode } from './hooks/usePreferences';
import { useSprintTimer } from './hooks/useSprintTimer';
import { loadSavedCode, saveCode, useProgress } from './hooks/useProgress';
import { executeProblemTests } from './runner/executeTests';
import { TimerBar } from './components/TimerBar';
import { ProblemPane } from './components/ProblemPane';
import { CodeEditorPane } from './components/CodeEditorPane';
import { DiagnosticsPane } from './components/DiagnosticsPane';
import { ProblemDrawer } from './components/ProblemDrawer';
import { ProgressModal, ShortcutsModal } from './components/Modals';

const CURRENT_PROBLEM_KEY = 'under20_current_problem_v1';

export function App() {
  const { prefs, updatePref } = usePreferences();
  const timer = useSprintTimer(prefs.timerMinutes);
  const { records, recordAttempt, clearProgress } = useProgress();

  const [currentProblemId, setCurrentProblemId] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(CURRENT_PROBLEM_KEY));
      if (saved >= 1 && saved <= 150) return saved;
    } catch {
      // ignore
    }
    return 1;
  });

  const problem = useMemo(
    () => PROBLEM_BY_ID.get(currentProblemId) ?? NEET_150_PROBLEMS[0],
    [currentProblemId],
  );

  const [code, setCode] = useState<string>(() =>
    loadSavedCode(problem.id, prefs.language, problem.starterCode[prefs.language]),
  );
  const [customCasesByProblem, setCustomCasesByProblem] = useState<Record<number, TestCase[]>>({});
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [solveTimeSeconds, setSolveTimeSeconds] = useState<number | null>(null);
  const [pythonAvailable, setPythonAvailable] = useState<boolean | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);

  // Check Python runner endpoint availability once
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setPythonAvailable(Boolean(d?.python)))
      .catch(() => setPythonAvailable(false));
  }, []);

  // Sync saved code when problem or language changes
  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_PROBLEM_KEY, String(problem.id));
    } catch {
      // ignore
    }
    setCode(loadSavedCode(problem.id, prefs.language, problem.starterCode[prefs.language]));
    setSummary(null);
    setSolveTimeSeconds(null);
  }, [problem, prefs.language]);

  const handleCodeChange = useCallback(
    (newCode: string) => {
      setCode(newCode);
      saveCode(problem.id, prefs.language, newCode);
      // Auto-start sprint timer on first edit when timer is idle
      if (timer.status === 'idle') {
        timer.start();
      }
    },
    [problem.id, prefs.language, timer],
  );

  const handleSelectProblem = useCallback(
    (id: number) => {
      setCurrentProblemId(id);
      timer.reset(prefs.timerMinutes);
    },
    [timer, prefs.timerMinutes],
  );

  const handlePickRandom = useCallback(() => {
    const unsolved = NEET_150_PROBLEMS.filter((p) => !records[p.id]?.solvedAt && p.id !== problem.id);
    const pool = unsolved.length > 0 ? unsolved : NEET_150_PROBLEMS.filter((p) => p.id !== problem.id);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? NEET_150_PROBLEMS[0];
    handleSelectProblem(chosen.id);
    timer.start();
  }, [records, problem.id, handleSelectProblem, timer]);

  const customCases = customCasesByProblem[problem.id] ?? [];

  const handleRun = useCallback(
    async (mode: 'sample' | 'submit') => {
      if (isRunning) return;
      if (timer.status === 'idle') {
        timer.start();
      }
      setIsRunning(true);
      const cases =
        mode === 'sample'
          ? [...problem.testCases.filter((c) => !c.isHidden), ...customCases]
          : [...problem.testCases, ...customCases];

      const res = await executeProblemTests(problem, code, prefs.language, cases, mode);
      setSummary(res);
      setIsRunning(false);

      if (mode === 'submit' && !res.compileOrSetupError) {
        const elapsed = timer.elapsedSeconds;
        recordAttempt(problem.id, res.allPassed, elapsed, prefs.language);
        if (res.allPassed) {
          setSolveTimeSeconds(elapsed);
          timer.pause();
        }
      }
    },
    [isRunning, timer, problem, customCases, code, prefs.language, recordAttempt],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen((o) => !o);
      } else if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setDrawerOpen((o) => !o);
      } else if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        timer.toggle();
      } else if (e.altKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        timer.reset(prefs.timerMinutes);
      } else if (mod && e.shiftKey && e.key === 'Enter') {
        e.preventDefault();
        handleRun('submit');
      } else if (mod && e.key === 'Enter') {
        e.preventDefault();
        handleRun('sample');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [timer, prefs.timerMinutes, handleRun]);

  const cycleTheme = () => {
    const order: ThemeMode[] = ['dark', 'light', 'high-contrast'];
    const next = order[(order.indexOf(prefs.theme) + 1) % order.length];
    updatePref('theme', next);
  };

  const cycleFont = () => {
    const order: FontScale[] = ['sm', 'md', 'lg', 'xl'];
    const next = order[(order.indexOf(prefs.fontScale) + 1) % order.length];
    updatePref('fontScale', next);
  };

  const solvedCount = Object.values(records).filter((r) => Boolean(r.solvedAt)).length;
  const under20Count = Object.values(records).filter((r) => r.under20).length;

  return (
    <div className="app-shell">
      <div className="skip-links">
        <a href="#problem-statement" className="skip-link">
          Skip to problem statement
        </a>
        <a href="#code-editor-section" className="skip-link">
          Skip to code editor
        </a>
        <a href="#test-diagnostics" className="skip-link">
          Skip to test results
        </a>
      </div>

      <header className="top-header">
        <div className="header-left">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              &lt;20
            </span>
            <span className="brand-name">Under20</span>
            <span className="brand-tag">NeetCode 150</span>
          </div>

          <div className="problem-nav-group">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => handleSelectProblem(Math.max(1, problem.id - 1))}
              disabled={problem.id <= 1}
              aria-label="Previous NeetCode 150 problem"
              title="Previous problem"
            >
              <ChevronLeft size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm problem-picker-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Browse NeetCode 150 problems. Current: #${problem.id} ${problem.title}`}
              title="Browse all 150 NeetCode problems (Ctrl+K)"
            >
              <BookOpen size={14} aria-hidden="true" />
              <span className="picker-label">
                #{problem.id} {problem.title}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => handleSelectProblem(Math.min(150, problem.id + 1))}
              disabled={problem.id >= 150}
              aria-label="Next NeetCode 150 problem"
              title="Next problem"
            >
              <ChevronRight size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handlePickRandom}
              title="Jump to a random unsolved NeetCode 150 problem & start timer"
            >
              <Shuffle size={14} aria-hidden="true" />
              <span className="hide-mobile">Random Sprint</span>
            </button>
          </div>
        </div>

        <div className="header-center">
          <TimerBar
            formattedTime={timer.formattedTime}
            remainingSeconds={timer.remainingSeconds}
            progressPct={timer.progressPct}
            status={timer.status}
            timerMinutes={prefs.timerMinutes}
            announcement={timer.announcement}
            onToggle={timer.toggle}
            onReset={() => timer.reset(prefs.timerMinutes)}
            onChangeDuration={(mins) => {
              updatePref('timerMinutes', mins);
              timer.reset(mins);
            }}
          />
        </div>

        <div className="header-right">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setProgressOpen(true)}
            aria-label={`Sprint progress: ${solvedCount} of 150 solved, ${under20Count} under 20 minutes`}
            title="View NeetCode 150 progress"
          >
            <Trophy size={14} aria-hidden="true" />
            <span>
              {solvedCount}/150
            </span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={cycleTheme}
            aria-label={`Theme: ${prefs.theme}. Click to switch theme`}
            title={`Theme: ${prefs.theme}`}
          >
            {prefs.theme === 'dark' ? (
              <Moon size={15} aria-hidden="true" />
            ) : prefs.theme === 'light' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Contrast size={15} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={cycleFont}
            aria-label={`Font size: ${prefs.fontScale}. Click to cycle text size`}
            title={`Text size: ${prefs.fontScale.toUpperCase()}`}
          >
            <Type size={15} aria-hidden="true" />
            <span className="font-badge">{prefs.fontScale.toUpperCase()}</span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShortcutsOpen(true)}
            aria-label="Keyboard shortcuts and accessibility help"
            title="Keyboard shortcuts"
          >
            <HelpCircle size={15} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="workspace-grid">
        <ProblemPane problem={problem} record={records[problem.id]} />

        <div className="right-column">
          <CodeEditorPane
            code={code}
            language={prefs.language}
            theme={prefs.theme}
            tabMovesFocus={prefs.tabMovesFocus}
            isRunning={isRunning}
            pythonAvailable={pythonAvailable}
            onChangeCode={handleCodeChange}
            onChangeLanguage={(lang: Language) => updatePref('language', lang)}
            onToggleTabMovesFocus={() => updatePref('tabMovesFocus', !prefs.tabMovesFocus)}
            onResetCode={() => {
              const starter = problem.starterCode[prefs.language];
              setCode(starter);
              saveCode(problem.id, prefs.language, starter);
            }}
            onRunSamples={() => handleRun('sample')}
            onSubmitAll={() => handleRun('submit')}
          />

          <DiagnosticsPane
            problem={problem}
            summary={summary}
            isRunning={isRunning}
            customCases={customCases}
            solveTimeSeconds={solveTimeSeconds}
            onAddCustomCase={(tc) =>
              setCustomCasesByProblem((prev) => ({
                ...prev,
                [problem.id]: [...(prev[problem.id] ?? []), tc],
              }))
            }
            onRemoveCustomCase={(id) =>
              setCustomCasesByProblem((prev) => ({
                ...prev,
                [problem.id]: (prev[problem.id] ?? []).filter((c) => c.id !== id),
              }))
            }
          />
        </div>
      </main>

      <ProblemDrawer
        isOpen={drawerOpen}
        problems={NEET_150_PROBLEMS}
        currentProblemId={problem.id}
        records={records}
        onSelectProblem={handleSelectProblem}
        onPickRandom={handlePickRandom}
        onClose={() => setDrawerOpen(false)}
      />

      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <ProgressModal
        isOpen={progressOpen}
        problems={NEET_150_PROBLEMS}
        records={records}
        onSelectProblem={handleSelectProblem}
        onClearProgress={clearProgress}
        onClose={() => setProgressOpen(false)}
      />
    </div>
  );
}

export default App;
