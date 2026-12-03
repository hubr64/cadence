import React from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { BeepStyle, FeedbackSettings } from '../types/timer';
import { audioEngine } from '../utils/audio';
import { DEFAULT_MESSAGES } from '../utils/storage';

const BEEP_STYLES: Array<{ id: BeepStyle; label: string; hint: string }> = [
  { id: 'classic', label: 'Classique', hint: 'Chronomètre net' },
  { id: 'sport', label: 'Sportif', hint: 'Percutant' },
  { id: 'soft', label: 'Doux', hint: 'Matinal apaisé' },
  { id: 'arcade', label: 'Digital', hint: 'Montre rétro' },
];

interface SettingsViewProps {
  settings: FeedbackSettings;
  onChange: (next: FeedbackSettings) => void;
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  label,
  description,
  checked,
  onToggle,
}) => (
  <div className="flex items-center justify-between gap-4 py-3.5 border-b border-white/[0.06] last:border-b-0">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-[#F4F4F5]">{label}</p>
      <p className="text-xs text-[#A1A1AA] mt-0.5">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors cursor-pointer ${
        checked ? 'bg-[#C8FF2E]' : 'bg-[#27272A]'
      }`}
    >
      <span
        className={`inline-block h-6 w-6 rounded-full bg-[#09090B] shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onChange,
}) => {
  const updateMessage = (
    key: keyof FeedbackSettings['messages'],
    val: string
  ) => {
    onChange({
      ...settings,
      messages: {
        ...settings.messages,
        [key]: val,
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-28 md:pb-12 pt-4 md:pt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F4F5]">
            Réglages et notifications
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Personnalisez les alertes sonores, la voix, les vibrations et les
            messages annoncés.
          </p>
        </div>

        <button
          type="button"
          onClick={() => audioEngine.testAudioAndVoice(settings)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#C8FF2E] px-4 py-2.5 text-sm font-bold text-[#09090B] hover:brightness-95 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>Tester son et voix</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Audio & Alerts Section */}
        <section className="rounded-3xl bg-[#131417] border border-white/[0.08] p-5 sm:p-6 space-y-2">
          <h2 className="font-display text-2xl font-bold tracking-wide text-[#F4F4F5] mb-2">
            Signaux et écran
          </h2>

          <ToggleRow
            label="Bips sonores"
            description="Tonalités distinctes pour l’effort, le repos et la fin"
            checked={settings.soundEnabled}
            onToggle={() =>
              onChange({ ...settings, soundEnabled: !settings.soundEnabled })
            }
          />

          <div className="py-3 border-b border-white/[0.06]">
            <p className="text-sm font-semibold text-[#F4F4F5]">
              Type de bip
            </p>
            <p className="text-xs text-[#A1A1AA] mt-0.5 mb-2.5">
              Touchez un style pour l’écouter et le sélectionner
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BEEP_STYLES.map((style) => {
                const active = settings.beepStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => {
                      onChange({ ...settings, beepStyle: style.id });
                      audioEngine.previewBeepStyle(
                        style.id,
                        settings.soundVolume
                      );
                    }}
                    className={`min-h-[52px] rounded-xl px-2.5 py-2 text-left border transition-all active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-[#C8FF2E]/15 border-[#C8FF2E] text-[#F4F4F5]'
                        : 'bg-[#09090B] border-white/10 text-[#D4D4D8] hover:border-white/25'
                    }`}
                  >
                    <span className="block text-xs font-bold">
                      {style.label}
                    </span>
                    <span className="block text-[10px] text-[#A1A1AA] mt-0.5">
                      {style.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="py-3 border-b border-white/[0.06]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#D4D4D8] mb-2">
              <span>Volume des bips</span>
              <span className="font-mono tabular-nums text-[#C8FF2E]">
                {Math.round(settings.soundVolume * 100)} %
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.1}
              value={settings.soundVolume}
              onChange={(e) =>
                onChange({ ...settings, soundVolume: Number(e.target.value) })
              }
              aria-label="Volume des bips"
              className="w-full accent-[#C8FF2E] h-2 bg-[#1C1E22] rounded-lg cursor-pointer"
            />
          </div>

          <div className="py-3 border-b border-white/[0.06]">
            <p className="text-sm font-semibold text-[#F4F4F5]">
              Compte à rebours de transition
            </p>
            <p className="text-xs text-[#A1A1AA] mt-0.5 mb-2.5">
              Nombre de secondes annoncées avant chaque changement de phase
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[0, 3, 5, 10].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() =>
                    onChange({ ...settings, countdownSeconds: sec })
                  }
                  className={`min-h-[44px] rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer tabular-nums ${
                    settings.countdownSeconds === sec
                      ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#09090B]'
                      : 'bg-[#09090B] border-white/10 text-[#D4D4D8]'
                  }`}
                >
                  {sec === 0 ? 'Aucun' : `${sec} s`}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            label="Synthèse vocale (FR)"
            description="Annonce les changements d’étape sans regarder l’écran"
            checked={settings.voiceEnabled}
            onToggle={() =>
              onChange({ ...settings, voiceEnabled: !settings.voiceEnabled })
            }
          />

          <ToggleRow
            label="Annoncer le numéro de série"
            description="Ajoute « Série X sur Y » au début de l’effort"
            checked={settings.announceRoundNumber}
            onToggle={() =>
              onChange({
                ...settings,
                announceRoundNumber: !settings.announceRoundNumber,
              })
            }
          />

          <ToggleRow
            label="Décompte vocal final (3, 2, 1)"
            description="Prononce les 3 dernières secondes en plus des bips"
            checked={settings.vocalCountdown}
            onToggle={() =>
              onChange({
                ...settings,
                vocalCountdown: !settings.vocalCountdown,
              })
            }
          />

          <div className="py-3 border-b border-white/[0.06]">
            <p className="text-sm font-semibold text-[#F4F4F5] mb-2">
              Vitesse de la voix
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Posée', rate: 0.9 },
                { label: 'Normale', rate: 1.05 },
                { label: 'Dynamique', rate: 1.2 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onChange({ ...settings, voiceRate: opt.rate })}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    Math.abs(settings.voiceRate - opt.rate) < 0.05
                      ? 'bg-[#F4F4F5] border-[#F4F4F5] text-[#09090B]'
                      : 'bg-[#09090B] border-white/10 text-[#D4D4D8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            label="Vibrations Android"
            description="Impulsions haptiques distinctes sur smartphone"
            checked={settings.vibrationEnabled}
            onToggle={() =>
              onChange({
                ...settings,
                vibrationEnabled: !settings.vibrationEnabled,
              })
            }
          />

          <ToggleRow
            label="Alerte mi-parcours"
            description="Signal sonore et vocal à 50 % d’un effort de 20 s ou plus"
            checked={settings.halfwayAlertEnabled}
            onToggle={() =>
              onChange({
                ...settings,
                halfwayAlertEnabled: !settings.halfwayAlertEnabled,
              })
            }
          />

          <ToggleRow
            label="Maintenir l’écran allumé"
            description="Empêche la mise en veille pendant la séance (Wake Lock)"
            checked={settings.wakeLockEnabled}
            onToggle={() =>
              onChange({
                ...settings,
                wakeLockEnabled: !settings.wakeLockEnabled,
              })
            }
          />
        </section>

        {/* Custom Messages Section */}
        <section className="rounded-3xl bg-[#131417] border border-white/[0.08] p-5 sm:p-6 space-y-4 self-start">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#F4F4F5]">
              Messages configurables
            </h2>
            <button
              type="button"
              onClick={() =>
                onChange({ ...settings, messages: { ...DEFAULT_MESSAGES } })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Par défaut</span>
            </button>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Ces libellés s’affichent en grand à l’écran et sont lus par la
            synthèse vocale (sauf si un entraînement type définit les siens).
          </p>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#F59E0B] mb-1.5">
                Message de préparation
              </label>
              <input
                type="text"
                maxLength={50}
                value={settings.messages.prepare}
                onChange={(e) => updateMessage('prepare', e.target.value)}
                className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 text-sm text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8FF2E] mb-1.5">
                Message d’effort / activité
              </label>
              <input
                type="text"
                maxLength={50}
                value={settings.messages.work}
                onChange={(e) => updateMessage('work', e.target.value)}
                className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 text-sm text-[#F4F4F5] focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#38BDF8] mb-1.5">
                Message de repos
              </label>
              <input
                type="text"
                maxLength={50}
                value={settings.messages.rest}
                onChange={(e) => updateMessage('rest', e.target.value)}
                className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 text-sm text-[#F4F4F5] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                Message de mi-parcours
              </label>
              <input
                type="text"
                maxLength={50}
                value={settings.messages.halfway}
                onChange={(e) => updateMessage('halfway', e.target.value)}
                className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 text-sm text-[#F4F4F5] focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                Message de fin de séance
              </label>
              <input
                type="text"
                maxLength={60}
                value={settings.messages.complete}
                onChange={(e) => updateMessage('complete', e.target.value)}
                className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 text-sm text-[#F4F4F5] focus:border-white focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
