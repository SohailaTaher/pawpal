/**
 * MODEL: vaccinations, vet visits and medications, stored in Supabase.
 * Reads come from the local cache; writes go to Supabase first and update the cache on success.
 */
import type { Medication, Vaccination, VetVisit } from '../entities/types';
import type { CollectionName, DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';
import {
  medicationToRow,
  rowToMedication,
  rowToVaccination,
  rowToVisit,
  vaccinationToRow,
  visitToRow,
} from '../datasource/rowMappers';
import { supabase } from '../datasource/supabaseClient';

type WithOptionalId<T> = Omit<T, 'id'> & { id?: string };

export function createHealthRepository(ds: DataSource, db = supabase) {
  /** Inserts or updates one row and returns it as an entity. */
  async function write<T extends { id: string }>(table: string, collection: CollectionName, id: string | undefined, row: object, map: (r: object) => T): Promise<T> {
    const request = id ? db.from(table).update(row).eq('id', id) : db.from(table).insert(row);
    const { data, error } = await request.select().single();
    if (error) throw error;
    const item = map(data);
    ds.upsert(collection, item as never);
    return item;
  }

  async function erase(table: string, collection: CollectionName, id: string): Promise<void> {
    const { error } = await db.from(table).delete().eq('id', id);
    if (error) throw error;
    ds.remove(collection, id);
  }

  return {
    vaccinations: (petId?: string): Vaccination[] =>
      ds
        .snapshot()
        .vaccinations.filter((v) => !petId || v.petId === petId)
        .sort((a, b) => b.dateGiven.localeCompare(a.dateGiven)),
    visits: (petId?: string): VetVisit[] =>
      ds
        .snapshot()
        .visits.filter((v) => !petId || v.petId === petId)
        .sort((a, b) => b.dateTime.localeCompare(a.dateTime)),
    medications: (petId?: string): Medication[] => ds.snapshot().medications.filter((m) => !petId || m.petId === petId),

    saveVaccination: ({ id, ...v }: WithOptionalId<Vaccination>) => write('vaccinations', 'vaccinations', id, vaccinationToRow(v), rowToVaccination),
    saveVisit: ({ id, ...v }: WithOptionalId<VetVisit>) => write('vet_visits', 'visits', id, visitToRow(v), rowToVisit),
    saveMedication: ({ id, ...m }: WithOptionalId<Medication>) => write('medications', 'medications', id, medicationToRow(m), rowToMedication),
    removeVaccination: (id: string) => erase('vaccinations', 'vaccinations', id),
    removeVisit: (id: string) => erase('vet_visits', 'visits', id),
    removeMedication: (id: string) => erase('medications', 'medications', id),
  };
}

export const healthRepository = createHealthRepository(dataSource);
