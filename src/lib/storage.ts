import { normalizeAppState } from './calculations';
import { STORAGE_KEY, SHEET_ID_KEY } from './constants';
import type { AppState } from '../types/prayer';

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeAppState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SHEET_ID_KEY);
}

export function loadSheetId(): string | null {
  return localStorage.getItem(SHEET_ID_KEY);
}

export function saveSheetId(id: string): void {
  localStorage.setItem(SHEET_ID_KEY, id);
}
