/**
 * MODEL: pets and weight history, stored in Supabase (tables pets, weight_entries).
 * Reads come from the local cache; writes go to Supabase first and update the cache on success.
 */
import { toISODate } from '../entities/dates';
import { photoStoragePath, storagePathFromUrl, type PickedPhoto } from '../entities/photos';
import type { Pet, WeightEntry } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';
import { petToRow, rowToPet, rowToWeight } from '../datasource/rowMappers';
import { supabase } from '../datasource/supabaseClient';
import { requireUserId } from '../datasource/userDataSync';

export type PetInput = Omit<Pet, 'id' | 'ownerId'> & { id?: string };

const PHOTO_BUCKET = 'pet-photos';

export function createPetRepository(ds: DataSource, db = supabase) {
  async function insertWeight(petId: string, kg: number, date: string): Promise<WeightEntry> {
    const { data, error } = await db.from('weight_entries').insert({ pet_id: petId, kg, date }).select().single();
    if (error) throw error;
    const entry = rowToWeight(data);
    ds.upsert('weights', entry);
    return entry;
  }

  return {
    list: (): Pet[] => ds.snapshot().pets,
    get: (id: string): Pet | undefined => ds.snapshot().pets.find((p) => p.id === id),
    weights: (petId: string): WeightEntry[] =>
      ds
        .snapshot()
        .weights.filter((w) => w.petId === petId)
        .sort((a, b) => a.date.localeCompare(b.date)),

    async save(input: PetInput): Promise<Pet> {
      const userId = await requireUserId();
      const existing = input.id ? ds.snapshot().pets.find((p) => p.id === input.id) : undefined;
      const row = petToRow(input, userId);
      const request = existing ? db.from('pets').update(row).eq('id', existing.id) : db.from('pets').insert(row);
      const { data, error } = await request.select().single();
      if (error) throw error;
      const pet = rowToPet(data);
      ds.upsert('pets', pet);
      if (!existing || existing.weightKg !== pet.weightKg) {
        // The pet is already saved; a missing chart point should not fail the whole save.
        await insertWeight(pet.id, pet.weightKg, toISODate(new Date())).catch((e) => console.warn('Weight entry not saved:', e?.message ?? e));
      }
      return pet;
    },

    async addWeight(petId: string, kg: number, date: string): Promise<void> {
      await insertWeight(petId, kg, date);
      const pet = ds.snapshot().pets.find((p) => p.id === petId);
      const latest = this.weights(petId).at(-1);
      if (pet && latest && latest.date <= date) {
        const { error } = await db.from('pets').update({ weight_kg: kg }).eq('id', petId);
        if (error) throw error;
        ds.upsert('pets', { ...pet, weightKg: kg });
      }
    },

    /** Uploads a photo to Supabase Storage and saves its public URL on the pet. Returns the updated pet. */
    async uploadPhoto(petId: string, photo: PickedPhoto): Promise<Pet> {
      const userId = await requireUserId();
      const pet = ds.snapshot().pets.find((p) => p.id === petId);
      if (!pet) throw { code: 'PGRST116' };

      // React Native cannot upload a local file URI directly, so read it as bytes first.
      let body: ArrayBuffer;
      try {
        body = await (await fetch(photo.uri)).arrayBuffer();
      } catch {
        throw new Error('Could not read the photo from this device.');
      }
      const contentType = photo.mimeType ?? 'image/jpeg';
      const path = photoStoragePath(userId, petId, contentType);
      const { error: uploadError } = await db.storage.from(PHOTO_BUCKET).upload(path, body, { contentType, upsert: false });
      if (uploadError) throw uploadError;

      const photoUrl = db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
      const { error } = await db.from('pets').update({ photo_url: photoUrl }).eq('id', petId);
      if (error) {
        await db.storage.from(PHOTO_BUCKET).remove([path]); // do not leave an unused file behind
        throw error;
      }
      const updated = { ...pet, photoUrl };
      ds.upsert('pets', updated);
      // Best effort: delete the previous photo file.
      const oldPath = storagePathFromUrl(pet.photoUrl, PHOTO_BUCKET);
      if (oldPath) db.storage.from(PHOTO_BUCKET).remove([oldPath]).catch(() => undefined);
      return updated;
    },

    async removePhoto(petId: string): Promise<void> {
      const pet = ds.snapshot().pets.find((p) => p.id === petId);
      if (!pet?.photoUrl) return;
      const { error } = await db.from('pets').update({ photo_url: null }).eq('id', petId);
      if (error) throw error;
      ds.upsert('pets', { ...pet, photoUrl: undefined });
      const oldPath = storagePathFromUrl(pet.photoUrl, PHOTO_BUCKET);
      if (oldPath) db.storage.from(PHOTO_BUCKET).remove([oldPath]).catch(() => undefined);
    },

    async remove(id: string): Promise<void> {
      // ON DELETE CASCADE removes the pet's weights, vaccinations, visits, medications, reminders and appointments.
      const photoPath = storagePathFromUrl(ds.snapshot().pets.find((p) => p.id === id)?.photoUrl, PHOTO_BUCKET);
      const { error } = await db.from('pets').delete().eq('id', id);
      if (error) throw error;
      if (photoPath) db.storage.from(PHOTO_BUCKET).remove([photoPath]).catch(() => undefined);
      const snap = ds.snapshot();
      const keep = <T extends { petId: string }>(list: T[]) => list.filter((x) => x.petId !== id);
      ds.replace({
        pets: snap.pets.filter((p) => p.id !== id),
        weights: keep(snap.weights),
        vaccinations: keep(snap.vaccinations),
        visits: keep(snap.visits),
        medications: keep(snap.medications),
        reminders: keep(snap.reminders),
        appointments: keep(snap.appointments),
      });
    },
  };
}

export const petRepository = createPetRepository(dataSource);
