import type { Medication, Vaccination, VetVisit } from '../entities/types';
import { newId, type DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';

export function createHealthRepository(ds: DataSource) {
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
    medications: (petId?: string): Medication[] =>
      ds.snapshot().medications.filter((m) => !petId || m.petId === petId),

    saveVaccination(v: Omit<Vaccination, 'id'> & { id?: string }): Vaccination {
      const item = { ...v, id: v.id ?? newId('vac') };
      ds.upsert('vaccinations', item);
      return item;
    },
    saveVisit(v: Omit<VetVisit, 'id'> & { id?: string }): VetVisit {
      const item = { ...v, id: v.id ?? newId('visit') };
      ds.upsert('visits', item);
      return item;
    },
    saveMedication(m: Omit<Medication, 'id'> & { id?: string }): Medication {
      const item = { ...m, id: m.id ?? newId('med') };
      ds.upsert('medications', item);
      return item;
    },
    removeVaccination: (id: string) => ds.remove('vaccinations', id),
    removeVisit: (id: string) => ds.remove('visits', id),
    removeMedication: (id: string) => ds.remove('medications', id),
  };
}

export const healthRepository = createHealthRepository(dataSource);
