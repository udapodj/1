import { EMPTY_DEBT, PRAYER_ORDER } from './constants';
import type { AppState, PrayerDebt, PrayerName } from '../types/prayer';

export function safeInt(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

export function emptyDebt(): PrayerDebt {
  return { ...EMPTY_DEBT };
}

export function normalizeDebt(debt: Partial<PrayerDebt> | undefined | null): PrayerDebt {
  const result = emptyDebt();
  if (!debt) return result;
  for (const prayer of PRAYER_ORDER) {
    result[prayer] = safeInt(debt[prayer]);
  }
  return result;
}

export function normalizeAppState(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as AppState;
  if (!s.initialDebt || !s.completed) return null;
  return {
    ...s,
    version: 1,
    initialDebt: normalizeDebt(s.initialDebt),
    completed: normalizeDebt(s.completed),
    log: Array.isArray(s.log) ? s.log : [],
  };
}

export function sumDebt(debt: PrayerDebt | Partial<PrayerDebt>): number {
  return PRAYER_ORDER.reduce((sum, p) => sum + safeInt(debt[p]), 0);
}

export function remainingDebt(state: AppState): PrayerDebt {
  const initial = normalizeDebt(state.initialDebt);
  const completed = normalizeDebt(state.completed);
  const result = emptyDebt();
  for (const prayer of PRAYER_ORDER) {
    result[prayer] = Math.max(0, initial[prayer] - completed[prayer]);
  }
  return result;
}

export function progressPercent(state: AppState): number {
  const total = sumDebt(state.initialDebt);
  if (total === 0) return 100;
  const done = sumDebt(state.completed);
  return Math.min(100, Math.round((done / total) * 100));
}

export function daysBetween(from: string, to: string): number {
  if (!from || !to) return 0;
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = end.getTime() - start.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)) + 1);
}

export function estimateFromPeriods(
  missedPeriods: Array<{ from: string; to: string }>,
  fajrIshaWeight = 0,
): PrayerDebt {
  const validPeriods = missedPeriods.filter(
    (p) => p.from && p.to && daysBetween(p.from, p.to) > 0,
  );
  const totalDays = validPeriods.reduce((sum, p) => sum + daysBetween(p.from, p.to), 0);
  const totalPrayers = totalDays * 5;
  const result = emptyDebt();

  if (totalPrayers <= 0) return result;

  if (fajrIshaWeight <= 0) {
    const each = Math.floor(totalPrayers / 5);
    const remainder = totalPrayers % 5;
    PRAYER_ORDER.forEach((p, i) => {
      result[p] = each + (i < remainder ? 1 : 0);
    });
    return result;
  }

  const weight = Math.min(100, Math.max(0, fajrIshaWeight)) / 100;
  const fajrIshaShare = Math.round(totalPrayers * weight * 0.5);
  const remaining = Math.max(0, totalPrayers - fajrIshaShare * 2);
  const otherShare = Math.floor(remaining / 3);
  const otherRemainder = remaining % 3;

  result.fajr = fajrIshaShare;
  result.isha = fajrIshaShare;
  result.dhuhr = otherShare + (otherRemainder > 0 ? 1 : 0);
  result.asr = otherShare + (otherRemainder > 1 ? 1 : 0);
  result.maghrib = otherShare + (otherRemainder > 2 ? 1 : 0);

  return result;
}

export function formatPrayerCounts(prayers: Partial<PrayerDebt>): string {
  return PRAYER_ORDER.filter((p) => (prayers[p] ?? 0) > 0)
    .map((p) => `${prayers[p]} ${p}`)
    .join(', ');
}

export function addToDebt(base: PrayerDebt, delta: Partial<PrayerDebt>): PrayerDebt {
  const result = normalizeDebt(base);
  for (const prayer of PRAYER_ORDER) {
    if (delta[prayer]) {
      result[prayer] += safeInt(delta[prayer]);
    }
  }
  return result;
}

export function canAddPrayer(state: AppState, prayer: PrayerName, count = 1): boolean {
  const remaining = remainingDebt(state);
  return remaining[prayer] >= count;
}
