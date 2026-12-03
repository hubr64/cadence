import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface IntervalStepperProps {
  label: string;
  sublabel: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  accentColor: string;
  onChange: (nextValue: number) => void;
}

export const IntervalStepper: React.FC<IntervalStepperProps> = ({
  label,
  sublabel,
  value,
  unit,
  min,
  max,
  step,
  accentColor,
  onChange,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const decrement = () => {
    const next = Math.max(min, value - step);
    onChange(next);
  };

  const increment = () => {
    const next = Math.min(max, value + step);
    onChange(next);
  };

  const commitDraft = () => {
    const parsed = parseInt(draft, 10);
    if (!Number.isNaN(parsed)) {
      onChange(Math.max(min, Math.min(max, parsed)));
    }
    setEditing(false);
  };

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#131417] border border-white/[0.07] px-4 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-sm shrink-0"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-[#F4F4F5] truncate">
            {label}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#A1A1AA] truncate">{sublabel}</p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          aria-label={`Diminuer ${label}`}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1C1E22] border border-white/[0.06] text-[#F4F4F5] hover:bg-[#262930] disabled:opacity-30 active:scale-95 transition-all cursor-pointer"
        >
          <Minus className="h-5 w-5" />
        </button>

        {editing ? (
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitDraft();
              if (e.key === 'Escape') setEditing(false);
            }}
            aria-label={`Saisir ${label}`}
            className="h-12 w-20 rounded-xl bg-[#09090B] border border-[#C8FF2E] text-center font-mono text-lg font-bold text-[#F4F4F5] tabular-nums focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraft(String(value));
              setEditing(true);
            }}
            aria-label={`Modifier ${label} (${value} ${unit})`}
            className="flex h-12 min-w-[78px] items-center justify-center gap-1 rounded-xl px-2 hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
          >
            <span className="font-mono text-xl font-bold text-[#F4F4F5] tabular-nums">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-medium text-[#A1A1AA]">{unit}</span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          aria-label={`Augmenter ${label}`}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1C1E22] border border-white/[0.06] text-[#F4F4F5] hover:bg-[#262930] disabled:opacity-30 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
