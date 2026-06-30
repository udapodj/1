import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { emptyDebt, normalizeDebt, sumDebt } from '../../lib/calculations';
import { createSheet } from '../../lib/cloudApi';
import { usePrayerStore } from '../../hooks/usePrayerStore';
import type { PrayerDebt } from '../../types/prayer';
import { PRAYER_LABELS, PRAYER_ORDER } from '../../lib/constants';
import { Layout } from '../Layout';
import { ManualSetup } from './ManualSetup';
import { PeriodSetup, type PeriodSetupData } from './PeriodSetup';

type Mode = 'choose' | 'period' | 'manual' | 'review';

const defaultPeriodData: PeriodSetupData = {
  accountabilityDate: '',
  missedPeriods: [{ from: '', to: '' }],
  fajrIshaWeight: 0,
};

export function OnboardingWizard() {
  const navigate = useNavigate();
  const { initState, setSheetId } = usePrayerStore();
  const [step, setStep] = useState<Mode>('choose');
  const [debt, setDebt] = useState<PrayerDebt>(emptyDebt());
  const [periodData, setPeriodData] = useState<PeriodSetupData>(defaultPeriodData);
  const [setupMeta, setSetupMeta] = useState<PeriodSetupData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const finish = async () => {
    setLoading(true);
    setError('');
    try {
      const state = initState(normalizeDebt(debt), setupMeta ? {
        accountabilityDate: setupMeta.accountabilityDate,
        missedPeriods: setupMeta.missedPeriods,
      } : undefined);

      const { id } = await createSheet(state);
      setSheetId(id);
      navigate(`/m/${id}?welcome=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Configuration">
      {step === 'choose' && (
        <div className="space-y-4">
          <p className="text-sage-600">Comment veux-tu estimer tes prières à rattraper ?</p>
          <button
            type="button"
            onClick={() => setStep('period')}
            className="w-full rounded-xl border border-sand-200 bg-white p-4 text-left shadow-sm hover:border-sage-500"
          >
            <p className="font-semibold text-sage-800">Par période</p>
            <p className="text-sm text-sage-600">Je connais les dates où je ne priais pas</p>
          </button>
          <button
            type="button"
            onClick={() => setStep('manual')}
            className="w-full rounded-xl border border-sand-200 bg-white p-4 text-left shadow-sm hover:border-sage-500"
          >
            <p className="font-semibold text-sage-800">Saisie manuelle</p>
            <p className="text-sm text-sage-600">Je sais combien il m&apos;en reste par prière</p>
          </button>
        </div>
      )}

      {step === 'period' && (
        <div className="space-y-4">
          <PeriodSetup
            data={periodData}
            onChange={setPeriodData}
            onEstimate={(estimated) => {
              setDebt(estimated);
              setSetupMeta(periodData);
              setStep('review');
            }}
          />
          <button type="button" onClick={() => setStep('choose')} className="text-sm text-sage-600 hover:underline">
            ← Retour
          </button>
        </div>
      )}

      {step === 'manual' && (
        <div className="space-y-4">
          <ManualSetup debt={debt} onChange={setDebt} />
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep('choose')} className="text-sm text-sage-600 hover:underline">
              ← Retour
            </button>
            <button
              type="button"
              onClick={() => setStep('review')}
              disabled={sumDebt(debt) === 0}
              className="ml-auto rounded-xl bg-sage-600 px-6 py-2 font-semibold text-white disabled:opacity-50"
            >
              Continuer
            </button>
          </div>
        </div>
      )}

      {step === 'review' && (
        <div className="space-y-5">
          <p className="text-sage-600">Vérifie et ajuste si besoin avant de commencer.</p>
          <ManualSetup debt={debt} onChange={setDebt} />
          <div className="rounded-xl bg-sage-600/10 p-4 text-center">
            <p className="text-2xl font-bold text-sage-800">{sumDebt(debt).toLocaleString('fr-FR')}</p>
            <p className="text-sm text-sage-600">prières à rattraper au total</p>
          </div>
          <div className="grid grid-cols-5 gap-2 text-center text-xs text-sage-600">
            {PRAYER_ORDER.map((p) => (
              <div key={p}>
                <p className="font-medium text-sage-800">{PRAYER_LABELS[p].fr}</p>
                <p>{debt[p]}</p>
              </div>
            ))}
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(setupMeta ? 'period' : 'manual')} className="text-sm text-sage-600 hover:underline">
              ← Retour
            </button>
            <button
              type="button"
              onClick={finish}
              disabled={loading || sumDebt(debt) === 0}
              className="ml-auto rounded-xl bg-sage-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Création…' : 'Commencer mon suivi'}
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
