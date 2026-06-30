import { useEffect, useRef } from 'react';
import { updateSheet } from '../lib/cloudApi';
import { usePrayerStore } from './usePrayerStore';

const DEBOUNCE_MS = 2000;

export function useAutoSync() {
  const { state, sheetId, setSyncStatus } = usePrayerStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!state || !sheetId) return;

    if (state.updatedAt === lastSyncedRef.current) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    setSyncStatus('saving');

    timerRef.current = setTimeout(async () => {
      try {
        await updateSheet(sheetId, state);
        lastSyncedRef.current = state.updatedAt;
        setSyncStatus('saved');
      } catch {
        if (!navigator.onLine) {
          setSyncStatus('offline');
        } else {
          setSyncStatus('error');
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [state, sheetId, setSyncStatus]);

  useEffect(() => {
    const handleOnline = () => {
      if (state && sheetId) setSyncStatus('saving');
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [state, sheetId, setSyncStatus]);
}
