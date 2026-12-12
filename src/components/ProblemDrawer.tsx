import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Search, Shuffle, CheckCircle2, Clock } from 'lucide-react';
import type { Difficulty, NeetCategory, Problem, SolveRecord } from '../types/problem';
import { NEET_CATEGORIES } from '../data/categories';

interface ProblemDrawerProps {
  isOpen: boolean;
  problems: Problem[];
  currentProblemId: number;
  records: Record<number, SolveRecord>;
  onSelectProblem: (problemId: number) => void;
  onPickRandom: () => void;
  onClose: () => void;
}

export const ProblemDrawer: React.FC<ProblemDrawerProps> = ({
  isOpen,
  problems,
  currentProblemId,
  records,
  onSelectProblem,
  onPickRandom,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NeetCategory | 'All'>('All');
  const [diffFilter, setDiffFilter] = useState<Difficulty | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unsolved' | 'Solved' | 'Under20'>('All');

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    window.setTimeout(() => searchInputRef.current?.focus(), 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      const rec = records[p.id];
      const isSolved = Boolean(rec?.solvedAt);
      if (statusFilter === 'Unsolved' && isSolved) return false;
      if (statusFilter === 'Solved' && !isSolved) return false;
      if (statusFilter === 'Under20' && !rec?.under20) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        String(p.id) === q ||
        String(p.leetcodeId) === q
      );
    });
  }, [problems, query, categoryFilter, diffFilter, statusFilter, records]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="drawer-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <h2 id="drawer-title" className="drawer-title">
              NeetCode 150 Problem Bank
            </h2>
            <p className="drawer-subtitle">
              Strictly NeetCode 150 questions &bull; All timed for &le; 20 minutes
            </p>
          </div>
          <div className="drawer-header-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                onPickRandom();
                onClose();
              }}
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Random Unsolved</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              aria-label="Close problem bank"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="drawer-filters">
          <div className="search-box">
            <Search size={15} aria-hidden="true" className="search-icon" />
            <label htmlFor="problem-search" className="sr-only">
              Search NeetCode 150 problems
            </label>
            <input
              ref={searchInputRef}
              id="problem-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, NeetCode # (1-150), or LeetCode #..."
            />
          </div>

          <div className="filter-selects">
            <select
              aria-label="Filter by category"
              className="select-compact"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as NeetCategory | 'All')}
            >
              <option value="All">All 18 Categories (150)</option>
              {NEET_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by difficulty"
              className="select-compact"
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as Difficulty | 'All')}
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              aria-label="Filter by status"
              className="select-compact"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Unsolved' | 'Solved' | 'Under20')}
            >
              <option value="All">All Statuses</option>
              <option value="Unsolved">Unsolved</option>
              <option value="Under20">Solved Under 20m</option>
              <option value="Solved">Solved (Any Time)</option>
            </select>
          </div>
        </div>

        <div className="drawer-count" aria-live="polite">
          Showing {filtered.length} of {problems.length} NeetCode 150 problems
        </div>

        <ul className="problem-list" role="listbox" aria-label="NeetCode 150 problems">
          {filtered.map((p) => {
            const rec = records[p.id];
            const isCurrent = p.id === currentProblemId;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  className={`problem-list-item ${isCurrent ? 'problem-list-item--active' : ''}`}
                  onClick={() => {
                    onSelectProblem(p.id);
                    onClose();
                  }}
                >
                  <div className="pli-left">
                    <span className="pli-num">#{p.id}</span>{' '}
                    <div className="pli-main">
                      <span className="pli-title">{p.title}</span>{' '}
                      <span className="pli-cat">
                        {p.category} &bull; LC #{p.leetcodeId}
                      </span>
                    </div>
                  </div>

                  <div className="pli-right">
                    <span className="pli-time">
                      <Clock size={12} aria-hidden="true" />
                      {p.recommendedMinutes}m
                    </span>
                    <span className={`badge badge-diff-${p.difficulty.toLowerCase()}`}>
                      {p.difficulty}
                    </span>
                    {rec?.solvedAt && (
                      <span
                        className={`pli-solved ${rec.under20 ? 'pli-solved--u20' : ''}`}
                        title={rec.under20 ? 'Solved under 20 minutes' : 'Solved'}
                      >
                        <CheckCircle2 size={15} aria-hidden="true" />
                        <span className="sr-only">
                          {rec.under20 ? 'Solved under 20 minutes' : 'Solved'}
                        </span>
                      </span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="empty-state">No NeetCode 150 problems match your current filters.</li>
          )}
        </ul>
      </div>
    </div>
  );
};
