import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Clock, Lightbulb, Sparkles } from 'lucide-react';
import type { Problem, SolveRecord } from '../types/problem';

interface ProblemPaneProps {
  problem: Problem;
  record?: SolveRecord;
}

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ProblemPane: React.FC<ProblemPaneProps> = ({ problem, record }) => {
  const [hintsOpen, setHintsOpen] = useState(false);

  return (
    <section
      id="problem-statement"
      className="pane problem-pane"
      aria-labelledby="problem-heading"
      tabIndex={-1}
    >
      <div className="problem-header">
        <div className="problem-meta-row">
          <span className="badge badge-neutral">NeetCode #{problem.id} / 150</span>
          <span className="badge badge-neutral">LC #{problem.leetcodeId}</span>
          <span className={`badge badge-diff-${problem.difficulty.toLowerCase()}`}>
            {problem.difficulty}
          </span>
          <span className="badge badge-category">{problem.category}</span>
        </div>

        <h1 id="problem-heading" className="problem-title">
          {problem.title}
        </h1>

        <div className="problem-submeta">
          <span className="submeta-item">
            <Clock size={14} aria-hidden="true" />
            Target: &le; {problem.recommendedMinutes} min
          </span>
          {record?.under20 && (
            <span className="submeta-item submeta-solved">
              <CheckCircle2 size={14} aria-hidden="true" />
              Solved under 20m ({Math.floor(record.bestTimeSeconds / 60)}m{' '}
              {record.bestTimeSeconds % 60}s)
            </span>
          )}
        </div>
      </div>

      <div className="problem-body">
        <p className="problem-statement-text">{renderFormattedText(problem.statement)}</p>

        <div className="examples-section">
          <h2 className="section-heading">Examples</h2>
          {problem.examples.map((ex, i) => (
            <div key={i} className="example-card">
              <div className="example-title">Example {i + 1}</div>
              <div className="example-line">
                <span className="example-label">Input:</span>{' '}
                <code>{ex.input}</code>
              </div>
              <div className="example-line">
                <span className="example-label">Output:</span>{' '}
                <code>{ex.output}</code>
              </div>
              {ex.explanation && (
                <div className="example-line">
                  <span className="example-label">Explanation:</span>{' '}
                  <span>{renderFormattedText(ex.explanation)}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="constraints-section">
          <h2 className="section-heading">Constraints</h2>
          <ul className="constraints-list">
            {problem.constraints.map((c, idx) => (
              <li key={idx}>
                <code>{c}</code>
              </li>
            ))}
          </ul>
        </div>

        {problem.hints.length > 0 && (
          <div className="hints-section">
            <button
              type="button"
              className="btn-disclosure"
              aria-expanded={hintsOpen}
              aria-controls="problem-hints-panel"
              onClick={() => setHintsOpen((prev) => !prev)}
            >
              {hintsOpen ? (
                <ChevronDown size={16} aria-hidden="true" />
              ) : (
                <ChevronRight size={16} aria-hidden="true" />
              )}
              <Lightbulb size={15} aria-hidden="true" />
              <span>Approach Hint ({problem.hints.length})</span>
              <span className="disclosure-note">Optional — try solving first</span>
            </button>
            {hintsOpen && (
              <div id="problem-hints-panel" className="hints-panel">
                <ul className="hints-list">
                  {problem.hints.map((h, i) => (
                    <li key={i}>
                      <Sparkles size={14} aria-hidden="true" className="hint-bullet" />
                      <span>{renderFormattedText(h)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
