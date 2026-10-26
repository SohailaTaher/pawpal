import type { Service } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';

export function createExploreRepository(ds: DataSource) {
  return {
    services: (): Service[] => ds.snapshot().services,
    service: (id: string) => ds.snapshot().services.find((s) => s.id === id),
    products: () => ds.snapshot().products,
    essentials: () => ds.snapshot().essentials,
    toggleEssential(id: string) {
      const e = ds.snapshot().essentials.find((x) => x.id === id);
      if (e) ds.upsert('essentials', { ...e, checked: !e.checked });
    },
  };
}

export const exploreRepository = createExploreRepository(dataSource);
