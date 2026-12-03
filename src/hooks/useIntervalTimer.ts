import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FeedbackSettings,
  IntervalConfig,
  TimerPhase,
  TimerStatus,
  WorkoutLog,
} from '../types/timer';
import { audioEngine } from '../utils/audio';

interface UseIntervalTimerProps {
  config: IntervalConfig;
  settings: FeedbackSettings;
  onWorkoutComplete: (log: WorkoutLog) => void;
}

export interface ActiveTimerSnapshot {
  status: TimerStatus;
  phase: TimerPhase;
  currentRound: number;
  totalRounds: number;
  remainingMs: number;
  phaseDurationMs: number;
  elapsedWorkoutSeconds: number;
  remainingWorkoutSeconds: number;
  phaseTitle: string;
  nextLabel: string;
}

export function useIntervalTimer({
  config,
  settings,
  onWorkoutComplete,
}: UseIntervalTimerProps) {
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [phase, setPhase] = useState<TimerPhase>('prepare');
  const [currentRound, setCurrentRound] = useState(1);
  const [remainingMs, setRemainingMs] = useState(config.prepareSeconds * 1000);
  const [phaseDurationMs, setPhaseDurationMs] = useState(
    Math.max(1, config.prepareSeconds) * 1000
  );
  const [completedLog, setCompletedLog] = useState<WorkoutLog | null>(null);

  const statusRef = useRef<TimerStatus>('idle');
  const phaseRef = useRef<TimerPhase>('prepare');
  const roundRef = useRef(1);
  const endTimeRef = useRef<number>(0);
  const phaseDurationRef = useRef<number>(1000);
  const startedAtRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const totalPausedMsRef = useRef<number>(0);
  const lastAnnouncedSecondRef = useRef<number | null>(null);
  const halfwayFiredRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);

  const configRef = useRef(config);
  configRef.current = config;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const onCompleteRef = useRef(onWorkoutComplete);
  onCompleteRef.current = onWorkoutComplete;

  const resolvePhaseMessage = useCallback(
    (targetPhase: TimerPhase, roundIndex: number) => {
      const cfg = configRef.current;
      const st = settingsRef.current;
      const custom = cfg.messages ?? {};

      if (targetPhase === 'prepare') {
        return custom.prepare?.trim() || st.messages.prepare;
      }
      if (targetPhase === 'work') {
        const base = custom.work?.trim() || st.messages.work;
        if (st.announceRoundNumber) {
          return `${base}. Série ${roundIndex} sur ${cfg.rounds}`;
        }
        return base;
      }
      return custom.rest?.trim() || st.messages.rest;
    },
    []
  );

  const resolveDisplayTitle = useCallback((targetPhase: TimerPhase) => {
    const cfg = configRef.current;
    const st = settingsRef.current;
    const custom = cfg.messages ?? {};
    if (targetPhase === 'prepare') {
      return custom.prepare?.trim() || st.messages.prepare;
    }
    if (targetPhase === 'work') {
      return custom.work?.trim() || st.messages.work;
    }
    return custom.rest?.trim() || st.messages.rest;
  }, []);

  const finishWorkout = useCallback((roundsCompleted: number, full: boolean) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const now = Date.now();
    const totalElapsedSec = Math.max(
      1,
      Math.round((now - startedAtRef.current - totalPausedMsRef.current) / 1000)
    );
    const cfg = configRef.current;
    const st = settingsRef.current;

    const log: WorkoutLog = {
      id: `log-${now}-${Math.random().toString(36).slice(2, 7)}`,
      completedAt: new Date(now).toISOString(),
      name: cfg.name.trim() || 'Séance libre',
      category: cfg.category,
      workSeconds: cfg.workSeconds,
      restSeconds: cfg.restSeconds,
      roundsCompleted,
      roundsPlanned: cfg.rounds,
      totalDurationSeconds: totalElapsedSec,
      completedFull: full,
    };

    statusRef.current = 'completed';
    setStatus('completed');
    setRemainingMs(0);
    setCompletedLog(log);

    const completeMsg = cfg.messages?.complete?.trim() || st.messages.complete;
    audioEngine.playWorkoutComplete(completeMsg, st);
    onCompleteRef.current(log);
  }, []);

  const enterPhase = useCallback(
    (nextPhase: TimerPhase, nextRound: number, silent = false) => {
      const cfg = configRef.current;
      const st = settingsRef.current;
      const durationSec =
        nextPhase === 'prepare'
          ? cfg.prepareSeconds
          : nextPhase === 'work'
            ? cfg.workSeconds
            : cfg.restSeconds;

      const durationMs = Math.max(1, durationSec) * 1000;
      const now = Date.now();

      phaseRef.current = nextPhase;
      roundRef.current = nextRound;
      phaseDurationRef.current = durationMs;
      endTimeRef.current = now + durationMs;
      lastAnnouncedSecondRef.current = null;
      halfwayFiredRef.current = false;

      setPhase(nextPhase);
      setCurrentRound(nextRound);
      setPhaseDurationMs(durationMs);
      setRemainingMs(durationMs);

      if (!silent) {
        const msg = resolvePhaseMessage(nextPhase, nextRound);
        audioEngine.playPhaseTransition(nextPhase, msg, st);
      }
    },
    [resolvePhaseMessage]
  );

  const advanceNext = useCallback(
    (silent = false) => {
      const cfg = configRef.current;
      const p = phaseRef.current;
      const r = roundRef.current;

      if (p === 'prepare') {
        enterPhase('work', 1, silent);
        return;
      }

      if (p === 'work') {
        if (r >= cfg.rounds) {
          finishWorkout(cfg.rounds, true);
          return;
        }
        if (cfg.restSeconds > 0) {
          enterPhase('rest', r, silent);
        } else {
          enterPhase('work', r + 1, silent);
        }
        return;
      }

      // p === 'rest'
      if (r < cfg.rounds) {
        enterPhase('work', r + 1, silent);
      } else {
        finishWorkout(cfg.rounds, true);
      }
    },
    [enterPhase, finishWorkout]
  );

  const tick = useCallback(() => {
    if (statusRef.current !== 'running') return;

    const now = Date.now();
    const rem = endTimeRef.current - now;

    if (rem <= 0) {
      advanceNext(false);
      if (statusRef.current === 'running') {
        rafRef.current = requestAnimationFrame(tick);
      }
      return;
    }

    setRemainingMs(rem);

    const st = settingsRef.current;
    const cfg = configRef.current;
    const secLeft = Math.ceil(rem / 1000);

    // Countdown ticks (e.g. 3, 2, 1)
    if (
      secLeft <= st.countdownSeconds &&
      secLeft >= 1 &&
      secLeft < phaseDurationRef.current / 1000 &&
      lastAnnouncedSecondRef.current !== secLeft
    ) {
      lastAnnouncedSecondRef.current = secLeft;
      audioEngine.playCountdownTick(secLeft, st);
    }

    // Halfway alert during work phases >= 20s
    if (
      phaseRef.current === 'work' &&
      st.halfwayAlertEnabled &&
      !halfwayFiredRef.current &&
      phaseDurationRef.current >= 20000 &&
      rem <= phaseDurationRef.current / 2
    ) {
      halfwayFiredRef.current = true;
      const halfwayMsg = cfg.messages?.halfway?.trim() || st.messages.halfway;
      audioEngine.playHalfwayCue(halfwayMsg, st);
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [advanceNext]);

  const start = useCallback(
    (overrideConfig?: IntervalConfig) => {
      audioEngine.unlock();
      if (overrideConfig) {
        configRef.current = overrideConfig;
      }
      const cfg = configRef.current;
      const now = Date.now();
      startedAtRef.current = now;
      totalPausedMsRef.current = 0;
      pausedAtRef.current = 0;
      setCompletedLog(null);

      statusRef.current = 'running';
      setStatus('running');

      if (cfg.prepareSeconds > 0) {
        enterPhase('prepare', 1, false);
      } else {
        enterPhase('work', 1, false);
      }

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    },
    [enterPhase, tick]
  );

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const now = Date.now();
    pausedAtRef.current = now;
    const rem = Math.max(0, endTimeRef.current - now);
    setRemainingMs(rem);
    statusRef.current = 'paused';
    setStatus('paused');
    audioEngine.stopSpeech();
  }, []);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    audioEngine.unlock();
    const now = Date.now();
    const pausedDuration = Math.max(0, now - pausedAtRef.current);
    totalPausedMsRef.current += pausedDuration;
    endTimeRef.current += pausedDuration;

    statusRef.current = 'running';
    setStatus('running');
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const skipPhase = useCallback(() => {
    if (statusRef.current !== 'running' && statusRef.current !== 'paused') return;
    audioEngine.unlock();
    const wasPaused = statusRef.current === 'paused';
    if (wasPaused) {
      const now = Date.now();
      totalPausedMsRef.current += Math.max(0, now - pausedAtRef.current);
      statusRef.current = 'running';
      setStatus('running');
    }
    advanceNext(false);
    if (statusRef.current === 'running') {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [advanceNext, tick]);

  const previousPhase = useCallback(() => {
    if (statusRef.current !== 'running' && statusRef.current !== 'paused') return;
    audioEngine.unlock();
    const cfg = configRef.current;
    const p = phaseRef.current;
    const r = roundRef.current;

    if (statusRef.current === 'paused') {
      const now = Date.now();
      totalPausedMsRef.current += Math.max(0, now - pausedAtRef.current);
      statusRef.current = 'running';
      setStatus('running');
    }

    if (p === 'rest') {
      enterPhase('work', r, false);
    } else if (p === 'work') {
      if (r > 1) {
        if (cfg.restSeconds > 0) {
          enterPhase('rest', r - 1, false);
        } else {
          enterPhase('work', r - 1, false);
        }
      } else if (cfg.prepareSeconds > 0) {
        enterPhase('prepare', 1, false);
      } else {
        enterPhase('work', 1, false);
      }
    } else {
      enterPhase('prepare', 1, false);
    }

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [enterPhase, tick]);

  const adjustRemainingSeconds = useCallback((deltaSeconds: number) => {
    if (statusRef.current !== 'running' && statusRef.current !== 'paused') return;
    const deltaMs = deltaSeconds * 1000;
    const minMs = 3000;
    if (statusRef.current === 'running') {
      const now = Date.now();
      const nextEnd = Math.max(now + minMs, endTimeRef.current + deltaMs);
      const nextRem = nextEnd - now;
      endTimeRef.current = nextEnd;
      if (nextRem > phaseDurationRef.current) {
        phaseDurationRef.current = nextRem;
        setPhaseDurationMs(nextRem);
      }
      setRemainingMs(nextRem);
    } else {
      setRemainingMs((prev) => {
        const nextRem = Math.max(minMs, prev + deltaMs);
        endTimeRef.current = pausedAtRef.current + nextRem;
        if (nextRem > phaseDurationRef.current) {
          phaseDurationRef.current = nextRem;
          setPhaseDurationMs(nextRem);
        }
        return nextRem;
      });
    }
  }, []);

  const stop = useCallback(
    (savePartial = false) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      audioEngine.stopSpeech();

      if (savePartial && (phaseRef.current !== 'prepare' || roundRef.current > 1)) {
        const roundsDone =
          phaseRef.current === 'work'
            ? Math.max(0, roundRef.current - 1)
            : roundRef.current;
        if (roundsDone > 0) {
          finishWorkout(roundsDone, false);
          return;
        }
      }

      statusRef.current = 'idle';
      setStatus('idle');
      setCompletedLog(null);
    },
    [finishWorkout]
  );

  const resetToIdle = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    audioEngine.stopSpeech();
    statusRef.current = 'idle';
    setStatus('idle');
    setCompletedLog(null);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopSpeech();
    };
  }, []);

  // Compute remaining total workout seconds
  let remainingWorkoutSeconds = Math.ceil(remainingMs / 1000);
  if (phase === 'prepare') {
    remainingWorkoutSeconds +=
      config.workSeconds * config.rounds +
      config.restSeconds * Math.max(0, config.rounds - 1);
  } else if (phase === 'work') {
    const remainingRoundsAfter = Math.max(0, config.rounds - currentRound);
    remainingWorkoutSeconds +=
      remainingRoundsAfter * config.workSeconds +
      remainingRoundsAfter * config.restSeconds;
  } else if (phase === 'rest') {
    const remainingRoundsAfter = Math.max(0, config.rounds - currentRound);
    remainingWorkoutSeconds +=
      remainingRoundsAfter * config.workSeconds +
      Math.max(0, remainingRoundsAfter - 1) * config.restSeconds;
  }

  let nextLabel = 'Fin de séance';
  if (phase === 'prepare') {
    nextLabel = `Ensuite : Effort · ${config.workSeconds} s`;
  } else if (phase === 'work') {
    if (currentRound >= config.rounds) {
      nextLabel = 'Dernière série avant la fin';
    } else if (config.restSeconds > 0) {
      nextLabel = `Ensuite : Repos · ${config.restSeconds} s`;
    } else {
      nextLabel = `Ensuite : Série ${currentRound + 1} · ${config.workSeconds} s`;
    }
  } else if (phase === 'rest') {
    nextLabel = `Ensuite : Série ${currentRound + 1} · ${config.workSeconds} s`;
  }

  const snapshot: ActiveTimerSnapshot = {
    status,
    phase,
    currentRound,
    totalRounds: config.rounds,
    remainingMs,
    phaseDurationMs,
    elapsedWorkoutSeconds: 0,
    remainingWorkoutSeconds,
    phaseTitle: resolveDisplayTitle(phase),
    nextLabel,
  };

  return {
    snapshot,
    completedLog,
    start,
    pause,
    resume,
    skipPhase,
    previousPhase,
    adjustRemainingSeconds,
    stop,
    resetToIdle,
  };
}
