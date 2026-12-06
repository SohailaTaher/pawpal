import type { Owner } from '../entities/types';
import type { CollectionName, DataSource, ItemOf } from './DataSource';
import { createSampleDatabase, type Database } from './sampleData';

export class MemoryDataSource implements DataSource {
  private db: Database;
  private listeners = new Set<() => void>();

  constructor(seed: Database = createSampleDatabase()) {
    this.db = seed;
  }

  snapshot = (): Database => this.db;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  upsert<K extends CollectionName>(collection: K, item: ItemOf<K>): void {
    const list = this.db[collection] as ItemOf<K>[];
    const exists = list.some((x) => x.id === item.id);
    const next = exists ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
    this.commit({ ...this.db, [collection]: next });
  }

  remove<K extends CollectionName>(collection: K, id: string): void {
    const list = this.db[collection] as ItemOf<K>[];
    this.commit({ ...this.db, [collection]: list.filter((x) => x.id !== id) });
  }

  replace(patch: Partial<Database>): void {
    this.commit({ ...this.db, ...patch });
  }

  setOwner(owner: Owner): void {
    this.commit({ ...this.db, owner });
  }

  private commit(next: Database) {
    this.db = next;
    this.listeners.forEach((l) => l());
  }
}

export const dataSource: DataSource = new MemoryDataSource();
