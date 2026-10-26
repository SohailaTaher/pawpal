import type { Owner, OwnerPreferences } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';

export function createOwnerRepository(ds: DataSource) {
  return {
    get: (): Owner => ds.snapshot().owner,
    update(patch: Partial<Omit<Owner, 'id' | 'preferences'>>) {
      ds.setOwner({ ...ds.snapshot().owner, ...patch });
    },
    updatePreferences(patch: Partial<OwnerPreferences>) {
      const o = ds.snapshot().owner;
      ds.setOwner({ ...o, preferences: { ...o.preferences, ...patch } });
    },
  };
}

export const ownerRepository = createOwnerRepository(dataSource);
