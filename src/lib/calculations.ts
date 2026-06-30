import { EMPTY_DEBT, PRAYER_ORDER } from './constants';
import type { AppState, PrayerDebt, PrayerName } from '../types/prayer';

export function emptyDebt(): PrayerDebt {
  return { ...EMPTY_DEBT };
}

export function sumDebt(debt: PrayerDebt): number {
  return PRAYER_ORDER.reduce((sum, p) => sum + debt[p], 0);
}

export function remainingDebt(state: AppState): PrayerDebt {
  const result = emptyDebt();
  for (const prayer of PRAYER_ORDER) {
    result[prayer] = Math.max(0, state.initialDebt[prayer] - state.completed[prayer]);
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
  const start = new Date(from);
  const end = new Date(to);
  const diff = end.getTime() - start.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)) + 1);
}

export function estimateFromPeriods(
  missedPeriods: Array<{ from: string; to: string }>,
  fajrIshaWeight = 0,
): PrayerDebt {
  const totalDays = missedPeriods.reduce((sum, p) => sum + daysBetween(p.from, p.to), 0);
  const totalPrayers = totalDays * 5;
  const result = emptyDebt();

  if (totalPrayers === 0) return result;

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
  const otherShare = Math.floor((totalPrayers - fajrIshaShare * 2) / 3);

  result.fajr = fajrIshaShare;
  result.isha = fajrIshaShare;
  result.dhuhr = otherShare;
  result.asr = otherShare;
  result.maghrib = totalPrayers - result.fajr - result.isha - result.dhuhr - result.asr;

  return result;
}

export function formatPrayerCounts(prayers: Partial<PrayerDebt>): string {
  return PRAYER_ORDER.filter((p) => (prayers[p] ?? 0) > 0)
    .map((p) => `${prayers[p]} ${p}`)
    .join(', ');
}

export function addToDebt(base: PrayerDebt, delta: Partial<PrayerDebt>): PrayerDebt {
  const result = { ...base };
  for (const prayer of PRAYER_ORDER) {
    if (delta[prayer]) {
      result[prayer] += delta[prayer]!;
    }
  }
  return result;
}

export function canAddPrayer(state: AppState, prayer: PrayerName, count = 1): boolean {
  const remaining = remainingDebt(state);
  return remaining[prayer] >= count;
}
