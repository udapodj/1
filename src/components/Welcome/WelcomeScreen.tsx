import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractSheetId, fetchSheet } from '../../lib/cloudApi';
import { Layout } from '../Layout';

export function WelcomeScreen() {
  const navigate = useNavigate();
  const [linkInput, setLinkInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoadLink = async () => {
    const id = extractSheetId(linkInput);
    if (!id) {
      setError('Lien invalide. Colle ton lien complet ou juste le code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await fetchSheet(id);
      navigate(`/m/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col items-center gap-8 pt-8 text-center">
        <div className="space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-600 text-2xl text-white">
            ☪
          </div>
          <h1 className="text-2xl font-bold text-sage-800">Qada Tracker</h1>
          <p className="max-w-sm text-sage-600">
            Suis tes prières à rattraper simplement. Ton lien personnel te permet de retrouver ton suivi partout.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/setup')}
          className="w-full max-w-sm rounded-xl bg-sage-600 px-6 py-4 text-lg font-semibold text-white shadow-sm transition hover:bg-sage-700 active:scale-[0.98]"
        >
          Commencer un nouveau suivi
        </button>

        <div className="flex w-full max-w-sm items-center gap-3 text-sm text-sage-600">
          <div className="h-px flex-1 bg-sand-200" />
          <span>ou</span>
          <div className="h-px flex-1 bg-sand-200" />
        </div>

        <div className="w-full max-w-sm space-y-3 text-left">
          <label htmlFor="link-input" className="block text-sm font-medium text-sage-700">
            J&apos;ai déjà mon lien
          </label>
          <div className="flex gap-2">
            <input
              id="link-input"
              type="text"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLoadLink()}
              placeholder="qada.app/m/..."
              className="flex-1 rounded-xl border border-sand-200 bg-white px-4 py-3 text-sage-800 placeholder:text-sage-600/50 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
            />
            <button
              type="button"
              onClick={handleLoadLink}
              disabled={loading}
              className="rounded-xl bg-sage-600 px-5 py-3 font-semibold text-white hover:bg-sage-700 disabled:opacity-50"
            >
              {loading ? '…' : '→'}
            </button>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </Layout>
  );
}
