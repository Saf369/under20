import React from 'react';
import { Play, Pause, RotateCcw, Clock, AlertTriangle } from 'lucide-react';
import type { TimerStatus } from '../hooks/useSprintTimer';

interface TimerBarProps {
  formattedTime: string;
  remainingSeconds: number;
  progressPct: number;
  status: TimerStatus;
  timerMinutes: number;
  announcement: string;
  onToggle: () => void;
  onReset: () => void;
  onChangeDuration: (minutes: number) => void;
}

export const TimerBar: React.FC<TimerBarProps> = ({
  formattedTime,
  remainingSeconds,
  progressPct,
  status,
  timerMinutes,
  announcement,
  onToggle,
  onReset,
  onChangeDuration,
}) => {
  const urgency =
    status === 'expired'
      ? 'expired'
      : remainingSeconds <= 60
        ? 'critical'
        : remainingSeconds <= 300
          ? 'warning'
          : 'normal';

  const statusLabel =
    status === 'idle'
      ? 'Ready'
      : status === 'running'
        ? 'Running'
        : status === 'paused'
          ? 'Paused'
          : 'Time Up';

  return (
    <div className={`timer-bar timer-bar--${urgency}`} role="region" aria-label="Under-20 sprint timer">
      <div className="timer-readout">
        {urgency === 'critical' || urgency === 'expired' ? (
          <AlertTriangle size={16} aria-hidden="true" className="timer-icon" />
        ) : (
          <Clock size={16} aria-hidden="true" className="timer-icon" />
        )}
        <span className="timer-digits" aria-label={`Time remaining ${formattedTime}`}>
          {formattedTime}
        </span>
        <span className="timer-status-badge">{statusLabel}</span>
      </div>

      <div
        className="timer-progress-track"
        role="progressbar"
        aria-label="Remaining sprint time"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPct}
      >
        <div className="timer-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="timer-actions">
        <label htmlFor="sprint-duration-select" className="sr-only">
          Sprint duration
        </label>
        <select
          id="sprint-duration-select"
          className="select-compact"
          value={timerMinutes}
          onChange={(e) => onChangeDuration(Number(e.target.value))}
          aria-label="Sprint duration in minutes"
          title="Sprint duration (max 20 min)"
        >
          <option value={20}>20m</option>
          <option value={15}>15m</option>
          <option value={10}>10m</option>
        </select>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onToggle}
          disabled={status === 'expired'}
          aria-label={status === 'running' ? 'Pause timer (Alt+T)' : 'Start timer (Alt+T)'}
          title={status === 'running' ? 'Pause timer (Alt+T)' : 'Start timer (Alt+T)'}
        >
          {status === 'running' ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{status === 'running' ? 'Pause' : 'Start'}</span>
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onReset}
          aria-label="Reset timer (Alt+R)"
          title="Reset timer (Alt+R)"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span className="hide-mobile">Reset</span>
        </button>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
};
