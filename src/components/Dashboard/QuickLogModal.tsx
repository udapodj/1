import { useState } from 'react';
import { canAddPrayer } from '../../lib/calculations';
import { PRAYER_LABELS, PRAYER_ORDER } from '../../lib/constants';
import { usePrayerStore } from '../../hooks/usePrayerStore';
import type { PrayerName } from '../../types/prayer';

interface QuickLogModalProps {
  open: boolean;
  onClose: () => void;
}

export function QuickLogModal({ open, onClose }: QuickLogModalProps) {
  const { state, logPrayers } = usePrayerStore();
  const [counts, setCounts] = useState<Record<PrayerName, number>>({
    fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0,
  });
  const [note, setNote] = useState('');

  if (!open || !state) return null;

  const update = (prayer: PrayerName, delta: number) => {
    setCounts((prev) => ({
      ...prev,
      [prayer]: Math.max(0, prev[prayer] + delta),
    }));
  };

  const total = PRAYER_ORDER.reduce((s, p) => s + counts[p], 0);

  const handleSubmit = () => {
    const prayers: Partial<Record<PrayerName, number>> = {};
    for (const p of PRAYER_ORDER) {
      if (counts[p] > 0 && canAddPrayer(state, p, counts[p])) {
        prayers[p] = counts[p];
      }
    }
    if (Object.keys(prayers).length === 0) return;
    logPrayers(prayers, note || undefined);
    setCounts({ fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 });
    setNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <h2 className="mb-4 text-lg font-semibold text-sage-800">Rattrapage du jour</h2>
        <div className="space-y-3">
          {PRAYER_ORDER.map((prayer) => (
            <div key={prayer} className="flex items-center justify-between">
              <span className="font-medium text-sage-800">{PRAYER_LABELS[prayer].fr}</span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => update(prayer, -1)} className="h-8 w-8 rounded-full border border-sand-200 text-lg">−</button>
                <span className="w-6 text-center font-semibold">{counts[prayer]}</span>
                <button type="button" onClick={() => update(prayer, 1)} className="h-8 w-8 rounded-full bg-sage-600 text-lg text-white">+</button>
              </div>
            </div>
          ))}
        </div>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note optionnelle…"
          className="mt-4 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
        />
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-sand-200 py-3 font-medium text-sage-700">
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={total === 0}
            className="flex-1 rounded-xl bg-sage-600 py-3 font-semibold text-white disabled:opacity-50"
          >
            Enregistrer ({total})
          </button>
        </div>
      </div>
    </div>
  );
}
