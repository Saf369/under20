import React, { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { indentWithTab } from '@codemirror/commands';
import { keymap } from '@codemirror/view';
import { Play, Send, RotateCcw, Keyboard } from 'lucide-react';
import type { Language } from '../types/problem';
import type { ThemeMode } from '../hooks/usePreferences';

interface CodeEditorPaneProps {
  code: string;
  language: Language;
  theme: ThemeMode;
  tabMovesFocus: boolean;
  isRunning: boolean;
  pythonAvailable: boolean | null;
  cppAvailable: boolean | null;
  onChangeCode: (value: string) => void;
  onChangeLanguage: (lang: Language) => void;
  onToggleTabMovesFocus: () => void;
  onResetCode: () => void;
  onRunSamples: () => void;
  onSubmitAll: () => void;
}

export const CodeEditorPane: React.FC<CodeEditorPaneProps> = ({
  code,
  language,
  theme,
  tabMovesFocus,
  isRunning,
  pythonAvailable,
  cppAvailable,
  onChangeCode,
  onChangeLanguage,
  onToggleTabMovesFocus,
  onResetCode,
  onRunSamples,
  onSubmitAll,
}) => {
  const extensions = useMemo(() => {
    const langExt =
      language === 'javascript' ? javascript() : language === 'python' ? python() : cpp();
    const shortcutExt = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunSamples();
          return true;
        },
      },
      {
        key: 'Mod-Shift-Enter',
        run: () => {
          onSubmitAll();
          return true;
        },
      },
      {
        key: 'Ctrl-m',
        run: () => {
          onToggleTabMovesFocus();
          return true;
        },
      },
    ]);
    const list = [langExt, shortcutExt];
    if (!tabMovesFocus) {
      list.push(keymap.of([indentWithTab]));
    }
    return list;
  }, [language, tabMovesFocus, onRunSamples, onSubmitAll, onToggleTabMovesFocus]);

  return (
    <section
      id="code-editor-section"
      className="editor-section"
      aria-label="Code editor"
      tabIndex={-1}
    >
      <div className="editor-toolbar">
        <div className="editor-toolbar-left">
          <label htmlFor="lang-select" className="sr-only">
            Programming language
          </label>
          <select
            id="lang-select"
            className="select-compact"
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            aria-label="Programming language"
          >
            <option value="javascript">JavaScript (In-Browser)</option>
            <option value="python">
              Python 3 {pythonAvailable === false ? '(Server Offline)' : '(Local Runner)'}
            </option>
            <option value="cpp">
              C++20 {cppAvailable === false ? '(g++ Unavailable)' : '(g++ Compiler)'}
            </option>
          </select>

          <button
            type="button"
            className={`btn btn-ghost btn-sm ${tabMovesFocus ? 'btn-active' : ''}`}
            onClick={onToggleTabMovesFocus}
            aria-pressed={tabMovesFocus}
            title="Toggle whether Tab key indents code or moves keyboard focus (Ctrl+M)"
          >
            <Keyboard size={14} aria-hidden="true" />
            <span>{tabMovesFocus ? 'Tab: Moves Focus' : 'Tab: Indents'}</span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onResetCode}
            title="Reset editor to starter template"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span className="hide-mobile">Reset</span>
          </button>
        </div>

        <div className="editor-toolbar-right">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onRunSamples}
            disabled={isRunning}
            aria-label="Run visible sample test cases (Ctrl+Enter)"
            title="Run sample test cases (Ctrl+Enter)"
          >
            <Play size={14} aria-hidden="true" />
            <span>{isRunning ? 'Running...' : 'Run Tests'}</span>
          </button>

          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={onSubmitAll}
            disabled={isRunning}
            aria-label="Submit and check all test cases including hidden edge cases (Ctrl+Shift+Enter)"
            title="Submit all test cases including hidden edge cases (Ctrl+Shift+Enter)"
          >
            <Send size={14} aria-hidden="true" />
            <span>Submit</span>
          </button>
        </div>
      </div>

      {language === 'python' && pythonAvailable === false && (
        <div className="inline-notice" role="status">
          Python 3 runner endpoint is not reachable. Run with <code>npm run dev</code> for Python execution, or switch to JavaScript for instant in-browser execution.
        </div>
      )}

      {language === 'cpp' && cppAvailable === false && (
        <div className="inline-notice" role="status">
          C++ compiler (<code>g++</code>) is unavailable or the dev server is offline. Run with <code>npm run dev</code> with <code>g++</code> installed, or switch to JavaScript.
        </div>
      )}

      <div className="editor-wrapper" aria-label="Source code input">
        <CodeMirror
          value={code}
          height="100%"
          theme={theme === 'light' ? 'light' : oneDark}
          extensions={extensions}
          onChange={onChangeCode}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            foldGutter: true,
            bracketMatching: true,
            autocompletion: true,
            indentOnInput: true,
            tabSize: 4,
          }}
        />
      </div>
    </section>
  );
};
