import { useMemo, useState } from 'react';
import { isValidISODate, parseLocal, toISODate, toISODateTime } from '@/model/entities/dates';
import { reminderBucket, type ReminderBucket } from '@/model/entities/rules';
import type { AppointmentType, CareCategory, Recurrence, ServiceCategory } from '@/model/entities/types';
import { careRepository } from '@/model/repositories/careRepository';
import { exploreRepository } from '@/model/repositories/exploreRepository';
import { attempt, first, rules, useDatabase, useForm, useNow, useServerAction, type Errors } from './shared';

export type CareTab = ReminderBucket;

export function useRemindersViewModel(initialTab: CareTab = 'today') {
  const db = useDatabase();
  const now = useNow();
  const [tab, setTab] = useState<CareTab>(initialTab);
  const [petFilter, setPetFilter] = useState<string>('all');

  return useMemo(() => {
    const reminders = careRepository
      .reminders()
      .filter((r) => petFilter === 'all' || r.petId === petFilter)
      .map((r) => ({ r, bucket: reminderBucket(r, now), pet: db.pets.find((p) => p.id === r.petId) }));
    const counts = {
      today: reminders.filter((x) => x.bucket === 'today').length,
      upcoming: reminders.filter((x) => x.bucket === 'upcoming').length,
      overdue: reminders.filter((x) => x.bucket === 'overdue').length,
      completed: reminders.filter((x) => x.bucket === 'completed').length,
    };
    let list = reminders.filter((x) => x.bucket === tab);
    if (tab === 'completed') list = [...list].sort((a, b) => (b.r.completedAt ?? '').localeCompare(a.r.completedAt ?? ''));

    const todayAll = careRepository.reminders().filter((r) => toISODate(parseLocal(r.due)) === toISODate(now));
    const doneToday = todayAll.filter((r) => r.completed).length;

    return {
      pets: db.pets,
      tab,
      setTab,
      petFilter,
      setPetFilter,
      counts,
      list,
      progress: { done: doneToday, total: todayAll.length },
      /** Each returns an error message, or undefined when it worked. */
      complete: (id: string) => attempt(() => careRepository.complete(id), 'Could not update this reminder. Please try again.'),
      reopen: (id: string) => attempt(() => careRepository.reopen(id), 'Could not update this reminder. Please try again.'),
    };
  }, [db, tab, petFilter]); // eslint-disable-line react-hooks/exhaustive-deps
}

export interface ReminderFormValues {
  petId: string;
  title: string;
  category: CareCategory;
  date: string;
  time: string;
  recurrence: Recurrence;
  notes: string;
}

export function validateReminder(v: ReminderFormValues, isNew: boolean, now: Date): Errors<ReminderFormValues> {
  const when = isValidISODate(v.date) ? parseLocal(`${v.date}T${v.time}`) : undefined;
  return {
    petId: v.petId ? undefined : 'Choose which pet this is for.',
    title: first(rules.required(v.title, 'Task title'), rules.maxLength(v.title, 40, 'Task title')),
    date: !when ? 'Choose a date.' : isNew && when < now ? 'Pick a date and time in the future.' : undefined,
    time: /^\d{2}:\d{2}$/.test(v.time) ? undefined : 'Choose a time.',
    notes: rules.maxLength(v.notes, 200, 'Notes'),
  };
}

const DEFAULT_TITLES: Record<CareCategory, string> = {
  feeding: 'Meal time',
  medication: 'Give medication',
  vaccination: 'Vaccination due',
  vet: 'Vet appointment',
  grooming: 'Grooming',
  'flea-tick': 'Flea & tick treatment',
  dental: 'Brush teeth',
  exercise: 'Walk',
  general: '',
};

export function useReminderFormViewModel(params: { id?: string; petId?: string; category?: CareCategory }) {
  const db = useDatabase();
  const existing = params.id ? careRepository.reminder(params.id) : undefined;
  const now = new Date();
  const later = new Date(now.getTime() + 60 * 60 * 1000);
  if (later.getHours() < 7 || later.getHours() > 22) {
    if (later.getHours() > 22) later.setDate(later.getDate() + 1);
    later.setHours(9, 0, 0, 0);
  }
  const category = existing?.category ?? params.category ?? 'feeding';

  const form = useForm<ReminderFormValues>(
    existing
      ? {
          petId: existing.petId,
          title: existing.title,
          category: existing.category,
          date: existing.due.slice(0, 10),
          time: existing.due.slice(11, 16),
          recurrence: existing.recurrence,
          notes: existing.notes,
        }
      : {
          petId: params.petId ?? db.pets[0]?.id ?? '',
          title: DEFAULT_TITLES[category],
          category,
          date: toISODate(later),
          time: `${String(later.getHours()).padStart(2, '0')}:00`,
          recurrence: category === 'feeding' || category === 'exercise' ? 'daily' : 'none',
          notes: '',
        },
    (v) => validateReminder(v, !existing, now),
  );

  const setCategory = (c: CareCategory) => {
    form.set('category', c);
    if (!form.values.title.trim() || Object.values(DEFAULT_TITLES).includes(form.values.title)) form.set('title', DEFAULT_TITLES[c]);
  };

  const server = useServerAction();

  return {
    ...form,
    busy: server.busy,
    serverError: server.serverError,
    setCategory,
    pets: db.pets,
    isEdit: !!existing,
    completed: existing?.completed ?? false,
    /** Validates, then saves to Supabase. Resolves true when saved. */
    save: async (): Promise<boolean> => {
      let values: ReminderFormValues | undefined;
      form.submit((v) => {
        values = v;
      });
      if (!values) return false;
      const v = values;
      const saved = await server.run(() =>
        careRepository.saveReminder({
          id: existing?.id,
          completed: existing?.completed,
          petId: v.petId,
          title: v.title.trim(),
          category: v.category,
          due: `${v.date}T${v.time}:00`,
          recurrence: v.recurrence,
          notes: v.notes.trim(),
        }),
      );
      return !!saved;
    },
    remove: () => attempt(async () => existing && careRepository.removeReminder(existing.id), 'Could not delete this reminder. Please try again.'),
    toggleComplete: () => attempt(async () => existing && (existing.completed ? careRepository.reopen(existing.id) : careRepository.complete(existing.id)), 'Could not update this reminder. Please try again.'),
  };
}

export const BOOKABLE_CATEGORIES: ServiceCategory[] = ['vet', 'emergency', 'grooming'];

export interface AppointmentFormValues {
  petId: string;
  type: AppointmentType;
  serviceId: string;
  otherClinic: string;
  date: string;
  time: string;
  notes: string;
  addReminder: boolean;
}

export function validateAppointment(v: AppointmentFormValues, now: Date, taken: string[]): Errors<AppointmentFormValues> {
  const when = isValidISODate(v.date) && /^\d{2}:\d{2}$/.test(v.time) ? parseLocal(`${v.date}T${v.time}`) : undefined;
  return {
    petId: v.petId ? undefined : 'Choose which pet the appointment is for.',
    serviceId: v.serviceId ? undefined : 'Choose a clinic.',
    otherClinic:
      v.serviceId === 'other' ? first(rules.required(v.otherClinic, 'Clinic name'), rules.maxLength(v.otherClinic, 60, 'Clinic name')) : undefined,
    date: !isValidISODate(v.date)
      ? 'Choose a date.'
      : when && when <= now
        ? 'Pick a date and time in the future.'
        : when && taken.includes(toISODateTime(when))
          ? 'This pet already has an appointment at that time.'
          : undefined,
    time: /^\d{2}:\d{2}$/.test(v.time) ? undefined : 'Choose a time.',
    notes: rules.maxLength(v.notes, 200, 'Notes'),
  };
}

export function useAppointmentFormViewModel(params: { serviceId?: string; petId?: string }) {
  const db = useDatabase();
  const now = new Date();
  const clinics = exploreRepository
    .services()
    .filter((s) => BOOKABLE_CATEGORIES.includes(s.category))
    .sort((a, b) => a.sampleDistanceKm - b.sampleDistanceKm);
  const preset = clinics.find((c) => c.id === params.serviceId);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const form = useForm<AppointmentFormValues>(
    {
      petId: db.pets.some((p) => p.id === params.petId) ? params.petId! : (db.pets[0]?.id ?? ''),
      type: preset?.category === 'grooming' ? 'grooming' : 'check-up',
      serviceId: preset?.id ?? '',
      otherClinic: '',
      date: toISODate(tomorrow),
      time: '11:00',
      notes: '',
      addReminder: true,
    },
    (v) => {
      const taken = careRepository
        .appointments()
        .filter((a) => a.petId === v.petId && a.status === 'scheduled')
        .map((a) => a.dateTime);
      return validateAppointment(v, now, taken);
    },
  );

  const upcoming = useMemo(
    () =>
      careRepository
        .appointments()
        .filter((a) => a.status === 'scheduled' && parseLocal(a.dateTime) >= now)
        .map((a) => ({ a, petName: db.pets.find((p) => p.id === a.petId)?.name ?? 'Pet' })),
    [db], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const selectedClinic = clinics.find((c) => c.id === form.values.serviceId);

  const server = useServerAction();

  /** Validates, then saves the appointment (and optional reminder) to Supabase. */
  const book = async (): Promise<{ petName: string; clinic: string; when: string; reminderAdded: boolean } | undefined> => {
    let values: AppointmentFormValues | undefined;
    form.submit((v) => {
      values = v;
    });
    if (!values) return undefined;
    const v = values;
    {
      const clinicName = v.serviceId === 'other' ? v.otherClinic.trim() : (clinics.find((c) => c.id === v.serviceId)?.name ?? '');
      const dateTime = `${v.date}T${v.time}:00`;
      const appointment = await server.run(() =>
        careRepository.saveAppointment({
          petId: v.petId,
          type: v.type,
          dateTime,
          clinicName,
          serviceId: v.serviceId === 'other' ? undefined : v.serviceId,
          notes: v.notes.trim(),
        }),
      );
      if (!appointment) return undefined;
      let reminderAdded = false;
      if (v.addReminder) {
        const due = new Date(parseLocal(dateTime).getTime() - 60 * 60 * 1000);
        // The appointment is already booked, so a failed reminder is reported but does not undo it.
        reminderAdded = !(await attempt(() => careRepository.saveReminder({
          petId: v.petId,
          title: `Vet: ${clinicName}`.slice(0, 40),
          category: v.type === 'grooming' ? 'grooming' : v.type === 'vaccination' ? 'vaccination' : 'vet',
          due: toISODateTime(due < now ? parseLocal(dateTime) : due),
          recurrence: 'none',
          notes: `Appointment at ${v.time}${v.notes.trim() ? ` · ${v.notes.trim()}` : ''}`.slice(0, 200),
        })));
      }
      return { petName: db.pets.find((p) => p.id === v.petId)?.name ?? 'Your pet', clinic: clinicName, when: dateTime, reminderAdded };
    }
  };

  return {
    ...form,
    pets: db.pets,
    clinics,
    selectedClinic,
    upcoming,
    book,
    busy: server.busy,
    serverError: server.serverError,
    cancel: (id: string) => attempt(() => careRepository.setAppointmentStatus(id, 'cancelled'), 'Could not cancel this appointment. Please try again.'),
  };
}
