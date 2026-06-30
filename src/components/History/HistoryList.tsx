import { formatPrayerCounts } from '../../lib/calculations';
import { usePrayerStore } from '../../hooks/usePrayerStore';
import { Layout } from '../Layout';

export function HistoryList() {
  const { state, undoLast } = usePrayerStore();

  if (!state) return null;

  return (
    <Layout title="Historique">
      {state.log.length > 0 && (
        <button
          type="button"
          onClick={undoLast}
          className="mb-4 w-full rounded-xl border border-amber-300 bg-amber-50 py-3 text-sm font-medium text-amber-800 hover:bg-amber-100"
        >
          Annuler la dernière entrée
        </button>
      )}

      {state.log.length === 0 ? (
        <p className="text-center text-sage-600">Aucun rattrapage enregistré pour l&apos;instant.</p>
      ) : (
        <ul className="space-y-3">
          {state.log.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-sand-200 bg-white p-4">
              <div className="mb-1 flex items-center justify-between">
                <time className="text-sm font-medium text-sage-800">
                  {new Date(entry.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
              <p className="text-sage-700">{formatPrayerCounts(entry.prayers)}</p>
              {entry.note && <p className="mt-1 text-sm text-sage-600 italic">{entry.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
