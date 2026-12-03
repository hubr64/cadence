import {
  CustomMessages,
  FeedbackSettings,
  IntervalConfig,
  WorkoutLog,
  WorkoutPreset,
} from '../types/timer';

const STORAGE_KEYS = {
  ACTIVE_CONFIG: 'cadence_active_config_v1',
  PRESETS: 'cadence_presets_v1',
  SETTINGS: 'cadence_settings_v1',
  HISTORY: 'cadence_history_v1',
} as const;

export const DEFAULT_MESSAGES: CustomMessages = {
  prepare: 'Préparez-vous',
  work: "C'est parti !",
  rest: 'Repos, respirez',
  halfway: 'Mi-parcours',
  complete: 'Bravo, séance terminée !',
};

export const DEFAULT_SETTINGS: FeedbackSettings = {
  soundEnabled: true,
  soundVolume: 0.8,
  beepStyle: 'classic',
  voiceEnabled: true,
  voiceRate: 1.05,
  announceRoundNumber: true,
  vocalCountdown: false,
  countdownSeconds: 3,
  vibrationEnabled: true,
  halfwayAlertEnabled: true,
  wakeLockEnabled: true,
  messages: { ...DEFAULT_MESSAGES },
};

export const DEFAULT_PRESETS: WorkoutPreset[] = [
  {
    id: 'preset-gainage-matin',
    name: 'Gainage Matin Classique',
    category: 'gainage',
    prepareSeconds: 10,
    workSeconds: 45,
    restSeconds: 15,
    rounds: 6,
    isDefault: true,
    updatedAt: '2026-01-01T07:00:00.000Z',
    messages: {
      work: 'Gainage actif',
      rest: 'Relâchez et respirez',
    },
  },
  {
    id: 'preset-etirements-reveil',
    name: 'Étirements Doux Réveil',
    category: 'etirements',
    prepareSeconds: 10,
    workSeconds: 40,
    restSeconds: 10,
    rounds: 8,
    isDefault: true,
    updatedAt: '2026-01-01T07:00:00.000Z',
    messages: {
      work: 'Étirement doux',
      rest: 'Changez de posture',
    },
  },
  {
    id: 'preset-gainage-intensif',
    name: 'Gainage Long 4×60s',
    category: 'gainage',
    prepareSeconds: 15,
    workSeconds: 60,
    restSeconds: 20,
    rounds: 4,
    isDefault: true,
    updatedAt: '2026-01-01T07:00:00.000Z',
    messages: {
      work: 'Tenez la posture',
      rest: 'Récupération',
    },
  },
  {
    id: 'preset-tabata-express',
    name: 'Réveil Tonique 20/10',
    category: 'cardio',
    prepareSeconds: 10,
    workSeconds: 20,
    restSeconds: 10,
    rounds: 8,
    isDefault: true,
    updatedAt: '2026-01-01T07:00:00.000Z',
  },
];

export const DEFAULT_ACTIVE_CONFIG: IntervalConfig = {
  name: 'Gainage Matin Classique',
  category: 'gainage',
  prepareSeconds: 10,
  workSeconds: 45,
  restSeconds: 15,
  rounds: 6,
  messages: {
    work: 'Gainage actif',
    rest: 'Relâchez et respirez',
  },
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadActiveConfig(): IntervalConfig {
  const stored = safeRead<Partial<IntervalConfig>>(STORAGE_KEYS.ACTIVE_CONFIG, {});
  return {
    ...DEFAULT_ACTIVE_CONFIG,
    ...stored,
  };
}

export function saveActiveConfig(config: IntervalConfig): void {
  safeWrite(STORAGE_KEYS.ACTIVE_CONFIG, config);
}

export function loadPresets(): WorkoutPreset[] {
  const stored = safeRead<WorkoutPreset[] | null>(STORAGE_KEYS.PRESETS, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    return DEFAULT_PRESETS;
  }
  return stored;
}

export function savePresets(presets: WorkoutPreset[]): void {
  safeWrite(STORAGE_KEYS.PRESETS, presets);
}

export function loadSettings(): FeedbackSettings {
  const stored = safeRead<Partial<FeedbackSettings>>(STORAGE_KEYS.SETTINGS, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    messages: {
      ...DEFAULT_MESSAGES,
      ...(stored.messages ?? {}),
    },
  };
}

export function saveSettings(settings: FeedbackSettings): void {
  safeWrite(STORAGE_KEYS.SETTINGS, settings);
}

export function loadHistory(): WorkoutLog[] {
  const stored = safeRead<WorkoutLog[]>(STORAGE_KEYS.HISTORY, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveHistory(logs: WorkoutLog[]): void {
  safeWrite(STORAGE_KEYS.HISTORY, logs);
}

export function computeTotalSeconds(config: IntervalConfig): number {
  const prep = Math.max(0, config.prepareSeconds);
  const work = Math.max(1, config.workSeconds) * Math.max(1, config.rounds);
  const rest = Math.max(0, config.restSeconds) * Math.max(0, config.rounds - 1);
  return prep + work + rest;
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatHumanDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins === 0) return `${secs} s`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${String(secs).padStart(2, '0')} s`;
}

export function getCategoryLabel(category: IntervalConfig['category']): string {
  switch (category) {
    case 'gainage':
      return 'Gainage';
    case 'etirements':
      return 'Étirements';
    case 'cardio':
      return 'Tonique';
    case 'libre':
    default:
      return 'Libre';
  }
}

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentWeekDays(logs: WorkoutLog[]): Array<{
  key: string;
  shortLabel: string;
  dayNumber: number;
  isToday: boolean;
  hasWorkout: boolean;
}> {
  const activeDates = new Set(
    logs.map((log) => toLocalDateKey(new Date(log.completedAt)))
  );
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const dayOfWeek = (now.getDay() + 6) % 7; // Monday = 0, Sunday = 6
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - dayOfWeek);

  const labels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  return labels.map((shortLabel, idx) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + idx);
    const key = toLocalDateKey(date);
    return {
      key,
      shortLabel,
      dayNumber: date.getDate(),
      isToday: key === todayKey,
      hasWorkout: activeDates.has(key),
    };
  });
}

export function computeCurrentStreak(logs: WorkoutLog[]): number {
  if (logs.length === 0) return 0;
  const activeDates = new Set(
    logs.map((log) => toLocalDateKey(new Date(log.completedAt)))
  );

  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  // If no workout yet today, allow streak starting from yesterday
  if (!activeDates.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDates.has(toLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDates.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
