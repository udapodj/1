import { normalizeAppState } from './calculations';
import type { AppState } from '../types/prayer';

const API_URL = import.meta.env.VITE_API_URL ?? '';

function apiBase(): string {
  if (API_URL) return API_URL.replace(/\/$/, '');
  return '';
}

export function buildSheetUrl(sheetId: string): string {
  const base = typeof window !== 'undefined' ? window.location.origin : '';
  return `${base}/m/${sheetId}`;
}

export function extractSheetId(input: string): string | null {
  const trimmed = input.trim();
  const match = trimmed.match(/\/m\/([a-zA-Z0-9_-]{8,14})/) ?? trimmed.match(/^([a-zA-Z0-9_-]{8,14})$/);
  return match ? match[1] : null;
}

export async function createSheet(state: AppState): Promise<{ id: string }> {
  const res = await fetch(`${apiBase()}/api/sheets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  if (!res.ok) throw new Error('Impossible de créer le suivi en ligne');
  return res.json();
}

export async function fetchSheet(id: string): Promise<AppState> {
  const res = await fetch(`${apiBase()}/api/sheets/${id}`);
  if (res.status === 404) throw new Error('Ce lien n\'existe pas ou a été supprimé');
  if (!res.ok) throw new Error('Impossible de charger le suivi');
  const raw = await res.json();
  const state = normalizeAppState(raw);
  if (!state) throw new Error('Données de suivi invalides');
  return state;
}

export async function updateSheet(id: string, state: AppState): Promise<void> {
  const res = await fetch(`${apiBase()}/api/sheets/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  if (!res.ok) throw new Error('Impossible de sauvegarder');
}
