import { toISODate } from '../entities/dates';
import type { Pet, WeightEntry } from '../entities/types';
import { newId, type DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';

export function createPetRepository(ds: DataSource) {
  return {
    list: (): Pet[] => ds.snapshot().pets,
    get: (id: string): Pet | undefined => ds.snapshot().pets.find((p) => p.id === id),
    weights: (petId: string): WeightEntry[] =>
      ds
        .snapshot()
        .weights.filter((w) => w.petId === petId)
        .sort((a, b) => a.date.localeCompare(b.date)),

    save(input: Omit<Pet, 'id' | 'ownerId'> & { id?: string }): Pet {
      const existing = input.id ? ds.snapshot().pets.find((p) => p.id === input.id) : undefined;
      const pet: Pet = { ...input, id: input.id ?? newId('pet'), ownerId: ds.snapshot().owner.id };
      ds.upsert('pets', pet);
      if (!existing || existing.weightKg !== pet.weightKg) {
        ds.upsert('weights', { id: newId('w'), petId: pet.id, date: toISODate(new Date()), kg: pet.weightKg });
      }
      return pet;
    },

    addWeight(petId: string, kg: number, date: string) {
      ds.upsert('weights', { id: newId('w'), petId, date, kg });
      const pet = ds.snapshot().pets.find((p) => p.id === petId);
      const latest = this.weights(petId).at(-1);
      if (pet && latest && latest.date <= date) ds.upsert('pets', { ...pet, weightKg: kg });
    },

    remove(id: string) {
      const db = ds.snapshot();
      (['weights', 'vaccinations', 'visits', 'medications', 'reminders', 'appointments'] as const).forEach((c) =>
        (db[c] as { id: string; petId: string }[]).filter((x) => x.petId === id).forEach((x) => ds.remove(c, x.id)),
      );
      ds.remove('pets', id);
    },
  };
}

export const petRepository = createPetRepository(dataSource);
