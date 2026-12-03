import React, { useState } from 'react';
import { Calendar, Flame, Play, Trash2 } from 'lucide-react';
import { WorkoutLog } from '../types/timer';
import {
  computeCurrentStreak,
  formatHumanDuration,
  getCategoryLabel,
  getCurrentWeekDays,
} from '../utils/storage';

interface HistoryViewProps {
  logs: WorkoutLog[];
  onRelaunchLog: (log: WorkoutLog) => void;
  onDeleteLog: (id: string) => void;
  onClearHistory: () => void;
  onGoToTimer: () => void;
}

function formatFrenchDateTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round(
    (today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
  );

  const timeStr = date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (diffDays === 0) return `Aujourd’hui · ${timeStr}`;
  if (diffDays === 1) return `Hier · ${timeStr}`;

  const dateStr = date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
  return `${dateStr} · ${timeStr}`;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  logs,
  onRelaunchLog,
  onDeleteLog,
  onClearHistory,
  onGoToTimer,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const weekDays = getCurrentWeekDays(logs);
  const streak = computeCurrentStreak(logs);
  const totalSeconds = logs.reduce(
    (acc, log) => acc + log.totalDurationSeconds,
    0
  );
  const totalRounds = logs.reduce((acc, log) => acc + log.roundsCompleted, 0);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-28 md:pb-12 pt-4 md:pt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F4F5]">
            Historique
          </h1>
        </div>

        {logs.length > 0 && (
          confirmClear ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] rounded-xl bg-[#1C1E22] px-3.5 text-xs font-semibold text-[#D4D4D8] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[44px] rounded-xl bg-red-500/20 border border-red-500/40 px-3.5 text-xs font-semibold text-red-300 cursor-pointer"
              >
                Tout effacer
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[44px] rounded-xl px-3 text-xs font-semibold text-[#A1A1AA] hover:text-red-400 cursor-pointer"
            >
              Vider l’historique
            </button>
          )
        )}
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#131417] border border-white/[0.08] p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
            <Flame className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
            <span>Série</span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#F4F4F5] tabular-nums">
            {streak} j
          </p>
        </div>
        <div className="rounded-2xl bg-[#131417] border border-white/[0.08] p-4">
          <span className="block text-xs text-[#A1A1AA]">Séances</span>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#C8FF2E] tabular-nums">
            {logs.length}
          </p>
        </div>
        <div className="rounded-2xl bg-[#131417] border border-white/[0.08] p-4">
          <span className="block text-xs text-[#A1A1AA]">Temps cumulé</span>
          <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-[#F4F4F5] tabular-nums truncate">
            {totalSeconds > 0 ? formatHumanDuration(totalSeconds) : '0 min'}
          </p>
          <span className="text-[11px] text-[#71717A] tabular-nums">
            {totalRounds} séries
          </span>
        </div>
      </div>

      {/* Current Week Strip */}
      <section className="rounded-3xl bg-[#131417] border border-white/[0.08] p-5">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-xl font-bold tracking-wide text-[#F4F4F5]">
            Cette semaine
          </h2>
          <span className="text-xs text-[#A1A1AA] tabular-nums">
            {weekDays.filter((d) => d.hasWorkout).length} / 7 jours
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => (
            <div
              key={day.key}
              className={`flex flex-col items-center justify-center rounded-xl py-2.5 border ${
                day.hasWorkout
                  ? 'bg-[#C8FF2E]/15 border-[#C8FF2E]/50 text-[#F4F4F5]'
                  : day.isToday
                    ? 'bg-[#1C1E22] border-white/25 text-[#F4F4F5]'
                    : 'bg-[#09090B]/60 border-white/[0.05] text-[#71717A]'
              }`}
            >
              <span className="text-[11px] font-medium">{day.shortLabel}</span>
              <span className="mt-1 font-mono text-xs font-bold tabular-nums">
                {day.dayNumber}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Chronological Workout List */}
      {logs.length === 0 ? (
        <div className="rounded-3xl bg-[#131417] border border-white/[0.08] p-8 sm:p-10 text-center">
          <Calendar
            className="mx-auto h-10 w-10 text-[#52525B]"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-display text-2xl font-bold text-[#F4F4F5]">
            Aucune séance enregistrée
          </h2>
          <p className="mt-1.5 text-sm text-[#A1A1AA] max-w-sm mx-auto">
            Terminez votre première séance d’étirements ou de gainage pour voir
            apparaître votre suivi ici.
          </p>
          <button
            type="button"
            onClick={onGoToTimer}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#C8FF2E] px-5 py-2.5 text-sm font-bold text-[#09090B] cursor-pointer"
          >
            <Play className="h-4 w-4 fill-[#09090B]" />
            <span>Configurer un minuteur</span>
          </button>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#131417] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#A1A1AA]">
                  {formatFrenchDateTime(log.completedAt)} ·{' '}
                  {getCategoryLabel(log.category)}
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#F4F4F5] truncate">
                  {log.name}
                </p>
                <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
                  {log.workSeconds}s effort / {log.restSeconds}s repos ·{' '}
                  {log.roundsCompleted}/{log.roundsPlanned} séries ·{' '}
                  <span className="text-[#C8FF2E] font-medium">
                    {formatHumanDuration(log.totalDurationSeconds)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onRelaunchLog(log)}
                  aria-label={`Relancer ${log.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1E22] text-[#C8FF2E] hover:bg-[#25282E] active:scale-95 transition-all cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-[#C8FF2E]" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteLog(log.id)}
                  aria-label={`Supprimer l'entrée ${log.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#71717A] hover:bg-red-500/10 hover:text-red-400 active:scale-95 transition-all cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
