export type TimerPhase = 'prepare' | 'work' | 'rest';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export type TabId = 'timer' | 'presets' | 'history' | 'settings';

export type WorkoutCategory = 'gainage' | 'etirements' | 'cardio' | 'libre';

export interface CustomMessages {
  prepare: string;
  work: string;
  rest: string;
  halfway: string;
  complete: string;
}

export interface IntervalConfig {
  name: string;
  category: WorkoutCategory;
  prepareSeconds: number;
  workSeconds: number;
  restSeconds: number;
  rounds: number;
  messages?: Partial<CustomMessages>;
}

export interface WorkoutPreset extends IntervalConfig {
  id: string;
  isDefault?: boolean;
  updatedAt: string;
}

export type BeepStyle = 'classic' | 'sport' | 'soft' | 'arcade';

export interface FeedbackSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0.1 to 1.0
  beepStyle: BeepStyle;
  voiceEnabled: boolean;
  voiceRate: number; // 0.8 to 1.3
  announceRoundNumber: boolean;
  vocalCountdown: boolean;
  countdownSeconds: number; // 3, 5, or 10
  vibrationEnabled: boolean;
  halfwayAlertEnabled: boolean;
  wakeLockEnabled: boolean;
  messages: CustomMessages;
}

export interface WorkoutLog {
  id: string;
  completedAt: string; // ISO string
  name: string;
  category: WorkoutCategory;
  workSeconds: number;
  restSeconds: number;
  roundsCompleted: number;
  roundsPlanned: number;
  totalDurationSeconds: number;
  completedFull: boolean;
}
