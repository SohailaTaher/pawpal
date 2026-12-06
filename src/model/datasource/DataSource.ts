import type { Owner } from '../entities/types';
import type { Database } from './sampleData';

export type CollectionName = Exclude<keyof Database, 'owner'>;
export type ItemOf<K extends CollectionName> = Database[K][number];

export interface DataSource {
  snapshot(): Database;
  subscribe(listener: () => void): () => void;
  upsert<K extends CollectionName>(collection: K, item: ItemOf<K>): void;
  remove<K extends CollectionName>(collection: K, id: string): void;
  /** Replaces several collections at once (used after loading from Supabase). */
  replace(patch: Partial<Database>): void;
  setOwner(owner: Owner): void;
}

let counter = 0;
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}
