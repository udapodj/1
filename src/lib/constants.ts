import type { PrayerName } from '../types/prayer';

export const PRAYER_ORDER: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_LABELS: Record<PrayerName, { fr: string; ar: string }> = {
  fajr: { fr: 'Fajr', ar: 'فجر' },
  dhuhr: { fr: 'Dhuhr', ar: 'ظهر' },
  asr: { fr: 'Asr', ar: 'عصر' },
  maghrib: { fr: 'Maghrib', ar: 'مغرب' },
  isha: { fr: 'Isha', ar: 'عشاء' },
};

export const EMPTY_DEBT = {
  fajr: 0,
  dhuhr: 0,
  asr: 0,
  maghrib: 0,
  isha: 0,
} as const;

export const STORAGE_KEY = 'qada-tracker-state';
export const SHEET_ID_KEY = 'qada-tracker-sheet-id';
