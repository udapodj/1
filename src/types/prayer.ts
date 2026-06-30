export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerDebt {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export type PartialPrayerDebt = Partial<PrayerDebt>;

export interface LogEntry {
  id: string;
  date: string;
  prayers: PartialPrayerDebt;
  note?: string;
}

export interface AppState {
  version: 1;
  createdAt: string;
  updatedAt: string;
  initialDebt: PrayerDebt;
  completed: PrayerDebt;
  log: LogEntry[];
  setup?: {
    accountabilityDate?: string;
    missedPeriods?: Array<{ from: string; to: string }>;
  };
}

export type SyncStatus = 'saved' | 'saving' | 'offline' | 'error';
