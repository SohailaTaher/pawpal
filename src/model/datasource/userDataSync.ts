/**
 * MODEL: loads the signed-in user's records from Supabase into the local cache
 * (MemoryDataSource), so ViewModels can keep reading synchronously.
 * Writes go to Supabase first and only update the cache when the server accepts them.
 */
import type { Database } from './sampleData';
import { dataSource } from './MemoryDataSource';
import { rowToMedication, rowToOwner, rowToPet, rowToVaccination, rowToVisit, rowToWeight } from './rowMappers';
import { supabase } from './supabaseClient';

export type SyncStatus = 'idle' | 'loading' | 'ready' | 'error';
export interface SyncState {
  status: SyncStatus;
  userId?: string;
  error?: unknown;
}

let state: SyncState = { status: 'idle' };
const listeners = new Set<() => void>();
function setState(next: SyncState) {
  state = next;
  listeners.forEach((l) => l());
}

/** Collections that belong to the user. Reminders/appointments stay local until Member 2 moves them to Supabase. */
const EMPTY_USER_DATA: Partial<Database> = { pets: [], weights: [], vaccinations: [], visits: [], medications: [], reminders: [], appointments: [] };

/** Id of the signed-in user, read from the saved session (no network call). */
export async function requireUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw { code: 'not_signed_in' };
  return id;
}

export const userDataSync = {
  get: (): SyncState => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  async load(userId: string, force = false): Promise<void> {
    if (!force && state.userId === userId && (state.status === 'loading' || state.status === 'ready')) return;
    setState({ status: 'loading', userId });
    try {
      // RLS returns only this user's rows, so no user filter is needed.
      const results = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('pets').select('*').order('created_at'),
        supabase.from('weight_entries').select('*').order('date'),
        supabase.from('vaccinations').select('*').order('date_given', { ascending: false }),
        supabase.from('vet_visits').select('*').order('date_time', { ascending: false }),
        supabase.from('medications').select('*'),
      ]);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;
      if (state.userId !== userId) return; // signed out or switched user while loading
      const [profile, pets, weights, vaccinations, visits, medications] = results;

      const owner = profile.data ? rowToOwner(profile.data) : { ...dataSource.snapshot().owner, id: userId };
      dataSource.setOwner(owner);
      dataSource.replace({
        pets: (pets.data ?? []).map(rowToPet),
        weights: (weights.data ?? []).map(rowToWeight),
        vaccinations: (vaccinations.data ?? []).map(rowToVaccination),
        visits: (visits.data ?? []).map(rowToVisit),
        medications: (medications.data ?? []).map(rowToMedication),
        reminders: [],
        appointments: [],
      });
      setState({ status: 'ready', userId });
    } catch (error) {
      if (state.userId === userId) setState({ status: 'error', userId, error });
    }
  },

  /** Removes the previous user's data from memory on sign-out. */
  clear() {
    dataSource.replace(EMPTY_USER_DATA);
    setState({ status: 'idle' });
  },
};
