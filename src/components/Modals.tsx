import React, { useEffect, useRef } from 'react';
import { X, Trophy, Trash2 } from 'lucide-react';
import type { Problem, SolveRecord } from '../types/problem';
import { NEET_CATEGORIES } from '../data/categories';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 id="shortcuts-title" className="drawer-title">
            Keyboard Shortcuts &amp; Accessibility
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="modal-body">
          <table className="shortcuts-table">
            <thead>
              <tr>
                <th>Shortcut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><kbd>Ctrl / Cmd</kbd> + <kbd>Enter</kbd></td>
                <td>Run sample &amp; custom test cases</td>
              </tr>
              <tr>
                <td><kbd>Ctrl / Cmd</kbd> + <kbd>Shift</kbd> + <kbd>Enter</kbd></td>
                <td>Submit and check all test cases (including hidden edge cases)</td>
              </tr>
              <tr>
                <td><kbd>Alt</kbd> + <kbd>T</kbd></td>
                <td>Start or pause the 20-minute sprint timer</td>
              </tr>
              <tr>
                <td><kbd>Alt</kbd> + <kbd>R</kbd></td>
                <td>Reset the sprint timer</td>
              </tr>
              <tr>
                <td><kbd>Ctrl / Cmd</kbd> + <kbd>K</kbd> or <kbd>Alt</kbd> + <kbd>P</kbd></td>
                <td>Open NeetCode 150 problem browser</td>
              </tr>
              <tr>
                <td><kbd>Ctrl</kbd> + <kbd>M</kbd></td>
                <td>Toggle Tab key between code indentation and keyboard focus movement (WCAG 2.1.2)</td>
              </tr>
              <tr>
                <td><kbd>Esc</kbd></td>
                <td>Close open dialogs or drawers</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface ProgressModalProps {
  isOpen: boolean;
  problems: Problem[];
  records: Record<number, SolveRecord>;
  onSelectProblem: (id: number) => void;
  onClearProgress: () => void;
  onClose: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  problems,
  records,
  onClearProgress,
  onClose,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const solvedList = Object.values(records).filter((r) => Boolean(r.solvedAt));
  const under20Count = solvedList.filter((r) => r.under20).length;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-dialog modal-dialog--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 id="progress-title" className="drawer-title">
            NeetCode 150 Sprint Progress
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close progress dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="progress-stats-grid">
            <div className="stat-card">
              <div className="stat-num">{solvedList.length} / 150</div>
              <div className="stat-label">Total Solved</div>
            </div>
            <div className="stat-card stat-card--highlight">
              <div className="stat-num">
                <Trophy size={18} aria-hidden="true" /> {under20Count}
              </div>
              <div className="stat-label">Solved Under 20 Min</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{Math.round((solvedList.length / 150) * 100)}%</div>
              <div className="stat-label">Completion</div>
            </div>
          </div>

          <h3 className="section-heading">By NeetCode 150 Category</h3>
          <div className="category-progress-grid">
            {NEET_CATEGORIES.map((cat) => {
              const catProblems = problems.filter((p) => p.category === cat.name);
              const catSolved = catProblems.filter((p) => records[p.id]?.solvedAt).length;
              const pct = Math.round((catSolved / cat.count) * 100);
              return (
                <div key={cat.name} className="cat-prog-item">
                  <div className="cat-prog-top">
                    <span>{cat.name}</span>
                    <span className="cat-prog-count">
                      {catSolved} / {cat.count}
                    </span>
                  </div>
                  <div className="cat-prog-bar" aria-hidden="true">
                    <div className="cat-prog-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="progress-footer">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClearProgress}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Reset All Progress</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
