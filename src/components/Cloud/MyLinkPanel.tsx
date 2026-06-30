import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { buildSheetUrl } from '../../lib/cloudApi';
import { usePrayerStore } from '../../hooks/usePrayerStore';

interface MyLinkPanelProps {
  open: boolean;
  onClose: () => void;
}

export function MyLinkPanel({ open, onClose }: MyLinkPanelProps) {
  const { sheetId } = usePrayerStore();
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  if (!open || !sheetId) return null;

  const url = buildSheetUrl(sheetId);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <h2 className="mb-2 text-lg font-semibold text-sage-800">Mon lien personnel</h2>
        <p className="mb-4 text-sm text-sage-600">
          Ce lien ne changera jamais. Mets-le en favori pour retrouver ton suivi sur tous tes appareils.
        </p>

        <div className="rounded-xl bg-sand-100 p-4">
          <p className="break-all text-center font-mono text-sm text-sage-800">{url}</p>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={copy}
            className="flex-1 rounded-xl bg-sage-600 py-3 font-semibold text-white hover:bg-sage-700"
          >
            {copied ? 'Copié !' : 'Copier le lien'}
          </button>
          <button
            type="button"
            onClick={() => setShowQr(!showQr)}
            className="rounded-xl border border-sage-600 px-4 py-3 font-semibold text-sage-700"
          >
            QR
          </button>
        </div>

        {showQr && (
          <div className="mt-4 flex justify-center rounded-xl bg-white p-4">
            <QRCodeSVG value={url} size={180} />
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl border border-sand-200 py-3 font-medium text-sage-700"
        >
          Fermer
        </button>
      </div>
    </div>
  );
}
