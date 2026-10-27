import { useMemo, useState } from 'react';
import { isValidISODate, parseLocal, toISODate } from '@/model/entities/dates';
import { reminderBucket, type ReminderBucket } from '@/model/entities/rules';
import type { CareCategory, Recurrence } from '@/model/entities/types';
import { careRepository } from '@/model/repositories/careRepository';
import { first, rules, useDatabase, useForm, useNow, type Errors } from './shared';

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
      complete: (id: string) => careRepository.complete(id),
      reopen: (id: string) => careRepository.reopen(id),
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

  return {
    ...form,
    setCategory,
    pets: db.pets,
    isEdit: !!existing,
    completed: existing?.completed ?? false,
    save: () =>
      form.submit((v) =>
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
      ),
    remove: () => existing && careRepository.removeReminder(existing.id),
    toggleComplete: () => existing && (existing.completed ? careRepository.reopen(existing.id) : careRepository.complete(existing.id)),
  };
}
