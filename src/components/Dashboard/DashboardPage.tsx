import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { fetchSheet } from '../../lib/cloudApi';
import { usePrayerStore } from '../../hooks/usePrayerStore';
import { useAutoSync } from '../../hooks/useAutoSync';
import { PRAYER_ORDER } from '../../lib/constants';
import { Layout } from '../Layout';
import { ProgressSummary } from './ProgressSummary';
import { PrayerCard } from './PrayerCard';
import { QuickLogModal } from './QuickLogModal';
import { SyncStatusBadge } from './SyncStatus';
import { MyLinkPanel } from '../Cloud/MyLinkPanel';
import { LinkRevealModal } from '../Cloud/LinkRevealModal';

export function DashboardPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, sheetId, loadFromCloud, setSheetId } = usePrayerStore();
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState('');
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [linkPanelOpen, setLinkPanelOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(searchParams.get('welcome') === '1');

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
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Erreur');
      })
      .finally(() => setLoading(false));
  }, [id, sheetId, state, loadFromCloud, setSheetId]);

  const closeWelcome = () => {
    setWelcomeOpen(false);
    searchParams.delete('welcome');
    setSearchParams(searchParams, { replace: true });
  };

  if (loading) {
    return (
      <Layout>
        <p className="text-center text-sage-600">Chargement de ton suivi…</p>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="font-medium text-red-800">{error}</p>
          <Link to="/" className="mt-4 inline-block text-sm text-sage-600 hover:underline">
            Retour à l&apos;accueil
          </Link>
        </div>
      </Layout>
    );
  }

  if (!state) {
    return (
      <Layout>
        <p className="text-center text-sage-600">Aucun suivi trouvé.</p>
        <Link to="/" className="mt-4 block text-center text-sage-600 hover:underline">
          Retour à l&apos;accueil
        </Link>
      </Layout>
    );
  }

  return (
    <Layout
      actions={
        <>
          <SyncStatusBadge />
          <button
            type="button"
            onClick={() => setLinkPanelOpen(true)}
            className="rounded-lg border border-sand-200 bg-white px-3 py-1.5 text-sm font-medium text-sage-700 hover:bg-sand-100"
            title="Mon lien"
          >
            ☁
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <ProgressSummary />

        <div className="space-y-3">
          {PRAYER_ORDER.map((prayer) => (
            <PrayerCard key={prayer} prayer={prayer} />
          ))}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setQuickLogOpen(true)}
            className="flex-1 rounded-xl bg-sage-600 py-4 font-semibold text-white hover:bg-sage-700"
          >
            + Rattrapage du jour
          </button>
          <Link
            to={`/m/${sheetId}/history`}
            className="rounded-xl border border-sage-600 px-5 py-4 font-semibold text-sage-700 hover:bg-sand-100"
          >
            Historique
          </Link>
        </div>
      </div>

      <QuickLogModal open={quickLogOpen} onClose={() => setQuickLogOpen(false)} />
      <MyLinkPanel open={linkPanelOpen} onClose={() => setLinkPanelOpen(false)} />
      {welcomeOpen && sheetId && (
        <LinkRevealModal sheetId={sheetId} onClose={closeWelcome} />
      )}
    </Layout>
  );
}
