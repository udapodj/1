import { useState } from 'react';
import { daysBetween, estimateFromPeriods } from '../../lib/calculations';
import type { PrayerDebt } from '../../types/prayer';

export interface PeriodSetupData {
  accountabilityDate: string;
  missedPeriods: Array<{ from: string; to: string }>;
  fajrIshaWeight: number;
}

interface PeriodSetupProps {
  data: PeriodSetupData;
  onChange: (data: PeriodSetupData) => void;
  onEstimate: (debt: PrayerDebt) => void;
}

export function PeriodSetup({ data, onChange, onEstimate }: PeriodSetupProps) {
  const [periodError, setPeriodError] = useState('');
  const updatePeriod = (index: number, field: 'from' | 'to', value: string) => {
    const periods = [...data.missedPeriods];
    periods[index] = { ...periods[index], [field]: value };
    onChange({ ...data, missedPeriods: periods });
  };

  const addPeriod = () => {
    onChange({
      ...data,
      missedPeriods: [...data.missedPeriods, { from: '', to: '' }],
    });
  };

  const removePeriod = (index: number) => {
    onChange({
      ...data,
      missedPeriods: data.missedPeriods.filter((_, i) => i !== index),
    });
  };

  const handleEstimate = () => {
    const validPeriods = data.missedPeriods.filter(
      (p) => p.from && p.to && daysBetween(p.from, p.to) > 0,
    );
    if (validPeriods.length === 0) {
      setPeriodError('Renseigne au moins une période avec une date de début et de fin valides.');
      return;
    }
    setPeriodError('');
    const debt = estimateFromPeriods(data.missedPeriods, data.fajrIshaWeight);
    onEstimate(debt);
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="accountability" className="mb-1 block text-sm font-medium text-sage-700">
          Date de début de responsabilité religieuse
        </label>
        <input
          id="accountability"
          type="date"
          value={data.accountabilityDate}
          onChange={(e) => onChange({ ...data, accountabilityDate: e.target.value })}
          className="w-full rounded-lg border border-sand-200 bg-white px-3 py-2 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
        />
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-sage-700">Périodes où tu ne priais pas</p>
        {data.missedPeriods.map((period, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-sand-200 bg-white p-3">
            <input
              type="date"
              value={period.from}
              onChange={(e) => updatePeriod(i, 'from', e.target.value)}
              className="flex-1 rounded-lg border border-sand-200 px-2 py-1.5 text-sm"
            />
            <span className="text-sage-600">→</span>
            <input
              type="date"
              value={period.to}
              onChange={(e) => updatePeriod(i, 'to', e.target.value)}
              className="flex-1 rounded-lg border border-sand-200 px-2 py-1.5 text-sm"
            />
            {data.missedPeriods.length > 1 && (
              <button
                type="button"
                onClick={() => removePeriod(i)}
                className="text-sm text-red-600 hover:underline"
              >
                Supprimer
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addPeriod}
          className="text-sm font-medium text-sage-600 hover:text-sage-800"
        >
          + Ajouter une période
        </button>
      </div>

      <div>
        <label htmlFor="weight" className="mb-1 block text-sm font-medium text-sage-700">
          Je manquais surtout Fajr et Isha ({data.fajrIshaWeight}%)
        </label>
        <input
          id="weight"
          type="range"
          min={0}
          max={100}
          step={10}
          value={data.fajrIshaWeight}
          onChange={(e) => onChange({ ...data, fajrIshaWeight: parseInt(e.target.value) })}
          className="w-full accent-sage-600"
        />
        <p className="mt-1 text-xs text-sage-600">
          0% = répartition égale · 100% = surtout Fajr et Isha
        </p>
      </div>

      <button
        type="button"
        onClick={handleEstimate}
        className="w-full rounded-xl border border-sage-600 bg-white py-3 font-semibold text-sage-700 hover:bg-sand-100"
      >
        Calculer l&apos;estimation
      </button>
      {periodError && <p className="text-sm text-red-600">{periodError}</p>}
    </div>
  );
}
