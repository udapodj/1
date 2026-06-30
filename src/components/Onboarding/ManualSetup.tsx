import type { PrayerDebt } from '../../types/prayer';
import { PRAYER_LABELS, PRAYER_ORDER } from '../../lib/constants';

interface ManualSetupProps {
  debt: PrayerDebt;
  onChange: (debt: PrayerDebt) => void;
}

export function ManualSetup({ debt, onChange }: ManualSetupProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-sage-600">
        Indique combien de prières il te reste à rattraper pour chaque salat.
      </p>
      {PRAYER_ORDER.map((prayer) => (
        <div key={prayer} className="flex items-center justify-between gap-4">
          <label htmlFor={`manual-${prayer}`} className="flex items-center gap-2 font-medium text-sage-800">
            <span>{PRAYER_LABELS[prayer].fr}</span>
            <span className="text-sage-600" dir="rtl">{PRAYER_LABELS[prayer].ar}</span>
          </label>
          <input
            id={`manual-${prayer}`}
            type="number"
            min={0}
            value={debt[prayer] || ''}
            onChange={(e) => onChange({ ...debt, [prayer]: Math.max(0, parseInt(e.target.value) || 0) })}
            className="w-24 rounded-lg border border-sand-200 bg-white px-3 py-2 text-right focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
          />
        </div>
      ))}
    </div>
  );
}
