import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ActiveTimerSnapshot } from '../hooks/useIntervalTimer';
import {
  FeedbackSettings,
  IntervalConfig,
  TimerPhase,
  WorkoutLog,
} from '../types/timer';
import { formatHumanDuration, formatSeconds } from '../utils/storage';

interface ActiveFocusTimerProps {
  config: IntervalConfig;
  settings: FeedbackSettings;
  snapshot: ActiveTimerSnapshot;
  completedLog: WorkoutLog | null;
  wakeLocked: boolean;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onPrevious: () => void;
  onAdjustSeconds: (delta: number) => void;
  onStop: (savePartial: boolean) => void;
  onRestart: () => void;
  onCloseCompleted: () => void;
  onToggleAudioMute: () => void;
}

const PHASE_STYLES: Record<
  TimerPhase,
  {
    label: string;
    accent: string;
    bgGlow: string;
    ringTrack: string;
    textAccent: string;
  }
> = {
  prepare: {
    label: 'PRÉPARATION',
    accent: '#F59E0B',
    bgGlow: 'radial-gradient(circle at 50% 42%, rgba(245, 158, 11, 0.14), transparent 68%)',
    ringTrack: 'rgba(245, 158, 11, 0.16)',
    textAccent: 'text-[#F59E0B]',
  },
  work: {
    label: 'EFFORT',
    accent: '#C8FF2E',
    bgGlow: 'radial-gradient(circle at 50% 42%, rgba(200, 255, 46, 0.16), transparent 68%)',
    ringTrack: 'rgba(200, 255, 46, 0.14)',
    textAccent: 'text-[#C8FF2E]',
  },
  rest: {
    label: 'REPOS',
    accent: '#38BDF8',
    bgGlow: 'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.15), transparent 68%)',
    ringTrack: 'rgba(56, 189, 248, 0.16)',
    textAccent: 'text-[#38BDF8]',
  },
};

export const ActiveFocusTimer: React.FC<ActiveFocusTimerProps> = ({
  config,
  settings,
  snapshot,
  completedLog,
  wakeLocked,
  onPause,
  onResume,
  onSkip,
  onPrevious,
  onAdjustSeconds,
  onStop,
  onRestart,
  onCloseCompleted,
  onToggleAudioMute,
}) => {
  const [confirmStop, setConfirmStop] = useState(false);

  useEffect(() => {
    if (!confirmStop) return;
    const timer = setTimeout(() => setConfirmStop(false), 3200);
    return () => clearTimeout(timer);
  }, [confirmStop]);

  const isCompleted = snapshot.status === 'completed';
  const isPaused = snapshot.status === 'paused';
  const phaseMeta = PHASE_STYLES[snapshot.phase];

  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const progressRatio =
    snapshot.phaseDurationMs > 0
      ? Math.max(0, Math.min(1, snapshot.remainingMs / snapshot.phaseDurationMs))
      : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);
  const secondsDisplay = Math.ceil(snapshot.remainingMs / 1000);
  const audioActive = settings.soundEnabled || settings.voiceEnabled;

  if (isCompleted && completedLog) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B] px-5 py-8 overflow-y-auto">
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 30%, rgba(200, 255, 46, 0.14), transparent 65%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md rounded-3xl bg-[#131417] border border-white/10 p-6 sm:p-8 text-center shadow-2xl"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C8FF2E]/15 border border-[#C8FF2E]/40">
            <CheckCircle2 className="h-9 w-9 text-[#C8FF2E]" />
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#C8FF2E]">
            {completedLog.completedFull ? 'Séance validée' : 'Séance enregistrée'}
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-wide text-[#F4F4F5]">
            {settings.messages.complete}
          </h1>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">{completedLog.name}</p>

          <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-2xl bg-[#09090B] border border-white/[0.06] p-4 tabular-nums">
            <div>
              <span className="block text-[11px] text-[#A1A1AA]">Durée</span>
              <span className="mt-1 block font-mono text-lg font-bold text-[#F4F4F5]">
                {formatHumanDuration(completedLog.totalDurationSeconds)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#A1A1AA]">Séries</span>
              <span className="mt-1 block font-mono text-lg font-bold text-[#C8FF2E]">
                {completedLog.roundsCompleted}/{completedLog.roundsPlanned}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#A1A1AA]">Rythme</span>
              <span className="mt-1 block font-mono text-lg font-bold text-[#38BDF8]">
                {completedLog.workSeconds}/{completedLog.restSeconds}s
              </span>
            </div>
          </div>

          <div className="mt-7 space-y-3">
            <button
              type="button"
              onClick={onCloseCompleted}
              className="flex w-full min-h-[54px] items-center justify-center rounded-2xl bg-[#C8FF2E] text-base font-extrabold text-[#09090B] hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              Retour à l’accueil
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#1C1E22] text-sm font-semibold text-[#F4F4F5] hover:bg-[#25282E] active:scale-[0.98] transition-all cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Refaire la même séance</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#09090B] text-[#F4F4F5] pt-safe pb-safe overflow-hidden select-none">
      {/* Phase Atmospheric Glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{ background: phaseMeta.bgGlow }}
      />

      {/* Top Info & Multi-Set Progress Bar */}
      <header className="relative z-10 px-4 sm:px-6 pt-3 pb-2 space-y-3 max-w-3xl w-full mx-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#A1A1AA] truncate">
              {config.name || 'Séance libre'}
            </p>
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F4F4F5] tabular-nums">
              <span>
                Série {snapshot.currentRound} / {snapshot.totalRounds}
              </span>
              <span aria-hidden="true" className="text-[#52525B]">
                ·
              </span>
              <span className="font-mono text-xs text-[#A1A1AA]">
                Reste {formatSeconds(snapshot.remainingWorkoutSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {wakeLocked && (
              <span
                title="Écran maintenu allumé"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A1A1AA]"
              >
                <Sun className="h-3.5 w-3.5 text-[#C8FF2E]" aria-hidden="true" />
                <span className="hidden sm:inline">Écran actif</span>
              </span>
            )}
            <button
              type="button"
              onClick={onToggleAudioMute}
              aria-label={audioActive ? 'Couper le son' : 'Activer le son'}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#131417] border border-white/10 text-[#F4F4F5] hover:bg-[#1C1E22] active:scale-95 transition-all cursor-pointer"
            >
              {audioActive ? (
                <Volume2 className="h-5 w-5 text-[#C8FF2E]" />
              ) : (
                <VolumeX className="h-5 w-5 text-[#71717A]" />
              )}
            </button>
          </div>
        </div>

        {/* Segmented Set Bar */}
        <div
          className="grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(snapshot.totalRounds, 20)}, minmax(0, 1fr))`,
          }}
          aria-label={`Progression : série ${snapshot.currentRound} sur ${snapshot.totalRounds}`}
        >
          {Array.from({ length: Math.min(snapshot.totalRounds, 20) }).map(
            (_, idx) => {
              const roundNum = idx + 1;
              const isDone =
                snapshot.phase !== 'prepare' && roundNum < snapshot.currentRound;
              const isCurrent =
                snapshot.phase !== 'prepare' &&
                roundNum === snapshot.currentRound;
              return (
                <div
                  key={roundNum}
                  className="h-2 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: isCurrent
                      ? phaseMeta.accent
                      : isDone
                        ? 'rgba(200, 255, 46, 0.45)'
                        : '#1C1E22',
                  }}
                />
              );
            }
          )}
        </div>
      </header>

      {/* Center Focal Anchor: Phase Label + Giant Circular Ring */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${snapshot.phase}-${isPaused ? 'paused' : 'active'}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="text-center mb-4 sm:mb-6"
          >
            <span
              className="block font-display text-4xl sm:text-5xl font-extrabold tracking-wider"
              style={{ color: isPaused ? '#F4F4F5' : phaseMeta.accent }}
            >
              {isPaused ? 'PAUSE' : phaseMeta.label}
            </span>
            <p className="mt-1 text-base sm:text-lg font-medium text-[#D4D4D8]">
              {snapshot.phaseTitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Circular SVG Ring + Giant Tabular Countdown */}
        <div className="relative flex items-center justify-center w-[268px] h-[268px] sm:w-[310px] sm:h-[310px]">
          <svg
            viewBox="0 0 296 296"
            className="w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="148"
              cy="148"
              r={radius}
              fill="none"
              stroke={phaseMeta.ringTrack}
              strokeWidth="14"
            />
            <circle
              cx="148"
              cy="148"
              r={radius}
              fill="none"
              stroke={isPaused ? '#71717A' : phaseMeta.accent}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-6xl sm:text-7xl font-bold tracking-tight text-[#F4F4F5] tabular-nums">
              {formatSeconds(secondsDisplay)}
            </span>
            <button
              type="button"
              onClick={() => onAdjustSeconds(10)}
              className="mt-3 min-h-[36px] rounded-xl bg-[#131417]/90 border border-white/10 px-3 py-1 text-xs font-mono font-semibold text-[#D4D4D8] hover:border-white/30 active:scale-95 transition-all cursor-pointer tabular-nums"
            >
              +10 s
            </button>
          </div>
        </div>

        {/* Next Step Preview */}
        <p className="mt-5 sm:mt-6 text-sm sm:text-base font-medium text-[#A1A1AA] text-center">
          {snapshot.nextLabel}
        </p>
      </main>

      {/* Bottom Thumb-Zone Controls */}
      <footer className="relative z-10 px-4 sm:px-6 pb-4 pt-2 max-w-xl w-full mx-auto space-y-3">
        <div className="grid grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={onPrevious}
            aria-label="Étape précédente"
            className="flex min-h-[58px] items-center justify-center rounded-2xl bg-[#131417] border border-white/10 text-[#F4F4F5] hover:bg-[#1C1E22] active:scale-95 transition-all cursor-pointer"
          >
            <SkipBack className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={isPaused ? onResume : onPause}
            className="col-span-2 flex min-h-[58px] items-center justify-center gap-2.5 rounded-2xl font-extrabold text-base tracking-wide active:scale-[0.97] transition-all cursor-pointer"
            style={{
              backgroundColor: isPaused ? '#C8FF2E' : '#F4F4F5',
              color: '#09090B',
            }}
          >
            {isPaused ? (
              <>
                <Play className="h-5 w-5 fill-[#09090B]" />
                <span>Reprendre</span>
              </>
            ) : (
              <>
                <Pause className="h-5 w-5 fill-[#09090B]" />
                <span>Pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSkip}
            aria-label="Passer à l'étape suivante"
            className="flex min-h-[58px] items-center justify-center rounded-2xl bg-[#131417] border border-white/10 text-[#F4F4F5] hover:bg-[#1C1E22] active:scale-95 transition-all cursor-pointer"
          >
            <SkipForward className="h-6 w-6" />
          </button>
        </div>

        {/* Safe 2-Tap Stop Button */}
        {!confirmStop ? (
          <button
            type="button"
            onClick={() => setConfirmStop(true)}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-transparent border border-white/10 text-sm font-semibold text-[#A1A1AA] hover:text-white hover:border-white/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Square className="h-4 w-4" />
            <span>Arrêter la séance</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmStop(false)}
              className="min-h-[48px] rounded-2xl bg-[#1C1E22] text-sm font-semibold text-[#F4F4F5] cursor-pointer"
            >
              Continuer
            </button>
            <button
              type="button"
              onClick={() => onStop(true)}
              className="min-h-[48px] rounded-2xl bg-red-500 text-sm font-bold text-white cursor-pointer"
            >
              Confirmer l’arrêt
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
