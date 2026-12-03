import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Flame,
  MessageSquare,
  Play,
  SlidersHorizontal,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FeedbackSettings,
  IntervalConfig,
  WorkoutCategory,
  WorkoutLog,
} from '../types/timer';
import {
  computeCurrentStreak,
  computeTotalSeconds,
  formatHumanDuration,
  getCategoryLabel,
  getCurrentWeekDays,
} from '../utils/storage';
import { IntervalStepper } from './IntervalStepper';

interface TimerConfigViewProps {
  config: IntervalConfig;
  settings: FeedbackSettings;
  history: WorkoutLog[];
  onChangeConfig: (next: IntervalConfig) => void;
  onUpdateSettings: (next: FeedbackSettings) => void;
  onStartWorkout: () => void;
  onSaveAsPreset: (name: string) => void;
  onOpenSettingsTab: () => void;
}

const CATEGORIES: WorkoutCategory[] = ['gainage', 'etirements', 'cardio', 'libre'];

export const TimerConfigView: React.FC<TimerConfigViewProps> = ({
  config,
  settings,
  history,
  onChangeConfig,
  onUpdateSettings,
  onStartWorkout,
  onSaveAsPreset,
  onOpenSettingsTab,
}) => {
  const [savingPreset, setSavingPreset] = useState(false);
  const [presetNameDraft, setPresetNameDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const totalSec = computeTotalSeconds(config);
  const weekDays = getCurrentWeekDays(history);
  const streak = computeCurrentStreak(history);
  const weekWorkoutsCount = weekDays.filter((d) => d.hasWorkout).length;

  const prepPct =
    totalSec > 0 ? Math.max(4, (config.prepareSeconds / totalSec) * 100) : 0;
  const workTotal = config.workSeconds * config.rounds;
  const restTotal = config.restSeconds * Math.max(0, config.rounds - 1);
  const workPct = totalSec > 0 ? (workTotal / totalSec) * 100 : 100;
  const restPct = totalSec > 0 ? (restTotal / totalSec) * 100 : 0;

  const handleConfirmSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetNameDraft.trim();
    if (!trimmed) return;
    onSaveAsPreset(trimmed);
    setSavingPreset(false);
    setPresetNameDraft('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-28 md:pb-12 pt-4 md:pt-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Primary Column: Workout Creation + Steppers + Action Row */}
        <div className="lg:col-span-7 space-y-4">
          {/* Workout Builder Header Card */}
          <section className="rounded-3xl bg-[#131417] border border-white/[0.08] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="workout-name-input"
                  className="block text-xs font-medium text-[#A1A1AA]"
                >
                  Créer votre séance · {config.rounds}{' '}
                  {config.rounds > 1 ? 'séries' : 'série'}
                </label>
                <input
                  id="workout-name-input"
                  type="text"
                  maxLength={40}
                  value={config.name}
                  placeholder="Séance libre"
                  onChange={(e) =>
                    onChangeConfig({ ...config, name: e.target.value })
                  }
                  className="mt-1 w-full bg-transparent font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F4F5] placeholder-[#52525B] focus:outline-none border-b border-transparent focus:border-[#C8FF2E]/50 pb-0.5 transition-colors"
                />
              </div>

              <div className="text-right shrink-0">
                <span className="block text-xs text-[#A1A1AA]">Durée totale</span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#C8FF2E] tabular-nums">
                  {formatHumanDuration(totalSec)}
                </span>
              </div>
            </div>

            {/* Category Selector */}
            <div className="mt-4 flex gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, category: cat })}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                    config.category === cat
                      ? 'bg-[#F4F4F5] border-[#F4F4F5] text-[#09090B]'
                      : 'bg-[#09090B]/60 border-white/[0.06] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>

            {/* Proportional Visual Structure Bar */}
            <div className="mt-4">
              <div
                className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#1C1E22] gap-0.5"
                aria-hidden="true"
              >
                {config.prepareSeconds > 0 && (
                  <div
                    className="h-full bg-[#F59E0B]"
                    style={{ width: `${prepPct}%` }}
                  />
                )}
                <div
                  className="h-full bg-[#C8FF2E]"
                  style={{ width: `${workPct}%` }}
                />
                {config.restSeconds > 0 && config.rounds > 1 && (
                  <div
                    className="h-full bg-[#38BDF8]"
                    style={{ width: `${restPct}%` }}
                  />
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1A1AA] tabular-nums">
                <span>Prép {config.prepareSeconds} s</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#E4E4E7] font-medium">
                  Effort {formatHumanDuration(workTotal)}
                </span>
                <span aria-hidden="true">·</span>
                <span>Repos {formatHumanDuration(restTotal)}</span>
              </div>
            </div>
          </section>

          {/* 4 Tactile Interval Steppers */}
          <section className="space-y-2.5" aria-label="Réglages des intervalles">
            <IntervalStepper
              label="Préparation"
              sublabel="Mise en place avant la première série"
              value={config.prepareSeconds}
              unit="s"
              min={0}
              max={120}
              step={5}
              accentColor="#F59E0B"
              onChange={(prepareSeconds) =>
                onChangeConfig({ ...config, prepareSeconds })
              }
            />
            <IntervalStepper
              label="Effort"
              sublabel="Phase active : gainage ou étirement"
              value={config.workSeconds}
              unit="s"
              min={5}
              max={900}
              step={5}
              accentColor="#C8FF2E"
              onChange={(workSeconds) =>
                onChangeConfig({ ...config, workSeconds })
              }
            />
            <IntervalStepper
              label="Repos"
              sublabel="Récupération entre deux séries"
              value={config.restSeconds}
              unit="s"
              min={0}
              max={600}
              step={5}
              accentColor="#38BDF8"
              onChange={(restSeconds) =>
                onChangeConfig({ ...config, restSeconds })
              }
            />
            <IntervalStepper
              label="Séries"
              sublabel="Nombre total de répétitions"
              value={config.rounds}
              unit=""
              min={1}
              max={50}
              step={1}
              accentColor="#F4F4F5"
              onChange={(rounds) => onChangeConfig({ ...config, rounds })}
            />
          </section>

          {/* Inline Preset Naming Bar (when triggered) */}
          {savingPreset && (
            <form
              onSubmit={handleConfirmSavePreset}
              className="flex w-full items-center gap-2 rounded-2xl bg-[#131417] border border-[#C8FF2E]/40 p-2"
            >
              <input
                type="text"
                value={presetNameDraft}
                onChange={(e) => setPresetNameDraft(e.target.value)}
                placeholder="Nom de l’entraînement type..."
                maxLength={40}
                autoFocus
                className="min-h-[44px] flex-1 rounded-xl bg-[#09090B] px-3 text-sm text-white placeholder-[#71717A] focus:outline-none focus:ring-1 focus:ring-[#C8FF2E]"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#C8FF2E] px-4 text-xs font-bold text-[#09090B] cursor-pointer"
              >
                Sauver
              </button>
              <button
                type="button"
                onClick={() => setSavingPreset(false)}
                className="min-h-[44px] rounded-xl px-3 text-xs font-medium text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                Annuler
              </button>
            </form>
          )}

          {/* Primary Thumb-Zone CTA + Secondary Save Type Button Side-by-Side */}
          <div className="flex items-stretch gap-2.5 pt-1">
            <button
              type="button"
              onClick={onStartWorkout}
              className="flex flex-1 min-h-[58px] items-center justify-center gap-2.5 rounded-2xl bg-[#C8FF2E] px-5 py-3.5 text-base font-extrabold tracking-wide text-[#09090B] shadow-lg shadow-[#C8FF2E]/10 hover:brightness-95 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              <Play className="h-5 w-5 fill-[#09090B] shrink-0" aria-hidden="true" />
              <span>Démarrer la séance</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPresetNameDraft(
                  config.name && config.name !== 'Séance libre'
                    ? config.name
                    : 'Ma routine matin'
                );
                setSavingPreset((prev) => !prev);
              }}
              title="Enregistrer comme un entraînement type"
              aria-label="Enregistrer comme un entraînement type"
              className="inline-flex shrink-0 min-h-[58px] items-center justify-center gap-1.5 rounded-2xl bg-[#131417] border border-white/15 px-3.5 text-xs font-semibold text-[#E4E4E7] hover:bg-[#1C1E22] active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4 text-[#C8FF2E] shrink-0" />
                  <span className="text-[#C8FF2E]">Sauvé</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4 text-[#C8FF2E] shrink-0" />
                  <span>Type +</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Signals quick-toggle + Weekly Consistency */}
        <div className="lg:col-span-5 space-y-5">
          {/* Quick Audio / Voice / Vibration Controls */}
          <section className="rounded-3xl bg-[#131417] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-xl font-bold tracking-wide text-[#F4F4F5]">
                Guidage pendant l’effort
              </h2>
              <button
                type="button"
                onClick={onOpenSettingsTab}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#C8FF2E] hover:bg-white/5 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Configurer</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    soundEnabled: !settings.soundEnabled,
                  })
                }
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 text-center transition-all active:scale-95 cursor-pointer ${
                  settings.soundEnabled
                    ? 'bg-[#C8FF2E]/10 border-[#C8FF2E]/40 text-[#F4F4F5]'
                    : 'bg-[#1C1E22] border-white/[0.06] text-[#71717A]'
                }`}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="h-5 w-5 text-[#C8FF2E]" />
                ) : (
                  <VolumeX className="h-5 w-5" />
                )}
                <span className="text-xs font-semibold">
                  Bips {settings.soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    voiceEnabled: !settings.voiceEnabled,
                  })
                }
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 text-center transition-all active:scale-95 cursor-pointer ${
                  settings.voiceEnabled
                    ? 'bg-[#C8FF2E]/10 border-[#C8FF2E]/40 text-[#F4F4F5]'
                    : 'bg-[#1C1E22] border-white/[0.06] text-[#71717A]'
                }`}
              >
                <MessageSquare
                  className={`h-5 w-5 ${
                    settings.voiceEnabled ? 'text-[#C8FF2E]' : ''
                  }`}
                />
                <span className="text-xs font-semibold">
                  Voix {settings.voiceEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    vibrationEnabled: !settings.vibrationEnabled,
                  })
                }
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 text-center transition-all active:scale-95 cursor-pointer ${
                  settings.vibrationEnabled
                    ? 'bg-[#C8FF2E]/10 border-[#C8FF2E]/40 text-[#F4F4F5]'
                    : 'bg-[#1C1E22] border-white/[0.06] text-[#71717A]'
                }`}
              >
                <Smartphone
                  className={`h-5 w-5 ${
                    settings.vibrationEnabled ? 'text-[#C8FF2E]' : ''
                  }`}
                />
                <span className="text-xs font-semibold">
                  Vibreur {settings.vibrationEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>

            <p className="mt-3 text-xs text-[#A1A1AA]">
              Décompte final : {settings.countdownSeconds} s · Écran actif :{' '}
              {settings.wakeLockEnabled ? 'Oui' : 'Non'} · Mi-parcours :{' '}
              {settings.halfwayAlertEnabled ? 'Oui' : 'Non'}
            </p>
          </section>

          {/* Weekly Consistency Card */}
          <section className="rounded-3xl bg-[#131417] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-wide text-[#F4F4F5]">
                  Régularité de la semaine
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
                  {weekWorkoutsCount}{' '}
                  {weekWorkoutsCount > 1 ? 'jours actifs' : 'jour actif'} cette
                  semaine
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-right">
                <Flame
                  className={`h-5 w-5 ${
                    streak > 0 ? 'text-[#F59E0B]' : 'text-[#52525B]'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-mono text-lg font-bold text-[#F4F4F5] tabular-nums">
                  {streak} j
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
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
                  <span className="text-[11px] font-medium">
                    {day.shortLabel}
                  </span>
                  <span className="mt-1 font-mono text-xs font-bold tabular-nums">
                    {day.dayNumber}
                  </span>
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 rounded-full ${
                      day.hasWorkout ? 'bg-[#C8FF2E]' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
