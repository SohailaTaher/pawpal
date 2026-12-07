import { useMemo, useState } from 'react';
import { Linking } from 'react-native';
import { validatePhoto, type PickedPhoto } from '@/model/entities/photos';
import { friendlyError } from '@/model/entities/errors';
import { imagePicker, PhotoPickError, type PhotoSource } from '@/model/services/imagePicker';
import { isValidISODate, parseLocal, toISODate } from '@/model/entities/dates';
import { formatWeight, latestVaccinations, medicationStatus, petAge, toKg, vaccineStatus, wellnessLevel } from '@/model/entities/rules';
import type { Pet, Sex, Species } from '@/model/entities/types';
import { careRepository } from '@/model/repositories/careRepository';
import { healthRepository } from '@/model/repositories/healthRepository';
import { petRepository, type PetInput } from '@/model/repositories/petRepository';
import { buildAgenda } from './agenda';
import { attempt, first, rules, useDatabase, useForm, useNow, useServerAction, useSyncStatus, type Errors } from './shared';

function petStatus(db: ReturnType<typeof useDatabase>, petId: string, now: Date) {
  const agenda = buildAgenda(db, now, { petId, days: 7 });
  const overdue = agenda.filter((a) => a.status === 'overdue').length;
  const soon = agenda.filter((a) => a.status === 'today' || a.status === 'due-soon').length;
  return { overdue, soon, level: wellnessLevel(overdue, soon), next: agenda[0] };
}

export function usePetsViewModel() {
  const db = useDatabase();
  const sync = useSyncStatus();
  const now = useNow();
  const [filter, setFilter] = useState<Species | 'all'>('all');
  const [query, setQuery] = useState('');

  return useMemo(() => {
    const unit = db.owner.preferences.weightUnit;
    const all = petRepository.list();
    const speciesPresent = [...new Set(all.map((p) => p.species))];
    const q = query.trim().toLowerCase();
    const pets = all
      .filter((p) => filter === 'all' || p.species === filter)
      .filter((p) => !q || `${p.name} ${p.breed}`.toLowerCase().includes(q))
      .map((p) => ({ pet: p, age: petAge(p, now), weight: formatWeight(p.weightKg, unit), ...petStatus(db, p.id, now) }));
    const hour = now.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const ranked = all.map((p) => ({ pet: p, ...petStatus(db, p.id, now) }));
    const featured = [...ranked].sort((a, b) => b.overdue - a.overdue || b.soon - a.soon)[0];
    const overdueTotal = ranked.reduce((n, p) => n + p.overdue, 0);
    return { pets, total: all.length, speciesPresent, filter, setFilter, query, setQuery, greeting, firstName: db.owner.name, featured, overdueTotal, sync };
  }, [db, filter, query, sync.loading, sync.error]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function usePetProfileViewModel(id: string) {
  const db = useDatabase();
  const now = useNow();
  return useMemo(() => {
    const pet = petRepository.get(id);
    if (!pet) return { pet: undefined } as const;
    const unit = db.owner.preferences.weightUnit;
    const vaccines = latestVaccinations(healthRepository.vaccinations(id)).map((v) => ({ v, status: vaccineStatus(v, now) }));
    const vaccineSummary = {
      overdue: vaccines.filter((x) => x.status === 'overdue').length,
      dueSoon: vaccines.filter((x) => x.status === 'due-soon').length,
      total: vaccines.length,
    };
    const activeMeds = healthRepository.medications(id).filter((m) => medicationStatus(m, now) === 'active');
    const appointments = careRepository
      .appointments()
      .filter((a) => a.petId === id && a.status === 'scheduled' && parseLocal(a.dateTime) >= now);
    const recentVisits = healthRepository.visits(id).slice(0, 2);
    const todaysCare = careRepository
      .reminders()
      .filter((r) => r.petId === id && toISODate(parseLocal(r.due)) === toISODate(now));
    const weights = petRepository.weights(id);
    const status = petStatus(db, id, now);
    return {
      pet,
      age: petAge(pet, now),
      weight: formatWeight(pet.weightKg, unit),
      unit,
      vaccineSummary,
      activeMeds,
      appointments,
      recentVisits,
      todaysCare,
      weights,
      status,
      completeReminder: (rid: string) => attempt(() => careRepository.complete(rid), 'Could not update this reminder. Please try again.'),
      /** Returns an error message, or undefined when the pet was deleted. */
      deletePet: () => attempt(() => petRepository.remove(id), 'Could not remove this pet. Please try again.'),
    };
  }, [db, id]); // eslint-disable-line react-hooks/exhaustive-deps
}

export interface PetFormValues {
  name: string;
  species: Species;
  breed: string;
  sex: Sex;
  birthDate: string;
  weight: string;
  colour: string;
  furHex: string;
  microchip: string;
  neutered: boolean;
  allergies: string;
  healthNotes: string;
  careInstructions: string;
}

export function validatePet(v: PetFormValues, unit: 'kg' | 'lb', today: string): Errors<PetFormValues> {
  const w = Number(v.weight.replace(',', '.'));
  const chip = v.microchip.replace(/\s/g, '');
  return {
    name: first(
      rules.required(v.name, 'Name'),
      rules.maxLength(v.name, 20, 'Name'),
      /^[\p{L} '\-]+$/u.test(v.name.trim()) || !v.name.trim() ? undefined : 'Use letters, spaces, apostrophes or hyphens only.',
    ),
    breed: first(rules.required(v.breed, 'Breed'), rules.maxLength(v.breed, 40, 'Breed')),
    birthDate: !isValidISODate(v.birthDate)
      ? 'Choose a date of birth.'
      : v.birthDate > today
        ? 'Date of birth cannot be in the future.'
        : parseLocal(v.birthDate).getFullYear() < Number(today.slice(0, 4)) - 40
          ? 'Please check the year — that is over 40 years ago.'
          : undefined,
    weight: !v.weight.trim()
      ? 'Weight is required.'
      : !Number.isFinite(w) || w <= 0
        ? 'Enter a weight greater than 0.'
        : toKg(w, unit) > 120
          ? `That is over ${unit === 'kg' ? '120 kg' : '265 lb'} — please check the value.`
          : undefined,
    colour: rules.required(v.colour, 'Colour / markings'),
    microchip: chip && !/^\d{9,15}$/.test(chip) ? 'Microchip numbers have 9–15 digits.' : undefined,
  };
}

export function usePetFormViewModel(id?: string) {
  const db = useDatabase();
  const unit = db.owner.preferences.weightUnit;
  const existing = id ? petRepository.get(id) : undefined;
  const today = toISODate(new Date());
  const toUnit = (kg: number) => (unit === 'kg' ? kg : kg * 2.20462);

  const form = useForm<PetFormValues>(
    existing
      ? {
          name: existing.name,
          species: existing.species,
          breed: existing.breed,
          sex: existing.sex,
          birthDate: existing.birthDate,
          weight: String(Math.round(toUnit(existing.weightKg) * 100) / 100),
          colour: existing.colour,
          furHex: existing.furHex,
          microchip: existing.microchip ?? '',
          neutered: existing.neutered,
          allergies: existing.allergies.join(', '),
          healthNotes: existing.healthNotes,
          careInstructions: existing.careInstructions,
        }
      : {
          name: '',
          species: 'dog',
          breed: '',
          sex: 'female',
          birthDate: '',
          weight: '',
          colour: '',
          furHex: '#E2A85F',
          microchip: '',
          neutered: false,
          allergies: '',
          healthNotes: '',
          careInstructions: '',
        },
    (v) => validatePet(v, unit, today),
  );

  const server = useServerAction();

  // Photo chosen in this form: a new picked photo, 'remove', or undefined (keep the current one).
  const [photo, setPhoto] = useState<PickedPhoto | 'remove' | undefined>();
  const [photoMessage, setPhotoMessage] = useState<{ text: string; openSettings: boolean }>();
  const currentPhotoUrl = existing?.photoUrl;
  const previewUri = photo === 'remove' ? undefined : (photo?.uri ?? currentPhotoUrl);

  const pickPhoto = async (source: PhotoSource) => {
    setPhotoMessage(undefined);
    try {
      const picked = await imagePicker.pick(source);
      if (!picked) return; // cancelled
      const problem = validatePhoto(picked);
      if (problem) setPhotoMessage({ text: problem, openSettings: false });
      else setPhoto(picked);
    } catch (e) {
      if (e instanceof PhotoPickError) setPhotoMessage({ text: e.message, openSettings: e.needsSettings });
      else setPhotoMessage({ text: 'Could not get a photo. Please try again.', openSettings: false });
    }
  };

  /** Validates, saves the pet, then uploads the photo. Returns undefined if invalid or the save failed. */
  const save = async (): Promise<{ pet: Pet; photoError?: string } | undefined> => {
    let input: PetInput | undefined;
    form.submit((v) => {
      input = {
        id: existing?.id,
        name: v.name.trim(),
        species: v.species,
        breed: v.breed.trim(),
        sex: v.sex,
        birthDate: v.birthDate,
        weightKg: Math.round(toKg(Number(v.weight.replace(',', '.')), unit) * 100) / 100,
        colour: v.colour.trim(),
        furHex: v.furHex,
        microchip: v.microchip.trim() || undefined,
        neutered: v.neutered,
        allergies: v.allergies
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        healthNotes: v.healthNotes.trim(),
        careInstructions: v.careInstructions.trim(),
        photoUrl: existing?.photoUrl,
      };
    });
    if (!input) return undefined;
    const pet = input;
    const saved = await server.run(() => petRepository.save(pet));
    if (!saved) return undefined;

    // The pet is saved; a failed photo upload is reported but does not undo the save.
    try {
      if (photo === 'remove') await petRepository.removePhoto(saved.id);
      else if (photo) return { pet: await petRepository.uploadPhoto(saved.id, photo) };
      return { pet: saved };
    } catch (e) {
      return { pet: saved, photoError: friendlyError(e, 'The photo could not be uploaded. You can try again from Edit pet.') };
    }
  };

  return {
    ...form,
    isEdit: !!existing,
    unit,
    today,
    save,
    busy: server.busy,
    serverError: server.serverError,
    previewUri,
    hasPhoto: !!previewUri,
    photoMessage,
    takePhoto: () => pickPhoto('camera'),
    choosePhoto: () => pickPhoto('library'),
    removePhoto: () => setPhoto(currentPhotoUrl ? 'remove' : undefined),
    openSettings: () => Linking.openSettings(),
  };
}
