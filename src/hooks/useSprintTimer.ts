import { useCallback, useEffect, useRef, useState } from 'react';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'expired';

export function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useSprintTimer(durationMinutes: number) {
  const totalSeconds = Math.min(20, Math.max(1, durationMinutes)) * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [announcement, setAnnouncement] = useState('');
  const lastAnnouncedRef = useRef<number | null>(null);

  // Reset when duration configuration changes while idle
  useEffect(() => {
    if (status === 'idle') {
      setRemainingSeconds(totalSeconds);
    }
  }, [totalSeconds, status]);

  useEffect(() => {
    if (status !== 'running') return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setStatus('expired');
          setAnnouncement('Time is up! Your under-20-minute sprint has ended.');
          return 0;
        }
        const next = prev - 1;
        if ((next === 600 || next === 300 || next === 60) && lastAnnouncedRef.current !== next) {
          lastAnnouncedRef.current = next;
          setAnnouncement(`${next / 60} minute${next === 60 ? '' : 's'} remaining in sprint.`);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [status]);

  const start = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'expired') return prev;
      if (prev !== 'running') {
        setAnnouncement('Sprint timer started.');
      }
      return 'running';
    });
  }, []);

  const pause = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'running') {
        setAnnouncement('Sprint timer paused.');
        return 'paused';
      }
      return prev;
    });
  }, []);

  const toggle = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'running') {
        setAnnouncement('Sprint timer paused.');
        return 'paused';
      }
      if (prev === 'idle' || prev === 'paused') {
        setAnnouncement('Sprint timer started.');
        return 'running';
      }
      return prev;
    });
  }, []);

  const reset = useCallback(
    (newMinutes?: number) => {
      const secs = Math.min(20, Math.max(1, newMinutes ?? durationMinutes)) * 60;
      lastAnnouncedRef.current = null;
      setRemainingSeconds(secs);
      setStatus('idle');
      setAnnouncement(`Sprint timer reset to ${secs / 60} minutes.`);
    },
    [durationMinutes],
  );

  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const progressPct = totalSeconds > 0 ? Math.round((remainingSeconds / totalSeconds) * 100) : 0;

  return {
    totalSeconds,
    remainingSeconds,
    elapsedSeconds,
    progressPct,
    status,
    announcement,
    formattedTime: formatTime(remainingSeconds),
    start,
    pause,
    toggle,
    reset,
  };
}
