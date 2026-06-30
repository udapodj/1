import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { buildSheetUrl } from '../../lib/cloudApi';

interface LinkRevealModalProps {
  sheetId: string;
  onClose: () => void;
}

export function LinkRevealModal({ sheetId, onClose }: LinkRevealModalProps) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const url = buildSheetUrl(sheetId);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sage-600 text-xl text-white">
            ✓
          </div>
          <h2 className="text-xl font-bold text-sage-800">Ton suivi est sauvegardé en ligne</h2>
        </div>

        <p className="mb-3 text-center text-sm text-sage-600">Voici ton lien personnel :</p>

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
          <div className="mt-4 flex justify-center">
            <QRCodeSVG value={url} size={160} />
          </div>
        )}

        <p className="mt-4 text-center text-sm text-sage-600">
          Garde ce lien précieusement (favori, WhatsApp à toi-même…).
          <br />
          <strong>Ce lien ne changera jamais</strong> — mets-le en favori une fois pour toujours.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-sage-600 py-3 font-semibold text-white hover:bg-sage-700"
        >
          C&apos;est compris
        </button>
      </div>
    </div>
  );
}
