import { useCallback, useEffect, useState } from 'react';
import {
  History,
  Layers,
  Play,
  SlidersHorizontal,
  Timer,
} from 'lucide-react';
import { ActiveFocusTimer } from './components/ActiveFocusTimer';
import { HistoryView } from './components/HistoryView';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';
import { PresetsView } from './components/PresetsView';
import { SettingsView } from './components/SettingsView';
import { TimerConfigView } from './components/TimerConfigView';
import { useIntervalTimer } from './hooks/useIntervalTimer';
import { useWakeLock } from './hooks/useWakeLock';
import {
  FeedbackSettings,
  IntervalConfig,
  TabId,
  WorkoutLog,
  WorkoutPreset,
} from './types/timer';
import {
  loadActiveConfig,
  loadHistory,
  loadPresets,
  loadSettings,
  saveActiveConfig,
  saveHistory,
  savePresets,
  saveSettings,
} from './utils/storage';

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  mobileLabel: string;
  Icon: typeof Timer;
}> = [
  { id: 'timer', label: 'Minuteur', mobileLabel: 'Minuteur', Icon: Timer },
  {
    id: 'presets',
    label: 'Entraînements',
    mobileLabel: 'Routines',
    Icon: Layers,
  },
  { id: 'history', label: 'Historique', mobileLabel: 'Historique', Icon: History },
  {
    id: 'settings',
    label: 'Réglages',
    mobileLabel: 'Réglages',
    Icon: SlidersHorizontal,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('timer');
  const [config, setConfig] = useState<IntervalConfig>(() => loadActiveConfig());
  const [presets, setPresets] = useState<WorkoutPreset[]>(() => loadPresets());
  const [settings, setSettings] = useState<FeedbackSettings>(() =>
    loadSettings()
  );
  const [history, setHistory] = useState<WorkoutLog[]>(() => loadHistory());

  useEffect(() => {
    saveActiveConfig(config);
  }, [config]);

  useEffect(() => {
    savePresets(presets);
  }, [presets]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const handleWorkoutComplete = useCallback((log: WorkoutLog) => {
    setHistory((prev) => [log, ...prev]);
  }, []);

  const {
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
  } = useIntervalTimer({
    config,
    settings,
    onWorkoutComplete: handleWorkoutComplete,
  });

  const isSessionActive =
    snapshot.status === 'running' || snapshot.status === 'paused';
  const { isLocked: wakeLocked } = useWakeLock(
    isSessionActive,
    settings.wakeLockEnabled
  );

  const handleSaveAsPreset = (name: string) => {
    const newPreset: WorkoutPreset = {
      ...config,
      id: `preset-${Date.now()}`,
      name,
      isDefault: false,
      updatedAt: new Date().toISOString(),
      messages: config.messages ? { ...config.messages } : undefined,
    };
    setPresets((prev) => [newPreset, ...prev]);
    setConfig((prev) => ({ ...prev, name }));
  };

  const handleLoadPreset = (
    preset: WorkoutPreset,
    startImmediately: boolean
  ) => {
    const nextCfg: IntervalConfig = {
      name: preset.name,
      category: preset.category,
      prepareSeconds: preset.prepareSeconds,
      workSeconds: preset.workSeconds,
      restSeconds: preset.restSeconds,
      rounds: preset.rounds,
      messages: preset.messages ? { ...preset.messages } : undefined,
    };
    setConfig(nextCfg);
    if (startImmediately) {
      start(nextCfg);
    } else {
      setActiveTab('timer');
    }
  };

  const handleSavePreset = (preset: WorkoutPreset) => {
    setPresets((prev) => {
      const exists = prev.some((p) => p.id === preset.id);
      if (exists) {
        return prev.map((p) => (p.id === preset.id ? preset : p));
      }
      return [preset, ...prev];
    });
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRelaunchLog = (log: WorkoutLog) => {
    const nextCfg: IntervalConfig = {
      name: log.name,
      category: log.category,
      prepareSeconds: config.prepareSeconds,
      workSeconds: log.workSeconds,
      restSeconds: log.restSeconds,
      rounds: log.roundsPlanned,
    };
    setConfig(nextCfg);
    start(nextCfg);
  };

  const handleToggleAudioMute = () => {
    const anyOn = settings.soundEnabled || settings.voiceEnabled;
    setSettings((prev) => ({
      ...prev,
      soundEnabled: !anyOn,
      voiceEnabled: !anyOn,
    }));
  };

  return (
    <div className="min-h-dvh bg-[#09090B] text-[#F4F4F5] flex flex-col">
      {/* Top Bar (3-zone responsive header) */}
      <header className="sticky top-0 z-30 h-16 bg-[#09090B]/92 backdrop-blur-md border-b border-white/[0.08]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4">
          <button
            type="button"
            onClick={() => setActiveTab('timer')}
            className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#131417] border border-[#C8FF2E]/40 shadow-[0_0_16px_rgba(200,255,46,0.12)] group-active:scale-95 transition-transform">
              <svg
                viewBox="0 0 32 32"
                className="h-5 w-5"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="11"
                  stroke="#27272A"
                  strokeWidth="3"
                />
                <path
                  d="M16 5 A11 11 0 1 1 6.5 21.5"
                  stroke="#C8FF2E"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M17.5 10 L13.5 16.5 H17 L14.5 22"
                  stroke="#F4F4F5"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-display text-2xl sm:text-[28px] font-extrabold italic uppercase tracking-wider text-[#F4F4F5]">
              Cadence
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Navigation principale"
          >
            {NAV_ITEMS.map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`min-h-[44px] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#C8FF2E] border-[#C8FF2E]'
                      : 'text-[#A1A1AA] border-transparent hover:text-[#F4F4F5]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton />
            {activeTab !== 'timer' && (
              <button
                type="button"
                onClick={() => start()}
                className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C8FF2E] px-4 py-2 text-xs font-bold text-[#09090B] hover:brightness-95 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-[#09090B]" />
                <span>Démarrer</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'timer' && (
          <TimerConfigView
            config={config}
            settings={settings}
            history={history}
            onChangeConfig={setConfig}
            onUpdateSettings={setSettings}
            onStartWorkout={() => start()}
            onSaveAsPreset={handleSaveAsPreset}
            onOpenSettingsTab={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'presets' && (
          <PresetsView
            presets={presets}
            onLoadPreset={handleLoadPreset}
            onSavePreset={handleSavePreset}
            onDeletePreset={handleDeletePreset}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            logs={history}
            onRelaunchLog={handleRelaunchLog}
            onDeleteLog={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearHistory={() => setHistory([])}
            onGoToTimer={() => setActiveTab('timer')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView settings={settings} onChange={setSettings} />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#09090B]/95 backdrop-blur-md border-t border-white/[0.08] pb-safe"
        aria-label="Navigation mobile"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ITEMS.map(({ id, mobileLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#C8FF2E]' : 'text-[#71717A] hover:text-[#D4D4D8]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-Screen Active / Completed Workout Overlay */}
      {snapshot.status !== 'idle' && (
        <ActiveFocusTimer
          config={config}
          settings={settings}
          snapshot={snapshot}
          completedLog={completedLog}
          wakeLocked={wakeLocked}
          onPause={pause}
          onResume={resume}
          onSkip={skipPhase}
          onPrevious={previousPhase}
          onAdjustSeconds={adjustRemainingSeconds}
          onStop={stop}
          onRestart={() => start()}
          onCloseCompleted={resetToIdle}
          onToggleAudioMute={handleToggleAudioMute}
        />
      )}
    </div>
  );
}
