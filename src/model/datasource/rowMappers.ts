/**
 * Converts between Supabase rows (snake_case, UTC timestamps) and app entities
 * (camelCase, local date-times). Pure functions, so they can be unit-tested.
 */
import { parseLocal, toISODateTime } from '../entities/dates';
import type { Appointment, LostFoundReport, Medication, Owner, OwnerPreferences, Pet, Reminder, Vaccination, VetVisit, WeightEntry } from '../entities/types';

type Row = Record<string, any>;

const orUndefined = <T>(v: T | null | undefined): T | undefined => (v === null || v === undefined ? undefined : v);

/** "2026-12-07T10:00:00" (local) -> "2026-12-07T08:00:00.000Z" (UTC) for timestamptz columns. */
export const localToTimestamp = (local: string): string => parseLocal(local).toISOString();
/** "2026-12-07T08:00:00+00:00" (UTC) -> "2026-12-07T10:00:00" (local) for the app. */
export const timestampToLocal = (ts: string): string => toISODateTime(new Date(ts));

export function rowToPet(r: Row): Pet {
  return {
    id: r.id,
    ownerId: r.user_id,
    name: r.name,
    species: r.species,
    breed: r.breed ?? '',
    sex: r.sex,
    birthDate: r.birth_date,
    weightKg: Number(r.weight_kg),
    colour: r.colour ?? '',
    furHex: r.fur_hex,
    microchip: orUndefined(r.microchip),
    neutered: !!r.neutered,
    allergies: r.allergies ?? [],
    healthNotes: r.health_notes ?? '',
    careInstructions: r.care_instructions ?? '',
    photoUrl: orUndefined(r.photo_url),
  };
}

export function petToRow(p: Omit<Pet, 'id' | 'ownerId'>, userId: string): Row {
  return {
    user_id: userId,
    name: p.name,
    species: p.species,
    breed: p.breed,
    sex: p.sex,
    birth_date: p.birthDate,
    weight_kg: p.weightKg,
    colour: p.colour,
    fur_hex: p.furHex,
    microchip: p.microchip ?? null,
    neutered: p.neutered,
    allergies: p.allergies,
    health_notes: p.healthNotes,
    care_instructions: p.careInstructions,
    photo_url: p.photoUrl ?? null,
  };
}

export const rowToWeight = (r: Row): WeightEntry => ({ id: r.id, petId: r.pet_id, date: r.date, kg: Number(r.kg) });

export const rowToVaccination = (r: Row): Vaccination => ({
  id: r.id,
  petId: r.pet_id,
  name: r.name,
  dateGiven: r.date_given,
  nextDue: orUndefined(r.next_due),
  clinic: r.clinic ?? '',
  notes: r.notes ?? '',
});

export const vaccinationToRow = (v: Omit<Vaccination, 'id'>): Row => ({
  pet_id: v.petId,
  name: v.name,
  date_given: v.dateGiven,
  next_due: v.nextDue ?? null,
  clinic: v.clinic,
  notes: v.notes,
});

export const rowToVisit = (r: Row): VetVisit => ({
  id: r.id,
  petId: r.pet_id,
  dateTime: timestampToLocal(r.date_time),
  clinic: r.clinic,
  reason: r.reason,
  notes: r.notes ?? '',
  prescribed: orUndefined(r.prescribed),
  followUp: orUndefined(r.follow_up),
});

export const visitToRow = (v: Omit<VetVisit, 'id'>): Row => ({
  pet_id: v.petId,
  date_time: localToTimestamp(v.dateTime),
  clinic: v.clinic,
  reason: v.reason,
  notes: v.notes,
  prescribed: v.prescribed ?? null,
  follow_up: v.followUp ?? null,
});

export const rowToMedication = (r: Row): Medication => ({
  id: r.id,
  petId: r.pet_id,
  name: r.name,
  dosage: r.dosage,
  frequency: r.frequency,
  startDate: r.start_date,
  endDate: orUndefined(r.end_date),
  nextDose: r.next_dose ? timestampToLocal(r.next_dose) : undefined,
  instructions: r.instructions ?? '',
});

export const medicationToRow = (m: Omit<Medication, 'id'>): Row => ({
  pet_id: m.petId,
  name: m.name,
  dosage: m.dosage,
  frequency: m.frequency,
  start_date: m.startDate,
  end_date: m.endDate ?? null,
  next_dose: m.nextDose ? localToTimestamp(m.nextDose) : null,
  instructions: m.instructions,
});

export const rowToReminder = (r: Row): Reminder => ({
  id: r.id,
  petId: r.pet_id,
  title: r.title,
  category: r.category,
  due: timestampToLocal(r.due),
  recurrence: r.recurrence,
  notes: r.notes ?? '',
  completed: !!r.completed,
  completedAt: r.completed_at ? timestampToLocal(r.completed_at) : undefined,
});

export const reminderToRow = (r: Omit<Reminder, 'id'>, userId: string): Row => ({
  user_id: userId,
  pet_id: r.petId,
  title: r.title,
  category: r.category,
  due: localToTimestamp(r.due),
  recurrence: r.recurrence,
  notes: r.notes,
  completed: r.completed,
  completed_at: r.completedAt ? localToTimestamp(r.completedAt) : null,
});

export const rowToAppointment = (r: Row): Appointment => ({
  id: r.id,
  petId: r.pet_id,
  type: r.type,
  dateTime: timestampToLocal(r.date_time),
  clinicName: r.clinic_name,
  serviceId: orUndefined(r.service_id),
  notes: r.notes ?? '',
  status: r.status,
});

export const appointmentToRow = (a: Omit<Appointment, 'id'>): Row => ({
  pet_id: a.petId,
  type: a.type,
  date_time: localToTimestamp(a.dateTime),
  clinic_name: a.clinicName,
  service_id: a.serviceId ?? null,
  notes: a.notes,
  status: a.status,
});

/** isMine is worked out from the signed-in user's id; it is not a column. */
export const rowToReport = (r: Row, userId: string | undefined): LostFoundReport => ({
  id: r.id,
  type: r.type,
  petName: orUndefined(r.pet_name),
  species: r.species,
  breed: orUndefined(r.breed),
  colour: r.colour,
  furHex: r.fur_hex,
  lastSeenArea: r.last_seen_area,
  lat: orUndefined(r.lat),
  lng: orUndefined(r.lng),
  seenDate: r.seen_date,
  description: r.description,
  contactName: r.contact_name,
  contactPhone: r.contact_phone,
  photoUrl: orUndefined(r.photo_url),
  reportedAt: timestampToLocal(r.reported_at),
  resolved: !!r.resolved,
  isMine: !!userId && r.author_id === userId,
});

export const reportToRow = (r: Omit<LostFoundReport, 'id' | 'reportedAt' | 'resolved' | 'isMine'>, userId: string): Row => ({
  author_id: userId,
  type: r.type,
  pet_name: r.petName ?? null,
  species: r.species,
  breed: r.breed ?? null,
  colour: r.colour,
  fur_hex: r.furHex,
  last_seen_area: r.lastSeenArea,
  lat: r.lat ?? null,
  lng: r.lng ?? null,
  seen_date: r.seenDate,
  description: r.description,
  contact_name: r.contactName,
  contact_phone: r.contactPhone,
  photo_url: r.photoUrl ?? null,
});

const DEFAULT_PREFERENCES: OwnerPreferences = { weightUnit: 'kg', reminderLeadMinutes: 30, dailySummary: true, showPhoneOnReports: true, shareApproxLocation: true };

export const rowToOwner = (r: Row): Owner => ({
  id: r.id,
  name: r.name ?? '',
  email: r.email ?? '',
  phone: r.phone ?? '',
  city: r.city ?? '',
  preferences: { ...DEFAULT_PREFERENCES, ...(r.preferences ?? {}) },
});
