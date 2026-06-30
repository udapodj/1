import { useState } from 'react';
import { canAddPrayer } from '../../lib/calculations';
import { PRAYER_LABELS } from '../../lib/constants';
import { usePrayerStore } from '../../hooks/usePrayerStore';
import type { PrayerName } from '../../types/prayer';

interface PrayerCardProps {
  prayer: PrayerName;
}

export function PrayerCard({ prayer }: PrayerCardProps) {
  const { state, remaining, logPrayers } = usePrayerStore();
  const [customOpen, setCustomOpen] = useState(false);
  const [customCount, setCustomCount] = useState(1);

  if (!state || !remaining) return null;

  const left = remaining[prayer];
  const done = state.completed[prayer];

  const add = (count: number) => {
    if (!canAddPrayer(state, prayer, count)) return;
    logPrayers({ [prayer]: count });
  };

  return (
    <div className="rounded-xl border border-sand-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="font-semibold text-sage-800">
            {PRAYER_LABELS[prayer].fr}{' '}
            <span className="text-sage-600" dir="rtl">{PRAYER_LABELS[prayer].ar}</span>
          </p>
          <p className="text-sm text-sage-600">
            {left.toLocaleString('fr-FR')} restantes · {done.toLocaleString('fr-FR')} faites
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-sage-700">{left}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => add(1)}
          disabled={left < 1}
          className="flex-1 rounded-lg bg-sage-600 py-3 text-lg font-bold text-white hover:bg-sage-700 disabled:opacity-40 active:scale-[0.98]"
        >
          +1
        </button>
        <button
          type="button"
          onClick={() => add(5)}
          disabled={left < 5}
          className="rounded-lg border border-sage-600 px-4 py-3 font-semibold text-sage-700 hover:bg-sand-100 disabled:opacity-40"
        >
          +5
        </button>
        <button
          type="button"
          onClick={() => setCustomOpen(!customOpen)}
          disabled={left < 1}
          className="rounded-lg border border-sand-200 px-3 py-3 text-sage-600 hover:bg-sand-100 disabled:opacity-40"
        >
          …
        </button>
      </div>

      {customOpen && (
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            min={1}
            max={left}
            value={customCount}
            onChange={(e) => setCustomCount(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-20 rounded-lg border border-sand-200 px-2 py-2 text-center"
          />
          <button
            type="button"
            onClick={() => { add(Math.min(customCount, left)); setCustomOpen(false); }}
            className="flex-1 rounded-lg bg-sage-600 py-2 font-semibold text-white"
          >
            Ajouter
          </button>
        </div>
      )}
    </div>
  );
}
