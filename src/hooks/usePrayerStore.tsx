import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { nanoid } from 'nanoid';
import { addToDebt, emptyDebt, normalizeDebt, remainingDebt, sumDebt } from '../lib/calculations';
import { loadSheetId, loadState, saveSheetId, saveState } from '../lib/storage';
import { PRAYER_ORDER } from '../lib/constants';
import type { AppState, LogEntry, PartialPrayerDebt, SyncStatus } from '../types/prayer';

interface PrayerStoreContextValue {
  state: AppState | null;
  sheetId: string | null;
  syncStatus: SyncStatus;
  setSyncStatus: (status: SyncStatus) => void;
  initState: (initialDebt: AppState['initialDebt'], setup?: AppState['setup']) => AppState;
  loadFromCloud: (state: AppState, sheetId: string) => void;
  setSheetId: (id: string) => void;
  logPrayers: (prayers: PartialPrayerDebt, note?: string) => void;
  undoLast: () => void;
  updateInitialDebt: (debt: AppState['initialDebt']) => void;
  reset: () => void;
  remaining: ReturnType<typeof remainingDebt> | null;
  totalRemaining: number;
  totalCompleted: number;
  totalInitial: number;
}

const PrayerStoreContext = createContext<PrayerStoreContextValue | null>(null);

function createInitialState(
  initialDebt: AppState['initialDebt'],
  setup?: AppState['setup'],
): AppState {
  const now = new Date().toISOString();
  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    initialDebt: normalizeDebt(initialDebt),
    completed: emptyDebt(),
    log: [],
    setup,
  };
}

export function PrayerStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(() => loadState());
  const [sheetId, setSheetIdState] = useState<string | null>(() => loadSheetId());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('saved');

  const persist = useCallback((next: AppState) => {
    const updated = { ...next, updatedAt: new Date().toISOString() };
    setState(updated);
    saveState(updated);
    return updated;
  }, []);

  const initState = useCallback((initialDebt: AppState['initialDebt'], setup?: AppState['setup']) => {
    const next = createInitialState(initialDebt, setup);
    persist(next);
    return next;
  }, [persist]);

  const loadFromCloud = useCallback((cloudState: AppState, id: string) => {
    const normalized = {
      ...cloudState,
      initialDebt: normalizeDebt(cloudState.initialDebt),
      completed: normalizeDebt(cloudState.completed),
    };
    setState(normalized);
    saveState(normalized);
    setSheetIdState(id);
    saveSheetId(id);
  }, []);

  const setSheetId = useCallback((id: string) => {
    setSheetIdState(id);
    saveSheetId(id);
  }, []);

  const logPrayers = useCallback((prayers: PartialPrayerDebt, note?: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const entry: LogEntry = {
        id: nanoid(),
        date: new Date().toISOString(),
        prayers,
        note,
      };
      const next: AppState = {
        ...prev,
        updatedAt: new Date().toISOString(),
        completed: addToDebt(prev.completed, prayers),
        log: [entry, ...prev.log],
      };
      saveState(next);
      return next;
    });
    setSyncStatus('saving');
  }, []);

  const undoLast = useCallback(() => {
    setState((prev) => {
      if (!prev || prev.log.length === 0) return prev;
      const [last, ...rest] = prev.log;
      const completed = { ...prev.completed };
      for (const prayer of PRAYER_ORDER) {
        if (last.prayers[prayer]) {
          completed[prayer] = Math.max(0, completed[prayer] - last.prayers[prayer]!);
        }
      }
      const next: AppState = {
        ...prev,
        updatedAt: new Date().toISOString(),
        completed,
        log: rest,
      };
      saveState(next);
      return next;
    });
    setSyncStatus('saving');
  }, []);

  const updateInitialDebt = useCallback((debt: AppState['initialDebt']) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, initialDebt: debt, updatedAt: new Date().toISOString() };
      saveState(next);
      return next;
    });
    setSyncStatus('saving');
  }, []);

  const reset = useCallback(() => {
    setState(null);
    setSheetIdState(null);
    localStorage.removeItem('qada-tracker-state');
    localStorage.removeItem('qada-tracker-sheet-id');
  }, []);

  const remaining = state ? remainingDebt(state) : null;
  const totalRemaining = remaining ? sumDebt(remaining) : 0;
  const totalCompleted = state ? sumDebt(state.completed) : 0;
  const totalInitial = state ? sumDebt(state.initialDebt) : 0;

  const value = useMemo(
    () => ({
      state,
      sheetId,
      syncStatus,
      setSyncStatus,
      initState,
      loadFromCloud,
      setSheetId,
      logPrayers,
      undoLast,
      updateInitialDebt,
      reset,
      remaining,
      totalRemaining,
      totalCompleted,
      totalInitial,
    }),
    [
      state,
      sheetId,
      syncStatus,
      initState,
      loadFromCloud,
      setSheetId,
      logPrayers,
      undoLast,
      updateInitialDebt,
      reset,
      remaining,
      totalRemaining,
      totalCompleted,
      totalInitial,
    ],
  );

  return <PrayerStoreContext.Provider value={value}>{children}</PrayerStoreContext.Provider>;
}

export function usePrayerStore() {
  const ctx = useContext(PrayerStoreContext);
  if (!ctx) throw new Error('usePrayerStore must be used within PrayerStoreProvider');
  return ctx;
}
