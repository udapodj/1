import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchSheet } from '../../lib/cloudApi';
import { usePrayerStore } from '../../hooks/usePrayerStore';
import { useAutoSync } from '../../hooks/useAutoSync';
import { HistoryList } from './HistoryList';

export function HistoryPage() {
  const { id } = useParams<{ id: string }>();
  const { state, sheetId, loadFromCloud, setSheetId } = usePrayerStore();
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState('');

  useAutoSync();

  useEffect(() => {
    if (!id) return;
    if (sheetId === id && state) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchSheet(id)
      .then((cloudState) => {
        loadFromCloud(cloudState, id);
        setSheetId(id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Erreur'))
      .finally(() => setLoading(false));
  }, [id, sheetId, state, loadFromCloud, setSheetId]);

  if (loading) {
    return <p className="p-6 text-center text-sage-600">Chargement…</p>;
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/" className="mt-4 inline-block text-sage-600 hover:underline">Accueil</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="px-4 pt-4">
        <Link to={`/m/${id}`} className="text-sm text-sage-600 hover:underline">← Retour au tableau de bord</Link>
      </div>
      <HistoryList />
    </div>
  );
}
