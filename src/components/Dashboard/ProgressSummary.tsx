import { progressPercent } from '../../lib/calculations';
import { usePrayerStore } from '../../hooks/usePrayerStore';

export function ProgressSummary() {
  const { state, totalCompleted, totalInitial, totalRemaining } = usePrayerStore();
  if (!state) return null;

  const percent = progressPercent(state);

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <p className="text-3xl font-bold text-sage-800">{percent}%</p>
          <p className="text-sm text-sage-600">de progression</p>
        </div>
        <div className="text-right text-sm text-sage-600">
          <p><span className="font-semibold text-sage-800">{totalCompleted.toLocaleString('fr-FR')}</span> rattrapées</p>
          <p><span className="font-semibold text-sage-800">{totalRemaining.toLocaleString('fr-FR')}</span> restantes</p>
        </div>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-sand-200">
        <div
          className="h-full rounded-full bg-sage-600 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-center text-xs text-sage-600">
        sur {totalInitial.toLocaleString('fr-FR')} prières au total
      </p>
    </div>
  );
}
