/**
 * MODEL: the signed-in user's profile (table profiles): name, phone, city and app preferences.
 */
import type { Owner, OwnerPreferences } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';
import { supabase } from '../datasource/supabaseClient';
import { requireUserId } from '../datasource/userDataSync';

export function createOwnerRepository(ds: DataSource, db = supabase) {
  return {
    get: (): Owner => ds.snapshot().owner,

    /** Updates the cache only (used when the profile is first loaded after sign-in). */
    setLocal(patch: Partial<Omit<Owner, 'id' | 'preferences'>>) {
      ds.setOwner({ ...ds.snapshot().owner, ...patch });
    },

    async update(patch: Partial<Pick<Owner, 'name' | 'phone' | 'city'>>): Promise<void> {
      const userId = await requireUserId();
      const { error } = await db.from('profiles').update(patch).eq('id', userId);
      if (error) throw error;
      ds.setOwner({ ...ds.snapshot().owner, ...patch });
    },

    async updatePreferences(patch: Partial<OwnerPreferences>): Promise<void> {
      const userId = await requireUserId();
      const o = ds.snapshot().owner;
      const preferences = { ...o.preferences, ...patch };
      const { error } = await db.from('profiles').update({ preferences }).eq('id', userId);
      if (error) throw error;
      ds.setOwner({ ...o, preferences });
    },
  };
}

export const ownerRepository = createOwnerRepository(dataSource);
