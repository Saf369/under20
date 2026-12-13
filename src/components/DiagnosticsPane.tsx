import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Trash2,
  Filter,
  Terminal,
  FlaskConical,
  Trophy,
  PartyPopper,
  GitBranch,
  ExternalLink,
  Settings,
} from 'lucide-react';
import type { Problem, RunSummary, TestCase } from '../types/problem';
import { formatInputDisplay, formatValue } from '../runner/comparator';

export interface GitHubSyncStatus {
  state: 'idle' | 'saving' | 'saved' | 'error';
  pushedToGithub?: boolean;
  filePath?: string;
  githubUrl?: string;
  needsAuth?: boolean;
  message?: string;
}

interface DiagnosticsPaneProps {
  problem: Problem;
  summary: RunSummary | null;
  isRunning: boolean;
  customCases: TestCase[];
  solveTimeSeconds: number | null;
  githubSync: GitHubSyncStatus;
  onAddCustomCase: (tc: TestCase) => void;
  onRemoveCustomCase: (id: string) => void;
  onRetryGithubSave: () => void;
  onOpenGithubSettings: () => void;
}

export const DiagnosticsPane: React.FC<DiagnosticsPaneProps> = ({
  problem,
  summary,
  isRunning,
  customCases,
  solveTimeSeconds,
  githubSync,
  onAddCustomCase,
  onRemoveCustomCase,
  onRetryGithubSave,
  onOpenGithubSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'results' | 'cases'>('results');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failingOnly, setFailingOnly] = useState(false);

  // Custom test case form state
  const [customInputText, setCustomInputText] = useState('');
  const [customExpectedText, setCustomExpectedText] = useState('');
  const [customError, setCustomError] = useState('');

  // Auto-switch to Results tab and focus first failing case whenever a new run arrives
  useEffect(() => {
    if (!summary) return;
    setActiveTab('results');
    if (summary.firstFailureIndex >= 0) {
      setSelectedIndex(summary.firstFailureIndex);
    } else {
      setSelectedIndex(0);
    }
  }, [summary]);

  // Reset custom form when switching problems
  useEffect(() => {
    setCustomError('');
    const sample = problem.testCases[0];
    if (sample) {
      setCustomInputText(JSON.stringify(sample.input));
      setCustomExpectedText(JSON.stringify(sample.expected));
    }
    setSelectedIndex(0);
    setFailingOnly(false);
  }, [problem]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomError('');
    try {
      const parsedInput = JSON.parse(customInputText);
      if (!Array.isArray(parsedInput)) {
        setCustomError('Input must be a JSON array of positional arguments (e.g. [[2,7,11,15], 9]).');
        return;
      }
      const parsedExpected = JSON.parse(customExpectedText);
      const id = `custom-${Date.now()}`;
      onAddCustomCase({
        id,
        label: `Custom #${customCases.length + 1}`,
        input: parsedInput,
        expected: parsedExpected,
        isHidden: false,
      });
    } catch (err) {
      setCustomError(`Invalid JSON: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const visibleSamples = [...problem.testCases.filter((c) => !c.isHidden), ...customCases];
  const hiddenCount = problem.testCases.filter((c) => c.isHidden).length;

  const displayedResults =
    summary?.results.filter((r) => (!failingOnly ? true : !r.passed)) ?? [];
  const activeResult =
    summary && summary.results[selectedIndex]
      ? summary.results[selectedIndex]
      : displayedResults[0] ?? null;

  return (
    <section
      id="test-diagnostics"
      className="diagnostics-section"
      aria-label="Test cases and failing case diagnostics"
      tabIndex={-1}
    >
      <div className="diag-header">
        <div className="tablist" role="tablist" aria-label="Test panel views">
          <button
            type="button"
            role="tab"
            id="tab-results"
            aria-selected={activeTab === 'results'}
            aria-controls="panel-results"
            className={`tab-btn ${activeTab === 'results' ? 'tab-btn--active' : ''}`}
            onClick={() => setActiveTab('results')}
          >
            <Terminal size={14} aria-hidden="true" />
            <span>Test Results</span>
            {summary && !summary.compileOrSetupError && (
              <span className={`tab-pill ${summary.allPassed ? 'pill-pass' : 'pill-fail'}`}>
                {summary.passedCount}/{summary.totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            id="tab-cases"
            aria-selected={activeTab === 'cases'}
            aria-controls="panel-cases"
            className={`tab-btn ${activeTab === 'cases' ? 'tab-btn--active' : ''}`}
            onClick={() => setActiveTab('cases')}
          >
            <FlaskConical size={14} aria-hidden="true" />
            <span>Test Cases ({visibleSamples.length} + {hiddenCount} hidden)</span>
          </button>
        </div>
      </div>

      {/* Screen reader live announcement for run status */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isRunning
          ? 'Running test cases...'
          : summary
            ? summary.compileOrSetupError
              ? `Setup or syntax error: ${summary.compileOrSetupError}`
              : summary.allPassed
                ? `All ${summary.totalCount} test cases passed.`
                : `${summary.failedCount} of ${summary.totalCount} test cases failed. First failure: ${summary.results[summary.firstFailureIndex]?.label ?? ''}.`
            : ''}
      </div>

      {activeTab === 'results' && (
        <div
          id="panel-results"
          role="tabpanel"
          aria-labelledby="tab-results"
          className="diag-body"
        >
          {!summary && !isRunning && (
            <div className="empty-state">
              <p>
                Click <strong>Run Tests</strong> (<kbd>Ctrl+Enter</kbd>) to check sample cases, or{' '}
                <strong>Submit</strong> (<kbd>Ctrl+Shift+Enter</kbd>) to run all {problem.testCases.length} test cases including hidden edge cases.
              </p>
            </div>
          )}

          {isRunning && (
            <div className="empty-state">
              <p>Executing test suite...</p>
            </div>
          )}

          {summary && !isRunning && summary.compileOrSetupError && (
            <div className="verdict-banner verdict-error" role="alert">
              <div className="verdict-title-row">
                <AlertCircle size={18} aria-hidden="true" />
                <strong>Syntax / Setup Error</strong>
              </div>
              <pre className="error-pre">{summary.compileOrSetupError}</pre>
            </div>
          )}

          {summary && !isRunning && !summary.compileOrSetupError && (
            <>
              <div
                className={`verdict-banner ${summary.allPassed ? 'verdict-pass' : 'verdict-fail'}`}
                role="status"
              >
                <div className="verdict-title-row">
                  {summary.allPassed ? (
                    summary.mode === 'submit' ? (
                      <PartyPopper size={20} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    )
                  ) : (
                    <XCircle size={18} aria-hidden="true" />
                  )}
                  <strong>
                    {summary.allPassed
                      ? summary.mode === 'submit'
                        ? `Hurray! ACCEPTED — All ${summary.totalCount} test cases passed!`
                        : `ACCEPTED — All ${summary.totalCount} sample test cases passed`
                      : `FAILED — ${summary.failedCount} of ${summary.totalCount} test cases failed`}
                  </strong>
                  <span className="verdict-runtime">({summary.totalRuntimeMs} ms)</span>
                </div>

                {summary.allPassed && summary.mode === 'submit' && solveTimeSeconds !== null && (
                  <div className="verdict-subline">
                    <Trophy size={14} aria-hidden="true" />
                    <span>
                      {solveTimeSeconds <= 20 * 60
                        ? `Timer stopped — Solved Under 20 Minutes! (${Math.floor(solveTimeSeconds / 60)}m ${solveTimeSeconds % 60}s)`
                        : `Timer stopped — Solved in ${Math.floor(solveTimeSeconds / 60)}m ${solveTimeSeconds % 60}s`}
                    </span>
                  </div>
                )}

                {summary.allPassed && summary.mode === 'submit' && githubSync.state !== 'idle' && (
                  <div className="gh-sync-result" role="status">
                    <GitBranch size={14} aria-hidden="true" />
                    {githubSync.state === 'saving' && (
                      <span>Saving solution to file &amp; pushing to GitHub...</span>
                    )}
                    {githubSync.state !== 'saving' && (
                      <div className="gh-sync-details">
                        <span>{githubSync.message}</span>
                        <div className="gh-sync-actions">
                          {githubSync.githubUrl && (
                            <a
                              href={githubSync.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-ghost btn-sm"
                            >
                              <ExternalLink size={13} aria-hidden="true" />
                              <span>View on GitHub</span>
                            </a>
                          )}
                          {!githubSync.pushedToGithub && (
                            <>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={onOpenGithubSettings}
                              >
                                <Settings size={13} aria-hidden="true" />
                                <span>Configure GitHub Sync</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={onRetryGithubSave}
                              >
                                <span>Retry Push</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!summary.allPassed && (
                  <div className="verdict-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => setSelectedIndex(summary.firstFailureIndex)}
                    >
                      Jump to First Failure
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm btn-ghost ${failingOnly ? 'btn-active' : ''}`}
                      onClick={() => setFailingOnly((f) => !f)}
                      aria-pressed={failingOnly}
                    >
                      <Filter size={13} aria-hidden="true" />
                      <span>Failing Only ({summary.failedCount})</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="case-pills" role="list" aria-label="Test case outcomes">
                {summary.results.map((r, idx) => {
                  if (failingOnly && r.passed) return null;
                  const isSelected = activeResult?.caseId === r.caseId;
                  return (
                    <button
                      key={r.caseId}
                      type="button"
                      role="listitem"
                      className={`case-pill ${r.passed ? 'case-pill--pass' : 'case-pill--fail'} ${isSelected ? 'case-pill--selected' : ''}`}
                      onClick={() => setSelectedIndex(idx)}
                      aria-current={isSelected ? 'true' : undefined}
                    >
                      {r.passed ? (
                        <CheckCircle2 size={13} aria-hidden="true" />
                      ) : (
                        <XCircle size={13} aria-hidden="true" />
                      )}
                      <span>
                        {r.isHidden ? `Hidden #${idx + 1}` : r.label}
                      </span>
                      <span className="sr-only">{r.passed ? 'PASS' : 'FAIL'}</span>
                    </button>
                  );
                })}
              </div>

              {activeResult && (
                <div className="case-detail-card">
                  <div className="case-detail-header">
                    <span className={`status-tag ${activeResult.passed ? 'status-pass' : 'status-fail'}`}>
                      {activeResult.passed ? 'PASS' : 'FAIL'}
                    </span>
                    <span className="case-detail-name">
                      {activeResult.isHidden ? 'Hidden Edge Case' : activeResult.label}
                    </span>
                    <span className="case-detail-time">{activeResult.runtimeMs} ms</span>
                  </div>

                  {!activeResult.passed && activeResult.diffHint && (
                    <div className="diff-callout" role="alert">
                      <strong>Failing Reason:</strong> {activeResult.diffHint}
                    </div>
                  )}

                  <div className="io-grid">
                    <div className="io-row">
                      <div className="io-label">Input</div>
                      <pre className="io-value">{activeResult.inputDisplay}</pre>
                    </div>
                    <div className="io-row">
                      <div className="io-label">Expected</div>
                      <pre className="io-value">{activeResult.expectedDisplay}</pre>
                    </div>
                    <div className="io-row">
                      <div className="io-label">Your Output</div>
                      <pre className={`io-value ${!activeResult.passed ? 'io-value--wrong' : ''}`}>
                        {activeResult.actualDisplay}
                      </pre>
                    </div>
                    {activeResult.stdout && (
                      <div className="io-row">
                        <div className="io-label">Stdout</div>
                        <pre className="io-value">{activeResult.stdout}</pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === 'cases' && (
        <div
          id="panel-cases"
          role="tabpanel"
          aria-labelledby="tab-cases"
          className="diag-body"
        >
          <div className="sample-cases-list">
            {visibleSamples.map((tc) => {
              const isCustom = tc.id.startsWith('custom-');
              return (
                <div key={tc.id} className="sample-case-item">
                  <div className="sample-case-top">
                    <strong>{tc.label}</strong>
                    {isCustom && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onRemoveCustomCase(tc.id)}
                        aria-label={`Remove ${tc.label}`}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className="sample-case-io">
                    <div>
                      <span className="io-label-inline">Input:</span>{' '}
                      <code>{formatInputDisplay(problem, tc.input)}</code>
                    </div>
                    <div>
                      <span className="io-label-inline">Expected:</span>{' '}
                      <code>{formatValue(tc.expected)}</code>
                    </div>
                  </div>
                </div>
              );
            })}
            <p className="hidden-note">
              + {hiddenCount} hidden edge-case test(s) are checked automatically when you click <strong>Submit</strong>.
            </p>
          </div>

          <form className="custom-case-form" onSubmit={handleAddCustom}>
            <h3 className="custom-form-title">Add Custom Test Case</h3>
            <div className="form-grid">
              <label className="form-field">
                <span>Arguments (JSON array)</span>
                <input
                  type="text"
                  value={customInputText}
                  onChange={(e) => setCustomInputText(e.target.value)}
                  placeholder='e.g. [[2, 7, 11, 15], 9]'
                />
              </label>
              <label className="form-field">
                <span>Expected Output (JSON)</span>
                <input
                  type="text"
                  value={customExpectedText}
                  onChange={(e) => setCustomExpectedText(e.target.value)}
                  placeholder="e.g. [0, 1]"
                />
              </label>
            </div>
            {customError && (
              <div className="form-error" role="alert">
                {customError}
              </div>
            )}
            <button type="submit" className="btn btn-secondary btn-sm">
              <Plus size={14} aria-hidden="true" />
              <span>Add Test Case</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
