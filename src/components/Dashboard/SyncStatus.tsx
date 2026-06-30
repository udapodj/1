import { usePrayerStore } from '../../hooks/usePrayerStore';
import type { SyncStatus } from '../../types/prayer';

const LABELS: Record<SyncStatus, string> = {
  saved: 'Sauvegardé',
  saving: 'Sauvegarde…',
  offline: 'Hors ligne',
  error: 'Erreur de sync',
};

const COLORS: Record<SyncStatus, string> = {
  saved: 'text-sage-600',
  saving: 'text-amber-600',
  offline: 'text-amber-600',
  error: 'text-red-600',
};

export function SyncStatusBadge() {
  const { syncStatus, sheetId } = usePrayerStore();
  if (!sheetId) return null;

  return (
    <span className={`flex items-center gap-1.5 text-xs font-medium ${COLORS[syncStatus]}`}>
      <span className={`h-2 w-2 rounded-full ${
        syncStatus === 'saved' ? 'bg-sage-600' :
        syncStatus === 'saving' ? 'bg-amber-500 animate-pulse' :
        syncStatus === 'offline' ? 'bg-amber-500' : 'bg-red-500'
      }`} />
      {LABELS[syncStatus]}
    </span>
  );
}
