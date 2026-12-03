import React, { useState } from 'react';
import {
  Copy,
  Edit3,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  IntervalConfig,
  WorkoutCategory,
  WorkoutPreset,
} from '../types/timer';
import {
  computeTotalSeconds,
  formatHumanDuration,
  getCategoryLabel,
} from '../utils/storage';

interface PresetsViewProps {
  presets: WorkoutPreset[];
  onLoadPreset: (preset: WorkoutPreset, startImmediately: boolean) => void;
  onSavePreset: (preset: WorkoutPreset) => void;
  onDeletePreset: (id: string) => void;
}

const CATEGORIES: Array<{ id: WorkoutCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Tous' },
  { id: 'gainage', label: 'Gainage' },
  { id: 'etirements', label: 'Étirements' },
  { id: 'cardio', label: 'Tonique' },
  { id: 'libre', label: 'Libre' },
];

export const PresetsView: React.FC<PresetsViewProps> = ({
  presets,
  onLoadPreset,
  onSavePreset,
  onDeletePreset,
}) => {
  const [filter, setFilter] = useState<WorkoutCategory | 'all'>('all');
  const [editingPreset, setEditingPreset] = useState<WorkoutPreset | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered =
    filter === 'all'
      ? presets
      : presets.filter((p) => p.category === filter);

  const openNewPreset = () => {
    setEditingPreset({
      id: `preset-${Date.now()}`,
      name: 'Nouvelle routine',
      category: 'gainage',
      prepareSeconds: 10,
      workSeconds: 45,
      restSeconds: 15,
      rounds: 6,
      updatedAt: new Date().toISOString(),
      messages: {
        prepare: '',
        work: '',
        rest: '',
        complete: '',
      },
    });
  };

  const handleDuplicate = (preset: WorkoutPreset) => {
    const copy: WorkoutPreset = {
      ...preset,
      id: `preset-${Date.now()}`,
      name: `${preset.name} (copie)`,
      isDefault: false,
      updatedAt: new Date().toISOString(),
      messages: preset.messages ? { ...preset.messages } : undefined,
    };
    onSavePreset(copy);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPreset) return;
    const cleaned: WorkoutPreset = {
      ...editingPreset,
      name: editingPreset.name.trim() || 'Entraînement personnalisé',
      prepareSeconds: Math.max(0, Math.min(300, editingPreset.prepareSeconds)),
      workSeconds: Math.max(5, Math.min(1800, editingPreset.workSeconds)),
      restSeconds: Math.max(0, Math.min(600, editingPreset.restSeconds)),
      rounds: Math.max(1, Math.min(50, editingPreset.rounds)),
      updatedAt: new Date().toISOString(),
    };
    onSavePreset(cleaned);
    setEditingPreset(null);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-28 md:pb-12 pt-4 md:pt-6 space-y-5">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F4F5]">
          Entraînements types
        </h1>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat.id
                ? 'bg-[#F4F4F5] text-[#09090B]'
                : 'bg-[#131417] text-[#A1A1AA] border border-white/[0.06] hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Presets Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-[#131417] border border-white/[0.08] p-8 text-center">
          <p className="text-sm font-medium text-[#D4D4D8]">
            Aucun entraînement dans cette catégorie.
          </p>
          <button
            type="button"
            onClick={openNewPreset}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C1E22] px-4 py-2 text-xs font-semibold text-[#C8FF2E] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Créer un entraînement</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((preset) => {
            const total = computeTotalSeconds(preset);
            return (
              <article
                key={preset.id}
                className="flex flex-col justify-between rounded-3xl bg-[#131417] border border-white/[0.08] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#A1A1AA]">
                        {getCategoryLabel(preset.category)} ·{' '}
                        <span className="tabular-nums">
                          {formatHumanDuration(total)}
                        </span>
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F4F4F5] truncate">
                        {preset.name}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-[#09090B]/70 border border-white/[0.05] p-3 text-center tabular-nums">
                    <div>
                      <span className="block text-[11px] text-[#A1A1AA]">
                        Prép
                      </span>
                      <span className="font-mono text-sm font-bold text-[#F59E0B]">
                        {preset.prepareSeconds}s
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#A1A1AA]">
                        Effort
                      </span>
                      <span className="font-mono text-sm font-bold text-[#C8FF2E]">
                        {preset.workSeconds}s
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#A1A1AA]">
                        Repos
                      </span>
                      <span className="font-mono text-sm font-bold text-[#38BDF8]">
                        {preset.restSeconds}s
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#A1A1AA]">
                        Séries
                      </span>
                      <span className="font-mono text-sm font-bold text-[#F4F4F5]">
                        ×{preset.rounds}
                      </span>
                    </div>
                  </div>

                  {(preset.messages?.work || preset.messages?.rest) && (
                    <p className="mt-3 text-xs text-[#A1A1AA] truncate">
                      Messages : {preset.messages.work || 'Défaut'} /{' '}
                      {preset.messages.rest || 'Défaut'}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingPreset(preset)}
                      aria-label={`Modifier ${preset.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(preset)}
                      aria-label={`Dupliquer ${preset.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    {presets.length > 1 && (
                      confirmDeleteId === preset.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePreset(preset.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[44px] rounded-xl bg-red-500/20 border border-red-500/40 px-3 text-xs font-semibold text-red-300 cursor-pointer"
                        >
                          Confirmer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(preset.id)}
                          aria-label={`Supprimer ${preset.name}`}
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadPreset(preset, false)}
                      className="min-h-[44px] rounded-xl bg-[#1C1E22] px-3.5 text-xs font-semibold text-[#F4F4F5] hover:bg-[#25282E] cursor-pointer"
                    >
                      Charger
                    </button>
                    <button
                      type="button"
                      onClick={() => onLoadPreset(preset, true)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C8FF2E] px-4 text-xs font-bold text-[#09090B] hover:brightness-95 active:scale-[0.97] cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-[#09090B]" />
                      <span>Lancer</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create New Preset Button Below Existing Presets */}
      <button
        type="button"
        onClick={openNewPreset}
        className="flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C8FF2E]/45 bg-[#131417]/70 px-4 py-3 text-sm font-bold text-[#C8FF2E] hover:bg-[#C8FF2E]/10 active:scale-[0.99] transition-all cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Créer un type</span>
      </button>

      {/* Create / Edit Bottom Sheet Modal */}
      {editingPreset && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preset-editor-title"
        >
          <form
            onSubmit={handleSubmitEdit}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#131417] border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5"
          >
            <div className="mx-auto h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />

            <div className="flex items-center justify-between">
              <h2
                id="preset-editor-title"
                className="font-display text-2xl font-bold tracking-wide text-[#F4F4F5]"
              >
                Configurer l’entraînement type
              </h2>
              <button
                type="button"
                onClick={() => setEditingPreset(null)}
                aria-label="Fermer"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                  Nom de la routine
                </label>
                <input
                  type="text"
                  required
                  maxLength={45}
                  value={editingPreset.name}
                  onChange={(e) =>
                    setEditingPreset({ ...editingPreset, name: e.target.value })
                  }
                  className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 text-sm text-[#F4F4F5] focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                  Catégorie
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    ['gainage', 'etirements', 'cardio', 'libre'] as Array<
                      IntervalConfig['category']
                    >
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setEditingPreset({ ...editingPreset, category: cat })
                      }
                      className={`min-h-[44px] rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        editingPreset.category === cat
                          ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#09090B]'
                          : 'bg-[#09090B] border-white/10 text-[#D4D4D8]'
                      }`}
                    >
                      {getCategoryLabel(cat)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#F59E0B] mb-1.5">
                    Préparation (s)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={300}
                    value={editingPreset.prepareSeconds}
                    onChange={(e) =>
                      setEditingPreset({
                        ...editingPreset,
                        prepareSeconds: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 font-mono text-base font-bold text-[#F4F4F5] tabular-nums focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C8FF2E] mb-1.5">
                    Effort (s)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={5}
                    max={1800}
                    value={editingPreset.workSeconds}
                    onChange={(e) =>
                      setEditingPreset({
                        ...editingPreset,
                        workSeconds: Number(e.target.value) || 5,
                      })
                    }
                    className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 font-mono text-base font-bold text-[#F4F4F5] tabular-nums focus:border-[#C8FF2E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38BDF8] mb-1.5">
                    Repos (s)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={600}
                    value={editingPreset.restSeconds}
                    onChange={(e) =>
                      setEditingPreset({
                        ...editingPreset,
                        restSeconds: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 font-mono text-base font-bold text-[#F4F4F5] tabular-nums focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#F4F4F5] mb-1.5">
                    Nombre de séries
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={50}
                    value={editingPreset.rounds}
                    onChange={(e) =>
                      setEditingPreset({
                        ...editingPreset,
                        rounds: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full min-h-[48px] rounded-xl bg-[#09090B] border border-white/10 px-3.5 font-mono text-base font-bold text-[#F4F4F5] tabular-nums focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-white/[0.06] space-y-3">
                <p className="text-xs font-semibold text-[#A1A1AA]">
                  Messages vocaux et d’affichage spécifiques (optionnel)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Message effort (ex. Planche)"
                    value={editingPreset.messages?.work ?? ''}
                    onChange={(e) =>
                      setEditingPreset({
                        ...editingPreset,
                        messages: {
                          ...editingPreset.messages,
                          work: e.target.value,
                        },
                      })
                    }
                    className="min-h-[44px] rounded-xl bg-[#09090B] border border-white/10 px-3 text-sm text-[#F4F4F5] placeholder-[#71717A] focus:border-[#C8FF2E] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Message repos (ex. Respirez)"
                    value={editingPreset.messages?.rest ?? ''}
                    onChange={(e) =>
                      setEditingPreset({
                        ...editingPreset,
                        messages: {
                          ...editingPreset.messages,
                          rest: e.target.value,
                        },
                      })
                    }
                    className="min-h-[44px] rounded-xl bg-[#09090B] border border-white/10 px-3 text-sm text-[#F4F4F5] placeholder-[#71717A] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingPreset(null)}
                className="flex-1 min-h-[48px] rounded-xl bg-[#1C1E22] text-sm font-semibold text-[#D4D4D8] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-xl bg-[#C8FF2E] text-sm font-bold text-[#09090B] cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
