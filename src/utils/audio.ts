import { BeepStyle, FeedbackSettings, TimerPhase } from '../types/timer';

class AudioCueEngine {
  private ctx: AudioContext | null = null;
  private frenchVoice: SpeechSynthesisVoice | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private resolveFrenchVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    if (this.frenchVoice) return this.frenchVoice;
    const voices = window.speechSynthesis.getVoices();
    const fr =
      voices.find((v) => v.lang.toLowerCase().startsWith('fr') && v.localService) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (fr) {
      this.frenchVoice = fr;
    }
    return fr ?? null;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {
        // Ignore unlock errors
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.resolveFrenchVoice();
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    volume: number,
    type: OscillatorType = 'sine',
    delaySec = 0,
    gainScale = 0.35
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const startTime = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      const safeVol = Math.max(0.01, Math.min(1, volume)) * gainScale;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(safeVol, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.02);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private playStyledCue(
    cue: 'tick' | 'prepare' | 'work' | 'rest' | 'halfway' | 'complete',
    style: BeepStyle,
    volume: number
  ): void {
    if (style === 'sport') {
      // Punchy stadium / whistle-inspired bursts
      if (cue === 'tick') {
        this.playTone(880, 0.08, volume, 'sawtooth', 0, 0.2);
      } else if (cue === 'work') {
        this.playTone(987.77, 0.09, volume, 'sawtooth', 0, 0.24);
        this.playTone(1318.5, 0.22, volume, 'sawtooth', 0.09, 0.26);
      } else if (cue === 'rest') {
        this.playTone(784, 0.12, volume, 'triangle', 0, 0.32);
        this.playTone(523.25, 0.22, volume, 'triangle', 0.11, 0.3);
      } else if (cue === 'prepare') {
        this.playTone(698.46, 0.11, volume, 'triangle', 0, 0.3);
      } else if (cue === 'halfway') {
        this.playTone(1174.66, 0.07, volume, 'sawtooth', 0, 0.2);
        this.playTone(1174.66, 0.07, volume, 'sawtooth', 0.11, 0.2);
      } else {
        this.playTone(783.99, 0.1, volume, 'sawtooth', 0, 0.22);
        this.playTone(987.77, 0.1, volume, 'sawtooth', 0.1, 0.22);
        this.playTone(1567.98, 0.32, volume, 'triangle', 0.2, 0.32);
      }
      return;
    }

    if (style === 'soft') {
      // Warm gentle morning chimes
      if (cue === 'tick') {
        this.playTone(440, 0.12, volume, 'sine', 0, 0.25);
      } else if (cue === 'work') {
        this.playTone(440, 0.16, volume, 'sine', 0, 0.3);
        this.playTone(554.37, 0.24, volume, 'sine', 0.14, 0.3);
      } else if (cue === 'rest') {
        this.playTone(493.88, 0.18, volume, 'sine', 0, 0.28);
        this.playTone(329.63, 0.28, volume, 'sine', 0.15, 0.28);
      } else if (cue === 'prepare') {
        this.playTone(392, 0.16, volume, 'sine', 0, 0.28);
      } else if (cue === 'halfway') {
        this.playTone(587.33, 0.12, volume, 'sine', 0, 0.24);
        this.playTone(587.33, 0.12, volume, 'sine', 0.16, 0.24);
      } else {
        this.playTone(392, 0.18, volume, 'sine', 0, 0.28);
        this.playTone(493.88, 0.18, volume, 'sine', 0.14, 0.28);
        this.playTone(587.33, 0.35, volume, 'sine', 0.28, 0.3);
      }
      return;
    }

    if (style === 'arcade') {
      // Crisp digital chronograph square pulses
      if (cue === 'tick') {
        this.playTone(1046.5, 0.06, volume, 'square', 0, 0.14);
      } else if (cue === 'work') {
        this.playTone(783.99, 0.07, volume, 'square', 0, 0.16);
        this.playTone(1046.5, 0.07, volume, 'square', 0.08, 0.16);
        this.playTone(1567.98, 0.16, volume, 'square', 0.16, 0.18);
      } else if (cue === 'rest') {
        this.playTone(783.99, 0.08, volume, 'square', 0, 0.15);
        this.playTone(523.25, 0.16, volume, 'square', 0.09, 0.15);
      } else if (cue === 'prepare') {
        this.playTone(659.25, 0.09, volume, 'square', 0, 0.15);
      } else if (cue === 'halfway') {
        this.playTone(1318.5, 0.06, volume, 'square', 0, 0.14);
        this.playTone(1318.5, 0.06, volume, 'square', 0.1, 0.14);
      } else {
        this.playTone(523.25, 0.09, volume, 'square', 0, 0.16);
        this.playTone(659.25, 0.09, volume, 'square', 0.09, 0.16);
        this.playTone(783.99, 0.09, volume, 'square', 0.18, 0.16);
        this.playTone(1046.5, 0.26, volume, 'square', 0.27, 0.18);
      }
      return;
    }

    // 'classic' (default)
    if (cue === 'tick') {
      this.playTone(620, 0.11, volume, 'triangle', 0, 0.35);
    } else if (cue === 'work') {
      this.playTone(587.33, 0.12, volume, 'triangle', 0, 0.35);
      this.playTone(880, 0.22, volume, 'triangle', 0.11, 0.35);
    } else if (cue === 'rest') {
      this.playTone(659.25, 0.14, volume, 'sine', 0, 0.35);
      this.playTone(440, 0.24, volume, 'sine', 0.12, 0.35);
    } else if (cue === 'prepare') {
      this.playTone(523.25, 0.14, volume, 'sine', 0, 0.35);
    } else if (cue === 'halfway') {
      this.playTone(880, 0.09, volume * 0.85, 'sine', 0, 0.35);
      this.playTone(880, 0.09, volume * 0.85, 'sine', 0.14, 0.35);
    } else {
      this.playTone(523.25, 0.14, volume, 'triangle', 0, 0.35);
      this.playTone(659.25, 0.14, volume, 'triangle', 0.12, 0.35);
      this.playTone(783.99, 0.16, volume, 'triangle', 0.24, 0.35);
      this.playTone(1046.5, 0.36, volume, 'triangle', 0.36, 0.35);
    }
  }

  public vibrate(pattern: number | number[], enabled: boolean): void {
    if (!enabled) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration errors
      }
    }
  }

  public speak(text: string, settings: FeedbackSettings): void {
    if (!settings.voiceEnabled || !text.trim()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = settings.voiceRate;
      utterance.pitch = 1.0;
      const voice = this.resolveFrenchVoice();
      if (voice) {
        utterance.voice = voice;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech errors
    }
  }

  public playCountdownTick(
    secondsLeft: number,
    settings: FeedbackSettings
  ): void {
    if (settings.soundEnabled) {
      this.playStyledCue('tick', settings.beepStyle, settings.soundVolume);
    }
    this.vibrate(45, settings.vibrationEnabled);
    if (settings.vocalCountdown && settings.voiceEnabled && secondsLeft <= 3) {
      this.speak(String(secondsLeft), settings);
    }
  }

  public playHalfwayCue(message: string, settings: FeedbackSettings): void {
    if (settings.soundEnabled) {
      this.playStyledCue('halfway', settings.beepStyle, settings.soundVolume);
    }
    this.vibrate([80, 50, 80], settings.vibrationEnabled);
    if (settings.voiceEnabled && message) {
      this.speak(message, settings);
    }
  }

  public playPhaseTransition(
    phase: TimerPhase,
    spokenMessage: string,
    settings: FeedbackSettings
  ): void {
    if (settings.soundEnabled) {
      this.playStyledCue(phase, settings.beepStyle, settings.soundVolume);
    }

    if (phase === 'work') {
      this.vibrate([160, 60, 240], settings.vibrationEnabled);
    } else if (phase === 'rest') {
      this.vibrate([220], settings.vibrationEnabled);
    } else {
      this.vibrate([100], settings.vibrationEnabled);
    }

    if (settings.voiceEnabled && spokenMessage) {
      this.speak(spokenMessage, settings);
    }
  }

  public playWorkoutComplete(message: string, settings: FeedbackSettings): void {
    if (settings.soundEnabled) {
      this.playStyledCue('complete', settings.beepStyle, settings.soundVolume);
    }
    this.vibrate([140, 80, 140, 80, 320], settings.vibrationEnabled);
    if (settings.voiceEnabled && message) {
      this.speak(message, settings);
    }
  }

  public previewBeepStyle(style: BeepStyle, volume: number): void {
    this.unlock();
    this.playStyledCue('work', style, volume);
  }

  public testAudioAndVoice(settings: FeedbackSettings): void {
    this.unlock();
    this.playStyledCue('work', settings.beepStyle, settings.soundVolume);
    this.vibrate([120, 60, 180], settings.vibrationEnabled);
    if (settings.voiceEnabled) {
      this.speak(settings.messages.work || "C'est parti !", settings);
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const audioEngine = new AudioCueEngine();
